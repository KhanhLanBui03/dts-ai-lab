"use strict";

/* ==========================================================================
   Noventiq Multi-Machine AI Router UI
   Live Map (Sankey 3-column), Machines, Routing Rules, Requests,
   Benchmarks, API Keys & Connect, Audit Log — Bilingual VI / EN
   ========================================================================== */

window.ROUTER_I18N = {
  vi: {
    navRouter: "AI Router",
    pageLive: "Live Map",
    pageRouting: "Luật định tuyến",
    pageMachines: "Máy chủ AI (Machines)",
    pageRequests: "Lịch sử Request",
    pageBenchmarks: "Benchmarks",
    pageApiKeys: "API Keys & Kết nối",
    pageAudit: "Audit Log",

    liveTitle: "Live Map",
    liveSub: "Quan sát trực tiếp từng request đang đi qua khóa nào, model nào và máy chủ AI nào.",
    liveRouting: "Định tuyến trực tiếp",
    liveNow: "Hiện tại",
    live15m: "15 phút qua",
    liveInFlight: "đang chạy",
    liveWaiting: "đang chờ",
    liveCpm: "lần/phút",
    liveFailed15: "lỗi, 15 phút",
    colApiKeys: "API KEYS",
    colModels: "MODELS",
    colMachines: "MÁY CHỦ · BẬN NHẤT TRƯỚC",
    liveIdleLabel: "Đang rảnh",
    liveShow: "Hiện",
    liveHide: "Ẩn",
    liveHealthy: "Ổn định",
    liveDown: "Mất kết nối",
    legDirect: "Gọi trực tiếp theo tên",
    legRule: "Điều hướng theo luật",
    legFail: "Tỉ lệ lỗi (đoạn cuối)",
    legBusy: "Slot bận",
    legFree: "Slot rảnh",
    legHint: "Độ dày dải = lưu lượng. Di chuột lên dải để xem chi tiết.",
    cpmTitle: "Số lượt gọi mỗi phút, theo từng máy",
    cpm30m: "30 phút trước",
    cpm15m: "15 phút trước",
    cpmNow: "hiện tại",
    liveEmptyHint: "Chưa có request nào trong khoảng thời gian này. Hãy thử chat ở AI Playground, chạy Benchmark, hoặc bật Chế độ Demo để xem luồng Sankey đa máy!",

    machTitle: "Máy chủ AI (Upstreams / Machines)",
    machSub: "Kết nối nhiều máy chạy Foundry Local, LM Studio, Ollama hoặc vLLM trong mạng LAN/Tailscale vào cùng một Router.",
    btnAddMachine: "Thêm máy chủ",
    btnProbeAll: "Kiểm tra kết nối",
    machProbed: "Đã kiểm tra sức khỏe tất cả máy chủ",
    machAddTitle: "Thêm máy chủ AI mới",
    machEditTitle: "Chỉnh sửa máy chủ · {id}",
    machIdLbl: "Mã máy (ID không dấu)",
    machNameLbl: "Tên hiển thị",
    machEngineLbl: "Loại Engine",
    machUrlLbl: "Địa chỉ OpenAI API (Base URL)",
    machKeyLbl: "API Key của máy (nếu có)",
    machSlotsLbl: "Số slot đồng thời tối đa",
    machColorLbl: "Màu hiển thị biểu đồ",
    machEnabledLbl: "Kích hoạt máy trong cụm Router",
    machSaved: "Đã lưu máy chủ {id}",
    machDeleted: "Đã xóa máy chủ {id}",
    machDelTitle: "Xóa máy chủ {id}?",
    machDelBody: "Máy chủ này sẽ bị gỡ khỏi danh sách điều phối của Router.",

    ruleTitle: "Luật định tuyến (Routing Rules)",
    ruleSub: "Ưu tiên máy chủ theo API Key hoặc tên model, tự động chuyển máy dự phòng khi đầy slot hoặc lỗi.",
    btnAddRule: "Thêm luật mới",
    ruleAddTitle: "Tạo luật định tuyến",
    ruleEditTitle: "Sửa luật định tuyến",
    ruleNameLbl: "Tên luật (hiện trên Live Map)",
    ruleKeyPat: "Mẫu API Key (* = tất cả)",
    ruleModelPat: "Mẫu Model (vd: qwen*, *)",
    ruleStrategy: "Chiến lược chọn máy",
    stratPriority: "Theo thứ tự ưu tiên",
    stratLeastBusy: "Chọn máy rảnh slot nhất",
    ruleTargets: "Danh sách máy đích (chọn theo thứ tự ưu tiên)",
    ruleFallback: "Tự động chuyển sang máy dự phòng nếu máy chính bận/lỗi",
    ruleEnabled: "Đang bật luật này",
    ruleSaved: "Đã lưu luật định tuyến",
    ruleDeleted: "Đã xóa luật định tuyến",

    reqTitle: "Lịch sử Request",
    reqSub: "Nhật ký chi tiết từng request đi qua AI Playground và cổng Proxy chuẩn OpenAI (/v1/chat/completions).",
    reqEmpty: "Chưa ghi nhận request nào.",
    reqTime: "Thời điểm",
    reqKey: "API Key / Nguồn",
    reqModel: "Model",
    reqMachine: "Máy xử lý",
    reqRule: "Luật khớp",
    reqTtft: "TTFT",
    reqSpeed: "Tốc độ",
    reqStatus: "Trạng thái",

    benchTitle: "Benchmarks tốc độ giữa các máy",
    benchSub: "Chạy bài đo chuẩn đo TTFT và tốc độ sinh token (tok/s) trên từng máy chủ AI để so sánh hiệu năng.",
    benchMachine: "Chọn máy chủ",
    benchModel: "Model kiểm tra",
    benchTokens: "Số token đo",
    btnRunBench: "Chạy Benchmark",
    benchRunning: "Đang đo tốc độ sinh token...",
    benchDone: "Đo xong: {tps} tok/s · TTFT {ttft}ms",
    benchEmpty: "Chưa có kết quả benchmark nào.",

    keyTitle: "API Keys & Kết nối ứng dụng",
    keySub: "Cấp khóa Bearer riêng cho từng app/team (Open WebUI, n8n, Dify, IDE, Python...) gọi qua Noventiq AI Router.",
    btnNewKey: "Tạo API Key mới",
    keyNameLbl: "Tên ứng dụng / team (vd: liai-be-prod)",
    keyModelsLbl: "Giới hạn model (phân tách bằng dấu phẩy, để trống = tất cả)",
    keyCreatedTitle: "Đã tạo API Key — Hãy sao chép ngay!",
    keyCreatedNote: "Khóa bí mật chỉ hiển thị duy nhất một lần lúc tạo. Cất ở nơi an toàn.",
    keyDeleted: "Đã xóa API key",
    connectTitle: "Hướng dẫn kết nối chuẩn OpenAI",
    connectSub: "Trỏ mọi ứng dụng tương thích OpenAI SDK vào địa chỉ Router này để hiển thị trực tiếp trên Live Map:",

    auditTitle: "Audit Log (Nhật ký quản trị)",
    auditSub: "Ghi vết đầy đủ các thao tác đăng nhập, phân quyền, đổi cấu hình Router, máy chủ và benchmark.",
    auditEmpty: "Chưa có sự kiện quản trị nào.",
    colAuditTime: "Thời gian",
    colAuditUser: "Người thực hiện",
    colAuditAct: "Hành động",
    colAuditTarget: "Đối tượng",
    colAuditDetail: "Chi tiết",
  },
  en: {
    navRouter: "AI Router",
    pageLive: "Live Map",
    pageRouting: "Routing Rules",
    pageMachines: "Machines",
    pageRequests: "Requests",
    pageBenchmarks: "Benchmarks",
    pageApiKeys: "API Keys & Connect",
    pageAudit: "Audit Log",

    liveTitle: "Live Map",
    liveSub: "Where each request is going right now across API keys, models, and local AI machines.",
    liveRouting: "Live routing",
    liveNow: "Now",
    live15m: "Last 15 min",
    liveInFlight: "in flight",
    liveWaiting: "waiting",
    liveCpm: "calls/min",
    liveFailed15: "failed, 15 min",
    colApiKeys: "API KEYS",
    colModels: "MODELS",
    colMachines: "MACHINES · BUSIEST FIRST",
    liveIdleLabel: "Idle",
    liveShow: "Show",
    liveHide: "Hide",
    liveHealthy: "Healthy",
    liveDown: "Offline",
    legDirect: "Asked for by name",
    legRule: "Sent by a routing rule",
    legFail: "Failed share, at the end",
    legBusy: "Busy slot",
    legFree: "Free slot",
    legHint: "Ribbon width: requests in flight / volume. Hover a ribbon for details.",
    cpmTitle: "Calls per minute, by machine",
    cpm30m: "30 min ago",
    cpm15m: "15 min ago",
    cpmNow: "now",
    liveEmptyHint: "No requests in this time window yet. Send a prompt in AI Playground, run a Benchmark, or toggle Demo Mode to preview multi-machine Sankey routing!",

    machTitle: "AI Machines (Upstreams)",
    machSub: "Connect multiple Foundry Local, LM Studio, Ollama, or vLLM hosts over LAN/Tailscale into one central Router.",
    btnAddMachine: "Add Machine",
    btnProbeAll: "Probe Health",
    machProbed: "Probed health across all machines",
    machAddTitle: "Add Upstream Machine",
    machEditTitle: "Edit Machine · {id}",
    machIdLbl: "Machine ID (ASCII slug)",
    machNameLbl: "Display Name",
    machEngineLbl: "Engine Type",
    machUrlLbl: "OpenAI-compatible Base URL",
    machKeyLbl: "Upstream API Key (optional)",
    machSlotsLbl: "Max Concurrent Slots",
    machColorLbl: "Chart Accent Color",
    machEnabledLbl: "Enable machine in Router pool",
    machSaved: "Saved machine {id}",
    machDeleted: "Deleted machine {id}",
    machDelTitle: "Delete machine {id}?",
    machDelBody: "This host will be removed from the Router upstream pool.",

    ruleTitle: "Routing Rules",
    ruleSub: "Prioritize machines by API key or model glob pattern, with automatic failover when slots are full or a host errors.",
    btnAddRule: "Add Rule",
    ruleAddTitle: "Create Routing Rule",
    ruleEditTitle: "Edit Routing Rule",
    ruleNameLbl: "Rule Name (shown on Live Map)",
    ruleKeyPat: "API Key Pattern (* = any)",
    ruleModelPat: "Model Pattern (e.g. qwen*, *)",
    ruleStrategy: "Selection Strategy",
    stratPriority: "Strict priority order",
    stratLeastBusy: "Least busy slot ratio",
    ruleTargets: "Target Machines (ordered by priority)",
    ruleFallback: "Auto-fallback to other healthy machines when busy/failing",
    ruleEnabled: "Rule enabled",
    ruleSaved: "Saved routing rule",
    ruleDeleted: "Deleted routing rule",

    reqTitle: "Request Log",
    reqSub: "Live trace of every request routed through AI Playground and the OpenAI-compatible proxy (/v1/chat/completions).",
    reqEmpty: "No requests recorded yet.",
    reqTime: "Time",
    reqKey: "API Key / Source",
    reqModel: "Model",
    reqMachine: "Machine",
    reqRule: "Matched Rule",
    reqTtft: "TTFT",
    reqSpeed: "Speed",
    reqStatus: "Status",

    benchTitle: "Cross-Machine Benchmarks",
    benchSub: "Measure live TTFT and decode throughput (tok/s) on each upstream machine and compare results.",
    benchMachine: "Target Machine",
    benchModel: "Model ID",
    benchTokens: "Max Tokens",
    btnRunBench: "Run Benchmark",
    benchRunning: "Benchmarking live throughput...",
    benchDone: "Completed: {tps} tok/s · TTFT {ttft}ms",
    benchEmpty: "No benchmark runs recorded yet.",

    keyTitle: "API Keys & Connect",
    keySub: "Issue scoped Bearer keys for external apps (Open WebUI, n8n, Dify, IDEs, Python SDK) routing through Noventiq AI Router.",
    btnNewKey: "Create API Key",
    keyNameLbl: "App / Team Name (e.g. liai-be-prod)",
    keyModelsLbl: "Allowed models (comma-separated, blank = all)",
    keyCreatedTitle: "API Key Created — Copy Now!",
    keyCreatedNote: "This secret key is shown only once. Store it securely.",
    keyDeleted: "Deleted API key",
    connectTitle: "Connect via OpenAI SDK",
    connectSub: "Point any OpenAI-compatible client to this Router endpoint so traffic appears live on Live Map:",

    auditTitle: "Audit Log",
    auditSub: "Chronological security and administration trail of sign-ins, RBAC updates, router rules, machines, and benchmarks.",
    auditEmpty: "No audit events recorded yet.",
    colAuditTime: "Timestamp",
    colAuditUser: "Actor",
    colAuditAct: "Action",
    colAuditTarget: "Target",
    colAuditDetail: "Details",
  },
};

