"""Tạo khóa ảo riêng cho từng ứng dụng trên AI Gateway rồi ghi vào .env."""
import json
import os
import sys
import urllib.error
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from chung import GATEWAY, GOC

MASTER = os.environ["LITELLM_MASTER_KEY"]
UNG_DUNG = {
    "KEY_AGENT": {"key_alias": "agent-dts", "models": ["dts-chat", "dts-embedding"], "max_budget": 5,
                  "budget_duration": "30d", "rpm_limit": 120},
    "KEY_WEBUI": {"key_alias": "open-webui", "models": ["dts-chat"], "max_budget": 5,
                  "budget_duration": "30d", "rpm_limit": 60},
    "KEY_N8N": {"key_alias": "n8n", "models": ["dts-chat"], "max_budget": 5, "budget_duration": "30d", "rpm_limit": 60},
    "KEY_DIFY": {"key_alias": "dify", "models": ["dts-chat", "dts-embedding"], "max_budget": 5,
                 "budget_duration": "30d", "rpm_limit": 60},
}


def goi(duong, du_lieu=None, khoa=MASTER):
    r = urllib.request.Request(GATEWAY + duong, headers={"Authorization": f"Bearer {khoa}", "Content-Type": "application/json"},
                               data=json.dumps(du_lieu).encode() if du_lieu is not None else None)
    return json.load(urllib.request.urlopen(r, timeout=30))


for ten, cau_hinh in UNG_DUNG.items():
    cu = os.environ.get(ten, "")
    if cu:
        try:
            goi("/v1/models", khoa=cu)
            print(f"{ten}: khóa cũ còn dùng được")
            continue
        except urllib.error.HTTPError:
            pass
    try:
        goi("/key/delete", {"key_aliases": [cau_hinh["key_alias"]]})
    except urllib.error.HTTPError:
        pass
    moi = goi("/key/generate", cau_hinh)["key"]
    env = GOC / ".env"
    dong = [d for d in env.read_text().splitlines() if not d.startswith(ten + "=")]
    env.write_text("\n".join(dong + [f"{ten}={moi}"]) + "\n")
    print(f"{ten}: đã tạo khóa cho {cau_hinh['key_alias']}, được dùng {', '.join(cau_hinh['models'])}")
