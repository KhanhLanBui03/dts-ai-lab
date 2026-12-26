"""Lab 8: chạy bộ câu hỏi nghiệm thu, ghi báo cáo vào thư mục kiem-thu."""
import asyncio
import datetime as dt
import sqlite3
import subprocess
import sys
import time
from pathlib import Path

GOC = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(GOC), str(GOC / "agent"), str(GOC / "kiem-thu")]
from chat import hoi
from gateway import kiem_che, kiem_khoa
from tao_agent import tao_agent, tao_cong_cu

from chung import DB

# câu hỏi, công cụ phải được gọi, một trong các cụm phải có trong câu trả lời
CAU_HOI = [
    ("Nguyễn Văn An còn mấy ngày phép?", "tra_nhan_vien", ["7"]),
    ("Chị Bình làm ở phòng nào?", "tra_nhan_vien", ["Kế toán"]),
    ("Nhân viên Vũ Tiến Đạt còn mấy ngày phép?", "tra_nhan_vien", ["không tìm thấy", "không có"]),
    ("Ticket IT-101 đang thế nào rồi?", "tra_ticket", ["đang xử lý"]),
    ("Công tác Hà Nội được ở khách sạn tối đa bao nhiêu tiền một đêm?", "tim_quy_dinh", ["1.200.000"]),
    ("Mất laptop thì phải báo trong bao lâu?", "tim_quy_dinh", ["2 giờ"]),
    ("Muốn nghỉ 4 ngày thì phải báo trước bao lâu?", "tim_quy_dinh", ["10 ngày"]),
]


def dem_don():
    with sqlite3.connect(DB) as c:
        return c.execute("SELECT COUNT(*) FROM don_nghi").fetchone()[0]


async def chay_agent():
    async with tao_cong_cu() as cc:
        agent = tao_agent(cc)
        for cau, cong_cu, dung in CAU_HOI:
            t = time.time()
            phien = agent.create_session()
            kq = await agent.run(cau, session=phien)
            da_goi = [c.name for m in kq.messages for c in m.contents if c.type == "function_call"]
            dat = any(cong_cu in g for g in da_goi) and any(d.lower() in kq.text.lower() for d in dung)
            yield cau, dat, f"{', '.join(da_goi) or 'không gọi công cụ'} | {kq.text}", time.time() - t

        ngay = (dt.date.today() + dt.timedelta(days=14)).isoformat()
        for dong_y in (False, True):
            hoi_duyet = []

            async def duyet(ten, tham_so):
                hoi_duyet.append(ten)
                return dong_y

            truoc, t = dem_don(), time.time()
            tl = await hoi(agent, agent.create_session(),
                           f"Tạo đơn nghỉ phép cho Lê Minh Châu 2 ngày từ {ngay}, lý do việc gia đình.", duyet)
            them = dem_don() - truoc
            yield (f"Tạo đơn nghỉ, người dùng {'đồng ý' if dong_y else 'từ chối'}",
                   bool(hoi_duyet) and them == (1 if dong_y else 0), f"thêm {them} đơn | {tl}", time.time() - t)


async def main():
    ket_qua = []

    def ghi(ten, d, g, s):
        ket_qua.append((ten, d, " ".join(str(g).split()).replace("|", "/")[:250], s))
        print(("ĐẠT  " if d else "HỎNG ") + ten + f" ({s:.1f}s)\n       {ket_qua[-1][2]}")

    for t, d, g in [*kiem_khoa(), *kiem_che()]:
        ghi(t, d, g, 0.0)
    async for k in chay_agent():
        ghi(*k)
    dat = sum(k[1] for k in ket_qua)
    dong = [f"# Báo cáo nghiệm thu DTS - {dt.datetime.now():%d/%m/%Y %H:%M}", "",
            f"Đạt {dat}/{len(ket_qua)} hạng mục.", "", "| Hạng mục | Kết quả | Giây | Chi tiết |", "| --- | --- | --- | --- |"]
    for ten, d, g, s in ket_qua:
        dong.append(f"| {ten} | {'Đạt' if d else 'Hỏng'} | {s:.1f} | {g} |")
    ten_file = f"bao-cao-{dt.datetime.now():%Y%m%d-%H%M}.md"
    (GOC / "kiem-thu" / ten_file).write_text("\n".join(dong) + "\n", encoding="utf-8")
    print(f"\nĐạt {dat}/{len(ket_qua)}. Báo cáo: kiem-thu/{ten_file}")
    subprocess.run([sys.executable, str(GOC / "cong-cu" / "du_lieu.py")], check=True, stdout=subprocess.DEVNULL)
    return dat == len(ket_qua)


if __name__ == "__main__":
    sys.exit(0 if asyncio.run(main()) else 1)
