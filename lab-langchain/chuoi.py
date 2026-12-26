"""Bước 1: chuỗi LangChain (câu lệnh mẫu -> model -> chữ), gọi thẳng model trên máy."""
import os

from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI

llm = ChatOpenAI(
    base_url=os.environ["MODEL_URL"], model=os.environ["MODEL_ID"], api_key="khong-can",
    temperature=0, max_tokens=200,
    extra_body={"chat_template_kwargs": {"enable_thinking": False}} if os.environ.get("TAT_SUY_NGHI") == "1" else None)

mau = ChatPromptTemplate.from_messages([
    ("system", "Dịch nội dung người dùng gửi sang {ngon_ngu}. Chỉ trả về bản dịch."),
    ("user", "{noi_dung}"),
])

chuoi = mau | llm | StrOutputParser()

if __name__ == "__main__":
    cau = "Máy tính của tôi bị hỏng, tôi cần hỗ trợ gấp."
    print("Câu gốc :", cau)
    print("Bản dịch:", chuoi.invoke({"ngon_ngu": "tiếng Anh", "noi_dung": cau}))
