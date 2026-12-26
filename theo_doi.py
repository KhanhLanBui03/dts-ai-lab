"""Gửi từng bước của agent tới Phoenix (Lab 13). Phoenix chưa bật thì không làm gì."""
import socket

PHOENIX = "http://127.0.0.1:6006"


def _phoenix_dang_chay() -> bool:
    with socket.socket() as s:
        s.settimeout(0.3)
        return s.connect_ex(("127.0.0.1", 6006)) == 0


def bat(khung: str) -> bool:
    """khung: 'agent-framework' hoặc 'langchain'."""
    if not _phoenix_dang_chay():
        return False
    from phoenix.otel import BatchSpanProcessor, HTTPSpanExporter, register

    dich = f"{PHOENIX}/v1/traces"
    noi_nhan = register(project_name=f"dts-{khung}", endpoint=dich, batch=True, verbose=False)
    if khung == "langchain":
        from openinference.instrumentation.langchain import LangChainInstrumentor
        LangChainInstrumentor().instrument(tracer_provider=noi_nhan)
    else:
        from agent_framework.observability import enable_instrumentation
        from openinference.instrumentation.agent_framework import AgentFrameworkToOpenInferenceProcessor
        # Đổi sang định dạng Phoenix hiểu trước, rồi mới gửi đi
        noi_nhan.add_span_processor(AgentFrameworkToOpenInferenceProcessor())
        noi_nhan.add_span_processor(BatchSpanProcessor(endpoint=dich))
        # Ghi cả câu hỏi và câu trả lời: chỉ dùng với dữ liệu giả lập
        enable_instrumentation(enable_sensitive_data=True)
    print(f"Đang ghi từng bước vào Phoenix: {PHOENIX}")
    return True
