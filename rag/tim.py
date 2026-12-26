"""Tìm đoạn quy định gần nghĩa nhất với câu hỏi."""
import numpy as np
from openai import OpenAI

from chung import CHI_MUC, GATEWAY, KEY_AGENT

CHI_DAN = "Instruct: Tìm đoạn quy định nội bộ trả lời câu hỏi\nQuery: "


def nhung(ds: list[str]) -> np.ndarray:
    r = OpenAI(base_url=f"{GATEWAY}/v1", api_key=KEY_AGENT).embeddings.create(
        model="dts-embedding", input=ds, encoding_format="float")
    v = np.array([d.embedding for d in r.data], dtype=np.float32)
    return v / np.linalg.norm(v, axis=1, keepdims=True)


def tim(cau_hoi: str, so_doan: int = 3) -> list[dict]:
    if not CHI_MUC.exists():
        return [{"loi": "Chưa có chỉ mục, chạy ./lab.sh 5"}]
    kho = np.load(CHI_MUC)
    diem = kho["vec"] @ nhung([CHI_DAN + cau_hoi])[0]
    return [{"nguon": str(kho["nguon"][i]), "noi_dung": str(kho["doan"][i]), "diem": round(float(diem[i]), 3)}
            for i in np.argsort(-diem)[:so_doan]]
