"""Tạo khóa kết nối và hai quy trình mẫu để nạp vào n8n."""
import json
import os
import sys

KHOA_ID, KHOA_TEN = "dtsgateway000001", "AI Gateway DTS"
MODEL = {"openAiApi": {"id": KHOA_ID, "name": KHOA_TEN}}


def nut(ten, loai, phien_ban, vi_tri, tham_so=None, **them):
    return {"id": ten, "name": ten, "type": loai, "typeVersion": phien_ban, "position": vi_tri,
            "parameters": tham_so or {}, **them}


def noi(*cap):
    kq = {}
    for tu, toi, *x in cap:
        kieu, cua = (x + ["main", 0][len(x):])
        ds = kq.setdefault(tu, {}).setdefault(kieu, [])
        while len(ds) <= cua:
            ds.append([])
        ds[cua].append({"node": toi, "type": kieu, "index": 0})
    return kq


def model(vi_tri):
    return nut("Model qua gateway", "@n8n/n8n-nodes-langchain.lmChatOpenAi", 1.3, vi_tri, {
        "model": {"__rl": True, "mode": "id", "value": "dts-chat"}, "responsesApiEnabled": False,
        "options": {"temperature": 0, "maxTokens": 600}}, credentials=MODEL)


KET_THUC_ID = {"Đã chuyển phòng CNTT": "cntt", "Đã chuyển phòng Nhân sự": "nhansu", "Đã chuyển Lễ tân": "letan"}


def ket_thuc(ten, vi_tri, noi_dung):
    return nut(ten, "n8n-nodes-base.form", 2.5, vi_tri, {
        "operation": "completion", "completionTitle": ten, "completionMessage": noi_dung, "options": {}},
        webhookId=f"dts-{KET_THUC_ID[ten]}")


LOI_NHAN = "=Yêu cầu của {{ $('Form yêu cầu').item.json['Họ tên'] }}: {{ $('Form yêu cầu').item.json['Nội dung'] }}"

PHAN_LOAI = {
    "id": "dtsphanloai00001", "name": "DTS 1 - Phân loại yêu cầu", "active": False, "settings": {"executionOrder": "v1"},
    "nodes": [
        nut("Form yêu cầu", "n8n-nodes-base.formTrigger", 2.3, [0, 0], {
            "formTitle": "Gửi yêu cầu nội bộ DTS", "formDescription": "AI sẽ chuyển yêu cầu tới đúng phòng.",
            "formFields": {"values": [{"fieldLabel": "Họ tên", "requiredField": True},
                                      {"fieldLabel": "Nội dung", "fieldType": "textarea", "requiredField": True}]},
            "options": {}}, webhookId="dts-form-yeu-cau"),
        nut("AI phân loại", "@n8n/n8n-nodes-langchain.textClassifier", 1.1, [260, 0], {
            "inputText": "={{ $json['Nội dung'] }}",
            "categories": {"categories": [
                {"category": "CNTT", "description": "Máy tính, mạng, VPN, phần mềm, tài khoản, mật khẩu, máy in"},
                {"category": "Nhân sự", "description": "Nghỉ phép, lương, hợp đồng, bảo hiểm, tuyển dụng"}]},
            "options": {"fallback": "other"}}),
        model([260, 220]),
        ket_thuc("Đã chuyển phòng CNTT", [620, -160], LOI_NHAN),
        ket_thuc("Đã chuyển phòng Nhân sự", [620, 0], LOI_NHAN),
        ket_thuc("Đã chuyển Lễ tân", [620, 160], LOI_NHAN)],
    "connections": noi(("Form yêu cầu", "AI phân loại"), ("Model qua gateway", "AI phân loại", "ai_languageModel"),
                       ("AI phân loại", "Đã chuyển phòng CNTT", "main", 0),
                       ("AI phân loại", "Đã chuyển phòng Nhân sự", "main", 1),
                       ("AI phân loại", "Đã chuyển Lễ tân", "main", 2))}

TRO_LY = {
    "id": "dtstroly00000001", "name": "DTS 2 - Trợ lý tra cứu", "active": False, "settings": {"executionOrder": "v1"},
    "nodes": [
        nut("Khung chat", "@n8n/n8n-nodes-langchain.chatTrigger", 1.1, [0, 0], {"options": {}}, webhookId="dts-chat-tro-ly"),
        nut("Agent DTS", "@n8n/n8n-nodes-langchain.agent", 3.1, [260, 0], {"options": {"systemMessage":
            "Bạn là trợ lý nội bộ của công ty DTS. Luôn trả lời bằng tiếng Việt, ngắn gọn. "
            "Luôn gọi công cụ trước khi trả lời và chỉ trả lời theo kết quả công cụ. "
            "Hỏi về quy định thì gọi tim_quy_dinh và ghi nguồn. Không tìm thấy thì nói không tìm thấy, không được đoán."}}),
        model([160, 220]),
        nut("Nhớ hội thoại", "@n8n/n8n-nodes-langchain.memoryBufferWindow", 1.3, [320, 220]),
        # Chỉ cho ba công cụ đọc. Công cụ tạo đơn cần người duyệt nên không đưa vào đây.
        nut("Công cụ DTS (MCP)", "@n8n/n8n-nodes-langchain.mcpClientTool", 1.2, [480, 220], {
            "endpointUrl": "http://host.docker.internal:8000/mcp", "serverTransport": "httpStreamable",
            "authentication": "none", "include": "selected",
            "includeTools": ["tra_nhan_vien", "tra_ticket", "tim_quy_dinh"], "options": {}})],
    "connections": noi(("Khung chat", "Agent DTS"), ("Model qua gateway", "Agent DTS", "ai_languageModel"),
                       ("Nhớ hội thoại", "Agent DTS", "ai_memory"), ("Công cụ DTS (MCP)", "Agent DTS", "ai_tool"))}

if __name__ == "__main__":
    if sys.argv[1] == "khoa":
        print(json.dumps([{"id": KHOA_ID, "name": KHOA_TEN, "type": "openAiApi",
                           "data": {"apiKey": os.environ["KEY_N8N"], "url": "http://gateway:4000/v1"}}]))
    else:
        print(json.dumps([PHAN_LOAI, TRO_LY], ensure_ascii=False))
