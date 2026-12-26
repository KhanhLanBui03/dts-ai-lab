"""Lab 2 và 3: thử khóa, phân quyền và che dữ liệu cá nhân ở AI Gateway."""
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from chung import GATEWAY, KEY_AGENT

KEY_WEBUI = os.environ.get("KEY_WEBUI", "")


def goi(duong, du_lieu, khoa):
    r = urllib.request.Request(GATEWAY + duong, data=json.dumps(du_lieu).encode(),
                               headers={"Authorization": f"Bearer {khoa}", "Content-Type": "application/json"})
    try:
        return 200, json.load(urllib.request.urlopen(r, timeout=180))
    except urllib.error.HTTPError as e:
        return e.code, {}


def chat(khoa, cau):
    return goi("/v1/chat/completions", {"model": "dts-chat", "max_tokens": 60, "temperature": 0,
                                        "messages": [{"role": "user", "content": cau}]}, khoa)


def che(cau):
    ma, kq = goi("/guardrails/apply_guardrail", {"guardrail_name": "che-du-lieu-ca-nhan", "text": cau, "language": "en"},
                 os.environ["LITELLM_MASTER_KEY"])
    return kq.get("response_text", f"lỗi HTTP {ma}")


def kiem_khoa():
    ma, kq = chat(KEY_AGENT, "Trả lời đúng một từ: xin chào")
    yield "Khóa của agent gọi được model", ma == 200, kq["choices"][0]["message"]["content"] if ma == 200 else ma
    ma, _ = chat("sk-khoa-sai", "xin chào")
    yield "Khóa sai bị chặn", ma in (400, 401, 403), f"HTTP {ma}"
    ma, _ = goi("/v1/embeddings", {"model": "dts-embedding", "input": "a"}, KEY_WEBUI)
    yield "Khóa Open WebUI không dùng được model ngoài quyền", ma in (400, 401, 403), f"HTTP {ma}"


def kiem_che():
    goc = "Khách Nguyễn Văn An, CCCD 001099012345, điện thoại 0912 345 678, email an.nguyen@example.com"
    sau = che(goc)
    lo = [x for x in ("001099012345", "0912 345 678", "an.nguyen@example.com") if x in sau]
    print("  Trước khi che:", goc)
    print("  Model nhận   :", sau)
    yield "CCCD, điện thoại, email được che trước khi tới model", not lo and "lỗi HTTP" not in sau, lo or "đã che"
    binh_thuong = "Đơn hàng 20261223 có 15 máy, giá 12500000 đồng"
    yield "Số thường không bị che nhầm", che(binh_thuong) == binh_thuong, che(binh_thuong)


if __name__ == "__main__":
    hong = 0
    for ten, dat, ghi_chu in (kiem_khoa() if sys.argv[1:] != ["che"] else kiem_che()):
        print(("ĐẠT  " if dat else "HỎNG ") + f"{ten} ({ghi_chu})")
        hong += not dat
    sys.exit(1 if hong else 0)
