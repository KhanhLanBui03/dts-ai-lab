"""Chat với agent trong Terminal."""
import asyncio

from agent_framework import Message
from tao_agent import tao_agent, tao_cong_cu

import theo_doi


def in_cong_cu(tin):
    for m in tin:
        for c in m.contents:
            if c.type == "function_call":
                print(f"  [gọi công cụ] {c.name}({c.arguments})")


async def hoi(agent, phien, cau, duyet):
    kq = await agent.run(cau, session=phien)
    in_cong_cu(kq.messages)
    while kq.user_input_requests:
        tra_loi = []
        for y in kq.user_input_requests:
            ok = await duyet(y.function_call.name, y.function_call.arguments)
            tra_loi.append(y.to_function_approval_response(ok))
        kq = await agent.run(Message("user", tra_loi), session=phien)
        in_cong_cu(kq.messages)
    return kq.text


async def duyet_ban_phim(ten, tham_so):
    print(f"  [cần duyệt] {ten}({tham_so})")
    return (await asyncio.to_thread(input, "  Đồng ý? (c/k): ")).strip().lower() in ("c", "co", "có")


async def main():
    theo_doi.bat("agent-framework")
    async with tao_cong_cu() as cc:
        agent = tao_agent(cc)
        phien = agent.create_session()
        print("Trợ lý DTS sẵn sàng. Gõ 'thoat' để dừng.")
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
