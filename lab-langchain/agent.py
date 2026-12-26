"""Bước 2: agent LangChain, dùng lại AI Gateway và MCP server của lab."""
import asyncio
import datetime as dt
import sys
import uuid
from pathlib import Path

from langchain.agents import create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware
from langchain_core.messages import AIMessage
from langchain_mcp_adapters.client import MultiServerMCPClient
from langchain_openai import ChatOpenAI
from langgraph.checkpoint.memory import InMemorySaver
from langgraph.types import Command

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import theo_doi
from chung import GATEWAY, KEY_AGENT, MCP_URL

HUONG_DAN = f"""Bạn là trợ lý nội bộ của công ty DTS. Hôm nay là {dt.date.today():%Y-%m-%d}.
Luôn trả lời bằng tiếng Việt, ngắn gọn.
- Hỏi về nhân viên, ngày phép còn lại: gọi tra_nhan_vien.
- Hỏi về ticket: gọi tra_ticket.
- Hỏi về quy định, thời hạn, mức tiền, thủ tục: gọi tim_quy_dinh, cuối câu ghi "Nguồn: " kèm giá trị nguon.
- Muốn xin nghỉ: gọi tao_don_nghi.
Luôn gọi công cụ trước khi trả lời, chỉ trả lời theo kết quả công cụ, không được đoán.
Nếu người dùng từ chối cho chạy công cụ thì nói rõ việc đó chưa được thực hiện."""

# Chỉ các công cụ đọc được chạy tự do. Công cụ khác, kể cả công cụ thêm sau này, phải hỏi người dùng.
CHI_DOC = {"tra_nhan_vien", "tra_ticket", "tim_quy_dinh"}


async def tao_agent():
    cong_cu = await MultiServerMCPClient({"dts": {"transport": "streamable_http", "url": MCP_URL}}).get_tools()
    can_duyet = {c.name: {"allowed_decisions": ["approve", "reject"]} for c in cong_cu if c.name not in CHI_DOC}
    return create_agent(
        ChatOpenAI(model="dts-chat", base_url=f"{GATEWAY}/v1", api_key=KEY_AGENT, temperature=0, max_tokens=600),
        tools=cong_cu, system_prompt=HUONG_DAN,
        middleware=[HumanInTheLoopMiddleware(interrupt_on=can_duyet)],
        checkpointer=InMemorySaver())


async def hoi(agent, phien, cau, duyet):
    cau_hinh = {"configurable": {"thread_id": phien}}
    dau_vao = {"messages": [{"role": "user", "content": cau}]}
    da_in = set()
    while True:
        async for buoc in agent.astream(dau_vao, cau_hinh, stream_mode="updates"):
            for cap_nhat in buoc.values():
                for m in (cap_nhat.get("messages") or []) if isinstance(cap_nhat, dict) else []:
                    if isinstance(m, AIMessage):
                        for c in m.tool_calls:
                            if c["id"] in da_in:  # sau khi duyệt, LangChain gửi lại cùng lời gọi
                                continue
                            da_in.add(c["id"])
                            print(f"  [gọi công cụ] {c['name']}({c['args']})")
        trang_thai = await agent.aget_state(cau_hinh)
        if not trang_thai.interrupts:
            return trang_thai.values["messages"][-1].text
        quyet_dinh = []
        for y in trang_thai.interrupts[0].value["action_requests"]:
            ok = await duyet(y["name"], y["args"])
            quyet_dinh.append({"type": "approve"} if ok else {"type": "reject", "message": "Người dùng không đồng ý."})
        dau_vao = Command(resume={"decisions": quyet_dinh})


async def duyet_ban_phim(ten, tham_so):
    print(f"  [cần duyệt] {ten}({tham_so})")
    return (await asyncio.to_thread(input, "  Đồng ý? (c/k): ")).strip().lower() in ("c", "co", "có")


async def main():
    theo_doi.bat("langchain")
    agent, phien = await tao_agent(), str(uuid.uuid4())
    print("Agent LangChain sẵn sàng. Gõ 'thoat' để dừng.")
    while True:
        cau = (await asyncio.to_thread(input, "\nBạn: ")).strip()
        if cau.lower() in ("thoat", "thoát"):
            break
        if cau:
            print("Agent:", await hoi(agent, phien, cau, duyet_ban_phim))


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except (KeyboardInterrupt, EOFError):
        print()
