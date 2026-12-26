"""Cấu hình dùng chung: địa chỉ gateway, khóa, file dữ liệu."""
import os
from pathlib import Path

GOC = Path(__file__).resolve().parent
if (GOC / ".env").exists():
    for dong in (GOC / ".env").read_text().splitlines():
        if "=" in dong and not dong.startswith("#"):
            k, v = dong.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())

GATEWAY = os.environ.get("GATEWAY_URL", "http://127.0.0.1:4000")
MCP_URL = os.environ.get("MCP_URL", "http://127.0.0.1:8000/mcp")
KEY_AGENT = os.environ.get("KEY_AGENT", "")
DB = GOC / "cong-cu" / "dts.db"
CHI_MUC = GOC / "rag" / "chi-muc.npz"
