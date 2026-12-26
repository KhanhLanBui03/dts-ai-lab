"""Lab 16: máy chủ của giao diện web DTS AI Studio, chỉ mở trong máy này (http://localhost:8100).

Trình duyệt chỉ nói chuyện với file này. Khóa gateway nằm ở đây, không gửi xuống trình duyệt.
"""
import asyncio
import base64
import datetime as dt
import hashlib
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
sys.path[:0] = [str(GOC), str(GOC / "agent"), str(GOC / "van-hanh"), str(GOC / "giao-dien")]
import bao_cao
import theo_doi
from router import RouterEngine
from agent_framework import Agent, Message
from agent_framework.openai import OpenAIChatCompletionClient
from tao_agent import huong_dan, tao_agent, tao_cong_cu

from chung import CHI_MUC, GATEWAY, KEY_AGENT, MCP_URL
from rag import lap_chi_muc, van_hanh

CONG = int(os.environ.get("STUDIO_PORT", "8100"))
STUDIO_HOST = os.environ.get("STUDIO_HOST", "127.0.0.1").strip()
MO_LAN = STUDIO_HOST not in ("127.0.0.1", "localhost")
STUDIO_NO_AUTH = os.environ.get("STUDIO_NO_AUTH", "0") == "1"
ADMIN_USER = "admin"
ADMIN_DEFAULT_PASSWORD = os.environ.get("STUDIO_PASSWORD", "").strip() or os.environ.get("STUDIO_ADMIN_PASSWORD", "").strip() or "Ailocal@2026"
COOKIE_NAME = "noventiq_session"
SESSION_TTL = 24 * 3600
phien_dang_nhap: dict[str, dict] = {}
FOUNDRY_URL = os.environ.get("FOUNDRY_URL", "http://127.0.0.1:5273").rstrip("/")
QUAN_LY = os.environ.get("FOUNDRY_QUAN_LY", "http://127.0.0.1:5280").rstrip("/")
FOUNDRY_BIN = shutil.which("foundry") or "/opt/homebrew/bin/foundry"
CAU_HINH_STUDIO = GOC / ".run" / "studio-config.json"
TEP_NGUOI_DUNG = GOC / ".run" / "users.json"
TAI_LIEU_DIR = (GOC / "rag" / "tai-lieu").resolve()
TEN_MIEN = {f"localhost:{CONG}", f"127.0.0.1:{CONG}"}
router_engine = RouterEngine(GOC / ".run", foundry_url=FOUNDRY_URL)
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)

VAI_TRO = {"admin", "operator", "viewer"}
QUYEN_THEO_VAI_TRO = {
    "admin": ["users.manage", "foundry.admin", "models.manage", "agent.prompt", "rag.write", "rag.delete", "chat.use"],
    "operator": ["models.manage", "rag.write", "chat.use"],
    "viewer": ["chat.use"],
}


def _bam_mat_khau(mat_khau: str, muoi: str | None = None) -> tuple[str, str]:
    s = muoi or secrets.token_hex(16)
    dk = hashlib.pbkdf2_hmac("sha256", mat_khau.encode("utf-8"), bytes.fromhex(s), 200_000).hex()
    return s, dk


def _kiem_tra_hash(mat_khau: str, muoi: str, bam: str) -> bool:
    _, thu = _bam_mat_khau(mat_khau, muoi)
    return secrets.compare_digest(thu, bam)


