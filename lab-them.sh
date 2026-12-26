#!/bin/bash
# Lab 18, 19, 20, Qdrant và chuyển thư mục. File này chỉ thêm mới, không sửa file nào có sẵn trong bộ lab.
set -u
export PATH="$PATH:$HOME/.orbstack/bin:/Applications/OrbStack.app/Contents/MacOS/xbin:/opt/homebrew/bin"
cd "$(dirname "$0")" || exit 1
mkdir -p .run
bao() { printf '\n\033[1m%s\033[0m\n' "$*"; }
loi() { printf '\nLỖI: %s\n' "$*" >&2; exit 1; }
cho() { # cho <url> <giây> <tên>
  local i=0
  until curl -sf -o /dev/null --max-time 3 "$1"; do
    i=$((i+2)); [ $i -ge "$2" ] && loi "$3 chưa sẵn sàng. Gửi tôi ảnh màn hình này."
    sleep 2
  done; }
mo() { echo "Mở $1"; [ "$(uname)" = Darwin ] && open "$1"; }
[ -f lab.sh ] || loi "Đặt file này vào thư mục dts-ai-lab, cạnh lab.sh, rồi chạy lại."
[ -f .env ] || loi "Chưa cài đặt. Chạy: ./lab.sh cai-dat"
COMPOSE="docker compose --env-file .env -f gateway/docker-compose.yml"
[ -f gateway/qdrant.yml ] && COMPOSE="$COMPOSE -f gateway/qdrant.yml"   # có sau khi chạy: lab-them.sh qdrant

lab_18() {
  bash lab.sh bat || exit 1
  $COMPOSE --profile webui up -d webui || loi "Không bật được Open WebUI"
  cho http://127.0.0.1:3000/health 300 "Open WebUI"
  bao "Lab 18: chỉnh Open WebUI cho hợp với model chạy trên máy"
  # Chỉ đổi mục còn ở giá trị mặc định, không đụng phần bạn tự chỉnh
  $COMPOSE exec -T webui python3 - <<'PY'
import json, sqlite3, sys
moi = {
    # Không gửi kèm khoảng 11.000 token công cụ có sẵn ở mỗi câu
    "models.default_metadata": ("{}", {"capabilities": {"builtin_tools": False}}),
    # legacy: tự tìm trong kho tài liệu trước khi trả lời. Phần còn lại tắt suy nghĩ dài của Qwen.
    "models.default_params": ("{}", {"function_calling": "legacy",
        "custom_params": {"chat_template_kwargs": '{"enable_thinking": false}'}}),
    # Các lượt gọi phụ như đặt tiêu đề, gợi ý câu hỏi: cũng tắt suy nghĩ dài
    "system_model.params": ("{}", {"custom_params": {"chat_template_kwargs": '{"enable_thinking": false}'}}),
    # Bỏ lượt gọi model chỉ để viết lại câu hỏi trước khi tìm tài liệu
    "system_model.query.retrieval.enable": ("true", False),
}
c = sqlite3.connect("/app/backend/data/webui.db", timeout=20)
doi = sum(c.execute("update config set value = ? where key = ? and value = ?", (json.dumps(v), k, cu)).rowcount
          for k, (cu, v) in moi.items())
c.commit()
sys.exit(0 if doi else 3)
PY
  case $? in
    0) $COMPOSE --profile webui restart webui || exit 1; cho http://127.0.0.1:3000/health 300 "Open WebUI"; echo "Đã chỉnh xong" ;;
    3) echo "Đã chỉnh từ trước, không cần làm gì thêm" ;;
    *) loi "Không chỉnh được Open WebUI" ;;
  esac
  mo http://localhost:3000; }

