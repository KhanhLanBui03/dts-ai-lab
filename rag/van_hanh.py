"""Lab 14: cập nhật kho tài liệu có kiểm tra, có người duyệt và lùi lại được.

cap-nhat : tìm phần tài liệu đã đổi, lập chỉ mục mới, chấm điểm, hỏi rồi mới đưa vào dùng
sinh     : nhờ model viết câu hỏi kiểm tra cho những đoạn chưa có câu nào
lui      : quay lại phiên bản trước
"""
import datetime as dt
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import numpy as np
from openai import OpenAI

from chung import CHI_MUC, GATEWAY, GOC, KEY_AGENT
from rag.lap_chi_muc import cat_doan
from rag.tim import CHI_DAN, nhung

BO_CAU_HOI = GOC / "rag" / "bo-cau-hoi.json"
PHIEN_BAN = GOC / "rag" / "phien-ban"


def dong_y(cau: str) -> bool:
    try:
        return input(f"{cau} (c/k): ").strip().lower() in ("c", "co", "có")
    except EOFError:
        return False


def doc_chi_muc(f: Path = CHI_MUC) -> dict:
    with np.load(f) as z:
        return {k: z[k] for k in ("vec", "doan", "nguon")}


def ghi_chi_muc(kho: dict, f: Path):
    tam = f.with_suffix(".tam.npz")
    np.savez(tam, **kho)
    tam.replace(f)


def cham(kho: dict, cau_hoi: list[dict]) -> tuple[int, int, list[str]]:
    """Đếm số câu mà đoạn đúng đứng đầu, và nằm trong 3 đoạn đầu."""
    diem = nhung([CHI_DAN + c["hoi"] for c in cau_hoi]) @ kho["vec"].T
    dau = ba = 0
    truot = []
    for c, d in zip(cau_hoi, diem):
        top = [str(kho["nguon"][i]) for i in np.argsort(-d)[:3]]
        dau += top[0] == c["nguon"]
        ba += c["nguon"] in top
        if c["nguon"] not in top:
            truot.append(f"{c['hoi']} (cần: {c['nguon']})")
    return dau, ba, truot


def so_sanh() -> dict | None:
    """So tài liệu hiện tại với chỉ mục đang dùng rồi chấm điểm hai bản. Không đổi gì thì trả về None."""
    cu = doc_chi_muc()
    doan, nguon = cat_doan()
    truoc = dict(zip(map(str, cu["nguon"]), map(str, cu["doan"])))
    nay = dict(zip(nguon, doan))
    them = [{"nguon": n, "sau": nay[n]} for n in nay if n not in truoc]
    sua = [{"nguon": n, "truoc": truoc[n], "sau": nay[n]} for n in nay if n in truoc and nay[n] != truoc[n]]
    xoa = [{"nguon": n, "truoc": truoc[n]} for n in truoc if n not in nay]
    if not (them or xoa or sua):
        return None
    # Chỉ tạo vector cho đoạn mới hoặc đã sửa, giữ lại phần còn nguyên
    vec_cu = {str(d): v for d, v in zip(cu["doan"], cu["vec"])}
    can = [d for d in doan if d not in vec_cu]
    vec_cu.update(zip(can, nhung(can)) if can else {})
    moi = {"vec": np.stack([vec_cu[d] for d in doan]), "doan": np.array(doan), "nguon": np.array(nguon)}
    ch = json.loads(BO_CAU_HOI.read_text(encoding="utf-8"))
    d1, b1, _ = cham(cu, ch)
    d2, b2, truot = cham(moi, ch)
    return {"them": them, "sua": sua, "xoa": xoa, "vector_moi": len(can), "so_doan": len(doan), "so_cau": len(ch),
            "diem_cu": [d1, b1], "diem_moi": [d2, b2], "truot": truot, "dat": b2 >= b1, "cu": cu, "moi": moi}


