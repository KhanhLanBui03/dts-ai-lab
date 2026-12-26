"""Lab 4: liệt kê và gọi thử các công cụ qua MCP."""
import asyncio
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from mcp import Client

from chung import MCP_URL


async def main():
    async with Client(MCP_URL) as c:
        for t in (await c.list_tools()).tools:
            print(f"- {t.name}: {t.description}")
        for ten, tham_so in [("tra_nhan_vien", {"ten_hoac_ma": "an"}), ("tra_ticket", {"ma_ticket": "IT-101"})]:
            kq = await c.call_tool(ten, tham_so)
            print(f"\n{ten}({tham_so})\n  -> {kq.content[0].text}")


asyncio.run(main())
