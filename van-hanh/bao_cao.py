"""Lab 15: báo cáo vận hành trong ngày: dịch vụ, mức dùng theo ứng dụng, lỗi, tốc độ, cảnh báo."""
import datetime as dt
import json
import os
import socket
import sys
import urllib.request
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from chung import GATEWAY, GOC

DICH_VU = {"Model Foundry Local": 5273, "AI Gateway": 4000, "MCP server": 8000, "Open WebUI": 3000,
           "n8n": 5678, "Phoenix": 6006, "Dify": 8088,
           "Noventiq AI Studio": 8100}
BAT_BUOC = {"Model Foundry Local", "AI Gateway", "MCP server"}


def goi(duong: str) -> dict:
    r = urllib.request.Request(GATEWAY + duong, headers={"Authorization": f"Bearer {os.environ['LITELLM_MASTER_KEY']}"})
    return json.load(urllib.request.urlopen(r, timeout=30))


def dang_mo(cong: int) -> bool:
    with socket.socket() as s:
        s.settimeout(0.5)
        return s.connect_ex(("127.0.0.1", cong)) == 0


def so_lieu() -> dict:
    """Dịch vụ, mức dùng theo ứng dụng, ngân sách và cảnh báo, để in ra hoặc đưa lên giao diện web."""
    canh_bao, dich_vu = [], []
    for ten, cong in DICH_VU.items():
        mo = dang_mo(cong)
        dich_vu.append({"ten": ten, "cong": cong, "mo": mo})
        if not mo and ten in BAT_BUOC:
            canh_bao.append(f"{ten} đang tắt")
    kq = {"dich_vu": dich_vu, "muc_dung": [], "ngan_sach": [], "sao_luu": None, "canh_bao": canh_bao, "co_gateway": dang_mo(4000)}
    if not kq["co_gateway"] or not os.environ.get("LITELLM_MASTER_KEY"):
        return kq

    # Gateway tính ngày theo giờ quốc tế (UTC), nên lấy từ hôm qua tới hôm nay
    nay = dt.datetime.now(dt.timezone.utc).date()
    khoa = goi("/key/list?return_full_object=true&size=100")["keys"]
    ten_khoa = {k["token"]: k.get("key_alias") or "(không tên)" for k in khoa}
    gop: dict[str, dict] = {}
    for ngay in goi(f"/user/daily/activity?start_date={nay - dt.timedelta(days=1)}&end_date={nay}&page_size=1000")["results"]:
        for model in ngay["breakdown"]["models"].values():
            for ma, k in model["api_key_breakdown"].items():
                m, g = k["metrics"], gop.setdefault(ten_khoa.get(ma, "khác"), {"goi": 0, "loi": 0, "token": 0, "ms": 0, "do": 0})
                g["goi"] += m["api_requests"]
                g["loi"] += m["failed_requests"]
                g["token"] += m["total_tokens"]
                g["ms"] += m.get("total_response_time_ms", 0)
                g["do"] += m.get("timed_requests", 0)
    for ten, g in sorted(gop.items(), key=lambda x: -x[1]["token"]):
        kq["muc_dung"].append({"ten": ten, "goi": g["goi"], "loi": g["loi"], "token": g["token"],
                               "giay": round(g["ms"] / g["do"] / 1000, 1) if g["do"] else 0})
        if g["goi"] >= 10 and g["loi"] / g["goi"] > 0.05:
            canh_bao.append(f"{ten}: {g['loi']}/{g['goi']} lần gọi bị lỗi, xem mục Logs ở trang quản trị gateway")
    for k in khoa:
        if k.get("max_budget"):
            da_dung = k.get("spend") or 0
            phan = da_dung / k["max_budget"] * 100
            kq["ngan_sach"].append({"ten": ten_khoa[k["token"]], "da_dung": da_dung, "toi_da": k["max_budget"],
                                    "phan_tram": phan, "model": k.get("models") or []})
            if phan >= 80:
                canh_bao.append(f"{ten_khoa[k['token']]} đã dùng {phan:.0f}% ngân sách")
    sao_luu = sorted((GOC / "sao-luu").glob("*.tar.gz"))
    if not sao_luu:
        canh_bao.append("Chưa có bản sao lưu nào. Chạy: ./lab.sh sao-luu")
    else:
        kq["sao_luu"] = sao_luu[-1].name
        tuoi = dt.datetime.now() - dt.datetime.fromtimestamp(sao_luu[-1].stat().st_mtime)
        if tuoi.days >= 1:
            canh_bao.append(f"Bản sao lưu gần nhất đã {tuoi.days} ngày")
    return kq


if __name__ == "__main__":
    d = so_lieu()
    print("DỊCH VỤ")
    for v in d["dich_vu"]:
        print(f"  {'BẬT ' if v['mo'] else 'TẮT '} {v['ten']} (cổng {v['cong']})")
    if not d["co_gateway"]:
        print("\nGateway đang tắt nên không đọc được số liệu. Chạy: ./lab.sh bat")
        sys.exit(1)
    print("\nMỨC DÙNG HAI NGÀY GẦN NHẤT")
    print(f"  {'Ứng dụng':<16}{'Lần gọi':>9}{'Lỗi':>6}{'Token':>10}{'Giây/lần':>10}")
    for g in d["muc_dung"]:
        print(f"  {g['ten']:<16}{g['goi']:>9}{g['loi']:>6}{g['token']:>10}{g['giay']:>10.1f}")
    print("\nNGÂN SÁCH THÁNG (giá nội bộ giả định)")
    for k in d["ngan_sach"]:
        print(f"  {k['ten']:<16}{k['da_dung']:>9.4f} / {k['toi_da']:g} USD ({k['phan_tram']:.0f}%)")
    if d["sao_luu"]:
        print(f"\nSAO LƯU GẦN NHẤT\n  {d['sao_luu']}")
    print("\nCẢNH BÁO")
    print("\n".join(f"  ! {c}" for c in d["canh_bao"]) or "  Không có")
