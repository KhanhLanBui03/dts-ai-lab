"""Cắt tài liệu theo mục, tạo vector bằng model embedding và lưu chỉ mục."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import numpy as np

from chung import CHI_MUC, GOC
from rag.tim import nhung, tim


def cat_doan() -> tuple[list[str], list[str]]:
    """Mỗi mục bắt đầu bằng ## là một đoạn. Trả về nội dung và nguồn của từng đoạn."""
    doan, nguon = [], []
    for f in sorted((GOC / "rag" / "tai-lieu").glob("*.md")):
        tieu_de, *muc = f.read_text(encoding="utf-8").split("\n## ")
        ten = tieu_de.lstrip("# ").strip()
        for m in muc:
            dau, _, than = m.partition("\n")
            doan.append(f"{ten} - {dau.strip()}: {than.strip()}")
            nguon.append(f"{f.name} > {dau.strip()}")
    return doan, nguon


if __name__ == "__main__":
    doan, nguon = cat_doan()
    np.savez(CHI_MUC, vec=nhung(doan), doan=np.array(doan), nguon=np.array(nguon))
    print(f"Đã lập chỉ mục {len(doan)} đoạn.")
    for q in ["Ở khách sạn Hà Nội được bao nhiêu tiền một đêm?", "Mất laptop thì phải làm gì?"]:
        kq = tim(q, 1)[0]
        print(f"\nHỏi: {q}\n  -> {kq['nguon']} (điểm {kq['diem']})\n     {kq['noi_dung']}")
