#!/bin/bash
# Bộ lab AI nội bộ DTS. Gõ ./lab.sh để xem danh sách lệnh.
set -u
export PYTHONUNBUFFERED=1
export PATH="$PATH:$HOME/.orbstack/bin:/Applications/OrbStack.app/Contents/MacOS/xbin"
cd "$(dirname "$0")" || exit 1
mkdir -p .run
HOST_AI=${HOST_AI:-host.docker.internal}
COMPOSE="docker compose --env-file .env -f gateway/docker-compose.yml"

bao()  { printf '\n\033[1m%s\033[0m\n' "$*"; }
loi()  { printf '\nLỖI: %s\n' "$*" >&2; exit 1; }
doc()  { [ -f .env ] || loi "Chưa cài đặt. Chạy: ./lab.sh cai-dat"; set -a; . ./.env; set +a; }
LM_ID=$(cat .lm-studio 2>/dev/null)   # khác rỗng: model chat lấy từ LM Studio
nguon_chat() { # đặt CHAT_ID, CONG_CHAT theo nơi đang chạy model chat
  . ./.models; CONG_CHAT=5273
  if [ -n "$LM_ID" ]; then
    CHAT_ID=$LM_ID; CONG_CHAT=1234; TAT_SUY_NGHI=1
    song http://127.0.0.1:1234/v1/models || loi "LM Studio chưa bật server. Mở LM Studio, tab Developer, bật server."
  fi; }
song() { curl -s -o /dev/null --max-time 3 "$1"; }
cho()  { # cho <url> <giây> <tên>
  local i=0
  until curl -sf -o /dev/null --max-time 3 "$1"; do
    i=$((i+2)); [ $i -ge "$2" ] && loi "$3 chưa sẵn sàng. Xem: ./lab.sh nhat-ky"
    sleep 2
  done; }
chay_nen() { # chay_nen <tên> <lệnh...>
  local ten=$1; shift
  nohup "$@" > ".run/$ten.log" 2>&1 < /dev/null &
  echo $! > ".run/$ten.pid"; }
dang_chay() { [ -f ".run/$1.pid" ] && kill -0 "$(cat ".run/$1.pid")" 2>/dev/null; }
dung() { if dang_chay "$1"; then kill "$(cat ".run/$1.pid")"; echo "Đã tắt $1"; fi; rm -f ".run/$1.pid"; }
py() { .venv/bin/python "$@"; }

cai_dat() {
  if [ "$(uname)" = Darwin ]; then
    command -v brew >/dev/null || loi "Chưa có Homebrew."
    command -v node >/dev/null || brew install node || exit 1
    command -v uv >/dev/null || brew install uv || exit 1
    [ -d /Applications/OrbStack.app ] || command -v docker >/dev/null || brew install --cask orbstack || exit 1
  fi
  bao "Cài Foundry Local SDK và thư viện Python"
  (cd foundry && npm install --no-fund --no-audit) || loi "npm install không thành công"
  uv sync -q || loi "uv sync không thành công"
  if [ ! -f .env ]; then
    (umask 077; printf 'LITELLM_MASTER_KEY=sk-%s\nLITELLM_SALT_KEY=sk-%s\nDB_PASSWORD=%s\n' \
      "$(openssl rand -hex 24)" "$(openssl rand -hex 24)" "$(openssl rand -hex 16)" > .env)
  fi
  py cong-cu/du_lieu.py || exit 1
  bao "Cài xong. Bước tiếp theo: ./lab.sh 1"
}

bat_model() {
  if song http://127.0.0.1:5273/v1/models && [ -f .models ]; then return; fi
  if ! dang_chay model; then
    rm -f .models
    [ -z "${CHAT_MODEL:-}" ] && [ -s .chat-model ] && export CHAT_MODEL=$(cat .chat-model)   # model đã chọn ở giao diện web
    [ -n "$LM_ID" ] && export CHAT_MODEL=khong
    bao "Bật máy chủ model Foundry Local (lần đầu phải tải model, có thể mất nhiều phút)"
    chay_nen model node foundry/serve.mjs
  fi
  local n=0 moi
  until [ -f .models ] && grep -q "SẴN SÀNG" .run/model.log; do
    dang_chay model || { cat .run/model.log; loi "Máy chủ model không chạy được"; }
    moi=$(wc -l < .run/model.log); [ "$moi" -gt "$n" ] && { tail -n +$((n+1)) .run/model.log; n=$moi; }
    sleep 2
  done
}

