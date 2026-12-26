"""Mở DevUI để xem agent gọi công cụ từng bước."""
from agent_framework.devui import serve
from tao_agent import tao_agent, tao_cong_cu

serve(entities=[tao_agent(tao_cong_cu())], port=8090, auto_open=True, auth_enabled=False)
