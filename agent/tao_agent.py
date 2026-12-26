"""Agent trợ lý DTS: model đi qua AI Gateway, công cụ lấy từ MCP server."""
import datetime as dt
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from agent_framework import Agent, MCPStreamableHTTPTool
from agent_framework.openai import OpenAIChatCompletionClient

from chung import GATEWAY, KEY_AGENT, MCP_URL


def huong_dan() -> str:
    return f"""Bạn là trợ lý nội bộ của công ty DTS. Hôm nay là {dt.date.today():%Y-%m-%d}.
Luôn trả lời bằng tiếng Việt, ngắn gọn.
- Hỏi về nhân viên, ngày phép còn lại: gọi tra_nhan_vien.
- Hỏi về ticket: gọi tra_ticket.
- Hỏi về quy định, thời hạn, mức tiền, thủ tục, điều được hay không được làm: gọi tim_quy_dinh.
  Cuối câu trả lời phải ghi "Nguồn: " kèm giá trị nguon của đoạn đã dùng.
- Muốn xin nghỉ: gọi tao_don_nghi.
Luôn gọi công cụ phù hợp trước khi trả lời, chỉ trả lời theo kết quả công cụ.
Công cụ không trả về dữ liệu thì nói không tìm thấy, không được đoán.
Nếu người dùng không đồng ý cho chạy công cụ thì nói rõ việc đó chưa được thực hiện."""


def tao_cong_cu() -> MCPStreamableHTTPTool:
    return MCPStreamableHTTPTool(
        name="dts", url=MCP_URL, load_prompts=False,
        # Công cụ ghi dữ liệu phải được người dùng đồng ý trước khi chạy
        approval_mode={"default": "always_require", "always_require_approval": ["tao_don_nghi"],
                       "never_require_approval": ["tra_nhan_vien", "tra_ticket", "tim_quy_dinh"]})


def tao_agent(cong_cu) -> Agent:
    return Agent(
        client=OpenAIChatCompletionClient(model="dts-chat", base_url=f"{GATEWAY}/v1", api_key=KEY_AGENT),
        name="TroLyDTS", description="Trợ lý nhân sự và CNTT của DTS",
        instructions=huong_dan(), tools=[cong_cu],
        default_options={"temperature": 0, "max_tokens": 600})