def dua_vao_dung(kq: dict) -> str:
    """Cất bản cũ rồi thay bằng bản mới. Trả về tên bản cũ."""
    PHIEN_BAN.mkdir(exist_ok=True)
    ten = f"{dt.datetime.now():%Y%m%d-%H%M%S}"
    ghi_chi_muc(kq["cu"], PHIEN_BAN / f"{ten}.npz")
    ghi_chi_muc(kq["moi"], CHI_MUC)
    return ten


def cap_nhat():
    kq = so_sanh()
    if not kq:
        print("Tài liệu không đổi, không cần cập nhật.")
        return
    print(f"Thay đổi: thêm {len(kq['them'])}, sửa {len(kq['sua'])}, xóa {len(kq['xoa'])} đoạn")
    for d in kq["them"]:
        print(f"  + {d['nguon']}\n      {d['sau']}")
    for d in kq["sua"]:
        print(f"  ~ {d['nguon']}\n      trước: {d['truoc']}\n      sau  : {d['sau']}")
    for d in kq["xoa"]:
        print(f"  - {d['nguon']}")
    n = kq["so_cau"]
    print(f"Đã tạo vector cho {kq['vector_moi']}/{kq['so_doan']} đoạn.\n")
    print(f"Chấm điểm bằng {n} câu hỏi:   đứng đầu   trong 3 đoạn đầu")
    for ten, (dau, ba) in (("Bản đang dùng", kq["diem_cu"]), ("Bản mới      ", kq["diem_moi"])):
        print(f"  {ten}               {dau}/{n}       {ba}/{n}")
    if not kq["dat"]:
        print("\nKHÔNG ĐƯA VÀO DÙNG: bản mới tìm kém hơn. Những câu bị trượt:")
        for t in kq["truot"]:
            print("  -", t)
        print("Sửa tài liệu, hoặc sửa rag/bo-cau-hoi.json nếu quy định đã bỏ thật.")
        sys.exit(1)
    if not dong_y("\nĐưa bản mới vào dùng?"):
        print("Giữ nguyên bản đang dùng.")
        return
    print(f"Đã đưa bản mới vào dùng. Bản cũ lưu tại rag/phien-ban/{dua_vao_dung(kq)}.npz")


def lui_mot_ban() -> str | None:
    ds = sorted(PHIEN_BAN.glob("*.npz"))
    if not ds:
        return None
    ds[-1].replace(CHI_MUC)
    return ds[-1].stem


def lui():
    ten = lui_mot_ban()
    print(f"Đã quay lại phiên bản {ten}. File tài liệu không bị đổi, nhớ sửa lại nếu cần." if ten else "Chưa có phiên bản cũ.")


def sinh():
    ch = json.loads(BO_CAU_HOI.read_text(encoding="utf-8"))
    co = {c["nguon"] for c in ch}
    kho = doc_chi_muc()
    thieu = [(str(n), str(d)) for n, d in zip(kho["nguon"], kho["doan"]) if str(n) not in co]
    if not thieu:
        print("Đoạn nào cũng đã có câu hỏi kiểm tra.")
        return
    may = OpenAI(base_url=f"{GATEWAY}/v1", api_key=KEY_AGENT)
    for nguon, doan in thieu:
        r = may.chat.completions.create(model="dts-chat", temperature=0, max_tokens=80, messages=[{
            "role": "user", "content": "Viết đúng một câu hỏi ngắn mà nhân viên hay hỏi, trả lời được bằng đoạn sau. "
                                       f"Không nhắc tới tên quy định. Chỉ trả về câu hỏi.\n\n{doan}"}])
        hoi = " ".join((r.choices[0].message.content or "").split())
        print(f"\nĐoạn: {doan}\nCâu hỏi: {hoi}")
        if hoi and dong_y("Thêm câu này?"):
            ch.append({"hoi": hoi, "nguon": nguon})
    BO_CAU_HOI.write_text("[\n" + ",\n".join("  " + json.dumps(c, ensure_ascii=False) for c in ch) + "\n]\n", encoding="utf-8")
    print(f"\nBộ câu hỏi hiện có {len(ch)} câu.")


if __name__ == "__main__":
    {"cap-nhat": cap_nhat, "sinh": sinh, "lui": lui}[sys.argv[1]]()