def _doc_nguoi_dung() -> dict[str, dict]:
    ds: dict[str, dict] = {}
    if TEP_NGUOI_DUNG.exists():
        try:
            raw = json.loads(TEP_NGUOI_DUNG.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                ds = raw
        except Exception:
            ds = {}
    if ADMIN_USER not in ds:
        muoi, bam = _bam_mat_khau(ADMIN_DEFAULT_PASSWORD)
        ds[ADMIN_USER] = {
            "username": ADMIN_USER,
            "ten": "Admin chính",
            "role": "admin",
            "active": True,
            "root": True,
            "salt": muoi,
            "hash": bam,
            "ngay_tao": dt.datetime.now().strftime("%Y-%m-%d %H:%M"),
        }
        _ghi_nguoi_dung(ds)
    return ds


def _ghi_nguoi_dung(ds: dict[str, dict]):
    TEP_NGUOI_DUNG.parent.mkdir(parents=True, exist_ok=True)
    tam = TEP_NGUOI_DUNG.with_suffix(".tam.json")
    with open(os.open(tam, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w", encoding="utf-8") as f:
        json.dump(ds, f, ensure_ascii=False, indent=2)
        f.write("\n")
    tam.replace(TEP_NGUOI_DUNG)


def _thong_tin_cong_khai(u: dict) -> dict:
    return {
        "username": u["username"],
        "ten": u.get("ten") or u["username"],
        "role": u.get("role", "viewer"),
        "active": bool(u.get("active", True)),
        "root": bool(u.get("root", False)),
        "ngay_tao": u.get("ngay_tao", ""),
        "quyen": QUYEN_THEO_VAI_TRO.get(u.get("role", "viewer"), []),
    }


def _xoa_phien_user(username: str):
    for k in [k for k, v in phien_dang_nhap.items() if v.get("username") == username]:
        phien_dang_nhap.pop(k, None)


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


def _user_hien_tai(yeu_cau: Request) -> dict | None:
    ds = _doc_nguoi_dung()
    if STUDIO_NO_AUTH:
        return _thong_tin_cong_khai(ds[ADMIN_USER])
    tok = yeu_cau.cookies.get(COOKIE_NAME, "")
    if tok and tok in phien_dang_nhap:
        info = phien_dang_nhap[tok]
        if info["exp"] > time.time():
            u = ds.get(info["username"])
            if u and u.get("active", True):
                return _thong_tin_cong_khai(u)
        phien_dang_nhap.pop(tok, None)
    auth = yeu_cau.headers.get("authorization", "")
    if auth.startswith("Basic "):
        try:
            giai = base64.b64decode(auth[6:]).decode("utf-8")
            ten_u, _, mk = giai.partition(":")
            u = ds.get(ten_u.strip().lower())
            if u and u.get("active", True) and _kiem_tra_hash(mk, u["salt"], u["hash"]):
                return _thong_tin_cong_khai(u)
        except Exception:
            pass
    return None


def _can_quyen(duong: str, method: str) -> set[str] | None:
    """Trả về tập vai trò được phép gọi endpoint, hoặc None nếu mọi user đã đăng nhập đều được phép."""
    if duong.startswith("/api/users") or duong == "/api/router/audit":
        return {"admin"}
    if duong in {
        "/api/models/dang-ky", "/api/models/xoa-cache", "/api/models/go-dang-ky",
        "/api/foundry/config", "/api/agent/prompt", "/api/kien-thuc/tep/xoa",
        "/api/router/machines", "/api/router/machines/xoa",
        "/api/router/rules", "/api/router/rules/xoa",
        "/api/router/keys", "/api/router/keys/trang-thai", "/api/router/keys/xoa",
    } and method != "GET":
        return {"admin"}
    if duong in {"/api/router/machines/probe", "/api/router/benchmarks"} and method != "GET":
        return {"admin", "operator"}
    if method != "GET" and (duong.startswith("/api/models/") or duong.startswith("/api/kien-thuc/")):
        return {"admin", "operator"}
    return None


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


AUTH_CONG_KHAI = {"/api/auth/me", "/api/auth/login", "/api/auth/logout"}


@app.middleware("http")
async def chan_trang_la(yeu_cau: Request, tiep):
    """Chỉ nhận yêu cầu từ chính giao diện này, bảo vệ bằng phiên đăng nhập và phân quyền RBAC."""
    duong = yeu_cau.url.path
    if duong.startswith("/v1/"):
        return await tiep(yeu_cau)
    if not _host_hop_le(yeu_cau.headers.get("host", "")):
        return JSONResponse({"loi": "Không được phép"}, 403)
    if yeu_cau.method != "GET" and yeu_cau.headers.get("x-dts") != "1":
        return JSONResponse({"loi": "Không được phép"}, 403)
    if duong.startswith("/api/") and duong not in AUTH_CONG_KHAI:
        u = _user_hien_tai(yeu_cau)
        if not u:
            return JSONResponse({"loi": "Vui lòng đăng nhập để tiếp tục", "can_dang_nhap": True}, 401)
        can = _can_quyen(duong, yeu_cau.method)
        if can and u["role"] not in can:
            return JSONResponse({"loi": "Bạn không có quyền thực hiện thao tác này"}, 403)
    tra = await tiep(yeu_cau)
    tra.headers["Content-Security-Policy"] = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'"
    tra.headers["Cache-Control"] = "no-store"
    return tra


class YeuCauDangNhap(BaseModel):
    username: str = Field(min_length=1, max_length=80)
    password: str = Field(min_length=1, max_length=200)


class YeuCauDoiMatKhau(BaseModel):
    mat_khau_cu: str = Field(min_length=1, max_length=200)
    mat_khau_moi: str = Field(min_length=6, max_length=200)


class YeuCauTaoUser(BaseModel):
    username: str = Field(min_length=2, max_length=40)
    ten: str = Field("", max_length=80)
    password: str = Field(min_length=6, max_length=200)
    role: str = "viewer"


class YeuCauSuaUser(BaseModel):
    username: str = Field(min_length=2, max_length=40)
    ten: str | None = Field(None, max_length=80)
    role: str | None = None
    active: bool | None = None
    password: str = Field("", max_length=200)


@app.get("/api/auth/me")
def auth_me(yeu_cau: Request):
    u = _user_hien_tai(yeu_cau)
    if not u:
        return {"da_dang_nhap": False, "user": None, "bat_buoc": not STUDIO_NO_AUTH}
    return {"da_dang_nhap": True, "user": u, "bat_buoc": not STUDIO_NO_AUTH}


@app.post("/api/auth/login")
def auth_login(y: YeuCauDangNhap):
    ds = _doc_nguoi_dung()
    if STUDIO_NO_AUTH:
        return {"ok": True, "user": _thong_tin_cong_khai(ds[ADMIN_USER])}
    uname = y.username.strip().lower()
    u = ds.get(uname)
    if not u or not _kiem_tra_hash(y.password, u["salt"], u["hash"]):
        raise HTTPException(401, "Sai tên đăng nhập hoặc mật khẩu")
    if not u.get("active", True):
        raise HTTPException(403, "Tài khoản này đang bị khóa. Liên hệ Admin.")
    tok = secrets.token_urlsafe(32)
    phien_dang_nhap[tok] = {"username": uname, "exp": time.time() + SESSION_TTL}
    now = time.time()
    for k in [k for k, v in phien_dang_nhap.items() if v["exp"] <= now]:
        phien_dang_nhap.pop(k, None)
    res = JSONResponse({"ok": True, "user": _thong_tin_cong_khai(u)})
    res.set_cookie(COOKIE_NAME, tok, max_age=SESSION_TTL, httponly=True, samesite="lax", path="/")
    router_engine.log_audit(uname, "auth.login", uname, f"role={u.get('role')}")
    return res


@app.post("/api/auth/logout")
def auth_logout(yeu_cau: Request):
    u = _user_hien_tai(yeu_cau)
    tok = yeu_cau.cookies.get(COOKIE_NAME, "")
    phien_dang_nhap.pop(tok, None)
    if u:
        router_engine.log_audit(u["username"], "auth.logout", u["username"])
    res = JSONResponse({"ok": True})
    res.delete_cookie(COOKIE_NAME, path="/")
    return res


@app.post("/api/auth/doi-mat-khau")
def auth_doi_mat_khau(y: YeuCauDoiMatKhau, yeu_cau: Request):
    cur = _user_hien_tai(yeu_cau)
    if not cur:
        raise HTTPException(401, "Chưa đăng nhập")
    ds = _doc_nguoi_dung()
    u = ds[cur["username"]]
    if not _kiem_tra_hash(y.mat_khau_cu, u["salt"], u["hash"]):
        raise HTTPException(400, "Mật khẩu hiện tại không đúng")
    u["salt"], u["hash"] = _bam_mat_khau(y.mat_khau_moi)
    _ghi_nguoi_dung(ds)
    return {"ok": True}


@app.get("/api/users")
def ds_nguoi_dung():
    ds = _doc_nguoi_dung()
    thu_tu = {"admin": 0, "operator": 1, "viewer": 2}
    users = sorted((_thong_tin_cong_khai(u) for u in ds.values()),
                   key=lambda x: (not x["root"], thu_tu.get(x["role"], 9), x["username"]))
    return {"users": users, "roles": ["admin", "operator", "viewer"]}


@app.post("/api/users")
def tao_nguoi_dung(y: YeuCauTaoUser):
    uname = y.username.strip().lower()
    if not re.fullmatch(r"[a-z][a-z0-9._-]{1,39}", uname):
        raise HTTPException(400, "Tên đăng nhập chỉ dùng chữ thường không dấu, số, . _ - (bắt đầu bằng chữ cái)")
    if y.role not in VAI_TRO:
        raise HTTPException(400, "Vai trò phải là admin, operator hoặc viewer")
    ds = _doc_nguoi_dung()
    if uname in ds:
        raise HTTPException(409, f"Tài khoản '{uname}' đã tồn tại")
    muoi, bam = _bam_mat_khau(y.password)
    ds[uname] = {
        "username": uname,
        "ten": y.ten.strip() or uname,
        "role": y.role,
        "active": True,
        "root": False,
        "salt": muoi,
        "hash": bam,
        "ngay_tao": dt.datetime.now().strftime("%Y-%m-%d %H:%M"),
    }
    _ghi_nguoi_dung(ds)
    return {"ok": True, "user": _thong_tin_cong_khai(ds[uname])}


@app.post("/api/users/cap-nhat")
def sua_nguoi_dung(y: YeuCauSuaUser, yeu_cau: Request):
    uname = y.username.strip().lower()
    ds = _doc_nguoi_dung()
    if uname not in ds:
        raise HTTPException(404, "Không thấy tài khoản")
    u = ds[uname]
    cur = _user_hien_tai(yeu_cau)
    if u.get("root"):
        if y.role is not None and y.role != "admin":
            raise HTTPException(409, "Không thể hạ quyền tài khoản admin chính")
        if y.active is False:
            raise HTTPException(409, "Không thể khóa tài khoản admin chính")
    if cur and cur["username"] == uname and y.active is False:
        raise HTTPException(409, "Không thể tự khóa tài khoản đang đăng nhập")
    if y.ten is not None:
        u["ten"] = y.ten.strip() or uname
    if y.role is not None:
        if y.role not in VAI_TRO:
            raise HTTPException(400, "Vai trò không hợp lệ")
        u["role"] = y.role
    if y.active is not None:
        u["active"] = y.active
        if not y.active:
            _xoa_phien_user(uname)
    if y.password:
        if len(y.password) < 6:
            raise HTTPException(400, "Mật khẩu mới cần tối thiểu 6 ký tự")
        u["salt"], u["hash"] = _bam_mat_khau(y.password)
    _ghi_nguoi_dung(ds)
    return {"ok": True, "user": _thong_tin_cong_khai(u)}


@app.post("/api/users/xoa")
async def xoa_nguoi_dung(yeu_cau: Request):
    uname = str((await yeu_cau.json()).get("username", "")).strip().lower()
    ds = _doc_nguoi_dung()
    if uname not in ds:
        raise HTTPException(404, "Không thấy tài khoản")
    if ds[uname].get("root"):
        raise HTTPException(409, "Không thể xóa tài khoản admin chính")
    cur = _user_hien_tai(yeu_cau)
    if cur and cur["username"] == uname:
        raise HTTPException(409, "Không thể tự xóa tài khoản đang đăng nhập")
    ds.pop(uname)
    _xoa_phien_user(uname)
    _ghi_nguoi_dung(ds)
    return {"ok": True, "username": uname}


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
    if ten not in {"app.js", "router-ui.js", "style.css", "noventiq-logo.svg", "noventiq-logo-dark.svg", "noventiq-logo.png"}:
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
            raise HTTPException(409, "Model này đang phục vụ Noventiq, hãy chuyển sang model khác trước khi xóa khỏi đĩa")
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
            raise HTTPException(409, "Model này đang phục vụ Noventiq, hãy chuyển sang model khác trước")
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
        raise HTTPException(409, "Noventiq Studio đang dùng model của LM Studio. Chạy ./lab.sh dung-foundry trước")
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
        t0, dau, token, chunks = time.monotonic(), None, None, 0
        # Khi đi qua LiteLLM (:4000) mà LiteLLM trỏ về Router (:8100), KHÔNG chiếm slot lần 2 để tránh đếm trùng/deadlock
        mach, acquired, rid = None, False, None
        if truc_tiep:
            candidates, rule_name = router_engine.select_route("noventiq-studio", ten_model)
            mach = candidates[0] if candidates else {"id": "foundry-local", "max_slots": 2}
            acquired = await router_engine.acquire_slot(mach, timeout=10.0)
            rid = router_engine.begin_request("noventiq-studio", ten_model, mach["id"], rule_name)
        ok_flag, err_msg = False, ""
        try:
            async with httpx.AsyncClient(timeout=300, trust_env=False) as c:
                async with c.stream("POST", url, json=than, headers=headers) as r:
                    if r.status_code != 200:
                        await r.aread()
                        nguon = "Foundry Local" if truc_tiep else "Gateway"
                        err_msg = f"{nguon} HTTP {r.status_code}"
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
                            chunks += 1
                            yield json.dumps({"chu": chu}) + "\n"
            het = time.monotonic()
            ok_flag = True
            tok_final = token or chunks
            tps = round(tok_final / max(0.05, het - (dau or t0)), 1) if tok_final else None
            yield json.dumps({"xong": {"giay": round(het - t0, 1), "chu_dau": round((dau or het) - t0, 1), "token": tok_final,
                                       "toc_do": tps}}) + "\n"
        except httpx.HTTPError as e:
            err_msg = type(e).__name__
            nguon = "Foundry Local (5273)" if truc_tiep else "Gateway (4000)"
            yield json.dumps({"loi": f"Không gọi được {nguon} ({type(e).__name__})."}) + "\n"
        finally:
            if rid and mach:
                het = time.monotonic()
                tok_final = token or chunks
                ttft_ms = ((dau - t0) * 1000) if dau else None
                tps = (tok_final / max(0.05, het - (dau or t0))) if ok_flag and tok_final else None
                router_engine.finish_request(rid, ok=ok_flag, ttft_ms=ttft_ms, total_ms=(het - t0) * 1000,
                                             tokens=tok_final, tok_s=tps, error=err_msg)
                if acquired:
                    await router_engine.release_slot(mach["id"])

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


# ---------- Noventiq Multi-Machine AI Router APIs & OpenAI Proxy ----------
class YeuCauMay(BaseModel):
    id: str = Field(min_length=2, max_length=64)
    name: str = Field("", max_length=120)
    engine: str = Field("Foundry Local", max_length=60)
    base_url: str = Field(min_length=8, max_length=300)
    api_key: str = Field("", max_length=300)
    max_slots: int = Field(2, ge=1, le=64)
    color: str = Field("", max_length=20)
    enabled: bool = True


class YeuCauLuat(BaseModel):
    id: str = Field("", max_length=64)
    name: str = Field(min_length=2, max_length=140)
    key_pattern: str = Field("*", max_length=120)
    model_pattern: str = Field("*", max_length=120)
    targets: list[str] = Field(default_factory=list)
    strategy: str = "priority"
    fallback: bool = True
    enabled: bool = True


class YeuCauTaoKey(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    models: list[str] = Field(default_factory=list)


class YeuCauBenchmark(BaseModel):
    machine_id: str = Field(min_length=1, max_length=64)
    model: str = Field(min_length=1, max_length=200)
    max_tokens: int = Field(128, ge=16, le=1024)


@app.get("/api/router/live")
async def router_live(window: str = "15m"):
    if not router_engine.health:
        await router_engine.probe_all()
    return router_engine.live_snapshot("now" if window == "now" else "15m")


@app.get("/api/router/requests")
def router_requests(limit: int = 120):
    items = list(router_engine.requests)[-max(1, min(500, limit)):]
    items.reverse()
    return {"requests": items, "in_flight": list(router_engine.in_flight.values())}


@app.get("/api/router/machines")
async def router_machines():
    if not router_engine.health:
        await router_engine.probe_all()
    return {"machines": router_engine.list_machines()}


@app.post("/api/router/machines/probe")
async def router_machines_probe():
    await router_engine.probe_all()
    return {"ok": True, "machines": router_engine.list_machines()}


@app.post("/api/router/machines")
async def router_machines_save(y: YeuCauMay, yeu_cau: Request):
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]{1,63}", y.id.strip()):
        raise HTTPException(400, "ID máy chỉ dùng chữ không dấu, số, dấu gạch ngang")
    if not y.base_url.strip().startswith(("http://", "https://")):
        raise HTTPException(400, "base_url phải bắt đầu bằng http:// hoặc https://")
    rec = router_engine.upsert_machine(y.model_dump())
    await router_engine.probe_machine(rec)
    u = _user_hien_tai(yeu_cau)
    router_engine.log_audit(u["username"] if u else "admin", "machine.save", rec["id"], rec["base_url"])
    return {"ok": True, "machine": rec}


@app.post("/api/router/machines/xoa")
async def router_machines_del(yeu_cau: Request):
    mid = str((await yeu_cau.json()).get("id", "")).strip().lower()
    if not router_engine.delete_machine(mid):
        raise HTTPException(404, "Không thấy máy này")
    u = _user_hien_tai(yeu_cau)
    router_engine.log_audit(u["username"] if u else "admin", "machine.delete", mid)
    return {"ok": True}


@app.get("/api/router/rules")
def router_rules():
    return {"rules": router_engine.list_rules(), "machines": router_engine.list_machines()}


@app.post("/api/router/rules")
def router_rules_save(y: YeuCauLuat, yeu_cau: Request):
    rec = router_engine.upsert_rule(y.model_dump())
    u = _user_hien_tai(yeu_cau)
    router_engine.log_audit(u["username"] if u else "admin", "rule.save", rec["name"], f"{rec['key_pattern']} / {rec['model_pattern']}")
    return {"ok": True, "rule": rec}


@app.post("/api/router/rules/xoa")
async def router_rules_del(yeu_cau: Request):
    rid = str((await yeu_cau.json()).get("id", "")).strip()
    if not router_engine.delete_rule(rid):
        raise HTTPException(404, "Không thấy luật định tuyến này")
    u = _user_hien_tai(yeu_cau)
    router_engine.log_audit(u["username"] if u else "admin", "rule.delete", rid)
    return {"ok": True}


@app.get("/api/router/keys")
def router_keys():
    gw_key = router_engine.ensure_gateway_key()
    return {
        "keys": router_engine.list_keys(),
        "endpoint": f"http://{_ip_lan()}:{CONG}/v1",
        "local_endpoint": f"http://{socket.gethostname()}:{CONG}/v1",
        "gateway_key": gw_key,
    }


@app.post("/api/router/keys")
def router_keys_create(y: YeuCauTaoKey, yeu_cau: Request):
    u = _user_hien_tai(yeu_cau)
    rec, raw = router_engine.create_key(y.name, u["username"] if u else "admin", y.models)
    router_engine.log_audit(u["username"] if u else "admin", "apikey.create", rec["name"])
    return {"ok": True, "key": rec, "secret": raw}


@app.post("/api/router/keys/trang-thai")
async def router_keys_toggle(yeu_cau: Request):
    d = await yeu_cau.json()
    if not router_engine.toggle_key(str(d.get("id", "")), bool(d.get("active", True))):
        raise HTTPException(404, "Không thấy API key")
    u = _user_hien_tai(yeu_cau)
    router_engine.log_audit(u["username"] if u else "admin", "apikey.toggle", str(d.get("id", "")), str(bool(d.get("active", True))))
    return {"ok": True}


@app.post("/api/router/keys/xoa")
async def router_keys_del(yeu_cau: Request):
    kid = str((await yeu_cau.json()).get("id", "")).strip()
    if not router_engine.delete_key(kid):
        raise HTTPException(404, "Không thấy API key")
    u = _user_hien_tai(yeu_cau)
    router_engine.log_audit(u["username"] if u else "admin", "apikey.delete", kid)
    return {"ok": True}


@app.get("/api/router/benchmarks")
def router_benchmarks():
    return {"benchmarks": router_engine.list_benchmarks(), "machines": router_engine.list_machines()}


@app.post("/api/router/benchmarks")
async def router_benchmarks_run(y: YeuCauBenchmark, yeu_cau: Request):
    u = _user_hien_tai(yeu_cau)
    try:
        rec = await router_engine.run_benchmark(y.machine_id, y.model, y.max_tokens, u["username"] if u else "admin")
        return {"ok": True, "benchmark": rec}
    except Exception as e:
        raise HTTPException(502, str(e))


@app.get("/api/router/audit")
def router_audit(limit: int = 200):
    return {"audit": router_engine.get_audit(max(1, min(500, limit)))}


# ---------- OpenAI-Compatible Multi-Machine Proxy (/v1/*) ----------
def _xac_thuc_proxy(yeu_cau: Request) -> dict:
    k = router_engine.verify_api_key(yeu_cau.headers.get("authorization", ""))
    if not k:
        raise HTTPException(401, "Invalid or inactive Noventiq Router API key")
    return k


@app.get("/v1/models")
async def proxy_models(yeu_cau: Request):
    _xac_thuc_proxy(yeu_cau)
    if not router_engine.health:
        await router_engine.probe_all()
    seen: dict[str, dict] = {}
    for m in router_engine.list_machines():
        if not m["enabled"] or m["healthy"] is False:
            continue
        for mid in m.get("models") or []:
            seen.setdefault(mid, {"id": mid, "object": "model", "owned_by": m["name"]})
    return {"object": "list", "data": list(seen.values())}


@app.post("/v1/chat/completions")
async def proxy_chat_completions(yeu_cau: Request):
    key_obj = _xac_thuc_proxy(yeu_cau)
    body = await yeu_cau.json()
    model = str(body.get("model") or "").strip()
    if not model:
        raise HTTPException(400, "Missing 'model'")
    allowed = key_obj.get("models") or []
    if allowed and model not in allowed:
        raise HTTPException(403, f"API key '{key_obj['name']}' is not allowed to use model '{model}'")

    # Nếu LiteLLM chuyển tiếp kèm header x-litellm-key-alias hoặc body.user, hiện tên app gốc trên Live Map
    caller_name = (
        yeu_cau.headers.get("x-litellm-key-alias")
        or yeu_cau.headers.get("x-noventiq-app")
        or (str(body.get("user")).strip() if body.get("user") else "")
        or key_obj["name"]
    )[:48]
    candidates, rule_name = router_engine.select_route(caller_name, model)
    if not candidates:
        raise HTTPException(503, "No enabled upstream machines configured in Noventiq Router")

    is_stream = bool(body.get("stream", False))
    last_err = "All upstream machines failed"

    for mach in candidates:
        acquired = await router_engine.acquire_slot(mach, timeout=8.0)
        if not acquired:
            last_err = f"Machine {mach['id']} slots full"
            continue
        rid = router_engine.begin_request(caller_name, model, mach["id"], rule_name)
        t0 = time.monotonic()
        url = f"{mach['base_url'].rstrip('/')}/chat/completions"
        headers = {"Authorization": f"Bearer {mach.get('api_key') or 'khong-can'}", "Content-Type": "application/json"}

        if is_stream:
            async def gen(m_ref=mach, r_id=rid, start_t=t0, u_url=url, u_hdr=headers):
                t_first, tokens, chunks, ok_f, err_s = None, 0, 0, False, ""
                try:
                    async with httpx.AsyncClient(timeout=300, trust_env=False) as c:
                        async with c.stream("POST", u_url, json=body, headers=u_hdr) as r:
                            if r.status_code != 200:
                                txt = (await r.aread()).decode(errors="replace")[:300]
                                err_s = f"HTTP {r.status_code}"
                                yield f"data: {json.dumps({'error': {'message': txt}})}\n\n"
                                return
                            async for ln in r.aiter_lines():
                                if ln.startswith("data: ") and ln != "data: [DONE]":
                                    try:
                                        g = json.loads(ln[6:])
                                        if g.get("usage") and g["usage"].get("completion_tokens"):
                                            tokens = g["usage"]["completion_tokens"]
                                        if g.get("choices") and g["choices"][0].get("delta", {}).get("content"):
                                            t_first = t_first or time.monotonic()
                                            chunks += 1
                                    except Exception:
                                        pass
                                yield (ln + "\n").encode("utf-8")
                    ok_f = True
                except Exception as e:
                    err_s = type(e).__name__
                finally:
                    t_end = time.monotonic()
                    tok_f = tokens or chunks
                    ttft_ms = ((t_first - start_t) * 1000) if t_first else None
                    tps = (tok_f / max(0.05, t_end - (t_first or start_t))) if ok_f and tok_f else None
                    router_engine.finish_request(r_id, ok=ok_f, ttft_ms=ttft_ms, total_ms=(t_end - start_t) * 1000,
                                                 tokens=tok_f, tok_s=tps, error=err_s)
                    await router_engine.release_slot(m_ref["id"])
            return StreamingResponse(gen(), media_type="text/event-stream")

        try:
            async with httpx.AsyncClient(timeout=300, trust_env=False) as c:
                r = await c.post(url, json=body, headers=headers)
            t_end = time.monotonic()
            if r.status_code == 200:
                res_json = r.json()
                tok_f = (res_json.get("usage") or {}).get("completion_tokens") or 0
                tps = (tok_f / max(0.05, t_end - t0)) if tok_f else None
                router_engine.finish_request(rid, ok=True, ttft_ms=(t_end - t0) * 1000, total_ms=(t_end - t0) * 1000,
                                             tokens=tok_f, tok_s=tps)
                await router_engine.release_slot(mach["id"])
                return JSONResponse(res_json, 200)
            last_err = f"{mach['id']} HTTP {r.status_code}"
            router_engine.finish_request(rid, ok=False, total_ms=(t_end - t0) * 1000, error=last_err)
            await router_engine.release_slot(mach["id"])
        except Exception as e:
            last_err = f"{mach['id']}: {type(e).__name__}"
            router_engine.finish_request(rid, ok=False, total_ms=(time.monotonic() - t0) * 1000, error=last_err)
            await router_engine.release_slot(mach["id"])

    raise HTTPException(502, last_err)


if __name__ == "__main__":
    try:
        theo_doi.bat("agent-framework")
    except Exception:
        pass
    _doc_nguoi_dung()
    gw_key = router_engine.ensure_gateway_key()
    print(f"Noventiq Foundry Studio (local): http://localhost:{CONG}")
    if MO_LAN:
        print(f"Noventiq Foundry Studio (LAN)  : http://{_ip_lan()}:{CONG}  hoặc  http://{socket.gethostname()}:{CONG}")
    print(f"LiteLLM → Router upstream      : http://host.docker.internal:{CONG}/v1  (key: {gw_key})")
    if not STUDIO_NO_AUTH:
        print(f"Admin chính                    : user = {ADMIN_USER} (mật khẩu mặc định đã được khởi tạo trong .run/users.json)")
    uvicorn.run(app, host=STUDIO_HOST, port=CONG, log_level="warning")