bat_gateway() {
  bat_model; doc
  if ! docker info >/dev/null 2>&1; then
    [ "$(uname)" = Darwin ] && open -a OrbStack
    bao "Đang mở OrbStack. Nếu cửa sổ OrbStack hỏi, bấm đồng ý."
    local i=0; until docker info >/dev/null 2>&1; do i=$((i+2)); [ $i -ge 180 ] && loi "OrbStack chưa chạy"; sleep 2; done
  fi
  nguon_chat
  KHOA_CHAT=khong-can
  if [ "${USE_NOVENTIQ_ROUTER:-1}" = 1 ] && [ -s .run/router-gateway.key ] && song http://127.0.0.1:8100/; then
    CONG_CHAT=8100
    KHOA_CHAT=$(cat .run/router-gateway.key)
  fi
  sed -e "s|__CONG_CHAT__|$CONG_CHAT|" -e "s|__KHOA_CHAT__|$KHOA_CHAT|" -e "s|__CHAT_ID__|$CHAT_ID|" -e "s|__EMBED_ID__|$EMBED_ID|" -e "s|__HOST__|$HOST_AI|" gateway/config.mau.yaml \
    | if [ "${TAT_SUY_NGHI:-0}" = 1 ]; then cat; else sed "/tat-suy-nghi/d"; fi > .run/config.yaml
  local doi=0; cmp -s .run/config.yaml gateway/config.yaml || { cat .run/config.yaml > gateway/config.yaml; doi=1; }
  if [ $doi = 1 ] || ! song http://127.0.0.1:4000/health/liveliness; then
    bao "Bật AI Gateway (lần đầu phải tải vài GB)"
    $COMPOSE up -d || loi "Không bật được gateway"
    [ $doi = 1 ] && $COMPOSE restart gateway
  fi
  cho http://127.0.0.1:4000/health/readiness 240 "AI Gateway"
  py gateway/tao_khoa.py || loi "Không tạo được khóa"
  doc
}

bat_mcp() {
  bat_gateway
  [ -f cong-cu/dts.db ] || py cong-cu/du_lieu.py
  dang_chay mcp || { bao "Bật MCP server"; chay_nen mcp .venv/bin/python cong-cu/server.py; }
  local i=0; until song http://127.0.0.1:8000/mcp; do i=$((i+1)); [ $i -ge 30 ] && loi "MCP server chưa chạy. Xem: ./lab.sh nhat-ky"; sleep 1; done
}

n8n_da_nap() { # quy trình mẫu đã có trong n8n chưa
  $COMPOSE exec -T n8n n8n list:workflow 2>/dev/null | grep -q dtstroly00000001; }

bat_n8n() {
  bat_rag; bao "Bật n8n (lần đầu phải tải khoảng 300 MB)"
  $COMPOSE --profile n8n up -d n8n || exit 1
  cho http://127.0.0.1:5678/healthz/readiness 180 "n8n"
  if ! n8n_da_nap; then
    local loai
    for loai in khoa quy-trinh; do
      py n8n/tao_file.py $loai | $COMPOSE exec -T n8n sh -c "umask 077; cat > /tmp/dts.json && n8n import:$([ $loai = khoa ] && echo credentials || echo workflow) --input=/tmp/dts.json; kq=\$?; rm -f /tmp/dts.json; exit \$kq" \
        > .run/n8n-nap.log 2>&1 || { cat .run/n8n-nap.log; loi "Không nạp được $loai vào n8n"; }
    done
  fi; }

DIFY_BAN=1.19.0
dify() { # chạy docker compose của Dify, không để lẫn biến môi trường của lab
  (cd .dify/docker && env -i HOME="$HOME" PATH="$PATH" ${DOCKER_HOST:+DOCKER_HOST="$DOCKER_HOST"} docker compose -p dts-dify "$@"); }

