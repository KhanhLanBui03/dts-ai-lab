"""Lab 16: máy chủ của giao diện web DTS AI Studio, chỉ mở trong máy này (http://localhost:8100).

Trình duyệt chỉ nói chuyện với file này. Khóa gateway nằm ở đây, không gửi xuống trình duyệt.
"""
import asyncio
import base64
import ipaddress
import json
import os
import platform
import re
import secrets
import shutil
import socket
import sys
import time
import urllib.error
import uuid
from collections import OrderedDict
from pathlib import Path
from urllib.parse import quote

import httpx
import uvicorn
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import FileResponse, JSONResponse, StreamingResponse
from pydantic import BaseModel, Field

GOC = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(GOC), str(GOC / "agent"), str(GOC / "van-hanh")]
import bao_cao
import theo_doi
from agent_framework import Agent, Message
from agent_framework.openai import OpenAIChatCompletionClient
from tao_agent import huong_dan, tao_agent, tao_cong_cu

from chung import CHI_MUC, GATEWAY, KEY_AGENT, MCP_URL
from rag import lap_chi_muc, van_hanh

CONG = int(os.environ.get("STUDIO_PORT", "8100"))
STUDIO_HOST = os.environ.get("STUDIO_HOST", "127.0.0.1").strip()
MO_LAN = STUDIO_HOST not in ("127.0.0.1", "localhost")
STUDIO_PASSWORD = os.environ.get("STUDIO_PASSWORD", "").strip()
if MO_LAN and not STUDIO_PASSWORD:
    STUDIO_PASSWORD = secrets.token_urlsafe(8)
FOUNDRY_URL = os.environ.get("FOUNDRY_URL", "http://127.0.0.1:5273").rstrip("/")
QUAN_LY = os.environ.get("FOUNDRY_QUAN_LY", "http://127.0.0.1:5280").rstrip("/")
FOUNDRY_BIN = shutil.which("foundry") or "/opt/homebrew/bin/foundry"
CAU_HINH_STUDIO = GOC / ".run" / "studio-config.json"
TAI_LIEU_DIR = (GOC / "rag" / "tai-lieu").resolve()
TEN_MIEN = {f"localhost:{CONG}", f"127.0.0.1:{CONG}"}
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


def _host_hop_le(host_header: str) -> bool:
    if host_header in TEN_MIEN:
        return True
    if not MO_LAN:
        return False
    ten, _, cong = host_header.rpartition(":")
    if cong != str(CONG) or not ten:
        return False
    if re.fullmatch(r"[A-Za-z0-9-]+\.local", ten):
        return True
    try:
        ip = ipaddress.ip_address(ten)
        return ip.is_private or ip.is_loopback or ip.is_link_local or ip in ipaddress.ip_network("100.64.0.0/10")
    except ValueError:
        return False


def _kiem_tra_mat_khau(yeu_cau: Request) -> bool:
    if not STUDIO_PASSWORD:
        return True
    khach = yeu_cau.client.host if yeu_cau.client else ""
    if khach in ("127.0.0.1", "::1"):
        return True
    auth = yeu_cau.headers.get("authorization", "")
    if not auth.startswith("Basic "):
        return False
    try:
        giai = base64.b64decode(auth[6:]).decode("utf-8")
        _, _, mk = giai.partition(":")
        return secrets.compare_digest(mk, STUDIO_PASSWORD)
    except Exception:
        return False


def _ip_lan() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("192.168.1.1", 80))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"

FOUNDRY_CONFIG_KEYS = {"port", "cache-directory", "idle-timeout-minutes", "log-level"}
FOUNDRY_TASKS = {
    "chat-completion", "coding", "vision-language-chat",
    "embeddings", "text-ranking", "typed-decision", "automatic-speech-recognition",
}
FOUNDRY_DEVICES = {"", "cpu", "gpu", "npu"}


def _doc_studio_cfg() -> dict:
    if not CAU_HINH_STUDIO.exists():
        return {"models": {}, "agent_prompt": None}
    try:
        d = json.loads(CAU_HINH_STUDIO.read_text(encoding="utf-8"))
        return {"models": d.get("models") or {}, "agent_prompt": d.get("agent_prompt")}
    except Exception:
        return {"models": {}, "agent_prompt": None}


