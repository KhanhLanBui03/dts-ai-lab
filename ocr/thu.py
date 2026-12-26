"""Đọc thử file scan mẫu bằng Docling, chọn bộ đọc chữ chạy được trên máy này."""
import json, pathlib, sys, time
import httpx

GOC = pathlib.Path(__file__).parent
MAU = GOC / "quy-dinh-gui-xe-scan.pdf"
URL = "http://127.0.0.1:5001/v1/convert/file"
BO_DOC = [("easyocr", ["vi"])]
if sys.platform == "darwin":  # Bộ đọc chữ có sẵn trong macOS, thử trước
    BO_DOC.insert(0, ("ocrmac", ["vi-VT", "en-US"]))

for ten, ngon_ngu in BO_DOC:
    print(f"\nĐọc thử bằng {ten} (lần đầu có thể mất vài phút)...")
    bat_dau = time.time()
    try:
        r = httpx.post(URL, files={"files": (MAU.name, MAU.read_bytes(), "application/pdf")}, timeout=600,
                       data={"to_formats": "md", "do_ocr": "true", "ocr_engine": ten, "ocr_lang": ngon_ngu})
        r.raise_for_status()
        chu = (r.json().get("document") or {}).get("md_content") or ""
    except (httpx.HTTPError, ValueError) as e:
        print(f"  {ten} không chạy được: {e}")
        continue
    # Hai con số và một từ có dấu: đủ biết bộ đọc nhận được tiếng Việt
    thieu = [x for x in ("120.000", "75.000", "Nhân viên") if x not in chu]
    if thieu:
        print(f"  {ten} đọc thiếu: {', '.join(thieu)}")
        continue
    print("\n" + chu.strip())
    print(f"\nĐẠT: {ten} đọc được file scan sau {time.time() - bat_dau:.0f} giây")
    tham_so = json.dumps({"do_ocr": True, "ocr_engine": ten, "ocr_lang": ngon_ngu})
    print("\nTrong Open WebUI, vào Settings > Documents và điền:")
    print("  Docling Server URL : http://host.docker.internal:5001")
    print(f"  Parameters         : {tham_so}")
    sys.exit(0)
print("\nHỎNG: chưa đọc được file scan. Xem lỗi trong file .run/ocr.log")
sys.exit(1)
