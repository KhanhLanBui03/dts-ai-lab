"""MCP server của DTS: các công cụ mà agent được phép gọi."""
import datetime as dt
import os
import re
import sqlite3
import sys
import unicodedata
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from chung import DB
from rag.tim import tim

from mcp.server.mcpserver import MCPServer
from mcp.server.transport_security import TransportSecuritySettings

mcp = MCPServer("dts")


def bo_dau(s: str) -> str:
    s = unicodedata.normalize("NFD", s.lower().replace("đ", "d"))
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn").strip()


def _tim_nv(ten_hoac_ma: str) -> list[dict]:
    can = re.sub(r"^(anh|chi|ong|ba|co|chu|em|ban)\s+", "", bo_dau(ten_hoac_ma))
    if not can:
        return []
    with sqlite3.connect(DB) as c:
        c.row_factory = sqlite3.Row
        ds = [dict(r) for r in c.execute("SELECT * FROM nhan_vien")]
    return [n for n in ds if can == n["ma"].lower() or f" {can} " in f" {bo_dau(n['ten'])} "]


@mcp.tool()
def tra_nhan_vien(ten_hoac_ma: str) -> dict:
    """Tra mã, phòng ban và số ngày phép còn lại của một nhân viên DTS theo tên hoặc mã."""
    kq = _tim_nv(ten_hoac_ma)
    return {"nhan_vien": kq} if kq else {"loi": f"Không có nhân viên '{ten_hoac_ma}'"}


@mcp.tool()
def tra_ticket(ma_ticket: str) -> dict:
    """Tra nội dung và trạng thái một ticket CNTT theo mã, ví dụ IT-101."""
    with sqlite3.connect(DB) as c:
        c.row_factory = sqlite3.Row
        r = c.execute("SELECT * FROM ticket WHERE id=?", (ma_ticket.strip().upper(),)).fetchone()
    return dict(r) if r else {"loi": f"Không có ticket '{ma_ticket}'"}


@mcp.tool()
def tim_quy_dinh(cau_hoi: str) -> dict:
    """Tìm trong quy định nội bộ DTS: nghỉ phép, công tác phí, CNTT. Trả về đoạn văn kèm tên nguồn."""
    return {"doan": tim(cau_hoi)}


@mcp.tool()
def tao_don_nghi(ten_hoac_ma: str, tu_ngay: str, so_ngay: int, ly_do: str) -> dict:
    """Tạo đơn nghỉ phép cho một nhân viên. tu_ngay theo dạng YYYY-MM-DD."""
    kq = _tim_nv(ten_hoac_ma)
    if len(kq) != 1:
        return {"loi": "Cần đúng một nhân viên, tìm thấy " + str(len(kq))}
    try:
        dt.date.fromisoformat(tu_ngay)
    except ValueError:
        return {"loi": "tu_ngay phải theo dạng YYYY-MM-DD"}
    nv = kq[0]
    if not 1 <= so_ngay <= nv["phep_con_lai"]:
        return {"loi": f"{nv['ten']} chỉ còn {nv['phep_con_lai']} ngày phép"}
    with sqlite3.connect(DB) as c:
        cur = c.execute(
            "INSERT INTO don_nghi(ma,tu_ngay,so_ngay,ly_do,trang_thai) VALUES(?,?,?,?,'Chờ trưởng phòng duyệt')",
            (nv["ma"], tu_ngay, so_ngay, ly_do))
    return {"don_so": cur.lastrowid, "nhan_vien": nv["ten"], "trang_thai": "Chờ trưởng phòng duyệt"}


if __name__ == "__main__":
    # Chỉ nhận yêu cầu gọi tới đúng các tên này. host.docker.internal: n8n và Dify chạy trong container
    ten = ["127.0.0.1:*", "localhost:*", "host.docker.internal:*"]
    mcp.run(transport="streamable-http", host=os.environ.get("MCP_BIND", "127.0.0.1"), port=8000,
            transport_security=TransportSecuritySettings(allowed_hosts=ten, allowed_origins=[f"http://{t}" for t in ten]))