def _ghi_studio_cfg(cfg: dict):
    CAU_HINH_STUDIO.parent.mkdir(parents=True, exist_ok=True)
    tam = CAU_HINH_STUDIO.with_suffix(".tam.json")
    tam.write_text(json.dumps(cfg, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    tam.replace(CAU_HINH_STUDIO)


def _huong_dan_hien_tai() -> str:
    custom = _doc_studio_cfg().get("agent_prompt")
    return custom if isinstance(custom, str) and custom.strip() else huong_dan()


async def _chay_foundry(*args: str, timeout: float = 90) -> str:
    if not Path(FOUNDRY_BIN).exists():
        raise HTTPException(503, "Không tìm thấy lệnh 'foundry' trên máy này")
    try:
        p = await asyncio.create_subprocess_exec(
            FOUNDRY_BIN, *args,
            stdin=asyncio.subprocess.DEVNULL,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.STDOUT,
        )
        ra, _ = await asyncio.wait_for(p.communicate(), timeout=timeout)
    except asyncio.TimeoutError:
        try:
            p.kill()
        except Exception:
            pass
        raise HTTPException(504, "Lệnh Foundry Local chạy quá thời gian chờ")
    chu = ra.decode(errors="replace").strip()
    if p.returncode != 0:
        raise HTTPException(400, chu[-500:] or f"Lệnh foundry thất bại (mã {p.returncode})")
    return chu


def _parse_json_tail(text: str) -> dict | list:
    for line in reversed(text.splitlines()):
        s = line.strip()
        if s.startswith("{") or s.startswith("["):
            try:
                return json.loads(s)
            except json.JSONDecodeError:
                pass
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return {"raw": text}


@app.middleware("http")
async def chan_trang_la(yeu_cau: Request, tiep):
    """Chỉ nhận yêu cầu từ chính giao diện này, và yêu cầu mật khẩu khi truy cập từ mạng LAN."""
    if not _host_hop_le(yeu_cau.headers.get("host", "")):
        return JSONResponse({"loi": "Không được phép"}, 403)
    if MO_LAN and not _kiem_tra_mat_khau(yeu_cau):
        return JSONResponse({"loi": "Cần đăng nhập"}, 401, headers={"WWW-Authenticate": 'Basic realm="DTS Foundry Studio"'})
    if yeu_cau.method != "GET" and yeu_cau.headers.get("x-dts") != "1":
        return JSONResponse({"loi": "Không được phép"}, 403)
    tra = await tiep(yeu_cau)
    tra.headers["Content-Security-Policy"] = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'"
    tra.headers["Cache-Control"] = "no-store"
    return tra


@app.exception_handler(HTTPException)
async def bao_loi(_, e: HTTPException):
    return JSONResponse({"loi": e.detail}, e.status_code)


@app.exception_handler(Exception)
async def bao_loi_khac(_, e: Exception):
    return JSONResponse({"loi": f"{type(e).__name__}: {e}"[:400]}, 500)


# ---------- Trang tĩnh ----------
@app.get("/")
async def trang():
    return FileResponse(GOC / "giao-dien" / "web" / "index.html")


@app.get("/web/{ten}")
async def tinh(ten: str):
    if ten not in {"app.js", "style.css"}:
        raise HTTPException(404, "Không có file này")
    return FileResponse(GOC / "giao-dien" / "web" / ten)


# ---------- Tổng quan, hệ thống, giám sát, đánh giá ----------
def _ram_gb() -> float | None:
    try:
        return round(os.sysconf("SC_PAGE_SIZE") * os.sysconf("SC_PHYS_PAGES") / (1024**3), 1)
    except (ValueError, OSError, AttributeError):
        return None


@app.get("/api/he-thong")
def he_thong():
    return {
        "he_dieu_hanh": f"{platform.system()} {platform.release()}",
        "kien_truc": platform.machine(),
        "cpu": os.cpu_count(),
        "ram_gb": _ram_gb(),
        "lm_studio": lm_studio(),
        "foundry_url": FOUNDRY_URL,
        "gateway_url": GATEWAY,
        "mcp_url": MCP_URL,
        "che_do_ket_noi": "gateway" if KEY_AGENT else "foundry-direct",
        "chi_muc_san_sang": CHI_MUC.exists(),
    }


@app.get("/api/giam-sat")
def giam_sat():
    try:
        return bao_cao.so_lieu()
    except urllib.error.HTTPError as e:
        raise HTTPException(502, f"Gateway trả lỗi HTTP {e.code}. Kiểm tra lại khóa quản trị trong .env")
    except OSError:  # gateway khởi động lại sau khi đổi model
        raise HTTPException(503, "Gateway đang khởi động, đợi khoảng một phút rồi tải lại trang")


@app.get("/api/danh-gia")
def danh_gia():
    ds = []
    for f in sorted((GOC / "kiem-thu").glob("bao-cao-*.md"), reverse=True)[:20]:
        dong = f.read_text(encoding="utf-8").splitlines()
        bang = [[o.strip() for o in d.strip("|").split("|")] for d in dong if d.startswith("| ")][2:]
        ds.append({"ten": f.stem, "ngay": dong[0].rpartition(" - ")[2],
                   "muc": [{"ten": b[0], "dat": b[1] == "Đạt", "giay": b[2], "chi_tiet": b[3]} for b in bang if len(b) >= 4]})
    return ds


# ---------- Model ----------
async def goi_quan_ly(cach: str, duong: str, cho: float = 30) -> dict:
    try:
        async with httpx.AsyncClient(timeout=cho, trust_env=False) as c:
            r = await c.request(cach, QUAN_LY + duong)
    except httpx.ConnectError:
        raise HTTPException(503, "Foundry Local chưa bật, hoặc đang chạy bản cũ. Chạy: ./lab.sh tat rồi ./lab.sh 16")
    except httpx.TimeoutException:
        raise HTTPException(504, "Foundry Local chưa trả lời kịp, bấm tải lại sau ít phút")
    if r.status_code != 200:
        raise HTTPException(r.status_code, r.json().get("loi", "Lỗi không rõ"))
    return r.json()


def lm_studio() -> str:
    f = GOC / ".lm-studio"
    return f.read_text().strip() if f.exists() else ""


@app.get("/api/models")
async def models():
    d = await goi_quan_ly("GET", "/models")
    profs = _doc_studio_cfg()["models"]
    for m in d.get("models") or []:
        if m["id"] in profs:
            m["hoSo"] = profs[m["id"]]
    return d | {"lmStudio": lm_studio()}


class YeuCauDangKyModel(BaseModel):
    duong_dan: str = Field(min_length=1, max_length=600)
    model_id: str = Field(min_length=3, max_length=140)
    task: str = "chat-completion"
    ten_hien_thi: str = Field("", max_length=140)
    thiet_bi: str = ""
    ngu_canh: int | None = Field(None, ge=512, le=2000000)
    ho_tro_cong_cu: bool = False
    ho_tro_suy_nghi: bool = False


class YeuCauHoSoModel(BaseModel):
    id: str = Field(min_length=1, max_length=200)
    ten_hien_thi: str = Field("", max_length=140)
    huong_dan: str = Field("", max_length=4000)
    nhiet_do: float | None = Field(None, ge=0, le=2)
    toi_da: int | None = Field(None, ge=16, le=4096)
    tat_suy_nghi: bool | None = None


class YeuCauXoaModel(BaseModel):
    id: str = Field(min_length=1, max_length=200)


class YeuCauFoundryConfig(BaseModel):
    key: str
    value: str | None = None
    reset: bool = False


@app.post("/api/models/dang-ky")
async def dang_ky_model(y: YeuCauDangKyModel):
    if not re.fullmatch(r"[A-Za-z0-9._-]+:[A-Za-z0-9._-]+", y.model_id.strip()):
        raise HTTPException(400, "model_id phải theo dạng <ten>:<phien-ban>, ví dụ: my-model:1")
    if y.task not in FOUNDRY_TASKS:
        raise HTTPException(400, "Loại tác vụ không hợp lệ")
    if y.thiet_bi not in FOUNDRY_DEVICES:
        raise HTTPException(400, "Thiết bị phải là gpu, cpu hoặc npu")
    p = Path(y.duong_dan.strip()).expanduser()
    if not p.is_dir():
        raise HTTPException(400, f"Không tìm thấy thư mục: {p}")
    if not (p / "genai_config.json").is_file():
        raise HTTPException(400, f"Thư mục không chứa file genai_config.json (yêu cầu định dạng ONNX Runtime GenAI): {p}")
    args = ["model", "register", str(p), y.model_id.strip(), "--task", y.task, "-o", "json"]
    if y.ten_hien_thi.strip():
        args += ["--display-name", y.ten_hien_thi.strip()]
    if y.thiet_bi:
        args += ["--device", y.thiet_bi]
    if y.ngu_canh:
        args += ["--context-length", str(y.ngu_canh)]
    if y.ho_tro_cong_cu:
        args.append("--supports-tool-calling")
    if y.ho_tro_suy_nghi:
        args.append("--supports-reasoning")
    ra = await _chay_foundry(*args, timeout=60)
    return {"ok": True, "ket_qua": _parse_json_tail(ra)}


@app.post("/api/models/xoa-cache")
async def xoa_cache_model(y: YeuCauXoaModel):
    # Nếu model đang nạp RAM (và không phải đang phục vụ DTS), thử gỡ trước
    try:
        d = await goi_quan_ly("GET", "/models", 10)
        if y.id in (d.get("dangDung") or []):
            raise HTTPException(409, "Model này đang phục vụ DTS, hãy chuyển sang model khác trước khi xóa khỏi đĩa")
        m = next((x for x in d.get("models") or [] if x["id"] == y.id), None)
        if m and m.get("dangNap"):
            await goi_quan_ly("POST", f"/models/{quote(y.id, safe='')}/go", 60)
    except HTTPException as e:
        if e.status_code == 409:
            raise
    ra = await _chay_foundry("cache", "remove", y.id, "--force", "-o", "json", timeout=60)
    return {"ok": True, "ket_qua": _parse_json_tail(ra)}


@app.post("/api/models/go-dang-ky")
async def go_dang_ky_model(y: YeuCauXoaModel):
    try:
        d = await goi_quan_ly("GET", "/models", 10)
        if y.id in (d.get("dangDung") or []):
            raise HTTPException(409, "Model này đang phục vụ DTS, hãy chuyển sang model khác trước")
    except HTTPException as e:
        if e.status_code == 409:
            raise
    ra = await _chay_foundry("model", "unregister", y.id, "--yes", "-o", "json", timeout=60)
    return {"ok": True, "ket_qua": _parse_json_tail(ra)}


@app.post("/api/models/ho-so")
async def luu_ho_so_model(y: YeuCauHoSoModel):
    cfg = _doc_studio_cfg()
    hs = {
        k: v for k, v in {
            "ten_hien_thi": y.ten_hien_thi.strip(),
            "huong_dan": y.huong_dan.strip(),
            "nhiet_do": y.nhiet_do,
            "toi_da": y.toi_da,
            "tat_suy_nghi": y.tat_suy_nghi,
        }.items() if v not in ("", None)
    }
    if hs:
        cfg["models"][y.id] = hs
    else:
        cfg["models"].pop(y.id, None)
    _ghi_studio_cfg(cfg)
    return {"ok": True, "hoSo": cfg["models"].get(y.id)}


@app.get("/api/foundry/config")
async def xem_foundry_config():
    ra = await _chay_foundry("config", "show", "-o", "json", timeout=20)
    return _parse_json_tail(ra)


@app.post("/api/foundry/config")
async def sua_foundry_config(y: YeuCauFoundryConfig):
    if y.key not in FOUNDRY_CONFIG_KEYS:
        raise HTTPException(400, f"Khóa cấu hình không hợp lệ: {y.key}")
    if y.reset:
        await _chay_foundry("config", "reset", y.key, timeout=20)
    else:
        val = (y.value or "").strip()
        if not val:
            raise HTTPException(400, "Giá trị không được để trống")
        await _chay_foundry("config", "set", y.key, val, timeout=20)
    ra = await _chay_foundry("config", "show", "-o", "json", timeout=20)
    return {"ok": True, "config": _parse_json_tail(ra)}


async def _foundry_chat_model() -> str:
    """Tìm model chat đang hoạt động trên Foundry Local (5280 -> fallback 5273)."""
    try:
        d = await goi_quan_ly("GET", "/models", 10)
        dang = set(d.get("dangDung") or [])
        models = d.get("models") or []
        for m in models:
            if m["id"] in dang and m.get("congCu"):
                return m["id"]
        for m in models:
            if m["id"] in dang and "embed" not in (m.get("viec") or "").lower():
                return m["id"]
        for m in models:
            if m.get("dangNap") and "embed" not in (m.get("viec") or "").lower():
                return m["id"]
    except HTTPException:
        pass
    try:
        async with httpx.AsyncClient(timeout=10, trust_env=False) as c:
            r = await c.get(f"{FOUNDRY_URL}/v1/models")
            if r.status_code == 200:
                for m in r.json().get("data", []):
                    if "embed" not in m["id"].lower():
                        return m["id"]
    except httpx.HTTPError:
        pass
    raise HTTPException(503, "Không tìm thấy model chat đang nạp trên Foundry Local (127.0.0.1:5273)")


@app.post("/api/models/{lenh}")
async def lenh_model(lenh: str, yeu_cau: Request):
    if lenh not in {"tai", "nap", "go", "dung-cho-dts"}:
        raise HTTPException(404, "Không có lệnh này")
    if lenh == "dung-cho-dts" and lm_studio():
        raise HTTPException(409, "DTS đang dùng model của LM Studio. Chạy ./lab.sh dung-foundry trước")
    ma = (await yeu_cau.json())["id"]
    await goi_quan_ly("POST", f"/models/{quote(ma, safe='')}/{lenh}", 600)
    if lenh == "dung-cho-dts" and (GOC / ".env").exists():
        # Gateway vẫn giữ tên dts-chat, chỉ đổi model phía sau
        p = await asyncio.create_subprocess_exec("./lab.sh", "bat", cwd=GOC, stdin=asyncio.subprocess.DEVNULL,
                                                 stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.STDOUT)
        ra, _ = await p.communicate()
        if p.returncode:
            raise HTTPException(500, "Đã đổi model nhưng gateway chưa nhận: " + ra.decode()[-300:])
    return {"ok": True}


# ---------- Playground ----------
class YeuCauChat(BaseModel):
    tin: list[dict[str, str]] = Field(min_length=1, max_length=100)
    huong_dan: str = ""
    nhiet_do: float = Field(0.3, ge=0, le=2)
    toi_da: int = Field(600, ge=16, le=4096)
    model: str = ""


@app.post("/api/chat")
async def chat(y: YeuCauChat):
    tin = [{"role": t["role"], "content": t["content"]} for t in y.tin if t.get("role") in ("user", "assistant")]
    if y.huong_dan.strip():
        tin.insert(0, {"role": "system", "content": y.huong_dan})

    truc_tiep = bool(y.model.strip()) or not KEY_AGENT
    if truc_tiep:
        ten_model = y.model.strip() or await _foundry_chat_model()
        url = f"{FOUNDRY_URL}/v1/chat/completions"
        headers = {"Authorization": "Bearer khong-can"}
    else:
        ten_model = "dts-chat"
        url = f"{GATEWAY}/v1/chat/completions"
        headers = {"Authorization": f"Bearer {KEY_AGENT}"}

    than = {"model": ten_model, "messages": tin, "temperature": y.nhiet_do, "max_tokens": y.toi_da,
            "stream": True, "stream_options": {"include_usage": True}}
    hs = _doc_studio_cfg()["models"].get(ten_model, {})
    tat_sn = hs.get("tat_suy_nghi")
    if truc_tiep and (tat_sn is True or (tat_sn is None and "qwen3.5" in ten_model.lower())):
        than["chat_template_kwargs"] = {"enable_thinking": False}

    async def chay():
        t0, dau, token = time.monotonic(), None, None
        try:
            async with httpx.AsyncClient(timeout=300, trust_env=False) as c:
                async with c.stream("POST", url, json=than, headers=headers) as r:
                    if r.status_code != 200:
                        await r.aread()
                        nguon = "Foundry Local" if truc_tiep else "Gateway"
                        yield json.dumps({"loi": f"{nguon} trả lỗi {r.status_code}: {r.text[:300]}"}) + "\n"
                        return
                    async for d in r.aiter_lines():
                        if not d.startswith("data: ") or d == "data: [DONE]":
                            continue
                        g = json.loads(d[6:])
                        token = (g.get("usage") or {}).get("completion_tokens") or token
                        chu = g["choices"][0]["delta"].get("content") if g.get("choices") else None
                        if chu:
                            dau = dau or time.monotonic()
                            yield json.dumps({"chu": chu}) + "\n"
            het = time.monotonic()
            yield json.dumps({"xong": {"giay": round(het - t0, 1), "chu_dau": round((dau or het) - t0, 1), "token": token,
                                       "toc_do": round(token / (het - dau), 1) if token and dau and het - dau > 0.5 else None}}) + "\n"
        except httpx.HTTPError as e:
            nguon = "Foundry Local (5273)" if truc_tiep else "Gateway (4000)"
            yield json.dumps({"loi": f"Không gọi được {nguon} ({type(e).__name__})."}) + "\n"

    return StreamingResponse(chay(), media_type="application/x-ndjson")


# ---------- Agent ----------
class YeuCauAgent(BaseModel):
    phien: str = ""
    cau: str = Field("", max_length=4000)
    dong_y: dict[str, bool] | None = None


phien_agent: OrderedDict[str, dict] = OrderedDict()  # giữ trong bộ nhớ, tắt giao diện là mất


def cac_buoc(tin, da_goi: dict) -> list[dict]:
    """Ghép mỗi lần gọi công cụ với kết quả. da_goi giữ lời gọi của lượt trước, vì sau khi duyệt chỉ có kết quả."""
    buoc = {}
    for m in tin:
        for c in m.contents:
            if c.type == "function_call":
                da_goi[c.call_id] = {"ten": c.name, "tham_so": c.arguments, "ket_qua": None}
                buoc[c.call_id] = da_goi[c.call_id]
            elif c.type == "function_result" and c.call_id in da_goi:
                buoc[c.call_id] = da_goi[c.call_id]
                buoc[c.call_id]["ket_qua"] = str(c.result)[:3000]
    return list(buoc.values())


async def _tao_agent_phu_hop(cc) -> Agent:
    hd = _huong_dan_hien_tai()
    if KEY_AGENT:
        a = tao_agent(cc)
        if hd != huong_dan():
            return Agent(
                client=OpenAIChatCompletionClient(model="dts-chat", base_url=f"{GATEWAY}/v1", api_key=KEY_AGENT),
                name="TroLyDTS", description="Trợ lý nhân sự và CNTT của DTS",
                instructions=hd, tools=[cc], default_options={"temperature": 0, "max_tokens": 600})
        return a
    ten_model = await _foundry_chat_model()
    return Agent(
        client=OpenAIChatCompletionClient(model=ten_model, base_url=f"{FOUNDRY_URL}/v1", api_key="khong-can"),
        name="TroLyDTS", description="Trợ lý nhân sự và CNTT của DTS",
        instructions=hd, tools=[cc],
        default_options={"temperature": 0, "max_tokens": 600})


class YeuCauPromptAgent(BaseModel):
    huong_dan: str = Field("", max_length=6000)
    mac_dinh: bool = False


@app.post("/api/agent/prompt")
async def sua_prompt_agent(y: YeuCauPromptAgent):
    cfg = _doc_studio_cfg()
    if y.mac_dinh or not y.huong_dan.strip():
        cfg["agent_prompt"] = None
    else:
        cfg["agent_prompt"] = y.huong_dan.strip()
    _ghi_studio_cfg(cfg)
    phien_agent.clear()
    return {"ok": True, "huong_dan": _huong_dan_hien_tai(), "tuy_chinh": bool(cfg["agent_prompt"])}


@app.get("/api/agent")
async def thong_tin_agent():
    async with tao_cong_cu() as cc:
        ds = [{"ten": f.name, "mo_ta": f.description, "can_duyet": f.name == "tao_don_nghi" or f.name not in
               {"tra_nhan_vien", "tra_ticket", "tim_quy_dinh"}} for f in cc.functions]
    ten_model = "dts-chat" if KEY_AGENT else await _foundry_chat_model()
    return {"ten": "TroLyDTS", "model": ten_model, "huong_dan": _huong_dan_hien_tai(),
            "tuy_chinh": bool(_doc_studio_cfg().get("agent_prompt")), "cong_cu": ds}


@app.post("/api/agent")
async def hoi_agent(y: YeuCauAgent):
    t0 = time.monotonic()
    async with tao_cong_cu() as cc:
        agent = await _tao_agent_phu_hop(cc)
        ma = y.phien if y.phien in phien_agent else uuid.uuid4().hex
        p = phien_agent.setdefault(ma, {"phien": agent.create_session(), "cho": {}, "da_goi": {}, "khoa": asyncio.Lock()})
        phien_agent.move_to_end(ma)
        while len(phien_agent) > 50:
            phien_agent.popitem(last=False)
        async with p["khoa"]:
            if y.dong_y is not None:
                if not p["cho"] or set(y.dong_y) != set(p["cho"]):
                    raise HTTPException(409, "Yêu cầu duyệt này không còn hiệu lực, hãy hỏi lại")
                vao = Message("user", [c.to_function_approval_response(y.dong_y[k]) for k, c in p["cho"].items()])
            else:
                if p["cho"]:
                    raise HTTPException(409, "Hãy đồng ý hoặc từ chối yêu cầu đang chờ trước")
                if not y.cau.strip():
                    raise HTTPException(400, "Chưa có câu hỏi")
                vao = y.cau
            cho_cu = p["cho"]
            kq = await agent.run(vao, session=p["phien"])
            p["cho"] = {uuid.uuid4().hex: c for c in kq.user_input_requests}
            if not p["cho"] and y.dong_y is not None:
                _ = cho_cu
            return {"phien": ma, "tra_loi": "" if p["cho"] else kq.text, "buoc": cac_buoc(kq.messages, p["da_goi"]),
                    "cho_duyet": [{"ma": k, "ten": c.function_call.name, "tham_so": c.function_call.arguments} for k, c in p["cho"].items()],
                    "giay": round(time.monotonic() - t0, 1)}


# ---------- Kiến thức (RAG) ----------
cho_duyet_rag: dict = {}
khoa_rag = asyncio.Lock()


@app.get("/api/kien-thuc")
def kien_thuc():
    phien_ban = sorted((f.stem for f in van_hanh.PHIEN_BAN.glob("*.npz")), reverse=True)
    tep: dict[str, list] = {}
    if CHI_MUC.exists():
        kho = van_hanh.doc_chi_muc()
        for n, d in zip(map(str, kho["nguon"]), map(str, kho["doan"])):
            f, _, muc = n.partition(" > ")
            tep.setdefault(f, []).append({"muc": muc, "noi_dung": d.partition(": ")[2]})
        return {"tep": [{"ten": t, "doan": d} for t, d in tep.items()], "phien_ban": phien_ban, "chua_lap_chi_muc": False}
    doan, nguon = lap_chi_muc.cat_doan()
    for n, d in zip(nguon, doan):
        f, _, muc = n.partition(" > ")
        tep.setdefault(f, []).append({"muc": muc, "noi_dung": d.partition(": ")[2]})
    return {"tep": [{"ten": t, "doan": d} for t, d in tep.items()], "phien_ban": phien_ban, "chua_lap_chi_muc": True}


@app.post("/api/kien-thuc/kiem-tra")
async def kiem_tra_rag():
    async with khoa_rag:
        cho_duyet_rag.clear()
        kq = await asyncio.to_thread(van_hanh.so_sanh)
        if not kq:
            return {"doi": False}
        if kq["dat"]:
            cho_duyet_rag.update(ma=uuid.uuid4().hex, kq=kq)
        return {"doi": True, "ma": cho_duyet_rag.get("ma")} | {k: v for k, v in kq.items() if k not in ("cu", "moi")}


@app.post("/api/kien-thuc/dua-vao-dung")
async def duyet_rag(yeu_cau: Request):
    async with khoa_rag:
        if not cho_duyet_rag or (await yeu_cau.json()).get("ma") != cho_duyet_rag["ma"]:
            raise HTTPException(409, "Bản này không còn hiệu lực, hãy kiểm tra lại")
        ten = await asyncio.to_thread(van_hanh.dua_vao_dung, cho_duyet_rag["kq"])
        cho_duyet_rag.clear()
        return {"ban_cu": ten}


@app.post("/api/kien-thuc/lui")
async def lui_rag():
    async with khoa_rag:
        cho_duyet_rag.clear()
        ten = await asyncio.to_thread(van_hanh.lui_mot_ban)
        if not ten:
            raise HTTPException(409, "Chưa có phiên bản cũ")
        return {"ban": ten}


def _tep_tai_lieu(ten: str) -> Path:
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{0,80}\.md", ten):
        raise HTTPException(400, "Tên file chỉ dùng chữ không dấu, số, dấu gạch ngang và kết thúc bằng .md")
    p = (TAI_LIEU_DIR / ten).resolve()
    if p.parent != TAI_LIEU_DIR:
        raise HTTPException(403, "Đường dẫn không hợp lệ")
    return p


class YeuCauTaiLieu(BaseModel):
    ten: str = Field(min_length=4, max_length=85)
    noi_dung: str = Field(min_length=1, max_length=100000)


@app.get("/api/kien-thuc/tep")
def ds_tep_tai_lieu():
    TAI_LIEU_DIR.mkdir(parents=True, exist_ok=True)
    return {"tep": [{"ten": f.name, "noi_dung": f.read_text(encoding="utf-8")}
                    for f in sorted(TAI_LIEU_DIR.glob("*.md"))]}


@app.post("/api/kien-thuc/tep")
def luu_tep_tai_lieu(y: YeuCauTaiLieu):
    p = _tep_tai_lieu(y.ten.strip())
    if "\n## " not in ("\n" + y.noi_dung):
        raise HTTPException(400, "Tài liệu cần ít nhất một mục bắt đầu bằng '## ' để RAG lập chỉ mục")
    TAI_LIEU_DIR.mkdir(parents=True, exist_ok=True)
    p.write_text(y.noi_dung.rstrip() + "\n", encoding="utf-8")
    return {"ok": True, "ten": p.name}


@app.post("/api/kien-thuc/tep/xoa")
async def xoa_tep_tai_lieu(yeu_cau: Request):
    ten = str((await yeu_cau.json()).get("ten", "")).strip()
    p = _tep_tai_lieu(ten)
    if not p.exists():
        raise HTTPException(404, "Không thấy file này")
    p.unlink()
    return {"ok": True, "ten": ten}


if __name__ == "__main__":
    try:
        theo_doi.bat("agent-framework")
    except Exception:
        pass
    print(f"DTS Foundry Studio (local): http://localhost:{CONG}")
    if MO_LAN:
        print(f"DTS Foundry Studio (LAN)  : http://{_ip_lan()}:{CONG}  hoặc  http://{socket.gethostname()}:{CONG}")
        print(f"Đăng nhập từ máy khác     : user = dts | password = {STUDIO_PASSWORD}")
    uvicorn.run(app, host=STUDIO_HOST, port=CONG, log_level="warning")