// ---------- Realistic Multi-Machine Demo Snapshot (Matches Octopus Live Map!) ----------
function demoLiveSnapshot(win) {
  const m1 = "#3b82f6", m2 = "#10b981", m3 = "#f59e0b", m4 = "#8b5cf6";
  const perMin = Array.from({ length: 30 }, (_, i) => {
    const bm = {};
    if (i < 20) bm["mac-studio-88"] = [2, 1, 2, 1, 4, 1, 2, 1, 1, 1, 1, 1, 1, 3, 1, 1, 3, 1, 0, 1][i];
    if (i === 18) bm["gpu-node-02"] = 2;
    if (i >= 22) {
      bm["mac-studio-88"] = [2, 1, 2, 1, 2, 2, 1, 0][i - 22] || 0;
      bm["nvq-gpu-5000"] = [1, 3, 2, 4, 2, 3, 5, 4][i - 22] || 0;
    }
    return { minute_offset: i - 29, by_machine: bm };
  });
  return {
    window: win,
    summary: { in_flight: 7, waiting: 0, calls_per_min: 3.2, failed_15m: 2 },
    keys: [
      { id: "noventiq-studio", calls: 35, in_flight: 5, failed: 2, failed_pct: 5.7 },
      { id: "nvq-agent-prod", calls: 12, in_flight: 2, failed: 0, failed_pct: 0 },
      { id: "crm-assistant", calls: 4, in_flight: 0, failed: 0, failed_pct: 0 },
    ],
    models: [
      { id: "qwen3.5-9b", calls: 44, in_flight: 7, failed: 2, ttft_p50: 1.54 },
      { id: "phi-4-mini", calls: 7, in_flight: 0, failed: 0, ttft_p50: 0.62 },
    ],
    machines: [
      { id: "mac-studio-88", name: "mac-studio-88", engine: "Foundry Local", color: m1, enabled: true, healthy: true, busy_slots: 5, max_slots: 10, in_flight: 5, calls_15m: 31, failed_15m: 2, decode_tps: 38.4, ttft_p50: 1.85, idle: false },
      { id: "nvq-gpu-5000", name: "nvq-gpu-5000", engine: "vLLM", color: m2, enabled: true, healthy: true, busy_slots: 2, max_slots: 20, in_flight: 2, calls_15m: 20, failed_15m: 0, decode_tps: 81.6, ttft_p50: 1.43, idle: false },
      { id: "gpu-node-02", name: "gpu-node-02", engine: "LM Studio", color: m3, enabled: true, healthy: true, busy_slots: 0, max_slots: 4, in_flight: 0, calls_15m: 0, failed_15m: 0, decode_tps: null, ttft_p50: null, idle: true },
      { id: "mac-mini-edge", name: "mac-mini-edge", engine: "Ollama", color: m4, enabled: true, healthy: true, busy_slots: 0, max_slots: 4, in_flight: 0, calls_15m: 0, failed_15m: 0, decode_tps: null, ttft_p50: null, idle: true },
    ],
    edges: {
      key_to_model: [
        { from: "noventiq-studio", to: "qwen3.5-9b", calls: 35, in_flight: 5, failed: 2, failed_pct: 5.7, rule: null, ttft_p50: 1.54 },
        { from: "nvq-agent-prod", to: "qwen3.5-9b", calls: 9, in_flight: 2, failed: 0, failed_pct: 0, rule: null, ttft_p50: 1.42 },
        { from: "nvq-agent-prod", to: "phi-4-mini", calls: 3, in_flight: 0, failed: 0, failed_pct: 0, rule: null, ttft_p50: 0.61 },
        { from: "crm-assistant", to: "phi-4-mini", calls: 4, in_flight: 0, failed: 0, failed_pct: 0, rule: null, ttft_p50: 0.65 },
      ],
      model_to_machine: [
        { from: "qwen3.5-9b", to: "mac-studio-88", calls: 31, in_flight: 5, failed: 2, failed_pct: 6.5, rule: "Noventiq: prioritize Mac Studio host", ttft_p50: 1.85 },
        { from: "qwen3.5-9b", to: "nvq-gpu-5000", calls: 13, in_flight: 2, failed: 0, failed_pct: 0, rule: "Noventiq: burst overflow GPU", ttft_p50: 1.43 },
        { from: "phi-4-mini", to: "nvq-gpu-5000", calls: 7, in_flight: 0, failed: 0, failed_pct: 0, rule: null, ttft_p50: 0.62 },
      ],
    },
    per_minute: perMin,
  };
}