lab_19() {
  local e=.dify/docker/.env b
  if [ ! -f $e ]; then
    local ban; ban=$(sed -n 's/^DIFY_BAN=//p' lab.sh); ban=${ban:-1.19.0}
    bao "Tải Dify $ban"
    [ -d .dify/docker ] || git -c advice.detachedHead=false clone -q --depth 1 -b "$ban" https://github.com/langgenius/dify.git .dify || loi "Không tải được Dify"
    (umask 077; { grep -v '^DIFY_AGENT_LOCAL_SANDBOX_AUTH_TOKEN=' .dify/docker/.env.example
      printf '\nDIFY_AGENT_LOCAL_SANDBOX_AUTH_TOKEN=%s\nEXPOSE_NGINX_PORT=127.0.0.1:8088\nEXPOSE_NGINX_SSL_PORT=127.0.0.1:8443\n' "$(openssl rand -hex 32)"
      echo "SSRF_PROXY_ALLOW_PRIVATE_DOMAINS=host.docker.internal"; } > $e)
  fi
  # Dify 1.19 không khởi động lại được khi mục này có kèm địa chỉ. Giữ cổng chỉ mở trong máy bằng file override.
  if grep -q '^EXPOSE_PLUGIN_DEBUGGING_PORT=127' $e; then
    sed 's/^EXPOSE_PLUGIN_DEBUGGING_PORT=.*/EXPOSE_PLUGIN_DEBUGGING_PORT=5003/' $e > .run/dify.env && cat .run/dify.env > $e; rm -f .run/dify.env
  fi
  [ -f .dify/docker/docker-compose.override.yaml ] || cat > .dify/docker/docker-compose.override.yaml <<'Y'
services:
  plugin_daemon:
    ports: !override ["127.0.0.1:5003:5003"]
Y
  # Thiếu hai dòng này thì nút Open web app của Dify mở nhầm sang cổng 3000 của Open WebUI
  for b in CONSOLE_WEB_URL APP_WEB_URL; do
    grep -q "^$b=" $e || echo "$b=http://localhost:8088" >> $e; done
  bash lab.sh 12; cho http://127.0.0.1:8088/console/api/setup 10 "Dify"; }

lab_20() {
  if ! curl -sf -o /dev/null --max-time 3 http://127.0.0.1:5001/health; then
    bao "Cài và bật Docling (lần đầu tải hơn 1 GB)"
    command -v uv >/dev/null || loi "Chưa có uv. Chạy: ./lab.sh cai-dat"
    (cd ocr && uv sync -q) || loi "Không cài được Docling"
    nohup ocr/.venv/bin/docling-serve run --host "${MCP_BIND:-127.0.0.1}" --port 5001 > .run/ocr.log 2>&1 < /dev/null &
    echo $! > .run/ocr.pid
    cho http://127.0.0.1:5001/health 900 "Docling"
  fi
  bao "Lab 20: đọc file scan"; .venv/bin/python ocr/thu.py; }

qdrant() {
  # Kho vector dùng chung, chỉ mở trong máy này. Trang xem: http://localhost:6333/dashboard
  cat > gateway/qdrant.yml <<'Y'
services:
  qdrant:
    image: qdrant/qdrant:v1.21.0
    restart: unless-stopped
    ports: ["127.0.0.1:6333:6333"]
    volumes: [qdrant:/qdrant/storage]
  webui:
    environment:
      VECTOR_DB: qdrant
      QDRANT_URI: http://qdrant:6333
volumes: { qdrant: {} }
Y
  COMPOSE="docker compose --env-file .env -f gateway/docker-compose.yml -f gateway/qdrant.yml"
  bao "Bật Qdrant"
  $COMPOSE up -d qdrant || loi "Không bật được Qdrant"
  cho http://127.0.0.1:6333/readyz 120 "Qdrant"
  lab_18
  local e=.dify/docker/.env m
  if [ -f $e ]; then
    bao "Cho Dify lưu kho tài liệu mới vào Qdrant"
    (umask 077; { grep -vE '^(VECTOR_STORE|QDRANT_URL|QDRANT_API_KEY)=' $e
      printf 'VECTOR_STORE=qdrant\nQDRANT_URL=http://host.docker.internal:6333\nQDRANT_API_KEY=\n'; } > .run/dify.env) && cat .run/dify.env > $e; rm -f .run/dify.env
    lab_19
    # Kho tạo từ trước còn nằm ở Weaviate, không chép sang thì trợ lý cũ sẽ không tìm thấy gì
    bao "Chép các kho tài liệu cũ của Dify sang Qdrant"
    (cd .dify/docker && env -i HOME="$HOME" PATH="$PATH" ${DOCKER_HOST:+DOCKER_HOST="$DOCKER_HOST"} docker compose -p dts-dify exec -T api flask vdb-migrate --scope knowledge) > .run/dify-qdrant.log 2>&1 \
      && ! grep -q "Failed to" .run/dify-qdrant.log && grep "Migration complete" .run/dify-qdrant.log || loi "Chưa chép được hết. Xem .run/dify-qdrant.log"
  fi
  mo http://localhost:6333/dashboard; }

chuyen() { # chuyen [thư mục cũ]: đem khóa và dữ liệu từ thư mục cũ sang thư mục này
  local cu=${1:-$HOME/dts-ai-lab} luu f k
  [ -f "$cu/lab.sh" ] && [ -f "$cu/.env" ] || loi "Không thấy bộ lab đã cài ở $cu"
  cu=$(cd "$cu" && pwd -P); [ "$cu" != "$(pwd -P)" ] || loi "Đang đứng ở thư mục cũ. Chạy lệnh này trong thư mục mới."
  # Cài trước, vì bước cài tạo lại dữ liệu mẫu. Dữ liệu cũ được chép đè sau đó.
  { [ -x .venv/bin/python ] && [ -d foundry/node_modules ] && [ -f .env ]; } || bash lab.sh cai-dat || loi "Không cài được. Chưa có gì bị thay đổi ở thư mục cũ."
  bao "Tắt các dịch vụ đang chạy từ $cu"
  (cd "$cu" && bash lab.sh tat) || loi "Không tắt được dịch vụ ở thư mục cũ. Chưa có gì bị thay đổi."
  luu=.run/truoc-khi-chuyen-$(date +%Y%m%d-%H%M%S); (umask 077; mkdir -p "$luu")
  # .env: khóa của thư mục cũ thắng, vì dữ liệu trong Docker được khóa bằng chúng. Mục chỉ có ở đây thì giữ.
  [ -f .env ] && cp -p .env "$luu/env"
  (umask 077; { cat "$cu/.env"; echo; [ -f "$luu/env" ] && while IFS= read -r f || [ -n "$f" ]; do
      k=${f%%=*}; [ "$k" != "$f" ] && ! grep -q "^$k=" "$cu/.env" && printf '%s\n' "$f"; done < "$luu/env"; true; } > .run/env.moi) && cat .run/env.moi > .env; rm -f .run/env.moi; chmod 600 .env
  for f in .chat-model .lm-studio cong-cu/dts.db gateway/qdrant.yml; do
    [ -f "$cu/$f" ] || continue
    [ -f "$f" ] && cp -p "$f" "$luu/$(basename "$f")"
    cp -p "$cu/$f" "$f"; done
  [ -d "$cu/sao-luu" ] && mkdir -p sao-luu && cp -Rn "$cu/sao-luu/." sao-luu/
  if [ -d "$cu/.dify" ]; then   # chuyển chỗ chứ không chép, để giữ nguyên dữ liệu Dify
    [ -d .dify ] && mv .dify "$luu/dify"
    mv "$cu/.dify" .dify || loi "Không chuyển được Dify"; fi
  bao "Đã chuyển. Bản cũ của các file bị thay nằm ở: $luu"
  echo "Chạy tiếp: ./lab.sh bat"
  echo "Đừng xóa $cu cho tới khi ./lab.sh 8 chạy đạt."; }

case "${1:-}" in
  qdrant) qdrant ;;
  chuyen) chuyen "${2:-}" ;;
  18) lab_18 ;;
  19) lab_19 ;;
  20) lab_20 ;;
  tat-ocr) [ -f .run/ocr.pid ] && kill "$(cat .run/ocr.pid)" 2>/dev/null && echo "Đã tắt Docling"; rm -f .run/ocr.pid ;;
  *) cat <<'H'
Cách dùng: ./lab-them.sh <lệnh>
  18        Quản trị Open WebUI
  19        Quản trị Dify
  20        Đọc file scan bằng Docling
  tat-ocr   Tắt Docling
  qdrant    Cho Open WebUI và Dify lưu tài liệu vào Qdrant
  chuyen    Đem khóa và dữ liệu từ ~/dts-ai-lab sang thư mục này
H
esac