bat_dify() {
  bat_rag
  if [ ! -f .dify/docker/.env ]; then
    bao "Tải Dify $DIFY_BAN"
    [ -d .dify/docker ] || git -c advice.detachedHead=false clone -q --depth 1 -b $DIFY_BAN https://github.com/langgenius/dify.git .dify || loi "Không tải được Dify"
    (umask 077; { grep -v '^DIFY_AGENT_LOCAL_SANDBOX_AUTH_TOKEN=' .dify/docker/.env.example
      printf '\nDIFY_AGENT_LOCAL_SANDBOX_AUTH_TOKEN=%s\nEXPOSE_NGINX_PORT=127.0.0.1:8088\nEXPOSE_NGINX_SSL_PORT=127.0.0.1:8443\nEXPOSE_PLUGIN_DEBUGGING_PORT=127.0.0.1:5003\n' "$(openssl rand -hex 32)"
      echo "# Cho Dify gọi tới gateway và MCP server trên máy này"
      echo "SSRF_PROXY_ALLOW_PRIVATE_DOMAINS=host.docker.internal"; } > .dify/docker/.env)
  fi
  bao "Bật Dify (lần đầu phải tải khoảng 5 GB)"
  dify up -d || loi "Không bật được Dify"
  cho http://127.0.0.1:8088/console/api/setup 300 "Dify"; }

sao_luu() {
  bat_gateway
  local ten="dts-$(date +%Y%m%d-%H%M%S)"; local tam=".run/$ten"
  (umask 077; mkdir -p sao-luu "$tam") || exit 1
  $COMPOSE exec -T db pg_dump -U litellm -d litellm --clean --if-exists > "$tam/gateway.sql" || loi "Không sao lưu được cơ sở dữ liệu gateway"
  cp -R .env cong-cu/dts.db rag/tai-lieu rag/bo-cau-hoi.json "$tam/" || loi "Không chép được file"
  [ -f rag/chi-muc.npz ] && cp rag/chi-muc.npz "$tam/"
  if song http://127.0.0.1:5678/healthz; then
    $COMPOSE exec -T n8n sh -c 'n8n export:workflow --all --output=/tmp/qt.json >/dev/null 2>&1 && cat /tmp/qt.json; rm -f /tmp/qt.json' > "$tam/n8n-quy-trinh.json"
  fi
  (umask 077; tar -czf "sao-luu/$ten.tar.gz" -C .run "$ten") || loi "Không tạo được file sao lưu"
  rm -rf "$tam"
  bao "Đã sao lưu: sao-luu/$ten.tar.gz"
  echo "File này có mật khẩu và khóa trong .env. Cất nơi an toàn, đừng gửi cho ai."
}

khoi_phuc() { # khoi_phuc <file sao lưu>
  [ -f "${1:-}" ] || { ls sao-luu/*.tar.gz 2>/dev/null; loi "Chỉ rõ file. Ví dụ: ./lab.sh khoi-phuc sao-luu/<tên file>"; }
  local ten; ten=$(basename "$1" .tar.gz)
  read -r -p "Dữ liệu hiện tại sẽ bị thay bằng bản $ten. Gõ 'dong y' để tiếp tục: " tl
  [ "$tl" = "dong y" ] || { echo "Không thay đổi gì."; return; }
  bat_gateway
  rm -rf ".run/$ten"; tar -xzf "$1" -C .run && [ -f ".run/$ten/gateway.sql" ] || loi "File sao lưu hỏng"
  dung mcp; $COMPOSE stop gateway
  $COMPOSE exec -T db psql -q -v ON_ERROR_STOP=1 --single-transaction -U litellm -d litellm < ".run/$ten/gateway.sql" > .run/khoi-phuc.log 2>&1 \
    || { $COMPOSE start gateway; tail -5 .run/khoi-phuc.log; loi "Không khôi phục được cơ sở dữ liệu, dữ liệu cũ vẫn giữ"; }
  # Giữ mật khẩu cơ sở dữ liệu hiện tại, các khóa khác lấy từ bản sao lưu
  (umask 077; { grep -v '^DB_PASSWORD=' ".run/$ten/.env"; grep '^DB_PASSWORD=' .env; } > .run/env.moi) && cat .run/env.moi > .env; rm -f .run/env.moi
  cp ".run/$ten/dts.db" cong-cu/dts.db; cp ".run/$ten/bo-cau-hoi.json" rag/
  rm -rf rag/tai-lieu; cp -R ".run/$ten/tai-lieu" rag/tai-lieu
  [ -f ".run/$ten/chi-muc.npz" ] && cp ".run/$ten/chi-muc.npz" rag/
  rm -rf ".run/$ten"
  (unset $(sed -n 's/^\([A-Z_]*\)=.*/\1/p' .env); $COMPOSE up -d gateway) || exit 1
  bao "Đã khôi phục từ $ten. Kiểm tra lại bằng: ./lab.sh 8"
}

bat_rag() { bat_mcp; [ -f rag/chi-muc.npz ] || py rag/lap_chi_muc.py || loi "Không lập được chỉ mục"; }

case "${1:-}" in
  cai-dat) cai_dat ;;
  1) bat_model; nguon_chat
     bao "Lab 1: hỏi thẳng model $CHAT_ID"
     curl -s "http://127.0.0.1:$CONG_CHAT/v1/chat/completions" -H 'Content-Type: application/json' \
       -d "{\"model\":\"$CHAT_ID\",\"max_tokens\":200,\"chat_template_kwargs\":{\"enable_thinking\":$([ "${TAT_SUY_NGHI:-0}" = 1 ] && echo false || echo true)},\"messages\":[{\"role\":\"user\",\"content\":\"Giới thiệu ngắn về bạn bằng tiếng Việt.\"}]}" \
       | .venv/bin/python -c 'import json,sys; print(json.load(sys.stdin)["choices"][0]["message"]["content"])' ;;
  2) bat_gateway; bao "Lab 2: khóa và phân quyền ở AI Gateway"; py kiem-thu/gateway.py khoa
     echo "Trang quản trị: http://localhost:4000/ui (user: admin, mật khẩu: ./lab.sh mat-khau)" ;;
  3) bat_gateway; bao "Lab 3: che dữ liệu cá nhân"; py kiem-thu/gateway.py che ;;
  4) bat_mcp; bao "Lab 4: công cụ MCP"; py cong-cu/thu.py ;;
  5) bat_mcp; bao "Lab 5: tìm trong tài liệu DTS"; py rag/lap_chi_muc.py ;;
  6) bat_rag; bao "Lab 6: agent DTS"; py agent/chat.py ;;
  7) bat_rag; bao "Lab 7: giao diện"
     $COMPOSE --profile webui up -d webui || exit 1
     dang_chay devui || chay_nen devui .venv/bin/python agent/devui.py
     cho http://127.0.0.1:3000/health 300 "Open WebUI"; cho http://127.0.0.1:8090/health 60 "DevUI"
     echo "Chat cho người dùng: http://localhost:3000"
     echo "Xem agent làm việc : http://localhost:8090"
     [ "$(uname)" = Darwin ] && open http://localhost:3000 http://localhost:8090 ;;
  8) bat_rag; bao "Lab 8: nghiệm thu"; py kiem-thu/nghiem_thu.py ;;
  9) echo "Lab 9 là đổi model sang LM Studio: ./lab.sh dung-lm <tên model>. Các bước nằm trong tài liệu." ;;
  10) bat_rag; nguon_chat; bao "Lab 10: LangChain"
     (cd lab-langchain && uv sync -q) || loi "Không cài được LangChain"
     MODEL_URL="http://127.0.0.1:$CONG_CHAT/v1" MODEL_ID="$CHAT_ID" TAT_SUY_NGHI="${TAT_SUY_NGHI:-0}" \
       lab-langchain/.venv/bin/python lab-langchain/chuoi.py || loi "Chuỗi LangChain không chạy được"
     lab-langchain/.venv/bin/python lab-langchain/agent.py ;;
  11) bat_n8n; bao "Lab 11: n8n"; echo "Mở http://localhost:5678, tạo tài khoản, rồi mở quy trình DTS 1"
     [ "$(uname)" = Darwin ] && open http://localhost:5678 ;;
  12) bat_dify; bao "Lab 12: Dify"
     echo "Mở http://localhost:8088/install và làm theo tài liệu. Khi thêm model, dùng khóa in ra bằng: ./lab.sh khoa-dify"
     [ "$(uname)" = Darwin ] && open http://localhost:8088/install ;;
  khoa-dify) doc; echo "${KEY_DIFY:-Chưa có, chạy ./lab.sh 12 trước}" ;;
  13) doc; bao "Bật Phoenix (lần đầu phải tải khoảng 350 MB)"; bat_rag
     $COMPOSE --profile phoenix up -d phoenix || exit 1
     cho http://127.0.0.1:6006/healthz 180 "Phoenix"
     bao "Lab 13: Phoenix"; echo "Hỏi agent vài câu, rồi xem từng bước tại http://localhost:6006"
     [ "$(uname)" = Darwin ] && open http://localhost:6006
     py agent/chat.py ;;
  14) shift; bat_rag; bao "Lab 14: cập nhật tài liệu cho RAG"; py rag/van_hanh.py "${1:-cap-nhat}" ;;
  15) doc; bao "Lab 15: báo cáo vận hành"; py van-hanh/bao_cao.py ;;
  16) bat_rag; bao "Lab 16: DTS AI Studio"
     dang_chay studio || chay_nen studio .venv/bin/python giao-dien/may_chu.py
     cho http://127.0.0.1:8100/ 60 "Giao diện web"
     echo "Mở http://localhost:8100"
     [ "$(uname)" = Darwin ] && open http://localhost:8100 ;;
  sao-luu) sao_luu ;;
  khoi-phuc) khoi_phuc "${2:-}" ;;
  bat) bat_rag; bao "Tất cả đã bật" ;;
  tat) dung studio; dung devui; dung mcp; dung model
     [ -f .dify/docker/.env ] && dify stop
     [ -f .env ] && $COMPOSE --profile webui --profile n8n --profile phoenix stop ;;
  trang-thai)
     for d in "Model Foundry|http://127.0.0.1:5273/v1/models" "AI Gateway|http://127.0.0.1:4000/health/liveliness" \
              "MCP server|http://127.0.0.1:8000/mcp" "Open WebUI|http://127.0.0.1:3000/health" "DevUI|http://127.0.0.1:8090/health"; do
       if song "${d#*|}"; then echo "BẬT  ${d%%|*}"; else echo "TẮT  ${d%%|*}"; fi
     done
     if [ -n "$LM_ID" ]; then echo "Model chat: $LM_ID (LM Studio)"; elif [ -f .models ]; then echo "Model chat: $(sed -n 's/^CHAT_ID=//p' .models) (Foundry Local)"; fi ;;
  dung-lm) [ -n "${2:-}" ] || loi "Thiếu tên model. Ví dụ: ./lab.sh dung-lm qwen/qwen3.8-27b"
     song http://127.0.0.1:1234/v1/models || loi "LM Studio chưa bật server. Mở LM Studio, tab Developer, bật server."
     curl -s http://127.0.0.1:1234/v1/models | grep -qF "\"$2\"" || { echo "Model LM Studio đang có:"; curl -s http://127.0.0.1:1234/v1/models | grep -o '"id": *"[^"]*"'; loi "Không thấy model $2"; }
     dung model; rm -f .models; echo "$2" > .lm-studio
     bao "Đã chuyển sang $2. Chạy tiếp: ./lab.sh 8" ;;
  dung-foundry) dung model; rm -f .models .lm-studio; bao "Đã chuyển về Foundry Local. Chạy tiếp: ./lab.sh 8" ;;
  mat-khau) doc; echo "${UI_PASSWORD:-$LITELLM_MASTER_KEY}" ;;
  doi-mat-khau) doc; read -r -s -p "Mật khẩu mới cho trang quản trị gateway: " mk; echo
     [ ${#mk} -ge 8 ] || loi "Mật khẩu cần ít nhất 8 ký tự"
     case "$mk" in *[!A-Za-z0-9@._-]*) loi "Chỉ dùng chữ không dấu, số và các ký tự @ . _ -" ;; esac
     (umask 077; { grep -v '^UI_PASSWORD=' .env; echo "UI_PASSWORD=$mk"; } > .run/env.moi) && cat .run/env.moi > .env; rm -f .run/env.moi
     $COMPOSE up -d gateway && cho http://127.0.0.1:4000/health/readiness 240 "AI Gateway" && bao "Đã đổi. Đăng nhập: http://localhost:4000/ui, tài khoản admin" ;;
  nhat-ky) tail -n 30 .run/*.log 2>/dev/null; [ -f .env ] && $COMPOSE logs --tail 30 gateway ;;
  *) cat <<'H'
Cách dùng: ./lab.sh <lệnh>
  cai-dat     Cài một lần cho máy mới
  1           Máy chủ model Foundry Local
  2           AI Gateway: khóa, phân quyền
  3           Che dữ liệu cá nhân
  4           MCP: công cụ cho agent
  5           RAG: tìm trong tài liệu
  6           Agent: chat trong Terminal
  7           Giao diện web: Open WebUI và DevUI
  8           Nghiệm thu và xuất báo cáo
  9           Đổi model sang LM Studio (xem tài liệu)
  10          LangChain: chuỗi và agent
  11          n8n: tự động hóa quy trình
  12          Dify: dựng agent bằng kéo thả
  13          Phoenix: xem từng bước agent làm
  14          Cập nhật tài liệu RAG (14 sinh: viết câu hỏi kiểm tra, 14 lui: lùi phiên bản)
  15          Báo cáo vận hành
  16          DTS AI Studio: giao diện web quản lý
  sao-luu | khoi-phuc <file>  Sao lưu, khôi phục
  trang-thai  Xem dịch vụ nào đang bật, model gì
  bat | tat   Bật hoặc tắt tất cả
  dung-lm <model>  Lấy model chat từ LM Studio (cổng 1234)
  dung-foundry     Lấy model chat từ Foundry Local (mặc định)
  nhat-ky     Xem lỗi
  mat-khau    Mật khẩu trang quản trị gateway
  doi-mat-khau  Đổi mật khẩu đó
H
esac
