"""Noventiq Multi-Machine AI Router: upstream machines, slot scheduler, routing rules,
API keys, OpenAI-compatible proxy telemetry, benchmarks, and audit log."""
from __future__ import annotations

import asyncio
import datetime as dt
import fnmatch
import hashlib
import json
import os
import secrets
import socket
import statistics
import time
import uuid
from collections import deque
from pathlib import Path

import httpx

MACHINE_COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#06b6d4", "#ec4899", "#ef4444"]


class RouterEngine:
    def __init__(self, run_dir: Path, foundry_url: str = "http://127.0.0.1:5273"):
        self.run_dir = run_dir
        self.cfg_path = run_dir / "router-config.json"
        self.bench_path = run_dir / "router-benchmarks.json"
        self.audit_path = run_dir / "audit.jsonl"
        self.foundry_url = foundry_url.rstrip("/")

        self.in_flight: dict[str, dict] = {}
        self.waiting: int = 0
        self.requests: deque[dict] = deque(maxlen=600)
        self.health: dict[str, dict] = {}
        self._busy_slots: dict[str, int] = {}
        self._slot_cond = asyncio.Condition()
        self.cfg = self._load_cfg()

    # ---------- Persistence ----------
    def _default_cfg(self) -> dict:
        host_short = socket.gethostname().split(".")[0].lower() or "mac-studio"
        return {
            "machines": [
                {
                    "id": f"{host_short}-foundry",
                    "name": f"{host_short} (Foundry Local)",
                    "engine": "Foundry Local",
                    "base_url": f"{self.foundry_url}/v1",
                    "api_key": "khong-can",
                    "max_slots": 2,
                    "color": "#3b82f6",
                    "enabled": True,
                },
                {
                    "id": f"{host_short}-lmstudio",
                    "name": f"{host_short} (LM Studio)",
                    "engine": "LM Studio",
                    "base_url": "http://127.0.0.1:1234/v1",
                    "api_key": "lm-studio",
                    "max_slots": 4,
                    "color": "#10b981",
                    "enabled": True,
                },
            ],
            "rules": [
                {
                    "id": "rule-default",
                    "name": "Noventiq: ưu tiên Foundry Local Mac Studio",
                    "key_pattern": "*",
                    "model_pattern": "*",
                    "targets": [f"{host_short}-foundry", f"{host_short}-lmstudio"],
                    "strategy": "priority",
                    "fallback": True,
                    "enabled": True,
                }
            ],
            "api_keys": [],
        }

    def _load_cfg(self) -> dict:
        if self.cfg_path.exists():
            try:
                d = json.loads(self.cfg_path.read_text(encoding="utf-8"))
                if isinstance(d, dict) and "machines" in d:
                    d.setdefault("rules", [])
                    d.setdefault("api_keys", [])
                    return d
            except Exception:
                pass
        d = self._default_cfg()
        self._save_cfg(d)
        return d

    def _save_cfg(self, d: dict | None = None):
        if d is not None:
            self.cfg = d
        self.run_dir.mkdir(parents=True, exist_ok=True)
        tam = self.cfg_path.with_suffix(".tam.json")
        with open(os.open(tam, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w", encoding="utf-8") as f:
            json.dump(self.cfg, f, ensure_ascii=False, indent=2)
            f.write("\n")
        tam.replace(self.cfg_path)

    # ---------- Audit Log ----------
    def log_audit(self, user: str, action: str, target: str = "", detail: str = ""):
        self.run_dir.mkdir(parents=True, exist_ok=True)
        rec = {
            "ts": dt.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            "epoch": time.time(),
            "user": user or "system",
            "action": action,
            "target": target,
            "detail": detail[:240],
        }
        with open(self.audit_path, "a", encoding="utf-8") as f:
            f.write(json.dumps(rec, ensure_ascii=False) + "\n")

    def get_audit(self, limit: int = 200) -> list[dict]:
        if not self.audit_path.exists():
            return []
        lines = self.audit_path.read_text(encoding="utf-8").splitlines()[-limit:]
        out = []
        for ln in reversed(lines):
            try:
                out.append(json.loads(ln))
            except Exception:
                pass
        return out

    # ---------- Machines CRUD & Health ----------
    def list_machines(self) -> list[dict]:
        out = []
        for m in self.cfg["machines"]:
            h = self.health.get(m["id"], {})
            out.append({
                "id": m["id"],
                "name": m["name"],
                "engine": m.get("engine", "OpenAI-compatible"),
                "base_url": m["base_url"],
                "has_key": bool(m.get("api_key")) and m.get("api_key") != "khong-can",
                "max_slots": int(m.get("max_slots", 2)),
                "busy_slots": self._busy_slots.get(m["id"], 0),
                "color": m.get("color", "#3b82f6"),
                "enabled": bool(m.get("enabled", True)),
                "healthy": h.get("healthy"),
                "latency_ms": h.get("latency_ms"),
                "models": h.get("models", []),
                "checked_at": h.get("checked_at"),
                "error": h.get("error"),
            })
        return out

    def upsert_machine(self, data: dict) -> dict:
        mid = data["id"].strip().lower()
        existing = next((x for x in self.cfg["machines"] if x["id"] == mid), None)
        color = data.get("color") or (existing["color"] if existing else MACHINE_COLORS[len(self.cfg["machines"]) % len(MACHINE_COLORS)])
        api_key = data.get("api_key")
        if not api_key and existing:
            api_key = existing.get("api_key", "khong-can")
        rec = {
            "id": mid,
            "name": data.get("name", "").strip() or mid,
            "engine": data.get("engine", "Foundry Local").strip() or "Foundry Local",
            "base_url": data["base_url"].strip().rstrip("/"),
            "api_key": api_key or "khong-can",
            "max_slots": max(1, min(64, int(data.get("max_slots", 2)))),
            "color": color,
            "enabled": bool(data.get("enabled", True)),
        }
        if existing:
            existing.update(rec)
        else:
            self.cfg["machines"].append(rec)
        self._save_cfg()
        return rec

    def delete_machine(self, mid: str) -> bool:
        before = len(self.cfg["machines"])
        self.cfg["machines"] = [m for m in self.cfg["machines"] if m["id"] != mid]
        if len(self.cfg["machines"]) == before:
            return False
        for r in self.cfg["rules"]:
            r["targets"] = [t for t in r.get("targets", []) if t != mid]
        self.health.pop(mid, None)
        self._save_cfg()
        return True

    async def probe_machine(self, m: dict) -> dict:
        t0 = time.monotonic()
        url = f"{m['base_url'].rstrip('/')}/models"
        headers = {"Authorization": f"Bearer {m.get('api_key') or 'khong-can'}"}
        try:
            async with httpx.AsyncClient(timeout=4.0, trust_env=False) as c:
                r = await c.get(url, headers=headers)
            ms = round((time.monotonic() - t0) * 1000)
            if r.status_code == 200:
                body = r.json()
                raw_models = body.get("data") or body.get("models") or []
                ids = [x.get("id") or x.get("name") for x in raw_models if isinstance(x, dict) and (x.get("id") or x.get("name"))]
                st = {"healthy": True, "latency_ms": ms, "models": ids[:60], "checked_at": time.time(), "error": None}
            else:
                st = {"healthy": False, "latency_ms": ms, "models": [], "checked_at": time.time(), "error": f"HTTP {r.status_code}"}
        except Exception as e:
            st = {"healthy": False, "latency_ms": None, "models": [], "checked_at": time.time(), "error": type(e).__name__}
        self.health[m["id"]] = st
        return st

    async def probe_all(self):
        await asyncio.gather(*(self.probe_machine(m) for m in self.cfg["machines"]), return_exceptions=True)

    # ---------- Routing Rules CRUD ----------
    def list_rules(self) -> list[dict]:
        return list(self.cfg["rules"])

    def upsert_rule(self, data: dict) -> dict:
        rid = (data.get("id") or "").strip() or f"rule-{uuid.uuid4().hex[:8]}"
        existing = next((r for r in self.cfg["rules"] if r["id"] == rid), None)
        rec = {
            "id": rid,
            "name": data.get("name", "").strip() or rid,
            "key_pattern": (data.get("key_pattern") or "*").strip(),
            "model_pattern": (data.get("model_pattern") or "*").strip(),
            "targets": [x for x in (data.get("targets") or []) if x],
            "strategy": data.get("strategy") if data.get("strategy") in ("priority", "least-busy") else "priority",
            "fallback": bool(data.get("fallback", True)),
            "enabled": bool(data.get("enabled", True)),
        }
        if existing:
            existing.update(rec)
        else:
            self.cfg["rules"].insert(0, rec)
        self._save_cfg()
        return rec

    def delete_rule(self, rid: str) -> bool:
        before = len(self.cfg["rules"])
        self.cfg["rules"] = [r for r in self.cfg["rules"] if r["id"] != rid]
        if len(self.cfg["rules"]) == before:
            return False
        self._save_cfg()
        return True

    # ---------- Router API Keys ----------
    @staticmethod
    def _hash_key(raw: str) -> str:
        return hashlib.sha256(raw.encode("utf-8")).hexdigest()

    def list_keys(self) -> list[dict]:
        return [{k: v for k, v in item.items() if k != "hash"} for item in self.cfg["api_keys"]]

    def create_key(self, name: str, owner: str, models: list[str] | None = None) -> tuple[dict, str]:
        raw = "nvq-" + secrets.token_urlsafe(24)
        rec = {
            "id": f"key-{uuid.uuid4().hex[:8]}",
            "name": name.strip(),
            "prefix": raw[:12] + "...",
            "hash": self._hash_key(raw),
            "owner": owner,
            "models": [m.strip() for m in (models or []) if m.strip()],
            "active": True,
            "created_at": dt.datetime.now().strftime("%Y-%m-%d %H:%M"),
        }
        self.cfg["api_keys"].insert(0, rec)
        self._save_cfg()
        return {k: v for k, v in rec.items() if k != "hash"}, raw

    def ensure_gateway_key(self) -> str:
        """Tạo (hoặc đọc lại) khóa cố định 'litellm-gateway' cho LiteLLM (:4000) gọi vào Noventiq Router (:8100)."""
        key_file = self.run_dir / "router-gateway.key"
        existing = next((k for k in self.cfg["api_keys"] if k.get("name") == "litellm-gateway" and k.get("active", True)), None)
        if existing and key_file.exists():
            raw = key_file.read_text(encoding="utf-8").strip()
            if raw and secrets.compare_digest(self._hash_key(raw), existing["hash"]):
                return raw
        self.cfg["api_keys"] = [k for k in self.cfg["api_keys"] if k.get("name") != "litellm-gateway"]
        _, raw = self.create_key("litellm-gateway", "system", [])
        self.run_dir.mkdir(parents=True, exist_ok=True)
        with open(os.open(key_file, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w", encoding="utf-8") as f:
            f.write(raw + "\n")
        return raw

    def toggle_key(self, kid: str, active: bool) -> bool:
        k = next((x for x in self.cfg["api_keys"] if x["id"] == kid), None)
        if not k:
            return False
        k["active"] = active
        self._save_cfg()
        return True

    def delete_key(self, kid: str) -> bool:
        before = len(self.cfg["api_keys"])
        self.cfg["api_keys"] = [x for x in self.cfg["api_keys"] if x["id"] != kid]
        if len(self.cfg["api_keys"]) == before:
            return False
        self._save_cfg()
        return True

    def verify_api_key(self, auth_header: str) -> dict | None:
        if not auth_header.startswith("Bearer "):
            return None
        raw = auth_header[7:].strip()
        if not raw:
            return None
        h = self._hash_key(raw)
        for k in self.cfg["api_keys"]:
            if k.get("active", True) and secrets.compare_digest(k["hash"], h):
                return k
        return None

    # ---------- Routing Decision & Slot Accounting ----------
    def select_route(self, key_name: str, model: str, explicit_machine: str = "") -> tuple[list[dict], str | None]:
        enabled = {m["id"]: m for m in self.cfg["machines"] if m.get("enabled", True)}
        if explicit_machine and explicit_machine in enabled:
            return [enabled[explicit_machine]], None

        matched_rule = None
        candidates: list[dict] = []
        for r in self.cfg["rules"]:
            if not r.get("enabled", True):
                continue
            kp = r.get("key_pattern") or "*"
            mp = r.get("model_pattern") or "*"
            if fnmatch.fnmatch(key_name, kp) and fnmatch.fnmatch(model, mp):
                matched_rule = r
                targets = [enabled[tid] for tid in r.get("targets", []) if tid in enabled]
                if r.get("strategy") == "least-busy":
                    targets.sort(key=lambda m: self._busy_slots.get(m["id"], 0) / max(1, m.get("max_slots", 1)))
                candidates = targets
                if r.get("fallback", True):
                    seen = {m["id"] for m in candidates}
                    candidates.extend(m for mid, m in enabled.items() if mid not in seen)
                break

        if not candidates:
            candidates = list(enabled.values())

        # Prefer healthy machines first, keeping rule priority order
        healthy_first = [m for m in candidates if self.health.get(m["id"], {}).get("healthy") is not False]
        unhealthy = [m for m in candidates if self.health.get(m["id"], {}).get("healthy") is False]
        return healthy_first + unhealthy, (matched_rule["name"] if matched_rule else None)

    async def acquire_slot(self, machine: dict, timeout: float = 15.0) -> bool:
        mid = machine["id"]
        cap = max(1, int(machine.get("max_slots", 2)))
        deadline = time.monotonic() + timeout
        async with self._slot_cond:
            if self._busy_slots.get(mid, 0) < cap:
                self._busy_slots[mid] = self._busy_slots.get(mid, 0) + 1
                return True
            self.waiting += 1
            try:
                while self._busy_slots.get(mid, 0) >= cap:
                    rem = deadline - time.monotonic()
                    if rem <= 0:
                        return False
                    try:
                        await asyncio.wait_for(self._slot_cond.wait(), timeout=rem)
                    except asyncio.TimeoutError:
                        return False
                self._busy_slots[mid] = self._busy_slots.get(mid, 0) + 1
                return True
            finally:
                self.waiting = max(0, self.waiting - 1)

    async def release_slot(self, mid: str):
        async with self._slot_cond:
            cur = self._busy_slots.get(mid, 0)
            self._busy_slots[mid] = max(0, cur - 1)
            self._slot_cond.notify_all()

    def begin_request(self, key_name: str, model: str, machine_id: str, rule_name: str | None) -> str:
        rid = uuid.uuid4().hex[:12]
        self.in_flight[rid] = {
            "id": rid,
            "key": key_name,
            "model": model,
            "machine": machine_id,
            "rule": rule_name,
            "started": time.time(),
        }
        return rid

    def finish_request(self, rid: str, *, ok: bool, ttft_ms: float | None = None,
                       total_ms: float = 0.0, tokens: int = 0, tok_s: float | None = None, error: str = ""):
        info = self.in_flight.pop(rid, None)
        if not info:
            return
        self.requests.append({
            "id": rid,
            "ts": time.time(),
            "time_str": dt.datetime.now().strftime("%H:%M:%S"),
            "key": info["key"],
            "model": info["model"],
            "machine": info["machine"],
            "rule": info["rule"],
            "ok": ok,
            "ttft_ms": round(ttft_ms, 1) if ttft_ms is not None else None,
            "total_ms": round(total_ms, 1),
            "tokens": int(tokens or 0),
            "tok_s": round(tok_s, 1) if tok_s is not None else None,
            "error": error[:200],
        })

    # ---------- Benchmarks ----------
    def list_benchmarks(self) -> list[dict]:
        if not self.bench_path.exists():
            return []
        try:
            return json.loads(self.bench_path.read_text(encoding="utf-8"))
        except Exception:
            return []

    def _save_benchmark(self, rec: dict):
        items = self.list_benchmarks()
        items.insert(0, rec)
        items = items[:50]
        self.run_dir.mkdir(parents=True, exist_ok=True)
        self.bench_path.write_text(json.dumps(items, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    async def run_benchmark(self, machine_id: str, model: str, max_tokens: int = 128, user: str = "admin") -> dict:
        m = next((x for x in self.cfg["machines"] if x["id"] == machine_id), None)
        if not m:
            raise ValueError(f"Không thấy máy '{machine_id}'")
        prompt = "Liệt kê 5 lợi ích chính của việc chạy mô hình AI cục bộ trong doanh nghiệp, mỗi ý 1 câu ngắn."
        body = {
            "model": model,
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0,
            "max_tokens": max_tokens,
            "stream": True,
            "stream_options": {"include_usage": True},
        }
        if "qwen3.5" in model.lower():
            body["chat_template_kwargs"] = {"enable_thinking": False}

        acquired = await self.acquire_slot(m, timeout=10.0)
        rid = self.begin_request("benchmark", model, m["id"], None)
        t0, t_first, tokens, chunks = time.monotonic(), None, 0, 0
        try:
            async with httpx.AsyncClient(timeout=120, trust_env=False) as c:
                async with c.stream(
                    "POST", f"{m['base_url'].rstrip('/')}/chat/completions",
                    json=body, headers={"Authorization": f"Bearer {m.get('api_key') or 'khong-can'}"},
                ) as r:
                    if r.status_code != 200:
                        await r.aread()
                        raise RuntimeError(f"HTTP {r.status_code}: {r.text[:200]}")
                    async for ln in r.aiter_lines():
                        if not ln.startswith("data: ") or ln == "data: [DONE]":
                            continue
                        g = json.loads(ln[6:])
                        if g.get("usage") and g["usage"].get("completion_tokens"):
                            tokens = g["usage"]["completion_tokens"]
                        delta = g["choices"][0]["delta"].get("content") if g.get("choices") else None
                        if delta:
                            if t_first is None:
                                t_first = time.monotonic()
                            chunks += 1
            t_end = time.monotonic()
            tok_est = tokens or max(1, chunks)
            ttft_ms = ((t_first or t_end) - t0) * 1000
            total_ms = (t_end - t0) * 1000
            decode_s = max(0.05, t_end - (t_first or t0))
            tps = tok_est / decode_s
            self.finish_request(rid, ok=True, ttft_ms=ttft_ms, total_ms=total_ms, tokens=tok_est, tok_s=tps)
            rec = {
                "id": rid,
                "ts": dt.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                "machine_id": m["id"],
                "machine_name": m["name"],
                "model": model,
                "ttft_ms": round(ttft_ms, 1),
                "total_ms": round(total_ms, 1),
                "tokens": tok_est,
                "tok_s": round(tps, 1),
                "ok": True,
                "user": user,
            }
            self._save_benchmark(rec)
            self.log_audit(user, "benchmark.run", m["id"], f"{model} · {rec['tok_s']} tok/s · TTFT {rec['ttft_ms']}ms")
            return rec
        except Exception as e:
            self.finish_request(rid, ok=False, total_ms=(time.monotonic() - t0) * 1000, error=str(e))
            raise
        finally:
            if acquired:
                await self.release_slot(m["id"])

    # ---------- Live Map Snapshot ----------
    def live_snapshot(self, window: str = "15m") -> dict:
        now = time.time()
        cutoff = now - (60 if window == "now" else 900)
        recent = [r for r in self.requests if r["ts"] >= cutoff]
        recent_15m = [r for r in self.requests if r["ts"] >= now - 900]
        recent_30m = [r for r in self.requests if r["ts"] >= now - 1800]
        flights = list(self.in_flight.values())

        # Aggregate API keys
        keys_map: dict[str, dict] = {}
        models_map: dict[str, dict] = {}
        km_edges: dict[tuple[str, str], dict] = {}
        mm_edges: dict[tuple[str, str], dict] = {}

        def _touch_key(k: str):
            return keys_map.setdefault(k, {"id": k, "calls": 0, "in_flight": 0, "failed": 0})

        def _touch_model(m: str):
            return models_map.setdefault(m, {"id": m, "calls": 0, "in_flight": 0, "failed": 0, "ttfts": []})

        for r in recent:
            kd = _touch_key(r["key"])
            kd["calls"] += 1
            kd["failed"] += 0 if r["ok"] else 1
            md = _touch_model(r["model"])
            md["calls"] += 1
            md["failed"] += 0 if r["ok"] else 1
            if r["ttft_ms"] is not None:
                md["ttfts"].append(r["ttft_ms"])

            ke = km_edges.setdefault((r["key"], r["model"]), {"from": r["key"], "to": r["model"], "calls": 0, "in_flight": 0, "failed": 0, "rule": None, "ttfts": []})
            ke["calls"] += 1
            ke["failed"] += 0 if r["ok"] else 1
            if r["ttft_ms"] is not None:
                ke["ttfts"].append(r["ttft_ms"])

            me = mm_edges.setdefault((r["model"], r["machine"]), {"from": r["model"], "to": r["machine"], "calls": 0, "in_flight": 0, "failed": 0, "rule": r.get("rule"), "ttfts": []})
            me["calls"] += 1
            me["failed"] += 0 if r["ok"] else 1
            if r.get("rule"):
                me["rule"] = r["rule"]
            if r["ttft_ms"] is not None:
                me["ttfts"].append(r["ttft_ms"])

        for f in flights:
            _touch_key(f["key"])["in_flight"] += 1
            _touch_model(f["model"])["in_flight"] += 1
            ke = km_edges.setdefault((f["key"], f["model"]), {"from": f["key"], "to": f["model"], "calls": 0, "in_flight": 0, "failed": 0, "rule": None, "ttfts": []})
            ke["in_flight"] += 1
            me = mm_edges.setdefault((f["model"], f["machine"]), {"from": f["model"], "to": f["machine"], "calls": 0, "in_flight": 0, "failed": 0, "rule": f.get("rule"), "ttfts": []})
            me["in_flight"] += 1
            if f.get("rule"):
                me["rule"] = f["rule"]

        def _p50(vals: list[float]) -> float | None:
            return round(statistics.median(vals) / 1000, 2) if vals else None

        keys_out = sorted([
            {**k, "failed_pct": round(k["failed"] / k["calls"] * 100, 1) if k["calls"] else 0.0}
            for k in keys_map.values()
        ], key=lambda x: (-x["in_flight"], -x["calls"], x["id"]))

        models_out = sorted([
            {"id": m["id"], "calls": m["calls"], "in_flight": m["in_flight"], "failed": m["failed"], "ttft_p50": _p50(m["ttfts"])}
            for m in models_map.values()
        ], key=lambda x: (-x["in_flight"], -x["calls"], x["id"]))

        machines_out = []
        for m in self.cfg["machines"]:
            mid = m["id"]
            m_reqs = [r for r in recent_15m if r["machine"] == mid]
            m_flights = sum(1 for f in flights if f["machine"] == mid)
            tps_vals = [r["tok_s"] for r in m_reqs if r.get("tok_s")]
            ttft_vals = [r["ttft_ms"] for r in m_reqs if r.get("ttft_ms") is not None]
            failed_15m = sum(1 for r in m_reqs if not r["ok"])
            h = self.health.get(mid, {})
            machines_out.append({
                "id": mid,
                "name": m["name"],
                "engine": m.get("engine", "Foundry Local"),
                "color": m.get("color", "#3b82f6"),
                "enabled": bool(m.get("enabled", True)),
                "healthy": h.get("healthy", True),
                "busy_slots": self._busy_slots.get(mid, m_flights),
                "max_slots": int(m.get("max_slots", 2)),
                "in_flight": m_flights,
                "calls_15m": len(m_reqs),
                "failed_15m": failed_15m,
                "decode_tps": round(statistics.mean(tps_vals), 1) if tps_vals else None,
                "ttft_p50": _p50(ttft_vals),
                "idle": m_flights == 0 and len(m_reqs) == 0,
            })
        machines_out.sort(key=lambda x: (-x["busy_slots"], -x["calls_15m"], not x["healthy"], x["id"]))

        def _fmt_edge(e: dict) -> dict:
            return {
                "from": e["from"],
                "to": e["to"],
                "calls": e["calls"],
                "in_flight": e["in_flight"],
                "failed": e["failed"],
                "failed_pct": round(e["failed"] / e["calls"] * 100, 1) if e["calls"] else 0.0,
                "rule": e["rule"],
                "ttft_p50": _p50(e["ttfts"]),
            }

        # 30-minute stacked bar chart buckets
        cur_min = int(now // 60)
        buckets = [{"minute_offset": i - 29, "by_machine": {}} for i in range(30)]
        for r in recent_30m:
            idx = 29 - (cur_min - int(r["ts"] // 60))
            if 0 <= idx < 30:
                bm = buckets[idx]["by_machine"]
                bm[r["machine"]] = bm.get(r["machine"], 0) + 1

        return {
            "window": window,
            "summary": {
                "in_flight": len(flights),
                "waiting": self.waiting,
                "calls_per_min": round(len(recent_15m) / 15.0, 1),
                "failed_15m": sum(1 for r in recent_15m if not r["ok"]),
            },
            "keys": keys_out,
            "models": models_out,
            "machines": machines_out,
            "edges": {
                "key_to_model": [_fmt_edge(e) for e in km_edges.values()],
                "model_to_machine": [_fmt_edge(e) for e in mm_edges.values()],
            },
            "per_minute": buckets,
        }