// ==========================================================================
// 1. LIVE MAP — INTERACTIVE 3-COLUMN SANKEY + 30-MIN STACKED BAR CHART
// ==========================================================================
function svgEl(tag, attrs = {}, text = null) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, String(v));
  if (text != null) e.textContent = String(text);
  return e;
}

window.trangLiveMap = async function trangLiveMap(cho, con) {
  let win = "15m";
  let showIdle = false;
  const shell = h("div");
  const cpmCard = h("div");

  // Floating tooltip singleton
  let tip = document.querySelector(".live-tooltip");
  if (!tip) {
    tip = h("div.live-tooltip", { hidden: true });
    document.body.append(tip);
  }
  const hideTip = () => { tip.hidden = true; };
  const showTip = (ev, title, lines) => {
    dat(tip, h("strong", {}, title), lines.map((l) => h("div", {}, l)));
    tip.hidden = false;
    const x = Math.min(window.innerWidth - 320, ev.clientX + 16);
    const y = Math.min(window.innerHeight - 160, ev.clientY + 14);
    tip.style.left = Math.max(12, x) + "px";
    tip.style.top = Math.max(12, y) + "px";
  };

  function drawSankey(d) {
    const activeMachines = showIdle ? d.machines : d.machines.filter((m) => !m.idle || m.busy_slots > 0);
    const idleMachines = d.machines.filter((m) => m.idle && m.busy_slots === 0);
    const visibleMachines = activeMachines.length ? activeMachines : d.machines.slice(0, 2);

    const W = 1080;
    const colX = [16, 385, 770];
    const colW = [225, 210, 294];
    const topY = 34;

    const layoutCol = (items, boxH, gap) => {
      const map = {};
      let y = topY;
      for (const it of items) {
        map[it.id] = { item: it, y, h: boxH, cy: y + boxH / 2 };
        y += boxH + gap;
      }
      return { map, endY: y };
    };

    const kLay = layoutCol(d.keys, 66, 14);
    const mLay = layoutCol(d.models, 66, 14);
    const hLay = layoutCol(visibleMachines, 88, 14);
    const H = Math.max(240, kLay.endY, mLay.endY, hLay.endY) + 18;

    const svg = svgEl("svg", { class: "live-svg", viewBox: `0 0 ${W} ${H}` });
    svg.append(
      svgEl("text", { x: colX[0], y: 16, fill: "var(--text-3)", "font-size": 11, "font-weight": 700, "letter-spacing": "0.08em" }, t("colApiKeys")),
      svgEl("text", { x: colX[1], y: 16, fill: "var(--text-3)", "font-size": 11, "font-weight": 700, "letter-spacing": "0.08em" }, t("colModels")),
      svgEl("text", { x: colX[2], y: 16, fill: "var(--text-3)", "font-size": 11, "font-weight": 700, "letter-spacing": "0.08em" }, t("colMachines")),
    );

    const drawRibbon = (x1, y1, x2, y2, e, isRule) => {
      const weight = Math.max(1, e.in_flight * 3 + e.calls);
      const thick = Math.max(4, Math.min(28, 3 + Math.sqrt(weight) * 3.1));
      const mx = (x1 + x2) / 2;
      const g = svgEl("g", { class: "sankey-ribbon" });

      const dFull = `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
      const baseColor = isRule ? "#7c3aed" : "#475569";

      // Main ribbon stroke
      const pMain = svgEl("path", {
        d: dFull, fill: "none", stroke: baseColor, "stroke-width": thick,
        "stroke-opacity": e.in_flight > 0 ? 0.62 : 0.34, "stroke-linecap": "butt",
      });
      g.append(pMain);

      // Failed share red tail segment at end (just like Octopus screenshot!)
      if (e.failed > 0 && e.calls > 0) {
        const failRatio = Math.min(0.45, Math.max(0.14, e.failed / e.calls));
        const pFail = svgEl("path", {
          d: dFull, fill: "none", stroke: "#ef4444", "stroke-width": thick,
          "stroke-opacity": 0.88, pathLength: "100",
          "stroke-dasharray": `0 ${Math.round((1 - failRatio) * 100)} ${Math.round(failRatio * 100)}`,
        });
        g.append(pFail);
      }

      // Travelling active pulse dot when in_flight > 0
      if (e.in_flight > 0) {
        const dot = svgEl("circle", { r: 3.2, fill: isRule ? "#c4b5fd" : "#e2e8f0" });
        const anim = svgEl("animateMotion", { dur: `${Math.max(1.4, 3.2 - Math.min(1.5, e.in_flight * 0.25))}s`, repeatCount: "indefinite", path: dFull });
        dot.append(anim);
        g.append(dot);
      }

      // Inline rule pill label on model->machine ribbon (fits cleanly inside the column gap)
      if (isRule && e.rule) {
        const lbl = e.rule.length > 22 ? e.rule.slice(0, 21) + "…" : e.rule;
        const pw = Math.min(148, lbl.length * 5.7 + 16);
        const rx = mx - pw / 2, ry = (y1 + y2) / 2 - 10;
        g.append(
          svgEl("rect", { x: rx, y: ry, width: pw, height: 18, rx: 5, fill: "#1e1b4b", stroke: "#8b5cf6", "stroke-width": 1 }),
          svgEl("text", { x: mx, y: ry + 12.5, "text-anchor": "middle", fill: "#e9d5ff", "font-size": 10, "font-weight": 600 }, lbl),
        );
      }

      g.addEventListener("mousemove", (ev) => {
        showTip(ev, `${e.from} → ${e.to}`, [
          `${e.in_flight} ${t("liveInFlight")}`,
          `${e.calls} calls · ${e.failed} failed (${e.failed_pct}%)`,
          e.ttft_p50 != null ? `TTFT p50: ${e.ttft_p50} s` : null,
          e.rule ? `Rule: ${e.rule}` : null,
        ].filter(Boolean));
      });
      g.addEventListener("mouseleave", hideTip);
      svg.append(g);
    };

    // Draw Key -> Model ribbons
    for (const e of d.edges.key_to_model) {
      const a = kLay.map[e.from], b = mLay.map[e.to];
      if (a && b) drawRibbon(colX[0] + colW[0], a.cy, colX[1], b.cy, e, false);
    }
    // Draw Model -> Machine ribbons
    for (const e of d.edges.model_to_machine) {
      const a = mLay.map[e.from], b = hLay.map[e.to];
      if (a && b) drawRibbon(colX[1] + colW[1], a.cy, colX[2], b.cy, e, !!e.rule);
    }

    // Draw API Key nodes
    for (const k of d.keys) {
      const n = kLay.map[k.id];
      const g = svgEl("g", { class: "sankey-node" });
      g.append(
        svgEl("rect", { class: "sankey-node-box", x: colX[0], y: n.y, width: colW[0], height: n.h, rx: 10 }),
        svgEl("text", { x: colX[0] + 14, y: n.y + 26, fill: "var(--text)", "font-size": 13, "font-weight": 650 }, k.id.slice(0, 26)),
        svgEl("text", { x: colX[0] + 14, y: n.y + 46, fill: "var(--text-3)", "font-size": 11.5 },
          `${k.calls} calls · ${k.in_flight} ${t("liveInFlight")}${k.failed_pct ? ` · ${k.failed_pct}% fail` : ""}`),
      );
      svg.append(g);
    }

    // Draw Model nodes
    for (const m of d.models) {
      const n = mLay.map[m.id];
      const g = svgEl("g", { class: "sankey-node" });
      const shortId = m.id.length > 24 ? m.id.slice(0, 23) + "…" : m.id;
      g.append(
        svgEl("rect", { class: "sankey-node-box", x: colX[1], y: n.y, width: colW[1], height: n.h, rx: 10 }),
        svgEl("text", { x: colX[1] + 14, y: n.y + 26, fill: "var(--text)", "font-size": 13, "font-weight": 650 }, shortId),
        svgEl("text", { x: colX[1] + 14, y: n.y + 46, fill: "var(--text-3)", "font-size": 11.5 },
          `${m.calls} calls · ${m.in_flight} in flight${m.ttft_p50 != null ? ` · TTFT ${m.ttft_p50}s` : ""}`),
      );
      svg.append(g);
    }

    // Draw Machine nodes with slot squares!
    for (const m of visibleMachines) {
      const n = hLay.map[m.id];
      const g = svgEl("g", { class: "sankey-node" });
      const healthy = m.healthy !== false;
      g.append(
        svgEl("rect", { class: "sankey-node-box", x: colX[2], y: n.y, width: colW[2], height: n.h, rx: 10 }),
        svgEl("circle", { cx: colX[2] + 16, cy: n.y + 21, r: 4, fill: m.color || "#3b82f6" }),
        svgEl("text", { x: colX[2] + 26, y: n.y + 25, fill: "var(--text)", "font-size": 13, "font-weight": 680 }, (m.name || m.id).slice(0, 18)),
        svgEl("text", { x: colX[2] + colW[2] - 74, y: n.y + 25, "text-anchor": "end", fill: "var(--text-3)", "font-size": 11.5 }, `${m.busy_slots}/${m.max_slots} slots`),
        svgEl("rect", { x: colX[2] + colW[2] - 66, y: n.y + 11, width: 54, height: 19, rx: 5, fill: healthy ? "rgba(16,185,129,0.16)" : "rgba(244,63,94,0.16)" }),
        svgEl("text", { x: colX[2] + colW[2] - 39, y: n.y + 24, "text-anchor": "middle", fill: healthy ? "#10b981" : "#f43f5e", "font-size": 10.5, "font-weight": 650 }, healthy ? t("liveHealthy") : t("liveDown")),
      );

      // Slot squares row (up to 20 squares)
      const shownSlots = Math.min(20, m.max_slots);
      for (let i = 0; i < shownSlots; i++) {
        const busy = i < m.busy_slots;
        g.append(svgEl("rect", {
          x: colX[2] + 14 + i * 13,
          y: n.y + 38,
          width: 10,
          height: 10,
          rx: 2.5,
          fill: busy ? (m.color || "#3b82f6") : "transparent",
          stroke: busy ? "none" : "rgba(148,163,184,0.35)",
          "stroke-width": 1,
        }));
      }

      const subText = [
        m.decode_tps ? `decode ${m.decode_tps} tok/s` : m.engine,
        m.ttft_p50 != null ? `TTFT ${m.ttft_p50}s` : null,
        `${m.failed_15m} failed in 15m`,
      ].filter(Boolean).join(" · ");
      g.append(svgEl("text", { x: colX[2] + 14, y: n.y + 72, fill: "var(--text-3)", "font-size": 11 }, subText));
      svg.append(g);
    }

    return { svg, idleMachines };
  }

  function drawCpmChart(d) {
    const colorMap = Object.fromEntries(d.machines.map((m) => [m.id, m.color || "#3b82f6"]));
    const nameMap = Object.fromEntries(d.machines.map((m) => [m.id, m.name || m.id]));
    const totals = d.per_minute.map((b) => Object.values(b.by_machine).reduce((s, v) => s + v, 0));
    const maxVal = Math.max(...totals, 1);

    const cols = d.per_minute.map((b, idx) => {
      const entries = Object.entries(b.by_machine).filter(([, v]) => v > 0);
      const col = h("div.cpm-col", {
        onmousemove: (ev) => {
          const minsAgo = 29 - idx;
          showTip(ev, minsAgo === 0 ? t("cpmNow") : `${minsAgo}m ago`,
            entries.length ? entries.map(([mid, v]) => `${nameMap[mid] || mid}: ${v} calls`) : ["0 calls"]);
        },
        onmouseleave: hideTip,
      });
      if (!entries.length) col.append(h("div.cpm-empty"));
      else {
        for (const [mid, v] of entries) {
          col.append(h("div.cpm-seg", { style: `height:${Math.max(5, Math.round((v / maxVal) * 100))}%;background:${colorMap[mid] || "#3b82f6"}` }));
        }
      }
      return col;
    });

    dat(cpmCard, h("section.card.mt-16", {},
      h("div.row.row-between.mb-12", {},
        h("h2", {}, t("cpmTitle")),
        h("div.legend-dots", {}, d.machines.map((m) =>
          h("span.legend-dot", {}, h("i", { style: `background:${m.color || "#3b82f6"}` }), m.name || m.id)))),
      h("div.cpm-chart", {}, cols),
      h("div.cpm-axis", {}, h("span", {}, t("cpm30m")), h("span", {}, t("cpm15m")), h("span", {}, t("cpmNow")))));
  }

  async function refresh() {
    if (!con()) return;
    let d;
    try {
      d = demoMode ? demoLiveSnapshot(win) : await api(`router/live?window=${win}`);
    } catch (e) {
      dat(shell, alertBox("err", e.message));
      return;
    }
    if (!con()) return;

    const hasFlow = d.keys.length > 0 || d.models.length > 0;
    const { svg, idleMachines } = drawSankey(d);

    dat(shell, h("div.live-shell", {},
      h("div.live-bar", {},
        h("div.row", {},
          h("span.pulse-dot.ok"),
          h("strong", {}, t("liveRouting")),
          h("span.badge.ok", {}, "Live"),
          h("div.pills", {}, [
            ["now", t("liveNow")],
            ["15m", t("live15m")],
          ].map(([w, lbl]) => h("button.pill-btn" + (win === w ? ".active" : ""), {
            type: "button",
            onclick: () => { win = w; refresh(); },
          }, lbl)))),
        h("div.live-stats", {},
          h("span", {}, h("strong", {}, d.summary.in_flight), " ", t("liveInFlight")),
          h("span", {}, h("strong", {}, d.summary.waiting), " ", t("liveWaiting")),
          h("span", {}, h("strong", {}, so(d.summary.calls_per_min)), " ", t("liveCpm")),
          h("span", {}, h("span." + (d.summary.failed_15m ? "err-num" : ""), {}, d.summary.failed_15m), " ", t("liveFailed15")))),

      !hasFlow ? alertBox("info", t("liveEmptyHint"), !demoMode && h("button.btn.btn-xs.btn-indigo", { type: "button", onclick: () => setDemoMode(true) }, icon("spark", 13), t("enableDemoBtn"))) : null,
      h("div.live-stage-wrap", {}, svg),

      idleMachines.length ? h("div.row.row-between.mt-8", { style: "padding:8px 12px;border-radius:9px;background:var(--bg-subtle);font-size:12.5px" },
        h("div.legend-dots", {},
          h("strong", {}, t("liveIdleLabel")),
          idleMachines.map((m) => h("span.legend-dot", {}, h("i", { style: `background:${m.color || "#64748b"}` }), m.name || m.id))),
        h("button.btn.btn-xs", { type: "button", onclick: () => { showIdle = !showIdle; refresh(); } }, showIdle ? t("liveHide") : t("liveShow"))) : null,

      h("div.live-legend", {},
        h("span.leg-item", {}, h("i.leg-line", { style: "background:#64748b" }), t("legDirect")),
        h("span.leg-item", {}, h("i.leg-line", { style: "background:#8b5cf6" }), t("legRule")),
        h("span.leg-item", {}, h("i.leg-line", { style: "background:#ef4444" }), t("legFail")),
        h("span.leg-item", {}, h("i.leg-sq", { style: "background:#3b82f6" }), t("legBusy")),
        h("span.leg-item", {}, h("i.leg-sq", { style: "border:1px solid var(--border-hi)" }), t("legFree")),
        h("span", { style: "margin-left:auto" }, t("legHint")))));

    drawCpmChart(d);
  }

  dat(cho,
    pageHead(t("liveTitle"), t("liveSub"),
      h("a.btn.btn-sm", { href: "#/machines" }, icon("cpu", 14), t("pageMachines")),
      h("a.btn.btn-sm", { href: "#/routing" }, icon("sliders", 14), t("pageRouting")),
      h("button.btn.btn-sm", { type: "button", onclick: refresh }, icon("refresh", 14), t("refresh"))),
    shell,
    cpmCard);

  await refresh();
  const timer = setInterval(() => { if (!con()) { clearInterval(timer); hideTip(); } else refresh(); }, 2500);
};

// ==========================================================================
// 2. MACHINES / UPSTREAMS CLUSTER MANAGER
// ==========================================================================
window.trangMachines = async function trangMachines(cho, con) {
  const res = await api("router/machines");
  const reload = () => con() && trangMachines(cho, con).catch((e) => bao(e.message));
  const isAdmin = hasPerm("foundry.admin");

  function openMachModal(existing) {
    const isNew = !existing;
    const errBox = h("div");
    const idInp = h("input", { type: "text", value: existing?.id || "", disabled: !isNew, placeholder: "mac-studio-02" });
    const nameInp = h("input", { type: "text", value: existing?.name || "", placeholder: "Mac Studio #2 (Foundry)" });
    const engSel = h("select", {}, ["Foundry Local", "LM Studio", "Ollama", "vLLM", "OpenAI-compatible"].map((x) =>
      h("option", { value: x, selected: (existing?.engine || "Foundry Local") === x }, x)));
    const urlInp = h("input", { type: "text", value: existing?.base_url || "http://192.168.1.10:5273/v1", placeholder: "http://192.168.1.x:5273/v1" });
    const keyInp = h("input", { type: "password", placeholder: existing?.has_key ? "••••••••" : "khong-can" });
    const slotsInp = h("input", { type: "number", min: 1, max: 64, value: existing?.max_slots || 2 });
    const colorSel = h("select", {}, [
      ["#3b82f6", "Cobalt Blue"], ["#10b981", "Emerald"], ["#8b5cf6", "Violet"],
      ["#f59e0b", "Amber"], ["#06b6d4", "Cyan"], ["#ec4899", "Pink"],
    ].map(([v, l]) => h("option", { value: v, selected: (existing?.color || "#3b82f6") === v }, l)));
    const enChk = h("input", { type: "checkbox", checked: existing ? existing.enabled : true });
    const saveBtn = h("button.btn.btn-primary", { type: "submit" }, icon("check", 14), t("btnSave"));

    let closeFn;
    const form = h("form", {
      onsubmit: async (e) => {
        e.preventDefault();
        errBox.replaceChildren();
        saveBtn.disabled = true;
        try {
          await api("router/machines", {
            id: idInp.value.trim(), name: nameInp.value.trim(), engine: engSel.value,
            base_url: urlInp.value.trim(), api_key: keyInp.value.trim(),
            max_slots: +slotsInp.value, color: colorSel.value, enabled: enChk.checked,
          });
          bao(t("machSaved", { id: idInp.value.trim() }));
          closeFn();
          reload();
        } catch (err) { dat(errBox, alertBox("err", err.message)); saveBtn.disabled = false; }
      },
    },
      errBox,
      h("div.form-grid-2", {},
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("machIdLbl"))), idInp),
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("machNameLbl"))), nameInp)),
      h("div.form-grid-2", {},
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("machEngineLbl"))), engSel),
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("machSlotsLbl"))), slotsInp)),
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("machUrlLbl"))), urlInp),
      h("div.form-grid-2", {},
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("machKeyLbl"))), keyInp),
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("machColorLbl"))), colorSel)),
      h("label.check-row.mb-16", {}, enChk, h("span", {}, t("machEnabledLbl"))),
      h("div.row", { style: "justify-content:flex-end" },
        h("button.btn", { type: "button", onclick: () => closeFn() }, t("cancel")),
        saveBtn));
    closeFn = openModal({ title: isNew ? t("machAddTitle") : t("machEditTitle", { id: existing.id }), body: form, wide: true, hideFooter: true });
  }

  dat(cho,
    pageHead(t("machTitle"), t("machSub"),
      hasPerm("models.manage") && h("button.btn", {
        type: "button",
        onclick: async (e) => {
          e.currentTarget.disabled = true;
          try { await api("router/machines/probe", {}); bao(t("machProbed")); reload(); } catch (err) { bao(err.message); }
        },
      }, icon("refresh", 14), t("btnProbeAll")),
      isAdmin && h("button.btn.btn-primary", { type: "button", onclick: () => openMachModal(null) }, icon("plus", 14), t("btnAddMachine"))),
    h("div.model-grid", {}, (res.machines || []).map((m) => {
      const ok = m.healthy === true;
      return h("article.model-card" + (ok ? ".active-model" : ""), {},
        h("div.model-card-head", {},
          h("div.vendor-icon", { style: `background:${m.color || "#3b82f6"}` }, (m.engine || "AI").slice(0, 2).toUpperCase()),
          h("div.model-title-wrap", {},
            h("div.model-name", {}, m.name),
            h("div.model-id", {}, m.base_url)),
          h("span.badge." + (ok ? "ok" : "err"), {}, ok ? `${t("liveHealthy")} · ${m.latency_ms ?? 0}ms` : (m.error || t("liveDown")))),
        h("div.row", { style: "gap:6px" },
          h("span.badge.indigo", {}, m.engine),
          h("span.badge", {}, `${m.busy_slots}/${m.max_slots} slots`),
          !m.enabled && h("span.badge.warn", {}, "Disabled")),
        h("div.slot-row", {}, Array.from({ length: Math.min(20, m.max_slots) }, (_, i) =>
          h("span.slot-sq" + (i < m.busy_slots ? ".busy" : ""), { style: i < m.busy_slots ? `background:${m.color}` : "" }))),
        h("div.subtle", {}, m.models?.length ? `${m.models.length} models: ${m.models.slice(0, 3).join(", ")}${m.models.length > 3 ? "…" : ""}` : "0 models detected"),
        h("div.model-card-foot", {},
          h("code.subtle", {}, m.id),
          isAdmin ? h("div.row", { style: "gap:6px" },
            h("button.btn.btn-xs", { type: "button", onclick: () => openMachModal(m) }, icon("edit", 12), t("btnEdit")),
            h("button.btn.btn-xs.btn-danger", {
              type: "button",
              onclick: () => openModal({
                title: t("machDelTitle", { id: m.id }),
                body: h("p", {}, t("machDelBody")),
                confirmText: t("diffDel"),
                primaryClass: "btn-danger",
                onConfirm: async () => { await api("router/machines/xoa", { id: m.id }); bao(t("machDeleted", { id: m.id })); reload(); },
              }),
            }, icon("trash", 12))) : null));
    })));
};

// ==========================================================================
// 3. ROUTING RULES
// ==========================================================================
window.trangRouting = async function trangRouting(cho, con) {
  const res = await api("router/rules");
  const reload = () => con() && trangRouting(cho, con).catch((e) => bao(e.message));
  const isAdmin = hasPerm("foundry.admin");

  function openRuleModal(existing) {
    const errBox = h("div");
    const nameInp = h("input", { type: "text", value: existing?.name || "", placeholder: "Noventiq: prioritize Mac Studio" });
    const kpInp = h("input", { type: "text", value: existing?.key_pattern || "*" });
    const mpInp = h("input", { type: "text", value: existing?.model_pattern || "*" });
    const stratSel = h("select", {}, [["priority", t("stratPriority")], ["least-busy", t("stratLeastBusy")]].map(([v, l]) =>
      h("option", { value: v, selected: (existing?.strategy || "priority") === v }, l)));
    const selectedTargets = new Set(existing?.targets || res.machines.map((m) => m.id));
    const targetChecks = res.machines.map((m) => {
      const cb = h("input", { type: "checkbox", checked: selectedTargets.has(m.id) });
      return { id: m.id, cb, el: h("label.check-row", {}, cb, h("span", {}, `${m.name} (${m.id})`)) };
    });
    const fbChk = h("input", { type: "checkbox", checked: existing ? existing.fallback : true });
    const enChk = h("input", { type: "checkbox", checked: existing ? existing.enabled : true });
    const saveBtn = h("button.btn.btn-primary", { type: "submit" }, icon("check", 14), t("btnSave"));
    let closeFn;
    const form = h("form", {
      onsubmit: async (e) => {
        e.preventDefault();
        saveBtn.disabled = true;
        try {
          await api("router/rules", {
            id: existing?.id || "", name: nameInp.value.trim(), key_pattern: kpInp.value.trim() || "*",
            model_pattern: mpInp.value.trim() || "*", strategy: stratSel.value,
            targets: targetChecks.filter((x) => x.cb.checked).map((x) => x.id),
            fallback: fbChk.checked, enabled: enChk.checked,
          });
          bao(t("ruleSaved"));
          closeFn();
          reload();
        } catch (err) { dat(errBox, alertBox("err", err.message)); saveBtn.disabled = false; }
      },
    },
      errBox,
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("ruleNameLbl"))), nameInp),
      h("div.form-grid-2", {},
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("ruleKeyPat"))), kpInp),
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("ruleModelPat"))), mpInp)),
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("ruleStrategy"))), stratSel),
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("ruleTargets"))), h("div.form-grid-2", {}, targetChecks.map((x) => x.el))),
      h("div.form-grid-2.mb-16", {},
        h("label.check-row", {}, fbChk, h("span", {}, t("ruleFallback"))),
        h("label.check-row", {}, enChk, h("span", {}, t("ruleEnabled")))),
      h("div.row", { style: "justify-content:flex-end" },
        h("button.btn", { type: "button", onclick: () => closeFn() }, t("cancel")),
        saveBtn));
    closeFn = openModal({ title: existing ? t("ruleEditTitle") : t("ruleAddTitle"), body: form, wide: true, hideFooter: true });
  }

  dat(cho,
    pageHead(t("ruleTitle"), t("ruleSub"),
      isAdmin && h("button.btn.btn-primary", { type: "button", onclick: () => openRuleModal(null) }, icon("plus", 14), t("btnAddRule"))),
    h("section.card.table-wrap", { style: "padding:6px 0" },
      h("table", {},
        h("thead", {}, h("tr", {}, ["Rule", "API Key", "Model", "Targets", "Strategy", "Status", ""].map((l) => h("th", {}, l)))),
        h("tbody", {}, (res.rules || []).map((r) => h("tr", {},
          h("td", {}, h("strong", {}, r.name)),
          h("td", {}, h("code", {}, r.key_pattern)),
          h("td", {}, h("code", {}, r.model_pattern)),
          h("td", {}, h("div.row", { style: "gap:5px" }, (r.targets || []).map((tid) => h("span.badge.indigo", {}, tid)))),
          h("td", {}, r.strategy),
          h("td", {}, h("span.badge." + (r.enabled ? "ok" : ""), {}, r.enabled ? "ON" : "OFF")),
          h("td", {}, isAdmin ? h("div.row", { style: "justify-content:flex-end;gap:6px" },
            h("button.btn.btn-xs", { type: "button", onclick: () => openRuleModal(r) }, icon("edit", 12), t("btnEdit")),
            h("button.btn.btn-xs.btn-danger", {
              type: "button",
              onclick: async () => { await api("router/rules/xoa", { id: r.id }); bao(t("ruleDeleted")); reload(); },
            }, icon("trash", 12))) : null)))))));
};

// ==========================================================================
// 4. REQUESTS LOG
// ==========================================================================
window.trangRequests = async function trangRequests(cho) {
  const res = await api("router/requests");
  const rows = res.requests || [];
  dat(cho,
    pageHead(t("reqTitle"), t("reqSub"),
      h("button.btn", { type: "button", onclick: chuyen }, icon("refresh", 14), t("refresh"))),
    rows.length
      ? h("section.card.table-wrap", { style: "padding:6px 0" },
        h("table", {},
          h("thead", {}, h("tr", {},
            [t("reqTime"), t("reqKey"), t("reqModel"), t("reqMachine"), t("reqRule"), t("reqTtft"), t("reqSpeed"), t("reqStatus")].map((l, i) =>
              h("th" + (i === 5 || i === 6 ? ".num" : ""), {}, l)))),
          h("tbody", {}, rows.map((r) => h("tr", {},
            h("td.mono", {}, r.time_str),
            h("td", {}, h("strong", {}, r.key)),
            h("td.mono", {}, r.model),
            h("td", {}, h("span.badge.indigo", {}, r.machine)),
            h("td.subtle", {}, r.rule || "—"),
            h("td.num", {}, r.ttft_ms != null ? `${r.ttft_ms}ms` : "—"),
            h("td.num", {}, r.tok_s != null ? `${r.tok_s} tok/s` : "—"),
            h("td", {}, r.ok ? h("span.badge.ok", {}, `OK · ${r.tokens} tok`) : h("span.badge.err", { title: r.error }, r.error || "ERR")))))))
      : h("div.card.empty-state", {}, t("reqEmpty")));
};

// ==========================================================================
// 5. BENCHMARKS
// ==========================================================================
window.trangBenchmarks = async function trangBenchmarks(cho, con) {
  const [res, mdInfo] = await Promise.all([api("router/benchmarks"), api("models").catch(() => null)]);
  const reload = () => con() && trangBenchmarks(cho, con).catch((e) => bao(e.message));
  const machines = res.machines || [];
  const canRun = hasPerm("models.manage");

  const loadedFoundry = (mdInfo?.models || [])
    .filter((m) => m.dangNap && !(m.viec || "").toLowerCase().includes("embed") && !m.id.toLowerCase().includes("embed"))
    .map((m) => m.id);
  const activeFoundry = loadedFoundry.find((id) => (mdInfo?.dangDung || []).includes(id)) || loadedFoundry[0] || "";

  const defaultModelFor = (m) => {
    if (!m) return activeFoundry || "qwen3.5-9b-generic-gpu:4";
    if ((m.engine || "").toLowerCase().includes("foundry") && activeFoundry) return activeFoundry;
    const ms = (m.models || []).filter((x) => !x.toLowerCase().includes("embed"));
    return ms.find((x) => loadedFoundry.includes(x)) || ms[0] || activeFoundry || "qwen3.5-9b-generic-gpu:4";
  };

  const healthyFirst = [...machines].sort((a, b) => (b.healthy === true) - (a.healthy === true));
  const machSel = h("select", {}, healthyFirst.map((m) => h("option", { value: m.id }, `${m.name} (${m.engine})${m.healthy === false ? " · Offline" : ""}`)));
  const modelListId = "bench-models-list";
  const dataList = h("datalist", { id: modelListId },
    [...new Set([...loadedFoundry, ...(healthyFirst[0]?.models || []).slice(0, 15)])].map((id) => h("option", { value: id })));
  const modelInp = h("input", { type: "text", list: modelListId, value: defaultModelFor(healthyFirst[0]), placeholder: "qwen3.5-9b-generic-gpu:4" });
  machSel.addEventListener("change", () => {
    const m = machines.find((x) => x.id === machSel.value);
    modelInp.value = defaultModelFor(m);
  });
  const tokInp = h("input", { type: "number", min: 16, max: 1024, value: 128 });
  const runBtn = h("button.btn.btn-primary", {
    type: "button",
    disabled: !canRun || !machines.length,
    onclick: async () => {
      runBtn.disabled = true;
      runBtn.textContent = t("benchRunning");
      try {
        const r = await api("router/benchmarks", { machine_id: machSel.value, model: modelInp.value.trim(), max_tokens: +tokInp.value });
        bao(t("benchDone", { tps: r.benchmark.tok_s, ttft: r.benchmark.ttft_ms }));
        reload();
      } catch (e) {
        bao(e.message);
        runBtn.disabled = false;
        dat(runBtn, icon("zap", 14), t("btnRunBench"));
      }
    },
  }, icon("zap", 14), t("btnRunBench"));

  const items = res.benchmarks || [];
  dat(cho,
    pageHead(t("benchTitle"), t("benchSub")),
    canRun ? h("section.card.mb-16", {},
      h("div.form-grid-2", {},
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("benchMachine"))), machSel),
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("benchModel"))), modelInp, dataList)),
      h("div.row.row-between", {},
        h("div", { style: "width:180px" }, h("div.field-head", {}, h("span", {}, t("benchTokens"))), tokInp),
        runBtn)) : null,
    items.length
      ? h("section.card.table-wrap", { style: "padding:6px 0" },
        h("table", {},
          h("thead", {}, h("tr", {}, ["Time", "Machine", "Model", "TTFT", "Decode Speed", "Tokens", "Total"].map((l, i) => h("th" + (i >= 3 ? ".num" : ""), {}, l)))),
          h("tbody", {}, items.map((b) => h("tr", {},
            h("td.subtle", {}, b.ts),
            h("td", {}, h("strong", {}, b.machine_name)),
            h("td.mono", {}, b.model),
            h("td.num", {}, `${b.ttft_ms}ms`),
            h("td.num", {}, h("span.badge.ok", {}, `${b.tok_s} tok/s`)),
            h("td.num", {}, b.tokens),
            h("td.num", {}, `${(b.total_ms / 1000).toFixed(2)}s`))))))
      : h("div.card.empty-state", {}, t("benchEmpty")));
};

// ==========================================================================
// 6. API KEYS & CONNECT
// ==========================================================================
window.trangApiKeys = async function trangApiKeys(cho, con) {
  const res = await api("router/keys");
  const reload = () => con() && trangApiKeys(cho, con).catch((e) => bao(e.message));
  const isAdmin = hasPerm("foundry.admin");
  const secretWrap = h("div");

  function openNewKeyModal() {
    const errBox = h("div");
    const nameInp = h("input", { type: "text", placeholder: "open-webui-prod" });
    const modInp = h("input", { type: "text", placeholder: "qwen3.5-9b-generic-gpu:4" });
    const saveBtn = h("button.btn.btn-primary", { type: "submit" }, icon("plus", 14), t("btnNewKey"));
    let closeFn;
    const form = h("form", {
      onsubmit: async (e) => {
        e.preventDefault();
        saveBtn.disabled = true;
        try {
          const r = await api("router/keys", { name: nameInp.value.trim(), models: modInp.value.split(",").map((s) => s.trim()).filter(Boolean) });
          closeFn();
          openModal({
            title: t("keyCreatedTitle"),
            body: h("div", {},
              h("p.subtle.mb-12", {}, t("keyCreatedNote")),
              h("div.secret-box", {},
                h("span", {}, r.secret),
                h("button.btn.btn-xs.btn-primary", {
                  type: "button",
                  onclick: async () => { await navigator.clipboard?.writeText(r.secret).catch(() => {}); bao(t("copiedCode")); },
                }, icon("copy", 12), t("copy")))),
            confirmText: t("close"),
            cancelText: t("close"),
            hideFooter: true,
          });
          reload();
        } catch (err) { dat(errBox, alertBox("err", err.message)); saveBtn.disabled = false; }
      },
    },
      errBox,
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("keyNameLbl"))), nameInp),
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("keyModelsLbl"))), modInp),
      h("div.row", { style: "justify-content:flex-end" },
        h("button.btn", { type: "button", onclick: () => closeFn() }, t("cancel")),
        saveBtn));
    closeFn = openModal({ title: t("btnNewKey"), body: form, hideFooter: true });
  }

  const endpoint = res.local_endpoint || res.endpoint || `${location.origin}/v1`;
  const pySnippet = `from openai import OpenAI\n\nclient = OpenAI(\n    base_url="${endpoint}",\n    api_key="nvq-YOUR_API_KEY",\n)\nresp = client.chat.completions.create(\n    model="qwen3.5-9b-generic-gpu:4",\n    messages=[{"role": "user", "content": "Xin chào Noventiq!"}],\n)\nprint(resp.choices[0].message.content)`;
  const litellmSnippet = `# gateway/config.yaml (LiteLLM :4000 -> Noventiq Router :8100)\nmodel_list:\n  - model_name: dts-chat\n    litellm_params:\n      model: openai/qwen3.5-9b-generic-gpu:4\n      api_base: http://host.docker.internal:8100/v1\n      api_key: ${res.gateway_key || "nvq-YOUR_GATEWAY_KEY"}`;

  dat(cho,
    pageHead(t("keyTitle"), t("keySub"),
      isAdmin && h("button.btn.btn-primary", { type: "button", onclick: openNewKeyModal }, icon("plus", 14), t("btnNewKey"))),
    secretWrap,
    h("section.card.table-wrap.mb-16", { style: "padding:6px 0" },
      h("table", {},
        h("thead", {}, h("tr", {}, ["Name", "Prefix", "Models", "Owner", "Status", "Created", ""].map((l) => h("th", {}, l)))),
        h("tbody", {}, (res.keys || []).length ? res.keys.map((k) => h("tr", {},
          h("td", {}, h("strong", {}, k.name)),
          h("td.mono", {}, k.prefix),
          h("td.subtle", {}, k.models?.length ? k.models.join(", ") : "*"),
          h("td", {}, k.owner),
          h("td", {}, h("span.badge." + (k.active ? "ok" : "err"), {}, k.active ? t("stActive") : t("stLocked"))),
          h("td.subtle", {}, k.created_at),
          h("td", {}, isAdmin ? h("div.row", { style: "justify-content:flex-end;gap:6px" },
            h("button.btn.btn-xs", {
              type: "button",
              onclick: async () => { await api("router/keys/trang-thai", { id: k.id, active: !k.active }); reload(); },
            }, k.active ? "Revoke" : "Enable"),
            h("button.btn.btn-xs.btn-danger", {
              type: "button",
              onclick: async () => { await api("router/keys/xoa", { id: k.id }); bao(t("keyDeleted")); reload(); },
            }, icon("trash", 12))) : null)))
          : [h("tr", {}, h("td", { colSpan: 7, style: "text-align:center;color:var(--text-3);padding:24px" }, "Chưa có Router API Key nào."))]))),

    h("div.grid-2", {},
      h("section.card", {},
        h("h2", {}, t("connectTitle")),
        h("p.subtle.mt-8.mb-12", {}, t("connectSub")),
        h("div.row.mb-12", {}, h("span.badge.ok", {}, `Base URL: ${endpoint}`), res.endpoint && h("span.badge", {}, `LAN: ${res.endpoint}`)),
        renderMarkdown("```python\n" + pySnippet + "\n```")),
      h("section.card", {},
        h("h2", {}, "LiteLLM (:4000) → Noventiq Router (:8100)"),
        h("p.subtle.mt-8.mb-12", {}, lang === "en"
          ? "Enterprise stack: LiteLLM masks PII & tracks USD budgets, then forwards to Noventiq Router for multi-machine Live Map & failover:"
          : "Kiến trúc Cách 1: LiteLLM che PII & tính ngân sách USD, sau đó chuyển tiếp qua Noventiq Router để điều phối đa máy & hiện Live Map:"),
        renderMarkdown("```yaml\n" + litellmSnippet + "\n```"))));
};

// ==========================================================================
// 7. AUDIT LOG (ADMIN ONLY)
// ==========================================================================
window.trangAudit = async function trangAudit(cho) {
  const res = await api("router/audit");
  const rows = res.audit || [];
  dat(cho,
    pageHead(t("auditTitle"), t("auditSub"),
      h("button.btn", { type: "button", onclick: chuyen }, icon("refresh", 14), t("refresh"))),
    rows.length
      ? h("section.card.table-wrap", { style: "padding:6px 0" },
        h("table", {},
          h("thead", {}, h("tr", {}, [t("colAuditTime"), t("colAuditUser"), t("colAuditAct"), t("colAuditTarget"), t("colAuditDetail")].map((l) => h("th", {}, l)))),
          h("tbody", {}, rows.map((r) => h("tr", {},
            h("td.mono.subtle", {}, r.ts),
            h("td", {}, h("strong", {}, r.user)),
            h("td", {}, h("span.badge.indigo", {}, r.action)),
            h("td.mono", {}, r.target || "—"),
            h("td.subtle", {}, r.detail || "—"))))))
      : h("div.card.empty-state", {}, t("auditEmpty")));
};
