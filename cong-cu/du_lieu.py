"""Tạo cơ sở dữ liệu nhân sự giả lập của DTS. Chạy lại là trở về dữ liệu gốc."""
import sqlite3
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from chung import DB

DB.unlink(missing_ok=True)
with sqlite3.connect(DB) as c:
    c.executescript("""
    CREATE TABLE nhan_vien(ma TEXT PRIMARY KEY, ten TEXT, phong TEXT, phep_con_lai INTEGER);
    CREATE TABLE don_nghi(id INTEGER PRIMARY KEY, ma TEXT, tu_ngay TEXT, so_ngay INTEGER, ly_do TEXT, trang_thai TEXT);
    CREATE TABLE ticket(id TEXT PRIMARY KEY, ma TEXT, noi_dung TEXT, trang_thai TEXT);
    """)
    c.executemany("INSERT INTO nhan_vien VALUES(?,?,?,?)", [
        ("NV001", "Nguyễn Văn An", "Kinh doanh", 7),
        ("NV002", "Trần Thị Bình", "Kế toán", 3),
        ("NV003", "Lê Minh Châu", "Kỹ thuật", 11),
        ("NV004", "Phạm Quốc Dũng", "Kỹ thuật", 0),
        ("NV005", "Hoàng Thu Hà", "Nhân sự", 9),
    ])
    c.executemany("INSERT INTO ticket VALUES(?,?,?,?)", [
        ("IT-101", "NV001", "Máy tính không vào được VPN", "Đang xử lý"),
        ("IT-102", "NV003", "Xin cấp thêm màn hình", "Chờ duyệt"),
        ("IT-103", "NV002", "Máy in tầng 3 kẹt giấy", "Đã xong"),
    ])
print("Đã tạo dữ liệu DTS:", DB)
