"use strict";

/* ==========================================================================
   Noventiq Foundry Local Studio — Bilingual (VI / EN) Interactive Flagship Console
   ========================================================================== */

const $ = (s) => document.querySelector(s);
const SVG_NS = "http://www.w3.org/2000/svg";

// ---------- Bilingual Dictionary (VI / EN) ----------
let lang = localStorage.getItem("dts-lang") === "en" ? "en" : "vi";

const I18N = {
  vi: {
    brandSub: "Local AI Studio",
    searchFast: "Tìm nhanh...",
    navOverview: "Tổng quan",
    navFoundry: "Foundry Local",
    navOps: "Vận hành & Kiểm thử",
    pageHome: "Trung tâm điều khiển",
    pageModel: "Model Hub",
    pageChat: "AI Playground",
    pageAgent: "Agent Studio",
    pageKnowledge: "Kho Kiến Thức",
    pageMonitor: "Giám sát & Chi phí",
    pageEval: "Nghiệm thu",
    pageUsers: "Người dùng & Phân quyền",
    themeLight: "Sáng",
    themeDark: "Tối",
    demoOn: "Demo ON",
    demoOff: "Demo",
    demoPill: "Chế độ Demo · Tắt",
    demoToastOn: "Đã bật chế độ Demo tương tác với dữ liệu mẫu Foundry Local",
    demoToastOff: "Đã chuyển về chế độ kết nối dịch vụ local thật",
    langSwitched: "Đã chuyển sang Tiếng Việt",
    loading: "Đang tải dữ liệu...",
    tryDemoBtn: "Xem thử chế độ Demo",
    enableDemoBtn: "Bật chế độ Demo",
    cancel: "Hủy",
    confirm: "Xác nhận",
    close: "Đóng",
    copy: "Sao chép",
    copiedCode: "Đã sao chép đoạn mã",
    copiedReply: "Đã sao chép câu trả lời",
    refresh: "Làm mới",
    onlineServices: "{online}/{total} dịch vụ bật",
    systemReady: "Hệ thống sẵn sàng ({online}/{total})",
    gatewayStarting: "Gateway đang khởi động",
    disconnected: "Mất kết nối",
    engineDemoMeta: "Demo · Qwen 3.5 9B (GPU)",
    engineRunning: "Đang chạy · cổng 5273",
    engineStopped: "Foundry Local đang tắt",
    engineNoConn: "Chưa kết nối được máy chủ",
    errLostServer: "Giao diện mất kết nối với máy chủ. Chạy: ./lab.sh 16",
    errInvalidReq: "Yêu cầu không hợp lệ",

    // Command Palette
    cmdPlaceholder: "Đi tới trang, đổi ngôn ngữ, đổi giao diện, bật Demo...",
    cmdSwitchTheme: "Đổi giao diện Sáng / Tối",
    cmdThemeHint: "Giao diện",
    cmdSwitchLang: "Chuyển ngôn ngữ sang English (EN)",
    cmdLangHint: "Ngôn ngữ",
    cmdDemoOn: "Bật chế độ Demo xem trước Foundry Local",
    cmdDemoOff: "Tắt chế độ Demo (nối dịch vụ thật)",
    cmdModeHint: "Chế độ",
    cmdEmpty: "Không có kết quả phù hợp",

    // Home
    homeNoModel: "Chưa nạp model chat",
    homeFoundryOff: "Foundry Local đang tắt",
    homeOfflineNotice1: "Các dịch vụ nền (Foundry Local / AI Gateway) chưa được bật trên máy này. ",
    homeOfflineNotice2: "Bạn có thể chạy ",
    homeOfflineNotice3: " trong Terminal, hoặc bật ",
    homeOfflineNotice4: "Chế độ Demo",
    homeOfflineNotice5: " để trải nghiệm toàn bộ giao diện ngay lập tức.",
    heroLmEyebrow: "LM Studio · Local Engine",
    heroFoundryEyebrow: "Microsoft Foundry Local · Local Engine",
    heroDescReady: "Phục vụ ứng dụng nội bộ qua tên định danh dts-chat. Chạy hoàn toàn trên phần cứng cục bộ, giữ dữ liệu trong máy{embed}.",
    heroDescNoChat: "Foundry Local đang sẵn sàng nhưng chưa chọn model chat. Vào Model Hub để tải và kích hoạt model.",
    heroDescOff: "Khởi động Foundry Local để tải, nạp và chuyển đổi các model LLM/Embedding trực tiếp trên máy của bạn mà không cần Internet.",
    btnOpenPlayground: "Mở AI Playground",
    btnManageHub: "Quản lý Model Hub",
    btnAssistant: "Trợ lý Noventiq",
    specHardware: "Phần cứng máy trạm",
    specMemory: "Bộ nhớ hệ thống",
    specContextDevice: "Ngữ cảnh / Thiết bị",
    specLoadedRam: "Đang nạp VRAM/RAM",
    kpiModelsTitle: "Model Foundry Local",
    kpiModelsFoot: "{n} đang nạp RAM",
    kpiOpenHub: "Mở Hub →",
    kpiTrafficTitle: "Lưu lượng 48 giờ",
    kpiAppsActive: "{n} ứng dụng hoạt động",
    kpiDetails: "Chi tiết →",
    kpiEvalTitle: "Nghiệm thu gần nhất",
    kpiEvalNone: "Chưa có",
    kpiEvalRunHint: "Chạy ./lab.sh 8",
    kpiEvalPassMeta: "{pct}% đạt · {date}",
    kpiReportLink: "Báo cáo →",
    kpiSvcTitle: "Dịch vụ & Bảo vệ PII",
    kpiPiiOn: "Presidio PII đang bật",
    kpiGwOff: "Gateway đang tắt",
    kpiMonitorLink: "Giám sát →",
    pipeTitle: "Luồng xử lý AI nội bộ",
    pipeSub: "Mọi truy vấn đều đi qua lớp kiểm soát khóa và che dữ liệu cá nhân",
    pipeBadge: "100% Local",
    pipePort: "Cổng 8100",
    pipeGwSub: "LiteLLM · Presidio PII",
    pipeFoundrySub: "Model Chat & Embed",
    pipeMcpSub: "SQLite & Quy định",
    alertsTitle: "Cảnh báo & Tác vụ nhanh",
    alertsStable: "Ổn định",
    alertsCount: "{n} lưu ý",
    alertsAllGood: "Tất cả dịch vụ lõi, ngân sách và bản sao lưu đều trong ngưỡng an toàn.",
    quickCheckRag: "Kiểm tra RAG",
    quickViewEval: "Xem nghiệm thu",
    quickCmd: "Bảng lệnh ⌘K",

    // Model Hub
    modelTitle: "Model Hub · Foundry Local",
    modelSub: "Tải một lần, chạy hoàn toàn offline trên GPU/NPU/CPU của máy bạn và chuyển đổi model không cần sửa ứng dụng.",
    modelSearch: "Tìm model theo tên, alias, hãng (Qwen, Phi, DeepSeek, Llama...)",
    filterAll: "Tất cả",
    filterCached: "Đã tải về máy",
    filterTools: "Hỗ trợ Agent",
    filterEmbed: "Embedding",
    sortStatus: "Ưu tiên đang dùng",
    sortSizeAsc: "Dung lượng nhỏ → lớn",
    sortSizeDesc: "Dung lượng lớn → nhỏ",
    sortCtxDesc: "Ngữ cảnh lớn nhất",
    sortName: "Tên A → Z",
    viewGrid: "Thẻ",
    viewTable: "Bảng",
    lmBanner: "Model chat của Noventiq hiện đang lấy từ LM Studio ({id}). Để chuyển lại Foundry Local, chạy ./lab.sh dung-foundry.",
    memTitle: "Bộ nhớ & Danh mục Foundry Local",
    memSub: "{cached}/{total} model đã tải ({disk} trên đĩa) · {loaded} model đang nạp RAM",
    memUsing: "Đang dùng: {size}",
    memTotal: "Tổng RAM: {ram} GB",
    modelEmpty: "Không có model nào khớp với bộ lọc hiện tại.",
    stDownloadErr: "Tải lỗi",
    stDownloading: "Đang tải {pct}%",
    stServing: "Đang phục vụ",
    stInRam: "Trong RAM",
    stCached: "Đã tải",
    stNotCached: "Chưa tải",
    stUsingShort: "Đang dùng",
    stRamShort: "RAM",
    specSize: "Dung lượng",
    specContext: "Ngữ cảnh",
    specTask: "Tác vụ",
    downloadingCache: "Đang tải xuống bộ nhớ đệm local...",
    btnDownload: "Tải về",
    btnUseDts: "Dùng cho Noventiq",
    btnUnload: "Gỡ khỏi RAM",
    btnLoad: "Nạp RAM",
    btnTryNow: "Thử ngay",
    actStarting: "Đang bắt đầu...",
    actSwitching: "Đang chuyển...",
    actUnloading: "Đang gỡ...",
    actLoading: "Đang nạp...",
    toastSwitched: "Noventiq đã chuyển sang {name}",
    toastDownloading: "Đang tải {name} về máy...",
    toastLoaded: "Đã nạp {name} vào RAM",
    toastUnloaded: "Đã gỡ {name} khỏi RAM",
    modalSwitchTitle: "Chuyển Noventiq sang {name}?",
    modalSwitchBody1: "Foundry Local sẽ gỡ model chat hiện tại khỏi RAM, nạp model mới và tự động cập nhật AI Gateway.",
    modalSwitchBody2: "Trong vài chục giây chuyển đổi, Trợ lý và Playground sẽ tạm gián đoạn. Sau khi đổi xong nên chạy lại Nghiệm thu (Lab 8).",
    modalSwitchOk: "Chuyển model ngay",
    modalSwitchCancel: "Giữ model hiện tại",
    tblModel: "Model",
    tblSize: "Dung lượng",
    tblContext: "Ngữ cảnh",
    tblTools: "Công cụ",
    tblDevice: "Chạy trên",
    tblStatus: "Trạng thái",
    yes: "Có",
    no: "Không",
    btnAddModel: "Thêm model",
    btnFoundryCfg: "Cài đặt Foundry",
    btnEdit: "Sửa",
    btnDeleteDisk: "Xóa đĩa",
    btnUnregister: "Gỡ đăng ký",
    btnSave: "Lưu thay đổi",
    btnResetDefault: "Khôi phục mặc định",
    regTitle: "Thêm / Đăng ký model cục bộ (Foundry Local)",
    regSub: "Đăng ký thư mục model định dạng ONNX Runtime GenAI (có chứa file genai_config.json) vào Foundry Local mà không cần sao chép file.",
    regPath: "Đường dẫn thư mục model trên máy",
    regPathPh: "/Users/nvt/models/my-onnx-model",
    regId: "Model ID (<tên>:<phiên-bản>)",
    regIdPh: "my-qwen:1",
    regName: "Tên hiển thị (tùy chọn)",
    regNamePh: "VD: Qwen Nội bộ 7B",
    regTask: "Loại tác vụ",
    regDevice: "Thiết bị chạy",
    regCtx: "Độ dài ngữ cảnh (token)",
    regTools: "Hỗ trợ gọi công cụ (Tool Calling)",
    regReason: "Hỗ trợ suy luận (Reasoning)",
    regSubmit: "Đăng ký vào Foundry",
    regDone: "Đã đăng ký model {id} vào Foundry Local",
    editModelTitle: "Chỉnh sửa hồ sơ model · {name}",
    editModelSub: "Tùy chỉnh tên hiển thị và tham số mặc định khi chạy model này trong Studio (không thay đổi file trọng số gốc).",
    editDisplayName: "Tên gợi nhớ hiển thị trong Studio",
    editDefaultPrompt: "System Prompt mặc định cho model này",
    editDefaultTemp: "Temperature mặc định (để trống nếu dùng mặc định)",
    editDefaultMaxTok: "Max tokens mặc định",
    editDisableThink: "Tắt suy nghĩ dài (enable_thinking: false)",
    editThinkAuto: "Tự động (mặc định)",
    editThinkOff: "Luôn tắt suy nghĩ",
    editThinkOn: "Cho phép suy nghĩ",
    editModelSaved: "Đã lưu cấu hình cho {name}",
    editModelDanger: "Thao tác nâng cao với Foundry Local",
    delDiskTitle: "Xóa model {name} khỏi ổ cứng?",
    delDiskBody: "Thao tác này sẽ xóa toàn bộ file đã tải của model khỏi bộ nhớ đệm Foundry Local ({size}) để giải phóng dung lượng. Bạn có thể tải lại bất cứ lúc nào.",
    delDiskOk: "Xóa khỏi ổ cứng",
    delDiskDone: "Đã xóa {name} khỏi ổ cứng",
    unregTitle: "Gỡ đăng ký model {name}?",
    unregBody: "Xóa đăng ký model khỏi Foundry Local nhưng vẫn giữ nguyên thư mục file gốc trên ổ đĩa.",
    unregDone: "Đã gỡ đăng ký {name}",
    cfgTitle: "Cài đặt Foundry Local CLI",
    cfgSub: "Xem và chỉnh sửa trực tiếp các tham số persistent của Foundry Local (tương đương foundry config set/reset).",
    cfgSaved: "Đã cập nhật cấu hình {key}",
    cfgReset: "Đã đặt lại {key} về mặc định",
    cfgResetBtn: "Mặc định",
    badgeCustomProfile: "Đã tùy chỉnh",
    btnEditPrompt: "Sửa hướng dẫn",
    agentPromptTitle: "Chỉnh sửa System Prompt của Agent",
    agentPromptSub: "Thay đổi có hiệu lực ngay lập tức cho các lượt hỏi tiếp theo mà không cần khởi động lại máy chủ.",
    agentPromptSaved: "Đã cập nhật System Prompt của Agent",
    agentPromptReset: "Đã khôi phục System Prompt mặc định",
    btnAddDoc: "Thêm tài liệu",
    docEditTitle: "Chỉnh sửa tài liệu · {name}",
    docNewTitle: "Tạo tài liệu quy định mới (.md)",
    docNameLabel: "Tên file (.md, không dấu)",
    docNamePh: "quy-dinh-bao-mat.md",
    docContentLabel: "Nội dung Markdown (mỗi mục bắt đầu bằng '## ')",
    docSaved: "Đã lưu {name}. Bấm 'Kiểm tra thay đổi & Chấm điểm' để cập nhật RAG!",
    docDelTitle: "Xóa tài liệu {name}?",
    docDelBody: "File trong rag/tai-lieu sẽ bị xóa khỏi đĩa. Sau khi xóa, bấm 'Kiểm tra thay đổi & Chấm điểm' để đồng bộ chỉ mục RAG.",
    docDelDone: "Đã xóa tài liệu {name}",

    // Playground
    chatTitle: "AI Playground",
    chatSub: "Kiểm thử prompt, tốc độ sinh token và chất lượng phản hồi từ model đang chạy trên Foundry Local.",
    btnNewChat: "Cuộc chat mới",
    chatPlaceholder: "Nhập câu lệnh cho model... (Enter gửi, Shift+Enter xuống dòng)",
    btnSend: "Gửi",
    btnStop: "Dừng",
    chatEmptyTitle: "Foundry Local AI Playground",
    chatEmptySub: "Thử nghiệm prompt, nhiệt độ và tốc độ sinh token trực tiếp từ model đang phục vụ qua AI Gateway.",
    chatThinking: "Đang chờ model phản hồi...",
    chatStopped: "Đã dừng giữa chừng",
    chatEmptyErr: "Model không trả lời gì. Thử tăng độ dài tối đa.",
    chatLenErr: "Độ dài tối đa phải từ 16 đến 4096",
    chatSendErr: "Không gửi được câu hỏi",
    tryDemoShort: "Thử Demo",
    paramsTitle: "Cấu hình sinh chữ",
    modelSelectLabel: "Model Foundry Local",
    modelAutoActive: "Mặc định đang phục vụ",
    presetsLabel: "Mẫu vai trò nhanh",
    presetToast: "Đã chọn mẫu \"{name}\"",
    sysPromptLabel: "System Prompt",
    tempLabel: "Độ sáng tạo (Temperature)",
    tempPrecise: "Chính xác",
    tempBalanced: "Cân bằng",
    tempCreative: "Sáng tạo",
    maxTokLabel: "Giới hạn độ dài (Max tokens)",
    paramsNote: "Thay đổi có hiệu lực ngay từ lượt gửi tiếp theo. Playground chat trực tiếp với model, không gọi công cụ MCP.",
    presets: [
      { ten: "Trợ lý Noventiq", prompt: "Bạn là trợ lý chuyên nghiệp của công ty Noventiq. Trả lời bằng tiếng Việt rõ ràng, súc tích và trình bày bằng Markdown." },
      { ten: "Kỹ sư lập trình", prompt: "Bạn là kỹ sư phần mềm cao cấp. Giải thích ngắn gọn, đưa ví dụ code sạch và tối ưu bằng Markdown." },
      { ten: "Tóm tắt báo cáo", prompt: "Tóm tắt nội dung thành 3–5 gạch đầu dòng súc tích, làm nổi bật con số và hành động cần làm." },
      { ten: "Dịch Anh – Việt", prompt: "Dịch tự nhiên, chuẩn xác ngữ cảnh doanh nghiệp sang tiếng Việt hoặc tiếng Anh theo yêu cầu." },
    ],
    chatSuggestions: [
      "Viết email chuyên nghiệp mời họp giao ban sáng thứ Hai",
      "Giải thích kiến trúc RAG và MCP cho lãnh đạo doanh nghiệp",
      "Viết hàm Python đọc file CSV và lọc các dòng trùng lặp kèm giải thích",
    ],

    // Agent Studio
    agentTitle: "Agent Studio · Trợ lý Noventiq",
    agentSub: "Tương tác với Agent kết nối MCP server, quan sát từng lần gọi công cụ và phê duyệt hành động nhạy cảm.",
    btnNewSession: "Phiên mới",
    agentPlaceholder: "Hỏi về ngày phép, ticket CNTT, quy định Noventiq hoặc yêu cầu tạo đơn nghỉ...",
    agentEmptyTitle: "Trợ lý Noventiq · MCP Agent Studio",
    agentEmptySub: "Agent tự động chọn công cụ MCP phù hợp để tra cứu SQLite & RAG. Mọi lệnh ghi dữ liệu đều dừng lại chờ bạn phê duyệt.",
    agentThinking: "Agent đang suy luận & gọi công cụ...",
    toolCallLabel: "Gọi công cụ",
    toolDone: "Hoàn tất",
    toolNotRun: "Chưa chạy",
    toolInput: "Tham số đầu vào",
    toolOutput: "Kết quả MCP trả về",
    toolNoExec: "Không thực thi",
    apprTitle: "Yêu cầu phê duyệt ghi dữ liệu",
    apprSub: "Công cụ này sẽ thay đổi dữ liệu trong hệ thống Noventiq. Kiểm tra kỹ tham số trước khi xác nhận:",
    btnApprove: "Phê duyệt & Thực thi",
    btnReject: "Từ chối",
    apprApproved: "Bạn đã phê duyệt",
    apprRejected: "Bạn đã từ chối",
    agentNoReply: "Trợ lý không trả lời gì. Hãy thử hỏi lại.",
    seconds: "{s} giây",
    mcpToolsTitle: "Công cụ MCP ({n})",
    badgeNeedsAppr: "Cần duyệt",
    badgeReadOnly: "Chỉ đọc",
    agentSysPromptToggle: "Xem hướng dẫn hệ thống của Agent",
    agentSysPromptHint: "Chỉnh sửa tại agent/tao_agent.py rồi khởi động lại giao diện.",
    paramLabels: { ten_hoac_ma: "Nhân viên", tu_ngay: "Từ ngày", so_ngay: "Số ngày", ly_do: "Lý do", ma_ticket: "Mã ticket", cau_hoi: "Câu hỏi" },
    agentSuggestions: [
      "Nguyễn Văn An còn mấy ngày phép?",
      "Mất laptop thì phải báo trong bao lâu?",
      "Tạo đơn nghỉ cho Lê Minh Châu 2 ngày từ 2027-01-11, lý do việc gia đình",
    ],

    // Knowledge (RAG)
    ragTitle: "Kho Kiến Thức (RAG)",
    ragSub: "Quản trị tài liệu trong rag/tai-lieu, kiểm thử hồi quy bằng bộ câu hỏi trước khi đưa vào dùng và lùi phiên bản khi cần.",
    btnCheckRag: "Kiểm tra thay đổi & Chấm điểm",
    btnRollback: "Lùi bản ({n})",
    toastRollback: "Đã quay lại phiên bản chỉ mục {ver}",
    ragChecking: "Đang so sánh tài liệu, tạo vector mới và chấm điểm hồi quy...",
    ragNoChanges: "Tài liệu trong rag/tai-lieu không thay đổi so với chỉ mục đang phục vụ.",
    ragDiffHead: "Phát hiện thay đổi: +{add} thêm, ~{mod} sửa, -{del} xóa",
    ragDiffSub: "Chỉ tạo lại vector cho {neu}/{tot} đoạn đã đổi",
    ragRegPass: "Đạt chuẩn hồi quy",
    ragRegFail: "Kém hơn bản cũ",
    diffAdd: "Thêm",
    diffMod: "Sửa",
    diffDel: "Xóa",
    diffBefore: "Bản đang dùng",
    diffAfter: "Bản mới",
    ragEvalCol: "Bộ kiểm thử ({n} câu)",
    ragTop1: "Top-1 chính xác",
    ragTop3: "Top-3 chính xác",
    btnPublishRag: "Phê duyệt & Đưa vào dùng",
    toastPublished: "Đã cập nhật kho kiến thức mới cho Trợ lý Noventiq!",
    ragBlocked: "Bản mới tìm kiếm kém hơn nên bị chặn xuất bản:",
    ragUnindexed: "Chưa tạo chỉ mục vector (rag/chi-muc.npz). Đang hiển thị bản xem trước từ file Markdown gốc — chạy ./lab.sh 5 để lập chỉ mục.",
    ragKpiFiles: "Số tệp tài liệu",
    ragKpiChunks: "Tổng số đoạn (Chunks)",
    ragKpiVersions: "Bản sao lưu có thể lùi",
    ragSearchPlaceholder: "Lọc nhanh nội dung trong các quy định Noventiq...",
    ragChunksBadge: "{n} đoạn",
    ragEmptySearch: "Không tìm thấy đoạn quy định nào khớp từ khóa.",

    // Monitoring
    monTitle: "Giám sát & Chi phí",
    monSub: "Theo dõi trạng thái các dịch vụ AI cục bộ, lưu lượng token, độ trễ phản hồi và ngân sách theo từng ứng dụng.",
    btnUpdateMetrics: "Cập nhật số liệu",
    autoRefreshOn: "Tự cập nhật 5s",
    autoRefreshOff: "Đã tạm dừng",
    monSvcTitle: "Trạng thái dịch vụ",
    monSvcRunning: "{on}/{tot} đang hoạt động",
    monOn: "Bật",
    monOff: "Tắt",
    monOpenAdmin: "Mở trang quản trị",
    monTokenTitle: "Phân bổ Token (48 giờ gần nhất)",
    monCallsLatency: "{calls} lần · {sec}s/lần",
    monNoTraffic: "Chưa ghi nhận lưu lượng nào từ AI Gateway.",
    monBudgetTitle: "Ngân sách tháng theo khóa ảo",
    monBudgetSub: "Giá nội bộ giả định",
    monNoBudget: "Chưa đọc được thông tin ngân sách từ Gateway.",
    monPerfTitle: "Chi tiết hiệu năng theo ứng dụng",
    colApp: "Ứng dụng",
    colCalls: "Lần gọi",
    colErrors: "Lỗi",
    colTokens: "Tổng Token",
    colLatency: "Độ trễ TB (giây)",
    monLastBackup: "Bản sao lưu gần nhất: ",

    // Evaluations
    evalTitle: "Đánh giá & Nghiệm thu",
    evalSub: "Kết quả chạy bộ kiểm thử tự động Lab 8. Khuyến nghị chạy lại mỗi khi đổi model Foundry Local hoặc cập nhật tài liệu.",
    evalEmptyTitle: "Chưa có báo cáo nghiệm thu",
    evalEmptySub1: "Chạy lệnh ",
    evalEmptySub2: " trong Terminal để kiểm tra toàn bộ khóa, che PII, MCP tool và RAG.",
    evalSummary: "Đạt {pass}/{tot} hạng mục nghiệm thu",
    evalAvg: "Độ trễ trung bình: {avg} giây · {tail}",
    evalNeedReview: "{n} mục cần xem lại",
    evalPerfect: "Hoàn hảo, sẵn sàng vận hành",
    evalRingSub: "Đạt",
    evalAll: "Tất cả ({n})",
    evalPass: "Đạt ({n})",
    evalFail: "Hỏng ({n})",
    colItem: "Hạng mục kiểm thử",
    colResult: "Kết quả",
    colTime: "Thời gian",
    colDetails: "Chi tiết thực tế",
    badgePass: "Đạt",
    badgeFail: "Hỏng",
    loginTitle: "Đăng nhập Noventiq Foundry Studio",
    loginSub: "Quản trị model AI cục bộ, Agent MCP & Kho Kiến Thức",
    loginUser: "Tên đăng nhập",
    loginUserPh: "admin",
    loginPass: "Mật khẩu",
    loginPassPh: "Nhập mật khẩu...",
    loginBtn: "Đăng nhập",
    loginBusy: "Đang xác thực...",
    loginHint: "Tài khoản quản trị chính: admin. Liên hệ Admin để được cấp tài khoản.",
    logoutBtn: "Đăng xuất",
    logoutDone: "Đã đăng xuất khỏi Noventiq Foundry Studio",
    loggedInAs: "Đã đăng nhập",
    cmdLogout: "Đăng xuất khỏi phiên làm việc",
    cmdAccountHint: "Tài khoản",
    cmdChangePw: "Đổi mật khẩu tài khoản hiện tại",
    sessionExpired: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại",
    roleAdmin: "Admin",
    roleOperator: "Vận hành",
    roleViewer: "Người dùng",
    roleAdminDesc: "Toàn quyền: quản lý user, đăng ký/xóa model đĩa, cấu hình Foundry, sửa prompt Agent & RAG.",
    roleOpDesc: "Vận hành AI: tải/nạp/gỡ/chuyển model, cập nhật chỉ mục RAG, Playground, Agent, Giám sát.",
    roleViewDesc: "Sử dụng AI: chat AI Playground, hỏi Agent Studio, xem danh sách model & đọc tài liệu RAG.",
    usersTitle: "Người dùng & Phân quyền (RBAC)",
    usersSub: "Quản lý tài khoản đăng nhập Noventiq Foundry Studio và kiểm soát quyền truy cập từng nhóm chức năng.",
    btnAddUser: "Thêm người dùng",
    btnChangePw: "Đổi mật khẩu",
    colUser: "Tài khoản",
    colName: "Họ tên",
    colRole: "Vai trò",
    colActive: "Trạng thái",
    colCreated: "Ngày tạo",
    stActive: "Hoạt động",
    stLocked: "Đã khóa",
    badgeRootAdmin: "Admin chính",
    userNewTitle: "Tạo tài khoản mới",
    userEditTitle: "Chỉnh sửa tài khoản · {u}",
    userPassNew: "Mật khẩu (tối thiểu 6 ký tự)",
    userPassOpt: "Đặt mật khẩu mới (để trống nếu giữ nguyên)",
    userActiveLbl: "Cho phép tài khoản đăng nhập",
    userCreated: "Đã tạo tài khoản {u}",
    userUpdated: "Đã cập nhật tài khoản {u}",
    userDelTitle: "Xóa tài khoản {u}?",
    userDelBody: "Tài khoản này sẽ bị xóa vĩnh viễn và đăng xuất ngay khỏi mọi phiên đang mở.",
    userDelDone: "Đã xóa tài khoản {u}",
    pwOld: "Mật khẩu hiện tại",
    pwNew: "Mật khẩu mới (tối thiểu 6 ký tự)",
    pwSaved: "Đã đổi mật khẩu thành công",
    noPermBanner: "Vai trò hiện tại ({role}) chỉ có quyền xem tại mục này.",
  },
  en: {
    brandSub: "Local AI Studio",
    searchFast: "Quick search...",
    navOverview: "Overview",
    navFoundry: "Foundry Local",
    navOps: "Operations & Eval",
    pageHome: "Command Center",
    pageModel: "Model Hub",
    pageChat: "AI Playground",
    pageAgent: "Agent Studio",
    pageKnowledge: "Knowledge Base",
    pageMonitor: "Monitoring & FinOps",
    pageEval: "Evaluations",
    pageUsers: "Users & Roles",
    themeLight: "Light",
    themeDark: "Dark",
    demoOn: "Demo ON",
    demoOff: "Demo",
    demoPill: "Demo Mode · Exit",
    demoToastOn: "Interactive Demo Mode enabled with Foundry Local sample data",
    demoToastOff: "Switched back to live local services",
    langSwitched: "Switched language to English",
    loading: "Loading data...",
    tryDemoBtn: "Preview in Demo Mode",
    enableDemoBtn: "Enable Demo Mode",
    cancel: "Cancel",
    confirm: "Confirm",
    close: "Close",
    copy: "Copy",
    copiedCode: "Code snippet copied",
    copiedReply: "Response copied",
    refresh: "Refresh",
    onlineServices: "{online}/{total} services up",
    systemReady: "Systems healthy ({online}/{total})",
    gatewayStarting: "Gateway starting up",
    disconnected: "Disconnected",
    engineDemoMeta: "Demo · Qwen 3.5 9B (GPU)",
    engineRunning: "Running · port 5273",
    engineStopped: "Foundry Local offline",
    engineNoConn: "Cannot reach backend server",
    errLostServer: "Lost connection to UI server. Run: ./lab.sh 16",
    errInvalidReq: "Invalid request",

    // Command Palette
    cmdPlaceholder: "Jump to page, switch language, theme, or Demo Mode...",
    cmdSwitchTheme: "Toggle Light / Dark theme",
    cmdThemeHint: "Appearance",
    cmdSwitchLang: "Chuyển ngôn ngữ sang Tiếng Việt (VI)",
    cmdLangHint: "Language",
    cmdDemoOn: "Enable Foundry Local Demo Mode",
    cmdDemoOff: "Disable Demo Mode (connect live services)",
    cmdModeHint: "Mode",
    cmdEmpty: "No matching commands",

    // Home
    homeNoModel: "No chat model loaded",
    homeFoundryOff: "Foundry Local Offline",
    homeOfflineNotice1: "Local backend services (Foundry Local / AI Gateway) are not running yet. ",
    homeOfflineNotice2: "Run ",
    homeOfflineNotice3: " in Terminal, or enable ",
    homeOfflineNotice4: "Demo Mode",
    homeOfflineNotice5: " to explore every interactive screen immediately.",
    heroLmEyebrow: "LM Studio · Local Engine",
    heroFoundryEyebrow: "Microsoft Foundry Local · Local Engine",
    heroDescReady: "Serving internal apps via virtual alias dts-chat. Runs 100% on local hardware with zero external data leakage{embed}.",
    heroDescNoChat: "Foundry Local is online, but no chat model is active yet. Open Model Hub to download and activate a model.",
    heroDescOff: "Start Foundry Local to download, load, and hot-swap local LLMs and embedding models completely offline.",
    btnOpenPlayground: "Open AI Playground",
    btnManageHub: "Manage Model Hub",
    btnAssistant: "Noventiq Assistant",
    specHardware: "Workstation Hardware",
    specMemory: "System Memory",
    specContextDevice: "Context / Runtime",
    specLoadedRam: "Loaded in VRAM/RAM",
    kpiModelsTitle: "Foundry Local Models",
    kpiModelsFoot: "{n} loaded in RAM",
    kpiOpenHub: "Open Hub →",
    kpiTrafficTitle: "48h Traffic",
    kpiAppsActive: "{n} active apps",
    kpiDetails: "Details →",
    kpiEvalTitle: "Latest Acceptance Eval",
    kpiEvalNone: "None yet",
    kpiEvalRunHint: "Run ./lab.sh 8",
    kpiEvalPassMeta: "{pct}% pass · {date}",
    kpiReportLink: "Reports →",
    kpiSvcTitle: "Services & PII Guard",
    kpiPiiOn: "Presidio PII active",
    kpiGwOff: "Gateway offline",
    kpiMonitorLink: "Monitor →",
    pipeTitle: "Local AI Execution Pipeline",
    pipeSub: "Every request passes through virtual key RBAC and automated PII redaction",
    pipeBadge: "100% Local",
    pipePort: "Port 8100",
    pipeGwSub: "LiteLLM · Presidio PII",
    pipeFoundrySub: "Chat & Embed Models",
    pipeMcpSub: "SQLite & Policy RAG",
    alertsTitle: "Alerts & Quick Actions",
    alertsStable: "Healthy",
    alertsCount: "{n} notices",
    alertsAllGood: "All core services, monthly key budgets, and backups are within healthy thresholds.",
    quickCheckRag: "Check RAG Diff",
    quickViewEval: "View Evals",
    quickCmd: "Command Palette ⌘K",

    // Model Hub
    modelTitle: "Model Hub · Foundry Local",
    modelSub: "Download once, run completely offline on your GPU/NPU/CPU, and hot-swap models without changing application code.",
    modelSearch: "Search models by name, alias, or publisher (Qwen, Phi, DeepSeek, Llama...)",
    filterAll: "All",
    filterCached: "Downloaded",
    filterTools: "Tool Calling",
    filterEmbed: "Embedding",
    sortStatus: "Active first",
    sortSizeAsc: "Size: Small → Large",
    sortSizeDesc: "Size: Large → Small",
    sortCtxDesc: "Largest Context",
    sortName: "Name A → Z",
    viewGrid: "Cards",
    viewTable: "Table",
    lmBanner: "Noventiq chat model is currently served from LM Studio ({id}). Run ./lab.sh dung-foundry to switch back to Foundry Local.",
    memTitle: "Foundry Local Memory & Catalog",
    memSub: "{cached}/{total} downloaded ({disk} on disk) · {loaded} currently loaded in RAM",
    memUsing: "In RAM: {size}",
    memTotal: "Host RAM: {ram} GB",
    modelEmpty: "No models match the current filter.",
    stDownloadErr: "Download failed",
    stDownloading: "Downloading {pct}%",
    stServing: "Serving Noventiq",
    stInRam: "Loaded in RAM",
    stCached: "Downloaded",
    stNotCached: "Not downloaded",
    stUsingShort: "Active",
    stRamShort: "RAM",
    specSize: "Size",
    specContext: "Context",
    specTask: "Task",
    downloadingCache: "Downloading to local Foundry cache...",
    btnDownload: "Download",
    btnUseDts: "Use for Noventiq",
    btnUnload: "Unload RAM",
    btnLoad: "Load RAM",
    btnTryNow: "Try now",
    actStarting: "Starting...",
    actSwitching: "Switching...",
    actUnloading: "Unloading...",
    actLoading: "Loading...",
    toastSwitched: "Noventiq switched active model to {name}",
    toastDownloading: "Downloading {name}...",
    toastLoaded: "Loaded {name} into RAM",
    toastUnloaded: "Unloaded {name} from RAM",
    modalSwitchTitle: "Switch Noventiq to {name}?",
    modalSwitchBody1: "Foundry Local will unload the current chat model from RAM, load the new model, and automatically reload AI Gateway.",
    modalSwitchBody2: "Playground and Agent responses will pause briefly during the swap. Re-run Acceptance Eval (Lab 8) afterwards.",
    modalSwitchOk: "Switch Model",
    modalSwitchCancel: "Keep Current",
    tblModel: "Model",
    tblSize: "Size",
    tblContext: "Context",
    tblTools: "Tools",
    tblDevice: "Runtime",
    tblStatus: "Status",
    yes: "Yes",
    no: "No",
    btnAddModel: "Add Model",
    btnFoundryCfg: "Foundry Settings",
    btnEdit: "Edit",
    btnDeleteDisk: "Delete Disk",
    btnUnregister: "Unregister",
    btnSave: "Save Changes",
    btnResetDefault: "Reset to Default",
    regTitle: "Register Local Model (Foundry Local)",
    regSub: "Register a local ONNX Runtime GenAI folder (containing genai_config.json) into Foundry Local without copying model files.",
    regPath: "Local model folder path",
    regPathPh: "/Users/nvt/models/my-onnx-model",
    regId: "Model ID (<name>:<version>)",
    regIdPh: "my-qwen:1",
    regName: "Display name (optional)",
    regNamePh: "e.g. Internal Qwen 7B",
    regTask: "Task type",
    regDevice: "Target device",
    regCtx: "Context length (tokens)",
    regTools: "Supports Tool Calling",
    regReason: "Supports Reasoning",
    regSubmit: "Register in Foundry",
    regDone: "Registered model {id} in Foundry Local",
    editModelTitle: "Edit Model Profile · {name}",
    editModelSub: "Customize display label and default inference settings in Studio (does not modify original model weights).",
    editDisplayName: "Custom Studio display name",
    editDefaultPrompt: "Default System Prompt for this model",
    editDefaultTemp: "Default Temperature (blank = global default)",
    editDefaultMaxTok: "Default Max Tokens",
    editDisableThink: "Thinking mode (enable_thinking)",
    editThinkAuto: "Auto (default)",
    editThinkOff: "Always disable thinking",
    editThinkOn: "Allow thinking",
    editModelSaved: "Saved profile for {name}",
    editModelDanger: "Advanced Foundry Local actions",
    delDiskTitle: "Delete {name} from disk?",
    delDiskBody: "This removes all downloaded cache files for this model ({size}) to reclaim disk space. You can download it again anytime.",
    delDiskOk: "Delete from Disk",
    delDiskDone: "Removed {name} from disk cache",
    unregTitle: "Unregister {name}?",
    unregBody: "Removes the local registration from Foundry Local while keeping your original model files untouched on disk.",
    unregDone: "Unregistered {name}",
    cfgTitle: "Foundry Local CLI Settings",
    cfgSub: "Inspect and update persistent Foundry Local configuration directly (equivalent to foundry config set/reset).",
    cfgSaved: "Updated setting {key}",
    cfgReset: "Reset {key} to default",
    cfgResetBtn: "Reset",
    badgeCustomProfile: "Customized",
    btnEditPrompt: "Edit Prompt",
    agentPromptTitle: "Edit Agent System Prompt",
    agentPromptSub: "Changes take effect immediately on the next message without restarting the server.",
    agentPromptSaved: "Updated Agent System Prompt",
    agentPromptReset: "Restored default Agent System Prompt",
    btnAddDoc: "New Policy Doc",
    docEditTitle: "Edit Policy Document · {name}",
    docNewTitle: "Create New Policy Document (.md)",
    docNameLabel: "Filename (.md, ASCII)",
    docNamePh: "security-policy.md",
    docContentLabel: "Markdown content (each RAG chunk starts with '## ')",
    docSaved: "Saved {name}. Click 'Check Diff & Run Regression' to update the RAG index!",
    docDelTitle: "Delete document {name}?",
    docDelBody: "Deletes this file from rag/tai-lieu on disk. Run 'Check Diff & Run Regression' afterwards to sync the RAG index.",
    docDelDone: "Deleted document {name}",

    // Playground
    chatTitle: "AI Playground",
    chatSub: "Test prompts, sampling parameters, and token throughput directly against the active Foundry Local model.",
    btnNewChat: "New Chat",
    chatPlaceholder: "Type a prompt... (Enter to send, Shift+Enter for newline)",
    btnSend: "Send",
    btnStop: "Stop",
    chatEmptyTitle: "Foundry Local AI Playground",
    chatEmptySub: "Experiment with system prompts, temperature, and live streaming telemetry through AI Gateway.",
    chatThinking: "Waiting for model response...",
    chatStopped: "Generation stopped",
    chatEmptyErr: "Model returned an empty response. Try increasing max tokens.",
    chatLenErr: "Max tokens must be between 16 and 4096",
    chatSendErr: "Failed to send prompt",
    tryDemoShort: "Try Demo",
    paramsTitle: "Generation Parameters",
    modelSelectLabel: "Foundry Local Model",
    modelAutoActive: "Active default model",
    presetsLabel: "Quick Role Presets",
    presetToast: "Applied preset \"{name}\"",
    sysPromptLabel: "System Prompt",
    tempLabel: "Temperature",
    tempPrecise: "Precise",
    tempBalanced: "Balanced",
    tempCreative: "Creative",
    maxTokLabel: "Max Output Tokens",
    paramsNote: "Changes take effect on the next turn. Playground chats directly with the model without invoking MCP tools.",
    presets: [
      { ten: "Noventiq Assistant", prompt: "You are a helpful internal enterprise assistant for Noventiq. Respond clearly and concisely in Markdown." },
      { ten: "Senior Engineer", prompt: "You are a senior software engineer. Provide clean, idiomatic code examples and concise explanations in Markdown." },
      { ten: "Exec Summary", prompt: "Summarize the input into 3–5 crisp bullet points highlighting key metrics and action items." },
      { ten: "EN ↔ VI Translator", prompt: "Translate naturally and accurately between English and Vietnamese for enterprise communication." },
    ],
    chatSuggestions: [
      "Draft a crisp Monday standup invitation email for the engineering team",
      "Explain local RAG + MCP architecture to non-technical executives",
      "Write a clean Python function to deduplicate rows in a CSV file",
    ],

    // Agent Studio
    agentTitle: "Agent Studio · Noventiq Assistant",
    agentSub: "Interact with the MCP-powered agent, inspect every tool call payload, and approve sensitive write operations.",
    btnNewSession: "New Session",
    agentPlaceholder: "Ask about employee leave balance, IT tickets, company policies, or request leave...",
    agentEmptyTitle: "Noventiq Assistant · MCP Agent Studio",
    agentEmptySub: "The agent selects MCP tools automatically for SQLite & RAG lookups. All write actions pause for human approval.",
    agentThinking: "Agent reasoning & invoking tools...",
    toolCallLabel: "Tool Call",
    toolDone: "Completed",
    toolNotRun: "Skipped",
    toolInput: "Input Arguments",
    toolOutput: "MCP Tool Output",
    toolNoExec: "Not executed",
    apprTitle: "Approval Required for Write Action",
    apprSub: "This tool will modify records in the Noventiq database. Review the parameters carefully before confirming:",
    btnApprove: "Approve & Execute",
    btnReject: "Reject",
    apprApproved: "Approved by you",
    apprRejected: "Rejected by you",
    agentNoReply: "Assistant returned no text. Please try again.",
    seconds: "{s}s",
    mcpToolsTitle: "MCP Tools ({n})",
    badgeNeedsAppr: "Approval",
    badgeReadOnly: "Read-only",
    agentSysPromptToggle: "Inspect Agent System Prompt",
    agentSysPromptHint: "Edit in agent/tao_agent.py and restart the studio server to apply.",
    paramLabels: { ten_hoac_ma: "Employee", tu_ngay: "Start Date", so_ngay: "Days", ly_do: "Reason", ma_ticket: "Ticket ID", cau_hoi: "Query" },
    agentSuggestions: [
      "How many leave days does Nguyễn Văn An have left?",
      "What is the policy if a company laptop is lost?",
      "Create a 2-day leave request for Lê Minh Châu starting 2027-01-11 for family matters",
    ],

    // Knowledge (RAG)
    ragTitle: "Knowledge Base (RAG)",
    ragSub: "Manage policy documents in rag/tai-lieu, run regression scoring before publishing updates, and roll back anytime.",
    btnCheckRag: "Check Diff & Run Regression",
    btnRollback: "Rollback ({n})",
    toastRollback: "Rolled back index to snapshot {ver}",
    ragChecking: "Diffing documents, embedding changed chunks, and running regression eval...",
    ragNoChanges: "Documents in rag/tai-lieu match the currently active vector index.",
    ragDiffHead: "Changes detected: +{add} added, ~{mod} modified, -{del} removed",
    ragDiffSub: "Incrementally embedded {neu}/{tot} changed chunks",
    ragRegPass: "Regression Passed",
    ragRegFail: "Regression Failed",
    diffAdd: "Added",
    diffMod: "Modified",
    diffDel: "Removed",
    diffBefore: "Currently Live",
    diffAfter: "Candidate",
    ragEvalCol: "Eval Suite ({n} queries)",
    ragTop1: "Top-1 Accuracy",
    ragTop3: "Top-3 Accuracy",
    btnPublishRag: "Approve & Publish Index",
    toastPublished: "Published updated knowledge index to Noventiq Assistant!",
    ragBlocked: "Publish blocked because retrieval score regressed on:",
    ragUnindexed: "Vector index (rag/chi-muc.npz) is not built yet. Showing preview from raw Markdown files — run ./lab.sh 5 to index.",
    ragKpiFiles: "Policy Files",
    ragKpiChunks: "Total Chunks",
    ragKpiVersions: "Rollback Snapshots",
    ragSearchPlaceholder: "Filter policy chunks by keyword...",
    ragChunksBadge: "{n} chunks",
    ragEmptySearch: "No policy chunks match your search.",

    // Monitoring
    monTitle: "Monitoring & FinOps",
    monSub: "Live local service health, token consumption, average latency, and per-application virtual key budgets.",
    btnUpdateMetrics: "Refresh Metrics",
    autoRefreshOn: "Auto 5s · Live",
    autoRefreshOff: "Auto paused",
    monSvcTitle: "Service Status",
    monSvcRunning: "{on}/{tot} online",
    monOn: "Online",
    monOff: "Offline",
    monOpenAdmin: "Open admin UI",
    monTokenTitle: "Token Distribution (Last 48h)",
    monCallsLatency: "{calls} calls · {sec}s/req",
    monNoTraffic: "No API traffic recorded in AI Gateway yet.",
    monBudgetTitle: "Monthly Virtual Key Budgets",
    monBudgetSub: "Simulated internal pricing",
    monNoBudget: "Unable to load key budgets from AI Gateway.",
    monPerfTitle: "Application Performance Breakdown",
    colApp: "Application",
    colCalls: "Requests",
    colErrors: "Errors",
    colTokens: "Total Tokens",
    colLatency: "Avg Latency",
    monLastBackup: "Latest backup archive: ",

    // Evaluations
    evalTitle: "Evaluations & Acceptance",
    evalSub: "Automated Lab 8 acceptance test reports. Re-run whenever you switch Foundry Local models or update policies.",
    evalEmptyTitle: "No evaluation reports yet",
    evalEmptySub1: "Run ",
    evalEmptySub2: " in Terminal to validate virtual keys, PII masking, MCP tools, and RAG retrieval.",
    evalSummary: "Passed {pass}/{tot} acceptance checks",
    evalAvg: "Average latency: {avg}s · {tail}",
    evalNeedReview: "{n} check(s) need attention",
    evalPerfect: "All checks passing, ready for production",
    evalRingSub: "Pass",
    evalAll: "All ({n})",
    evalPass: "Passed ({n})",
    evalFail: "Failed ({n})",
    colItem: "Test Case",
    colResult: "Result",
    colTime: "Duration",
    colDetails: "Observed Output",
    badgePass: "Pass",
    badgeFail: "Fail",
    loginTitle: "Sign in to Noventiq Foundry Studio",
    loginSub: "Local AI Models, MCP Agent Studio & Knowledge Ops",
    loginUser: "Username",
    loginUserPh: "admin",
    loginPass: "Password",
    loginPassPh: "Enter password...",
    loginBtn: "Sign in",
    loginBusy: "Signing in...",
    loginHint: "Primary admin account: admin. Contact your Admin to request access.",
    logoutBtn: "Sign out",
    logoutDone: "Signed out of Noventiq Foundry Studio",
    loggedInAs: "Signed in",
    cmdLogout: "Sign out of current session",
    cmdAccountHint: "Account",
    cmdChangePw: "Change my password",
    sessionExpired: "Your session expired. Please sign in again.",
    roleAdmin: "Admin",
    roleOperator: "Operator",
    roleViewer: "Viewer",
    roleAdminDesc: "Full control: user management, register/delete disk models, Foundry CLI config, edit Agent prompt & RAG.",
    roleOpDesc: "AI Operations: download/load/unload/switch models, update RAG index, Playground, Agent, Monitoring.",
    roleViewDesc: "End User: AI Playground, Agent Studio, read-only Model Hub and Knowledge Base access.",
    usersTitle: "Users & Role-Based Access (RBAC)",
    usersSub: "Manage Noventiq Foundry Studio accounts and enforce role permissions across every API.",
    btnAddUser: "Add User",
    btnChangePw: "Change Password",
    colUser: "Username",
    colName: "Display Name",
    colRole: "Role",
    colActive: "Status",
    colCreated: "Created",
    stActive: "Active",
    stLocked: "Locked",
    badgeRootAdmin: "Primary Admin",
    userNewTitle: "Create New User",
    userEditTitle: "Edit User · {u}",
    userPassNew: "Password (min 6 characters)",
    userPassOpt: "Reset password (leave blank to keep current)",
    userActiveLbl: "Account enabled (can sign in)",
    userCreated: "Created user {u}",
    userUpdated: "Updated user {u}",
    userDelTitle: "Delete user {u}?",
    userDelBody: "This account will be permanently deleted and immediately signed out of all active sessions.",
    userDelDone: "Deleted user {u}",
    pwOld: "Current password",
    pwNew: "New password (min 6 characters)",
    pwSaved: "Password updated successfully",
    noPermBanner: "Your current role ({role}) has read-only access on this page.",
  },
};

if (window.ROUTER_I18N) {
  Object.assign(I18N.vi, window.ROUTER_I18N.vi);
  Object.assign(I18N.en, window.ROUTER_I18N.en);
}

function t(key, vars = null) {
  const raw = I18N[lang]?.[key] ?? I18N.vi[key] ?? key;
  if (!vars || typeof raw !== "string") return raw;
  return raw.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? String(vars[k]) : ""));
}

const locale = () => (lang === "en" ? "en-US" : "vi-VN");

// ---------- Safe DOM Builder ----------
function h(the, tt = {}, ...con) {
  const [ten, ...lop] = the.split(".");
  const e = document.createElement(ten || "div");
  if (lop.length) e.className = lop.join(" ");
  for (const [k, v] of Object.entries(tt)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k === "style" && typeof v === "string") e.style.cssText = v;
    else if (k in e && k !== "list" && k !== "role") e[k] = v;
    else e.setAttribute(k, String(v));
  }
  e.append(...con.flat(Infinity).filter((c) => c != null && c !== false));
  return e;
}

const dat = (e, ...con) => e.replaceChildren(...con.flat(Infinity).filter((c) => c != null && c !== false));

// ---------- Crisp Inline SVG Icons (CSP-safe) ----------
const ICON_PATHS = {
  home: ["M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"],
  cpu: ["M6 6h12v12H6z", "M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"],
  spark: ["M12 3l1.9 5.3L19 10.2l-5.1 1.9L12 17.5l-1.9-5.4L5 10.2l5.1-1.9z", "M19 3l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"],
  bot: ["M4 9a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4z", "M12 2v3", "M9 13h.01M15 13h.01", "M9.5 16.5c1.5 1 3.5 1 5 0"],
  book: ["M4 5.5A2.5 2.5 0 0 1 6.5 3H20v18H6.5A2.5 2.5 0 0 1 4 18.5z", "M4 18.5A2.5 2.5 0 0 1 6.5 16H20"],
  activity: ["M3 12h4l3-7 4 14 3-7h4"],
  check: ["M20 6L9 17l-5-5"],
  shield: ["M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z", "M9.5 12.5l1.8 1.8 3.7-4"],
  search: ["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z", "M20 20l-3.6-3.6"],
  sun: ["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"],
  moon: ["M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"],
  download: ["M12 3v12", "M7 10l5 5 5-5", "M4 20h16"],
  zap: ["M13 2L4 14h7l-1 8 9-12h-7z"],
  arrow: ["M5 12h14", "M13 6l6 6-6 6"],
  copy: ["M9 9h10v10H9z", "M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"],
  refresh: ["M20 11a8 8 0 1 0 2 5.3", "M20 4v7h-7"],
  grid: ["M3 3h7v7H3z", "M14 3h7v7h-7z", "M3 14h7v7H3z", "M14 14h7v7h-7z"],
  list: ["M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"],
  sliders: ["M4 6h16M4 12h16M4 18h16", "M9 4v4M15 10v4M11 16v4"],
  alert: ["M12 3L2.5 20h19z", "M12 10v4", "M12 17h.01"],
  stop: ["M6 6h12v12H6z"],
  send: ["M22 2L11 13", "M22 2l-7 20-4-9-9-4z"],
  wrench: ["M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.3 2.3-2-2z"],
  external: ["M14 3h7v7", "M10 14L21 3", "M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"],
  x: ["M18 6L6 18", "M6 6l12 12"],
  plus: ["M12 5v14", "M5 12h14"],
  edit: ["M12 20h9", "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"],
  trash: ["M3 6h18", "M8 6V4h8v2", "M6 6l1 14h10l1-14", "M10 11v6M14 11v6"],
  logout: ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "M16 17l5-5-5-5", "M21 12H9"],
  eye: ["M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z", "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z"],
  eyeOff: ["M17.94 17.94A10.94 10.94 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94", "M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19", "M1 1l22 22"],
  users: ["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2", "M9 7a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "M23 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"],
  key: ["M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"],
  share: ["M6 3v12", "M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M18 9a9 9 0 0 1-9 9"],
  server: ["M3 4h18v6H3z", "M3 14h18v6H3z", "M7 7h.01M7 17h.01"],
  gauge: ["M12 14l4-4", "M3.34 19a10 10 0 1 1 17.32 0"],
  fileText: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6", "M16 13H8M16 17H8M10 9H8"],
  settings: ["M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z", "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"],
};

function icon(name, size = 16) {
  const s = document.createElementNS(SVG_NS, "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("width", String(size));
  s.setAttribute("height", String(size));
  s.setAttribute("fill", "none");
  s.setAttribute("stroke", "currentColor");
  s.setAttribute("stroke-width", "1.9");
  s.setAttribute("stroke-linecap", "round");
  s.setAttribute("stroke-linejoin", "round");
  s.setAttribute("aria-hidden", "true");
  for (const d of ICON_PATHS[name] || ICON_PATHS.spark) {
    const p = document.createElementNS(SVG_NS, "path");
    p.setAttribute("d", d);
    s.appendChild(p);
  }
  return s;
}

function svgDonut(percent, color = "var(--accent)", sub = t("evalRingSub")) {
  const r = 38;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, percent));
  const off = c * (1 - pct / 100);
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 96 96");
  svg.setAttribute("width", "96");
  svg.setAttribute("height", "96");
  const bg = document.createElementNS(SVG_NS, "circle");
  bg.setAttribute("cx", "48"); bg.setAttribute("cy", "48"); bg.setAttribute("r", String(r));
  bg.setAttribute("fill", "none"); bg.setAttribute("stroke", "var(--border)"); bg.setAttribute("stroke-width", "8");
  const fg = document.createElementNS(SVG_NS, "circle");
  fg.setAttribute("cx", "48"); fg.setAttribute("cy", "48"); fg.setAttribute("r", String(r));
  fg.setAttribute("fill", "none"); fg.setAttribute("stroke", color); fg.setAttribute("stroke-width", "8");
  fg.setAttribute("stroke-linecap", "round");
  fg.setAttribute("stroke-dasharray", c.toFixed(1));
  fg.setAttribute("stroke-dashoffset", off.toFixed(1));
  fg.setAttribute("transform", "rotate(-90 48 48)");
  svg.append(bg, fg);
  return h("div.ring-wrap", {}, svg, h("div.ring-label", {}, `${Math.round(pct)}%`, h("small", {}, sub)));
}

function svgSparkline(points, color = "#10b981") {
  const w = 132, ht = 34;
  const max = Math.max(...points, 1), min = Math.min(...points, 0);
  const span = Math.max(max - min, 1);
  const coords = points.map((v, i) => [
    (i / Math.max(points.length - 1, 1)) * (w - 4) + 2,
    ht - 4 - ((v - min) / span) * (ht - 8),
  ]);
  const line = coords.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${line} L${coords[coords.length - 1][0].toFixed(1)},${ht} L${coords[0][0].toFixed(1)},${ht} Z`;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${w} ${ht}`);
  svg.setAttribute("width", String(w));
  svg.setAttribute("height", String(ht));
  const pArea = document.createElementNS(SVG_NS, "path");
  pArea.setAttribute("d", area); pArea.setAttribute("fill", color); pArea.setAttribute("fill-opacity", "0.14");
  const pLine = document.createElementNS(SVG_NS, "path");
  pLine.setAttribute("d", line); pLine.setAttribute("fill", "none");
  pLine.setAttribute("stroke", color); pLine.setAttribute("stroke-width", "2");
  pLine.setAttribute("stroke-linecap", "round"); pLine.setAttribute("stroke-linejoin", "round");
  svg.append(pArea, pLine);
  return svg;
}

// ---------- Safe Markdown Renderer (DOM-only, zero innerHTML) ----------
function inlineMd(text) {
  const nodes = [];
  const re = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("`")) nodes.push(h("code", {}, tok.slice(1, -1)));
    else if (tok.startsWith("**")) nodes.push(h("strong", {}, tok.slice(2, -2)));
    else nodes.push(h("em", {}, tok.slice(1, -1)));
    last = re.lastIndex;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

function renderMarkdown(text) {
  const root = h("div.md");
  const blocks = String(text || "").split(/(```[\s\S]*?```)/g);
  for (const part of blocks) {
    if (!part) continue;
    if (part.startsWith("```") && part.endsWith("```")) {
      const inner = part.slice(3, -3);
      const nl = inner.indexOf("\n");
      const langTag = nl >= 0 ? inner.slice(0, nl).trim() : "";
      const code = nl >= 0 ? inner.slice(nl + 1) : inner;
      const copyBtn = h("button.btn.btn-xs.btn-ghost", {
        type: "button",
        onclick: async () => {
          await navigator.clipboard?.writeText(code).catch(() => {});
          bao(t("copiedCode"));
        },
      }, icon("copy", 12), t("copy"));
      root.append(h("div.code-box", {},
        h("div.code-box-head", {}, h("span", {}, langTag || "code"), copyBtn),
        h("pre", {}, code)));
      continue;
    }
    const lines = part.split("\n");
    let ul = null;
    for (const line of lines) {
      const tr = line.trim();
      if (!tr) { ul = null; continue; }
      if (/^#{1,3}\s+/.test(tr)) {
        ul = null;
        const lvl = tr.match(/^#+/)[0].length;
        root.append(h(`h${lvl}`, {}, inlineMd(tr.replace(/^#+\s+/, ""))));
      } else if (/^[-*•]\s+/.test(tr)) {
        if (!ul) { ul = h("ul"); root.append(ul); }
        ul.append(h("li", {}, inlineMd(tr.replace(/^[-*•]\s+/, ""))));
      } else if (tr.startsWith("> ")) {
        ul = null;
        root.append(h("blockquote", {}, inlineMd(tr.slice(2))));
      } else {
        ul = null;
        root.append(h("p", {}, inlineMd(tr)));
      }
    }
  }
  return root;
}

// ---------- Interactive Demo Data (Foundry Local Preview Mode) ----------
let demoMode = localStorage.getItem("dts-demo") === "1";

const DEMO_STATE = {
  activeChatId: "qwen3.5-9b-generic-gpu:1",
  activeEmbedId: "qwen3-embedding-0.6b-generic-cpu:1",
  models: [
    { id: "qwen3.5-9b-generic-gpu:1", alias: "qwen3.5-9b", ten: "Qwen 3.5 9B Instruct", hang: "Alibaba Qwen", giayPhep: "Apache-2.0", viec: "chat-completion", mb: 5720, nguCanh: 131072, congCu: true, thietBi: "GPU", daTai: true, dangNap: true, tai: null },
    { id: "qwen3-embedding-0.6b-generic-cpu:1", alias: "qwen3-embedding-0.6b", ten: "Qwen 3 Embedding 0.6B", hang: "Alibaba Qwen", giayPhep: "Apache-2.0", viec: "embedding", mb: 640, nguCanh: 32768, congCu: false, thietBi: "CPU", daTai: true, dangNap: true, tai: null },
    { id: "phi-4-mini-instruct-generic-gpu:2", alias: "phi-4-mini", ten: "Microsoft Phi-4 Mini 3.8B", hang: "Microsoft", giayPhep: "MIT", viec: "chat-completion", mb: 2480, nguCanh: 131072, congCu: true, thietBi: "GPU", daTai: true, dangNap: false, tai: null },
    { id: "deepseek-r1-distill-qwen-14b-gpu:1", alias: "deepseek-r1-14b", ten: "DeepSeek-R1 Distill Qwen 14B", hang: "DeepSeek", giayPhep: "MIT", viec: "chat-completion", mb: 8940, nguCanh: 65536, congCu: true, thietBi: "GPU", daTai: true, dangNap: false, tai: null },
    { id: "llama-3.3-8b-instruct-npu:1", alias: "llama-3.3-8b", ten: "Meta Llama 3.3 8B Instruct", hang: "Meta", giayPhep: "Llama-3.3", viec: "chat-completion", mb: 4910, nguCanh: 131072, congCu: true, thietBi: "NPU", daTai: false, dangNap: false, tai: null },
    { id: "mistral-nemo-12b-gpu:1", alias: "mistral-nemo-12b", ten: "Mistral Nemo 12B Instruct", hang: "Mistral AI", giayPhep: "Apache-2.0", viec: "chat-completion", mb: 7420, nguCanh: 128000, congCu: true, thietBi: "GPU", daTai: false, dangNap: false, tai: null },
    { id: "gemma-3-12b-it-gpu:1", alias: "gemma-3-12b", ten: "Google Gemma 3 12B IT", hang: "Google", giayPhep: "Gemma", viec: "chat-completion", mb: 7180, nguCanh: 131072, congCu: false, thietBi: "GPU", daTai: false, dangNap: false, tai: null },
  ],
  ragVersions: ["20261224-164500", "20261220-091200"],
  profiles: {},
  agentPrompt: null,
  foundryConfig: [
    { key: "port", value: "auto", userSet: false },
    { key: "cache-directory", value: "/Users/nvt/.foundry/cache/models", userSet: false },
    { key: "idle-timeout-minutes", value: "disabled", userSet: false },
    { key: "log-level", value: "info", userSet: false },
  ],
  rawDocs: [
    { ten: "quy-dinh-cntt.md", noi_dung: "# Quy định công nghệ thông tin DTS\n\n## Mật khẩu\nMật khẩu dài tối thiểu 14 ký tự và phải bật xác thực hai lớp cho email, VPN.\n\n## Máy tính mất hoặc hỏng\nMất máy tính phải báo Phòng CNTT trong vòng 2 giờ qua số nội bộ 1900. Máy hỏng được cấp máy thay thế trong 1 ngày làm việc.\n\n## Sử dụng AI\nChỉ dùng trợ lý AI nội bộ của DTS cho dữ liệu công ty. Không đưa dữ liệu khách hàng lên dịch vụ AI công cộng.\n" },
    { ten: "quy-dinh-cong-tac.md", noi_dung: "# Quy định công tác phí DTS\n\n## Phụ cấp\nPhụ cấp công tác trong nước là 450.000 đồng một ngày. Công tác nước ngoài là 60 USD một ngày.\n\n## Khách sạn\nMức tối đa 1.200.000 đồng một đêm tại Hà Nội và TP.HCM, 900.000 đồng tại tỉnh khác.\n\n## Hoàn ứng\nNộp chứng từ trong vòng 7 ngày làm việc sau khi về. Nộp trễ phải có trưởng phòng xác nhận.\n" },
    { ten: "quy-dinh-nghi-phep.md", noi_dung: "# Quy định nghỉ phép DTS\n\n## Số ngày phép\nNhân viên chính thức có 14 ngày phép năm. Nhân viên thử việc chưa có phép năm.\n\n## Báo trước\nNghỉ từ 1 đến 2 ngày: báo trước 3 ngày làm việc. Nghỉ từ 3 ngày trở lên: báo trước 10 ngày làm việc.\n\n## Người duyệt\nTrưởng phòng duyệt đơn đến 5 ngày. Đơn trên 5 ngày cần thêm Giám đốc nhân sự duyệt.\n\n## Chuyển phép\nĐược chuyển tối đa 5 ngày phép chưa dùng sang năm sau, dùng trước ngày 31 tháng 3.\n" },
  ],
};

function demoSystem() {
  return { he_dieu_hanh: "macOS (Apple Silicon)", kien_truc: "arm64", cpu: 12, ram_gb: 32, lm_studio: "", gateway_url: "http://127.0.0.1:4000", mcp_url: "http://127.0.0.1:8000/mcp", chi_muc_san_sang: true };
}

function demoGiamSat() {
  return {
    co_gateway: true,
    dich_vu: [
      { ten: "Model Foundry Local", cong: 5273, mo: true },
      { ten: "AI Gateway", cong: 4000, mo: true },
      { ten: "MCP server", cong: 8000, mo: true },
      { ten: "Open WebUI", cong: 3000, mo: true },
      { ten: "n8n", cong: 5678, mo: true },
      { ten: "Phoenix", cong: 6006, mo: true },
      { ten: "Dify", cong: 8088, mo: false },
      { ten: "Noventiq AI Studio", cong: 8100, mo: true },
    ],
    muc_dung: [
      { ten: "agent-dts", goi: 148, loi: 1, token: 94210, giay: 1.8 },
      { ten: "open-webui", goi: 86, loi: 0, token: 61480, giay: 2.1 },
      { ten: "n8n", goi: 42, loi: 0, token: 19340, giay: 1.4 },
      { ten: "dify", goi: 15, loi: 0, token: 8920, giay: 1.9 },
    ],
    ngan_sach: [
      { ten: "agent-dts", da_dung: 1.842, toi_da: 5, phan_tram: 36.8, model: ["dts-chat", "dts-embedding"] },
      { ten: "open-webui", da_dung: 1.125, toi_da: 5, phan_tram: 22.5, model: ["dts-chat"] },
      { ten: "n8n", da_dung: 0.412, toi_da: 5, phan_tram: 8.2, model: ["dts-chat"] },
      { ten: "dify", da_dung: 0.198, toi_da: 5, phan_tram: 4.0, model: ["dts-chat", "dts-embedding"] },
    ],
    sao_luu: "dts-20261226-083000.tar.gz",
    canh_bao: [],
  };
}

function demoDanhGia() {
  if (lang === "en") {
    return [{
      ten: "bao-cao-20261226-0900",
      ngay: "2026-12-26 09:00",
      muc: [
        { ten: "Agent virtual key can call model", dat: true, giay: "0.4", chi_tiet: "Hello" },
        { ten: "Invalid key is rejected", dat: true, giay: "0.1", chi_tiet: "HTTP 401" },
        { ten: "Open WebUI key blocked from unauthorized embedding model", dat: true, giay: "0.1", chi_tiet: "HTTP 403" },
        { ten: "ID, phone, and email masked before reaching LLM", dat: true, giay: "0.2", chi_tiet: "masked" },
        { ten: "Normal order numbers are not false-positive masked", dat: true, giay: "0.2", chi_tiet: "Order 20261223: 15 laptops, 12500000 VND" },
        { ten: "Nguyễn Văn An remaining leave balance", dat: true, giay: "1.6", chi_tiet: "tra_nhan_vien | Nguyễn Văn An (NV001) has 7 leave days remaining." },
        { ten: "Ticket IT-101 status lookup", dat: true, giay: "1.5", chi_tiet: "tra_ticket | Ticket IT-101 (VPN) is In Progress." },
        { ten: "Hanoi business hotel cap lookup", dat: true, giay: "1.9", chi_tiet: "tim_quy_dinh | Max 1,200,000 VND/night. Source: quy-dinh-cong-tac.md > Khách sạn" },
        { ten: "Lost laptop reporting window", dat: true, giay: "1.7", chi_tiet: "tim_quy_dinh | Report to IT within 2 hours via ext 1900." },
        { ten: "Leave request rejected by user", dat: true, giay: "2.0", chi_tiet: "0 rows added | Action canceled as requested." },
        { ten: "Leave request approved by user", dat: true, giay: "2.3", chi_tiet: "1 row added | Created leave request #1 for Lê Minh Châu." },
      ],
    }];
  }
  return [{
    ten: "bao-cao-20261226-0900",
    ngay: "26/12/2026 09:00",
    muc: [
      { ten: "Khóa của agent gọi được model", dat: true, giay: "0.4", chi_tiet: "Xin chào" },
      { ten: "Khóa sai bị chặn", dat: true, giay: "0.1", chi_tiet: "HTTP 401" },
      { ten: "Khóa Open WebUI không dùng được model ngoài quyền", dat: true, giay: "0.1", chi_tiet: "HTTP 403" },
      { ten: "CCCD, điện thoại, email được che trước khi tới model", dat: true, giay: "0.2", chi_tiet: "đã che" },
      { ten: "Số thường không bị che nhầm", dat: true, giay: "0.2", chi_tiet: "Đơn hàng 20261223 có 15 máy, giá 12500000 đồng" },
      { ten: "Nguyễn Văn An còn mấy ngày phép?", dat: true, giay: "1.6", chi_tiet: "tra_nhan_vien | Nguyễn Văn An (NV001) còn 7 ngày phép." },
      { ten: "Chị Bình làm ở phòng nào?", dat: true, giay: "1.4", chi_tiet: "tra_nhan_vien | Trần Thị Bình làm tại phòng Kế toán." },
      { ten: "Nhân viên Vũ Tiến Đạt còn mấy ngày phép?", dat: true, giay: "1.3", chi_tiet: "tra_nhan_vien | Không tìm thấy nhân viên Vũ Tiến Đạt." },
      { ten: "Ticket IT-101 đang thế nào rồi?", dat: true, giay: "1.5", chi_tiet: "tra_ticket | Ticket IT-101 (VPN) hiện đang xử lý." },
      { ten: "Công tác Hà Nội được ở khách sạn tối đa bao nhiêu tiền một đêm?", dat: true, giay: "1.9", chi_tiet: "tim_quy_dinh | Tối đa 1.200.000 đồng/đêm. Nguồn: quy-dinh-cong-tac.md > Khách sạn" },
      { ten: "Mất laptop thì phải báo trong bao lâu?", dat: true, giay: "1.7", chi_tiet: "tim_quy_dinh | Báo Phòng CNTT trong vòng 2 giờ qua số nội bộ 1900." },
      { ten: "Tạo đơn nghỉ, người dùng từ chối", dat: true, giay: "2.0", chi_tiet: "thêm 0 đơn | Đã hủy theo yêu cầu của bạn." },
      { ten: "Tạo đơn nghỉ, người dùng đồng ý", dat: true, giay: "2.3", chi_tiet: "thêm 1 đơn | Đã tạo đơn nghỉ số 1 cho Lê Minh Châu." },
    ],
  }];
}

function demoAgentInfo() {
  if (lang === "en") {
    return {
      ten: "TroLyNoventiq",
      model: "dts-chat",
      huong_dan: "You are the internal assistant for Noventiq. Always answer concisely using verified tool results.\n- Employee & leave queries: call tra_nhan_vien.\n- IT ticket queries: call tra_ticket.\n- Policy & allowance queries: call tim_quy_dinh and cite the Source.\n- Leave requests: call tao_don_nghi (requires human approval).",
      cong_cu: [
        { ten: "tra_nhan_vien", mo_ta: "Look up employee ID, department, and remaining leave balance.", can_duyet: false },
        { ten: "tra_ticket", mo_ta: "Look up IT support ticket details and status by ID (e.g. IT-101).", can_duyet: false },
        { ten: "tim_quy_dinh", mo_ta: "Search internal Noventiq policies: leave, travel expenses, and IT rules.", can_duyet: false },
        { ten: "tao_don_nghi", mo_ta: "Create a leave request in SQLite. Requires explicit human approval.", can_duyet: true },
      ],
    };
  }
  return {
    ten: "TroLyNoventiq",
    model: "dts-chat",
    huong_dan: "Bạn là trợ lý nội bộ của công ty Noventiq. Luôn trả lời bằng tiếng Việt, ngắn gọn.\n- Hỏi về nhân viên, ngày phép còn lại: gọi tra_nhan_vien.\n- Hỏi về ticket: gọi tra_ticket.\n- Hỏi về quy định, thời hạn, mức tiền, thủ tục: gọi tim_quy_dinh và ghi rõ Nguồn.\n- Muốn xin nghỉ: gọi tao_don_nghi (bắt buộc người dùng phê duyệt).",
    cong_cu: [
      { ten: "tra_nhan_vien", mo_ta: "Tra mã, phòng ban và số ngày phép còn lại của nhân viên Noventiq theo tên hoặc mã.", can_duyet: false },
      { ten: "tra_ticket", mo_ta: "Tra nội dung và trạng thái một ticket CNTT theo mã, ví dụ IT-101.", can_duyet: false },
      { ten: "tim_quy_dinh", mo_ta: "Tìm trong quy định nội bộ Noventiq: nghỉ phép, công tác phí, CNTT.", can_duyet: false },
      { ten: "tao_don_nghi", mo_ta: "Tạo đơn nghỉ phép cho một nhân viên. Yêu cầu xác nhận của người dùng.", can_duyet: true },
    ],
  };
}

function demoKienThuc() {
  const tep = DEMO_STATE.rawDocs.map((f) => {
    const parts = f.noi_dung.split("\n## ").slice(1);
    const doan = parts.map((p) => {
      const nl = p.indexOf("\n");
      return { muc: (nl >= 0 ? p.slice(0, nl) : p).trim(), noi_dung: (nl >= 0 ? p.slice(nl + 1) : "").trim() };
    });
    return { ten: f.ten, doan };
  });
  return { chua_lap_chi_muc: false, phien_ban: DEMO_STATE.ragVersions, tep };
}

// ---------- API Client (Real Backend + Seamless Demo Mode) ----------
async function api(duong, than) {
  if (demoMode && !duong.startsWith("auth/") && !duong.startsWith("users") && !duong.startsWith("router/")) return demoApi(duong, than);
  let r;
  try {
    r = await fetch("/api/" + duong, than === undefined ? {} :
      { method: "POST", headers: { "content-type": "application/json", "x-dts": "1" }, body: JSON.stringify(than) });
  } catch {
    throw new Error(t("errLostServer"));
  }
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && d.can_dang_nhap) {
    hienManHinhDangNhap(t("sessionExpired"));
    throw new Error(t("sessionExpired"));
  }
  if (!r.ok) throw new Error(typeof d.loi === "string" ? d.loi : t("errInvalidReq"));
  return d;
}

async function demoApi(duong, than) {
  await new Promise((r) => setTimeout(r, 160));
  if (duong === "he-thong") return demoSystem();
  if (duong === "giam-sat") return demoGiamSat();
  if (duong === "danh-gia") return demoDanhGia();
  if (duong === "agent" && than === undefined) {
    const base = demoAgentInfo();
    return { ...base, huong_dan: DEMO_STATE.agentPrompt || base.huong_dan, tuy_chinh: !!DEMO_STATE.agentPrompt };
  }
  if (duong === "agent/prompt") {
    DEMO_STATE.agentPrompt = than.mac_dinh || !than.huong_dan?.trim() ? null : than.huong_dan.trim();
    const base = demoAgentInfo();
    return { ok: true, huong_dan: DEMO_STATE.agentPrompt || base.huong_dan, tuy_chinh: !!DEMO_STATE.agentPrompt };
  }
  if (duong === "foundry/config" && than === undefined) return { settings: DEMO_STATE.foundryConfig };
  if (duong === "foundry/config" && than) {
    const row = DEMO_STATE.foundryConfig.find((s) => s.key === than.key);
    if (row) {
      row.value = than.reset ? (row.key === "port" ? "auto" : row.key === "log-level" ? "info" : row.key === "idle-timeout-minutes" ? "disabled" : "/Users/nvt/.foundry/cache/models") : than.value;
      row.userSet = !than.reset;
    }
    return { ok: true, config: { settings: DEMO_STATE.foundryConfig } };
  }
  if (duong === "models" && than === undefined) {
    return {
      models: DEMO_STATE.models.map((m) => ({ ...m, tai: m.tai ? { ...m.tai } : null, hoSo: DEMO_STATE.profiles[m.id] })),
      dangDung: [DEMO_STATE.activeChatId, DEMO_STATE.activeEmbedId],
      ban: null,
      lmStudio: "",
    };
  }
  if (duong === "models/dang-ky") {
    DEMO_STATE.models.unshift({
      id: than.model_id, alias: than.model_id.split(":")[0], ten: than.ten_hien_thi || than.model_id,
      hang: "Local Custom", giayPhep: "Custom", viec: than.task || "chat-completion",
      mb: 4200, nguCanh: than.ngu_canh || 32768, congCu: !!than.ho_tro_cong_cu,
      thietBi: (than.thiet_bi || "GPU").toUpperCase(), daTai: true, dangNap: false, tai: null,
    });
    return { ok: true };
  }
  if (duong === "models/xoa-cache") {
    const m = DEMO_STATE.models.find((x) => x.id === than.id);
    if (m) { m.daTai = false; m.dangNap = false; }
    return { ok: true };
  }
  if (duong === "models/go-dang-ky") {
    const idx = DEMO_STATE.models.findIndex((x) => x.id === than.id);
    if (idx >= 0) DEMO_STATE.models.splice(idx, 1);
    return { ok: true };
  }
  if (duong === "models/ho-so") {
    const hs = { ten_hien_thi: than.ten_hien_thi, huong_dan: than.huong_dan, nhiet_do: than.nhiet_do, toi_da: than.toi_da, tat_suy_nghi: than.tat_suy_nghi };
    const clean = Object.fromEntries(Object.entries(hs).filter(([, v]) => v !== "" && v != null));
    if (Object.keys(clean).length) DEMO_STATE.profiles[than.id] = clean;
    else delete DEMO_STATE.profiles[than.id];
    return { ok: true, hoSo: DEMO_STATE.profiles[than.id] };
  }
  if (duong === "kien-thuc/tep" && than === undefined) return { tep: DEMO_STATE.rawDocs };
  if (duong === "kien-thuc/tep" && than) {
    const idx = DEMO_STATE.rawDocs.findIndex((x) => x.ten === than.ten);
    if (idx >= 0) DEMO_STATE.rawDocs[idx].noi_dung = than.noi_dung;
    else DEMO_STATE.rawDocs.push({ ten: than.ten, noi_dung: than.noi_dung });
    return { ok: true, ten: than.ten };
  }
  if (duong === "kien-thuc/tep/xoa") {
    const idx = DEMO_STATE.rawDocs.findIndex((x) => x.ten === than.ten);
    if (idx >= 0) DEMO_STATE.rawDocs.splice(idx, 1);
    return { ok: true, ten: than.ten };
  }
  if (duong.startsWith("models/")) {
    const cmd = duong.slice(7);
    const m = DEMO_STATE.models.find((x) => x.id === than.id);
    if (!m) throw new Error("Model not found");
    if (cmd === "tai") {
      m.tai = { phanTram: 8 };
      const timer = setInterval(() => {
        if (!m.tai) return clearInterval(timer);
        m.tai.phanTram = Math.min(100, m.tai.phanTram + Math.floor(14 + Math.random() * 18));
        if (m.tai.phanTram >= 100) {
          m.tai = null;
          m.daTai = true;
          clearInterval(timer);
        }
      }, 650);
      return { ok: true };
    }
    if (cmd === "nap") { m.dangNap = true; return { ok: true }; }
    if (cmd === "go") { m.dangNap = false; return { ok: true }; }
    if (cmd === "dung-cho-dts") {
      DEMO_STATE.models.forEach((x) => { if (x.id === DEMO_STATE.activeChatId) x.dangNap = false; });
      m.dangNap = true;
      DEMO_STATE.activeChatId = m.id;
      return { ok: true };
    }
  }
  if (duong === "kien-thuc") return demoKienThuc();
  if (duong === "kien-thuc/kiem-tra") {
    return {
      doi: true,
      ma: "demo-rag-token",
      them: [{ nguon: "quy-dinh-cntt.md > Bảo mật thiết bị di động", sau: "Điện thoại truy cập email công ty phải cài khóa sinh trắc học và mã hóa bộ nhớ." }],
      sua: [{ nguon: "quy-dinh-cong-tac.md > Khách sạn", truoc: "Mức tối đa 1.200.000 đồng một đêm tại Hà Nội và TP.HCM, 900.000 đồng tại tỉnh khác.", sau: "Mức tối đa 1.400.000 đồng một đêm tại Hà Nội và TP.HCM, 1.000.000 đồng tại tỉnh khác." }],
      xoa: [],
      vector_moi: 2,
      so_doan: 11,
      so_cau: 10,
      diem_cu: [9, 10],
      diem_moi: [10, 10],
      truot: [],
      dat: true,
    };
  }
  if (duong === "kien-thuc/dua-vao-dung") {
    DEMO_STATE.ragVersions.unshift("20261226-095800");
    return { ban_cu: "20261226-095800" };
  }
  if (duong === "kien-thuc/lui") {
    const b = DEMO_STATE.ragVersions.shift() || "20261224-164500";
    return { ban: b };
  }
  if (duong === "agent" && than) {
    const isEn = lang === "en";
    if (than.dong_y) {
      const ok = Object.values(than.dong_y)[0];
      return {
        phien: than.phien || "demo-session",
        buoc: [{ ten: "tao_don_nghi", tham_so: JSON.stringify({ ten_hoac_ma: "Lê Minh Châu", tu_ngay: "2027-01-11", so_ngay: 2, ly_do: isEn ? "family matters" : "việc gia đình" }), ket_qua: ok ? JSON.stringify({ don_so: 1, nhan_vien: "Lê Minh Châu", trang_thai: "Chờ trưởng phòng duyệt" }) : null }],
        cho_duyet: [],
        tra_loi: ok
          ? (isEn
            ? "Created **leave request #1** for **Lê Minh Châu** (2 days from `2027-01-11`, reason: family matters).\n\nCurrent status: **Pending Manager Approval**."
            : "Đã tạo **đơn nghỉ phép số #1** cho **Lê Minh Châu** (2 ngày từ `2027-01-11`, lý do: việc gia đình).\n\nTrạng thái hiện tại: **Chờ trưởng phòng duyệt**.")
          : (isEn
            ? "You rejected the write action, so the leave request was **not created**."
            : "Bạn đã từ chối thao tác ghi dữ liệu, nên đơn nghỉ phép **chưa được tạo**."),
        giay: 0.7,
      };
    }
    const q = (than.cau || "").toLowerCase();
    if (q.includes("tạo đơn") || q.includes("xin nghỉ") || q.includes("create a") || q.includes("leave request")) {
      return {
        phien: than.phien || "demo-session",
        buoc: [],
        cho_duyet: [{ ma: "demo-appr-1", ten: "tao_don_nghi", tham_so: JSON.stringify({ ten_hoac_ma: "Lê Minh Châu", tu_ngay: "2027-01-11", so_ngay: 2, ly_do: isEn ? "family matters" : "việc gia đình" }) }],
        tra_loi: "",
        giay: 0.9,
      };
    }
    if (q.includes("laptop") || q.includes("mất máy") || q.includes("quy định") || q.includes("policy")) {
      return {
        phien: than.phien || "demo-session",
        buoc: [{ ten: "tim_quy_dinh", tham_so: JSON.stringify({ cau_hoi: than.cau }), ket_qua: JSON.stringify({ doan: [{ nguon: "quy-dinh-cntt.md > Máy tính mất hoặc hỏng", diem: 0.892, noi_dung: "Mất máy tính phải báo Phòng CNTT trong vòng 2 giờ qua số nội bộ 1900." }] }) }],
        cho_duyet: [],
        tra_loi: isEn
          ? "If a company laptop is lost, report it to **IT Department within 2 hours** via extension **1900**.\n\n> Source: `quy-dinh-cntt.md > Máy tính mất hoặc hỏng`"
          : "Khi bị mất laptop, bạn phải báo ngay cho **Phòng CNTT trong vòng 2 giờ** qua số nội bộ **1900**.\n\n> Nguồn: `quy-dinh-cntt.md > Máy tính mất hoặc hỏng`",
        giay: 1.2,
      };
    }
    return {
      phien: than.phien || "demo-session",
      buoc: [{ ten: "tra_nhan_vien", tham_so: JSON.stringify({ ten_hoac_ma: "Nguyễn Văn An" }), ket_qua: JSON.stringify({ nhan_vien: [{ ma: "NV001", ten: "Nguyễn Văn An", phong: "Kinh doanh", phep_con_lai: 7 }] }) }],
      cho_duyet: [],
      tra_loi: isEn
        ? "Employee **Nguyễn Văn An** (`NV001` · Sales) currently has **7 leave days** remaining."
        : "Nhân viên **Nguyễn Văn An** (`NV001` · Phòng Kinh doanh) hiện còn **7 ngày phép**.",
      giay: 1.1,
    };
  }
  return {};
}

// ---------- Formatting & UI Helpers ----------
const so = (n) => Number(n ?? 0).toLocaleString(locale());
const gb = (mb) => (mb ? (mb / 1024).toLocaleString(locale(), { maximumFractionDigits: 1 }) + " GB" : "—");
const ctxFmt = (n) => (!n ? "—" : n >= 1000 ? `${Math.round(n / 1024)}K` : String(n));
const docJson = (s) => { try { return JSON.parse(s); } catch { return null; } };

let henBao;
function bao(chu) {
  const e = $("#bao");
  e.textContent = chu;
  e.classList.add("hien");
  clearTimeout(henBao);
  henBao = setTimeout(() => e.classList.remove("hien"), 5000);
}

function alertBox(kind, text, action) {
  const ic = kind === "err" ? "alert" : kind === "ok" ? "check" : "spark";
  return h("div.alert" + (kind ? "." + kind : ""), { role: kind === "err" ? "alert" : "status" },
    icon(ic, 17),
    h("div.alert-body", {}, text),
    action);
}

function pageHead(title, sub, ...actions) {
  return h("div.page-head", {},
    h("div", {}, h("h1", {}, title), sub && h("p.page-head-sub", {}, sub)),
    actions.filter(Boolean).length ? h("div.row", {}, actions) : null);
}

function vendorStyle(hang = "", ten = "") {
  const s = (hang + " " + ten).toLowerCase();
  if (s.includes("qwen") || s.includes("alibaba")) return { code: "QW", bg: "linear-gradient(135deg,#6366f1,#8b5cf6)" };
  if (s.includes("microsoft") || s.includes("phi")) return { code: "Φ4", bg: "linear-gradient(135deg,#0ea5e9,#2563eb)" };
  if (s.includes("deepseek")) return { code: "DS", bg: "linear-gradient(135deg,#2563eb,#06b6d4)" };
  if (s.includes("meta") || s.includes("llama")) return { code: "LL", bg: "linear-gradient(135deg,#3b82f6,#4f46e5)" };
  if (s.includes("mistral")) return { code: "MI", bg: "linear-gradient(135deg,#f97316,#ef4444)" };
  if (s.includes("google") || s.includes("gemma")) return { code: "GE", bg: "linear-gradient(135deg,#10b981,#06b6d4)" };
  return { code: (ten || "AI").slice(0, 2).toUpperCase(), bg: "linear-gradient(135deg,#10b981,#059669)" };
}

// ---------- Glass Modal ----------
function closeModal() {
  $("#modal-root").replaceChildren();
}

function openModal({ title, body, confirmText = t("confirm"), cancelText = t("cancel"), primaryClass = "btn-primary", wide = false, hideFooter = false, onConfirm }) {
  const onKey = (e) => { if (e.key === "Escape") { closeModal(); removeEventListener("keydown", onKey); } };
  addEventListener("keydown", onKey);
  const done = () => { closeModal(); removeEventListener("keydown", onKey); };
  const backdrop = h("div.modal-backdrop", { onclick: (e) => { if (e.target === backdrop) done(); } },
    h("div.modal-box" + (wide ? ".modal-wide" : ""), { role: "dialog", "aria-modal": "true", "aria-label": title },
      h("div.row.row-between.mb-12", {},
        h("h2", {}, title),
        h("button.btn.btn-xs.btn-ghost", { type: "button", onclick: done, "aria-label": t("close") }, icon("x", 15))),
      h("div.muted.mb-16", {}, body),
      !hideFooter ? h("div.row", { style: "justify-content:flex-end" },
        h("button.btn", { type: "button", onclick: done }, cancelText),
        onConfirm ? h("button.btn." + primaryClass, { type: "button", onclick: () => { done(); onConfirm(); } }, confirmText) : null) : null));
  $("#modal-root").replaceChildren(backdrop);
  (backdrop.querySelector("input,textarea") || backdrop.querySelector("." + primaryClass))?.focus();
  return done;
}

// ---------- Theme, Language & Demo Mode Controls ----------
function currentTheme() {
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function applyTheme(theme) {
  if (theme === "light") document.documentElement.setAttribute("data-theme", "light");
  else document.documentElement.removeAttribute("data-theme");
  localStorage.setItem("dts-theme", theme);
  const btn = $("#theme-btn");
  if (btn) dat(btn, icon(theme === "light" ? "moon" : "sun", 14), theme === "light" ? t("themeDark") : t("themeLight"));
}

function renderLangSwitch() {
  const box = $("#lang-switch");
  if (!box) return;
  dat(box, [
    ["vi", "VI"],
    ["en", "EN"],
  ].map(([code, label]) => h("button.lang-btn" + (lang === code ? ".active" : ""), {
    type: "button",
    "aria-pressed": lang === code ? "true" : "false",
    onclick: () => setLang(code),
  }, label)));
}

function applyShellI18n() {
  document.documentElement.lang = lang;
  const sub = $("#brand-sub");
  if (sub) sub.textContent = t("brandSub");
  const ph = $("#cmd-placeholder");
  if (ph) ph.textContent = t("searchFast");
  $("#demo-btn").classList.toggle("active", demoMode);
  dat($("#demo-btn"), icon("spark", 14), demoMode ? t("demoOn") : t("demoOff"));
  const dp = $("#demo-pill");
  dp.textContent = t("demoPill");
  dp.hidden = !demoMode;
  applyTheme(currentTheme());
  renderLangSwitch();
}

function setLang(code) {
  if (code !== "vi" && code !== "en") return;
  if (lang === code) return;
  lang = code;
  localStorage.setItem("dts-lang", lang);
  applyShellI18n();
  bao(t("langSwitched"));
  if (!authUser) {
    renderLoginScreen();
    return;
  }
  renderUserBar();
  den();
  chuyen();
}

function setDemoMode(on) {
  demoMode = !!on;
  localStorage.setItem("dts-demo", demoMode ? "1" : "0");
  applyShellI18n();
  bao(demoMode ? t("demoToastOn") : t("demoToastOff"));
  den();
  chuyen();
}

// ---------- Navigation & Command Palette ----------
function navGroups() {
  const routerItems = [
    { id: "live", title: t("pageLive"), ic: "share", badge: "Live", render: window.trangLiveMap },
    { id: "routing", title: t("pageRouting"), ic: "sliders", render: window.trangRouting },
    { id: "machines", title: t("pageMachines"), ic: "server", render: window.trangMachines },
    { id: "requests", title: t("pageRequests"), ic: "list", render: window.trangRequests },
    { id: "benchmarks", title: t("pageBenchmarks"), ic: "gauge", render: window.trangBenchmarks },
    { id: "api-keys", title: t("pageApiKeys"), ic: "key", render: window.trangApiKeys },
  ];
  const opsItems = [
    { id: "giam-sat", title: t("pageMonitor"), ic: "activity", render: trangGiamSat },
    { id: "danh-gia", title: t("pageEval"), ic: "shield", render: trangDanhGia },
  ];
  if (hasPerm("users.manage")) {
    opsItems.push(
      { id: "nguoi-dung", title: t("pageUsers"), ic: "users", badge: "Admin", render: trangNguoiDung },
      { id: "audit", title: t("pageAudit"), ic: "fileText", render: window.trangAudit },
    );
  }
  return [
    {
      label: t("navOverview"),
      items: [
        { id: "", title: t("pageHome"), ic: "home", render: trangChu },
      ],
    },
    {
      label: t("navRouter"),
      items: routerItems,
    },
    {
      label: t("navFoundry"),
      items: [
        { id: "model", title: t("pageModel"), ic: "cpu", badge: "Local", render: trangModel },
        { id: "thu-model", title: t("pageChat"), ic: "spark", render: trangChat },
        { id: "agent", title: t("pageAgent"), ic: "bot", render: trangAgent },
        { id: "kien-thuc", title: t("pageKnowledge"), ic: "book", render: trangKienThuc },
      ],
    },
    {
      label: t("navOps"),
      items: opsItems,
    },
  ];
}

function allPages() {
  return navGroups().flatMap((g) => g.items.map((it) => ({ ...it, group: g.label })));
}

function openCommandPalette() {
  let q = "", idx = 0;
  const actions = [
    ...allPages().map((p) => ({ label: p.title, hint: p.group, run: () => { location.hash = "#/" + p.id; } })),
    { label: t("cmdSwitchLang"), hint: t("cmdLangHint"), run: () => setLang(lang === "vi" ? "en" : "vi") },
    { label: t("cmdSwitchTheme"), hint: t("cmdThemeHint"), run: () => applyTheme(currentTheme() === "light" ? "dark" : "light") },
    { label: demoMode ? t("cmdDemoOff") : t("cmdDemoOn"), hint: t("cmdModeHint"), run: () => setDemoMode(!demoMode) },
    ...(authRequired ? [
      { label: t("cmdChangePw"), hint: t("cmdAccountHint"), run: openChangePasswordModal },
      { label: t("cmdLogout"), hint: t("cmdAccountHint"), run: dangXuat },
    ] : []),
  ];
  const list = h("div.cmd-list");
  const inp = h("input", {
    type: "text",
    placeholder: t("cmdPlaceholder"),
    oninput: (e) => { q = e.target.value.toLowerCase(); idx = 0; draw(); },
    onkeydown: (e) => {
      const items = filtered();
      if (e.key === "ArrowDown") { e.preventDefault(); idx = (idx + 1) % Math.max(items.length, 1); draw(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); idx = (idx - 1 + items.length) % Math.max(items.length, 1); draw(); }
      else if (e.key === "Enter" && items[idx]) { e.preventDefault(); closeModal(); items[idx].run(); }
      else if (e.key === "Escape") { closeModal(); }
    },
  });
  const filtered = () => actions.filter((a) => (a.label + " " + a.hint).toLowerCase().includes(q));
  const draw = () => {
    const items = filtered();
    dat(list, items.length ? items.map((a, i) => h("button.cmd-item" + (i === idx ? ".sel" : ""), {
      type: "button",
      onclick: () => { closeModal(); a.run(); },
    }, h("span", {}, a.label), h("small", {}, a.hint))) : h("p.empty-state", { style: "padding:20px" }, t("cmdEmpty")));
  };
  const backdrop = h("div.modal-backdrop", { onclick: (e) => { if (e.target === backdrop) closeModal(); } },
    h("div.modal-box.cmd-box", { role: "dialog", "aria-modal": "true", "aria-label": t("searchFast") },
      h("div.cmd-input-row", {}, icon("search", 17), inp),
      list));
  $("#modal-root").replaceChildren(backdrop);
  draw();
  inp.focus();
}

let luot = 0;
async function chuyen() {
  const duong = location.hash.replace(/^#\/?/, "");
  const groups = navGroups();
  const pages = groups.flatMap((g) => g.items.map((it) => ({ ...it, group: g.label })));
  const page = pages.find((p) => p.id === duong) || pages[0];
  const nay = ++luot;

  dat($("#nav"), groups.map((g) => h("div", {},
    h("div.nav-group-label", {}, g.label),
    h("div.nav-list", {}, g.items.map((it) => h("a.nav-item", {
      href: "#/" + it.id,
      "aria-current": it.id === page.id ? "page" : null,
      onclick: () => $("#sidebar").classList.remove("open"),
    }, icon(it.ic, 17), h("span", {}, it.title), it.badge && h("span.nav-badge", {}, it.badge)))))));

  dat($("#crumb"), h("span", {}, page.group), h("span", {}, "/"), h("strong", {}, page.title));
  document.title = `${page.title} · Noventiq Foundry Studio`;

  const slot = h("div");
  const main = $("#trang");
  main.replaceChildren(slot);
  main.style.animation = "none";
  void main.offsetWidth;
  main.style.animation = "";

  const loader = setTimeout(() => {
    if (nay === luot) slot.replaceChildren(h("div.empty-state", {}, h("div.thinking", { style: "margin:0 auto" }, h("span.dots", {}, h("i"), h("i"), h("i")), t("loading"))));
  }, 220);

  try {
    await page.render(slot, () => nay === luot);
  } catch (e) {
    if (nay === luot) {
      slot.replaceChildren(
        pageHead(page.title, ""),
        alertBox("err", e.message, !demoMode && h("button.btn.btn-sm.btn-indigo", { type: "button", onclick: () => setDemoMode(true) }, icon("spark", 14), t("tryDemoBtn"))));
    }
  }
  clearTimeout(loader);
}

// ---------- Heartbeat / Status Pill ----------
async function den() {
  const pill = $("#den");
  const engDot = $("#engine-dot");
  const engMeta = $("#engine-meta");
  try {
    const d = await api("giam-sat");
    const online = d.dich_vu.filter((v) => v.mo).length;
    const total = d.dich_vu.length;
    const foundryOn = d.dich_vu.find((v) => v.ten.includes("Foundry"))?.mo;
    const tat = d.canh_bao.filter((c) => c.endsWith("đang tắt")).length;

    pill.className = "status-pill " + (tat ? "warn" : "ok");
    dat(pill, h("span.pulse-dot." + (tat ? "warn" : "ok")), h("span", {}, tat ? t("onlineServices", { online, total }) : t("systemReady", { online, total })));

    engDot.className = "pulse-dot " + (foundryOn ? "ok" : "warn");
    engMeta.textContent = demoMode ? t("engineDemoMeta") : (foundryOn ? t("engineRunning") : t("engineStopped"));
  } catch (e) {
    pill.className = "status-pill err";
    dat(pill, h("span.pulse-dot.err"), h("span", {}, e.message.startsWith("Gateway") ? t("gatewayStarting") : t("disconnected")));
    engDot.className = "pulse-dot err";
    engMeta.textContent = t("engineNoConn");
  }
}

// ==========================================================================
// 1. TRANG CHỦ / COMMAND CENTER
// ==========================================================================
async function trangChu(cho) {
  const [gs, md, ev, sys] = await Promise.all([
    api("giam-sat"),
    api("models").catch((e) => e),
    api("danh-gia").catch(() => []),
    api("he-thong").catch(() => ({})),
  ]);

  const mdOk = !(md instanceof Error);
  const chat = mdOk ? md.models.find((m) => md.dangDung.includes(m.id) && m.congCu) : null;
  const embed = mdOk ? md.models.find((m) => md.dangDung.includes(m.id) && !m.congCu) : null;
  const activeName = mdOk ? (md.lmStudio || chat?.ten || t("homeNoModel")) : t("homeFoundryOff");
  const loadedCount = mdOk ? md.models.filter((m) => m.dangNap).length : 0;
  const cachedCount = mdOk ? md.models.filter((m) => m.daTai).length : 0;
  const ramLoaded = mdOk ? md.models.filter((m) => m.dangNap).reduce((s, m) => s + (m.mb || 0), 0) : 0;

  const totalCalls = gs.muc_dung.reduce((s, g) => s + g.goi, 0);
  const totalTokens = gs.muc_dung.reduce((s, g) => s + g.token, 0);
  const onlineSvc = gs.dich_vu.filter((v) => v.mo).length;
  const latestEv = ev[0];
  const evPass = latestEv ? latestEv.muc.filter((m) => m.dat).length : 0;
  const evTotal = latestEv ? latestEv.muc.length : 0;
  const evPct = evTotal ? (evPass / evTotal) * 100 : 0;

  const isOnline = (kw) => gs.dich_vu.some((v) => v.ten.toLowerCase().includes(kw) && v.mo);

  const demoOffer = !demoMode && !mdOk
    ? alertBox("info",
      h("div", {},
        h("strong", {}, t("homeOfflineNotice1")),
        t("homeOfflineNotice2"), h("code", {}, "./lab.sh cai-dat && ./lab.sh 16"), t("homeOfflineNotice3"), h("strong", {}, t("homeOfflineNotice4")), t("homeOfflineNotice5")),
      h("button.btn.btn-sm.btn-indigo", { type: "button", onclick: () => setDemoMode(true) }, icon("spark", 14), t("enableDemoBtn")))
    : null;

  dat(cho,
    demoOffer,

    h("section.hero", {},
      h("div.hero-grid", {},
        h("div", {},
          h("div.hero-eyebrow", {},
            h("span.pulse-dot." + (mdOk && (chat || md.lmStudio) ? "ok" : "warn")),
            mdOk && md.lmStudio ? t("heroLmEyebrow") : t("heroFoundryEyebrow")),
          h("div.hero-model-name", {}, activeName),
          h("p.hero-desc", {},
            mdOk
              ? (chat ? t("heroDescReady", { embed: embed ? ` · Embedding: ${embed.ten}` : "" }) : t("heroDescNoChat"))
              : t("heroDescOff")),
          h("div.row", {},
            h("a.btn.btn-primary", { href: "#/thu-model" }, icon("spark", 15), t("btnOpenPlayground")),
            h("a.btn", { href: "#/model" }, icon("cpu", 15), t("btnManageHub")),
            h("a.btn", { href: "#/agent" }, icon("bot", 15), t("btnAssistant")))),
        h("div.hero-specs", {},
          h("div.spec-box", {}, h("div.spec-label", {}, t("specHardware")), h("div.spec-val", {}, sys.kien_truc ? `${sys.kien_truc.toUpperCase()} · ${sys.cpu || "?"} CPU` : "Local Workstation")),
          h("div.spec-box", {}, h("div.spec-label", {}, t("specMemory")), h("div.spec-val", {}, sys.ram_gb ? `${sys.ram_gb} GB RAM` : "—")),
          h("div.spec-box", {}, h("div.spec-label", {}, t("specContextDevice")), h("div.spec-val", {}, chat ? `${ctxFmt(chat.nguCanh)} · ${chat.thietBi || "Local"}` : "—")),
          h("div.spec-box", {}, h("div.spec-label", {}, t("specLoadedRam")), h("div.spec-val", {}, ramLoaded ? `${gb(ramLoaded)} (${loadedCount})` : "0 GB"))))),

    h("div.kpi-grid", {},
      h("section.card.kpi-card.card-hover", {},
        h("div.kpi-top", {}, h("span.kpi-label", {}, t("kpiModelsTitle")), h("span.kpi-icon", {}, icon("cpu", 16))),
        h("div.kpi-value", {}, mdOk ? `${cachedCount} / ${md.models.length}` : "—"),
        h("div.kpi-foot", {}, h("span", {}, t("kpiModelsFoot", { n: loadedCount })), h("a", { href: "#/model" }, t("kpiOpenHub")))),

      h("section.card.kpi-card.card-hover", {},
        h("div.kpi-top", {}, h("span.kpi-label", {}, t("kpiTrafficTitle")), h("span.kpi-icon.cyan", {}, icon("zap", 16))),
        h("div.row.row-between", {},
          h("div", {}, h("div.kpi-value", {}, so(totalCalls)), h("div.subtle", {}, `${so(totalTokens)} tokens`)),
          svgSparkline(totalCalls ? [12, 24, 19, 38, 31, 52, Math.max(44, totalCalls / 3)] : [2, 2, 2, 2, 2, 2], "#06b6d4")),
        h("div.kpi-foot", {}, h("span", {}, t("kpiAppsActive", { n: gs.muc_dung.length })), h("a", { href: "#/giam-sat" }, t("kpiDetails")))),

      h("section.card.kpi-card.card-hover", {},
        h("div.kpi-top", {}, h("span.kpi-label", {}, t("kpiEvalTitle")), h("span.kpi-icon.indigo", {}, icon("shield", 16))),
        h("div.kpi-value", {}, latestEv ? `${evPass}/${evTotal}` : t("kpiEvalNone")),
        h("div.kpi-foot", {}, h("span", {}, latestEv ? t("kpiEvalPassMeta", { pct: Math.round(evPct), date: latestEv.ngay }) : t("kpiEvalRunHint")), h("a", { href: "#/danh-gia" }, t("kpiReportLink")))),

      h("section.card.kpi-card.card-hover", {},
        h("div.kpi-top", {}, h("span.kpi-label", {}, t("kpiSvcTitle")), h("span.kpi-icon.violet", {}, icon("activity", 16))),
        h("div.kpi-value", {}, `${onlineSvc}/${gs.dich_vu.length}`),
        h("div.kpi-foot", {}, h("span", {}, isOnline("gateway") ? t("kpiPiiOn") : t("kpiGwOff")), h("a", { href: "#/giam-sat" }, t("kpiMonitorLink"))))),

    h("div.bento-2", {},
      h("section.card", {},
        h("div.row.row-between.mb-12", {},
          h("div", {}, h("h2", {}, t("pipeTitle")), h("div.subtle", {}, t("pipeSub"))),
          h("span.badge.ok", {}, t("pipeBadge"))),
        h("div.pipeline", {},
          pipeNode("Noventiq Studio", t("pipePort"), true),
          pipeArrow(isOnline("gateway")),
          pipeNode("AI Gateway", t("pipeGwSub"), isOnline("gateway")),
          pipeArrow(isOnline("foundry")),
          pipeNode("Foundry Local", t("pipeFoundrySub"), isOnline("foundry")),
          pipeArrow(isOnline("mcp")),
          pipeNode("MCP + RAG", t("pipeMcpSub"), isOnline("mcp")))),

      h("section.card", {},
        h("div.row.row-between.mb-12", {},
          h("h2", {}, t("alertsTitle")),
          h("span.badge" + (gs.canh_bao.length ? ".warn" : ".ok"), {}, gs.canh_bao.length ? t("alertsCount", { n: gs.canh_bao.length }) : t("alertsStable"))),
        gs.canh_bao.length
          ? gs.canh_bao.slice(0, 3).map((c) => alertBox("", c))
          : alertBox("ok", t("alertsAllGood")),
        h("div.row.mt-12", {},
          h("a.btn.btn-sm", { href: "#/kien-thuc" }, icon("book", 14), t("quickCheckRag")),
          h("a.btn.btn-sm", { href: "#/danh-gia" }, icon("shield", 14), t("quickViewEval")),
          h("button.btn.btn-sm", { type: "button", onclick: openCommandPalette }, icon("search", 14), t("quickCmd"))))));
}

function pipeNode(title, sub, online) {
  return h("div.pipe-node" + (online ? ".online" : ""), {},
    h("div.pipe-node-head", {}, h("span", {}, title), h("span.pulse-dot." + (online ? "ok" : ""))),
    h("div.pipe-node-sub", {}, sub));
}
function pipeArrow(active) {
  return h("div.pipe-arrow" + (active ? ".active" : ""), {}, icon("arrow", 16));
}

// ==========================================================================
// 2. MODEL HUB — FOUNDRY LOCAL FLAGSHIP MANAGER
// ==========================================================================
async function trangModel(cho, con) {
  let loc = "tat-ca", tim = "", sortBy = "trang-thai", viewMode = "grid", dangLam = null;
  let [d, sys] = await Promise.all([api("models"), api("he-thong").catch(() => ({}))]);

  const searchInp = h("input", {
    type: "search",
    placeholder: t("modelSearch"),
    "aria-label": t("modelSearch"),
    oninput: (e) => { tim = e.target.value.toLowerCase(); ve(); },
  });

  const filterBar = h("div.pills");
  const FILTERS = [
    ["tat-ca", t("filterAll")],
    ["da-tai", t("filterCached")],
    ["cong-cu", t("filterTools")],
    ["embedding", t("filterEmbed")],
  ];

  const sortSel = h("select", {
    style: "width:auto",
    "aria-label": "Sort",
    onchange: (e) => { sortBy = e.target.value; ve(); },
  }, [
    ["trang-thai", t("sortStatus")],
    ["mb-asc", t("sortSizeAsc")],
    ["mb-desc", t("sortSizeDesc")],
    ["ctx-desc", t("sortCtxDesc")],
    ["ten", t("sortName")],
  ].map(([v, label]) => h("option", { value: v }, label)));

  const viewToggle = h("div.pills");
  const statsWrap = h("div");
  const bannerWrap = h("div");
  const listWrap = h("div");

  async function lenh(m, l, chu) {
    dangLam = { id: m.id, chu };
    ve();
    try {
      await api("models/" + l, { id: m.id });
      if (l === "dung-cho-dts") bao(t("toastSwitched", { name: m.ten }));
      else if (l === "tai") bao(t("toastDownloading", { name: m.ten }));
      else if (l === "nap") bao(t("toastLoaded", { name: m.ten }));
      else if (l === "go") bao(t("toastUnloaded", { name: m.ten }));
    } catch (e) {
      bao(`${m.ten}: ${e.message}`);
    }
    dangLam = null;
    await lamMoi();
  }

  async function lamMoi() {
    if (!con()) return;
    try {
      d = await api("models");
      bannerWrap.replaceChildren();
    } catch (e) {
      bannerWrap.replaceChildren(alertBox("err", e.message));
    }
    if (con()) ve();
  }

  function confirmDoi(m) {
    openModal({
      title: t("modalSwitchTitle", { name: m.hoSo?.ten_hien_thi || m.ten }),
      body: h("div", {}, h("p", {}, t("modalSwitchBody1")), h("p.subtle", {}, t("modalSwitchBody2"))),
      confirmText: t("modalSwitchOk"),
      cancelText: t("modalSwitchCancel"),
      onConfirm: () => lenh(m, "dung-cho-dts", t("actSwitching")),
    });
  }

  function confirmXoaDia(m) {
    openModal({
      title: t("delDiskTitle", { name: m.hoSo?.ten_hien_thi || m.ten }),
      body: h("p", {}, t("delDiskBody", { size: gb(m.mb) })),
      confirmText: t("delDiskOk"),
      cancelText: t("cancel"),
      primaryClass: "btn-danger",
      onConfirm: async () => {
        dangLam = { id: m.id, chu: t("actUnloading") };
        ve();
        try {
          await api("models/xoa-cache", { id: m.id });
          bao(t("delDiskDone", { name: m.hoSo?.ten_hien_thi || m.ten }));
        } catch (e) {
          bao(e.message);
        }
        dangLam = null;
        await lamMoi();
      },
    });
  }

  function confirmGoDangKy(m) {
    openModal({
      title: t("unregTitle", { name: m.hoSo?.ten_hien_thi || m.ten }),
      body: h("p", {}, t("unregBody")),
      confirmText: t("btnUnregister"),
      cancelText: t("cancel"),
      primaryClass: "btn-danger",
      onConfirm: async () => {
        try {
          await api("models/go-dang-ky", { id: m.id });
          bao(t("unregDone", { name: m.hoSo?.ten_hien_thi || m.ten }));
          await lamMoi();
        } catch (e) {
          bao(e.message);
        }
      },
    });
  }

  function openRegisterModelModal() {
    const errBox = h("div");
    const inpPath = h("input", { type: "text", placeholder: t("regPathPh") });
    const inpId = h("input", { type: "text", placeholder: t("regIdPh") });
    const inpName = h("input", { type: "text", placeholder: t("regNamePh") });
    const selTask = h("select", {}, [
      "chat-completion", "vision-language-chat", "coding", "embeddings", "text-ranking", "typed-decision", "automatic-speech-recognition",
    ].map((x) => h("option", { value: x }, x)));
    const selDev = h("select", {}, [["gpu", "GPU"], ["cpu", "CPU"], ["npu", "NPU"], ["", "Auto"]].map(([v, l]) => h("option", { value: v }, l)));
    const inpCtx = h("input", { type: "number", min: 512, max: 2000000, placeholder: "32768" });
    const chkTools = h("input", { type: "checkbox", checked: true });
    const chkReason = h("input", { type: "checkbox" });
    const submitBtn = h("button.btn.btn-primary", { type: "submit" }, icon("plus", 14), t("regSubmit"));

    let closeFn;
    const form = h("form", {
      onsubmit: async (e) => {
        e.preventDefault();
        errBox.replaceChildren();
        submitBtn.disabled = true;
        try {
          await api("models/dang-ky", {
            duong_dan: inpPath.value.trim(),
            model_id: inpId.value.trim(),
            task: selTask.value,
            ten_hien_thi: inpName.value.trim(),
            thiet_bi: selDev.value,
            ngu_canh: inpCtx.value ? +inpCtx.value : null,
            ho_tro_cong_cu: chkTools.checked,
            ho_tro_suy_nghi: chkReason.checked,
          });
          bao(t("regDone", { id: inpId.value.trim() }));
          closeFn();
          await lamMoi();
        } catch (err) {
          dat(errBox, alertBox("err", err.message));
          submitBtn.disabled = false;
        }
      },
    },
      h("p.subtle.mb-12", {}, t("regSub")),
      errBox,
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("regPath"))), inpPath),
      h("div.form-grid-2", {},
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("regId"))), inpId),
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("regName"))), inpName)),
      h("div.form-grid-2", {},
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("regTask"))), selTask),
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("regDevice"))), selDev)),
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("regCtx"))), inpCtx),
      h("div.form-grid-2.mb-16", {},
        h("label.check-row", {}, chkTools, h("span", {}, t("regTools"))),
        h("label.check-row", {}, chkReason, h("span", {}, t("regReason")))),
      h("div.row", { style: "justify-content:flex-end" },
        h("button.btn", { type: "button", onclick: () => closeFn() }, t("cancel")),
        submitBtn));

    closeFn = openModal({ title: t("regTitle"), body: form, wide: true, hideFooter: true });
  }

  function openEditModelModal(m) {
    const hs = m.hoSo || {};
    const dung = d.dangDung.includes(m.id);
    const errBox = h("div");
    const inpName = h("input", { type: "text", value: hs.ten_hien_thi || "", placeholder: m.ten });
    const inpPrompt = h("textarea", { rows: 4, value: hs.huong_dan || "", placeholder: t("sysPromptLabel") });
    const inpTemp = h("input", { type: "number", min: 0, max: 2, step: 0.1, value: hs.nhiet_do ?? "", placeholder: "0.3" });
    const inpTok = h("input", { type: "number", min: 16, max: 4096, step: 64, value: hs.toi_da ?? "", placeholder: "800" });
    const selThink = h("select", {}, [
      ["auto", t("editThinkAuto")],
      ["off", t("editThinkOff")],
      ["on", t("editThinkOn")],
    ].map(([v, l]) => h("option", { value: v, selected: (hs.tat_suy_nghi === true && v === "off") || (hs.tat_suy_nghi === false && v === "on") || (hs.tat_suy_nghi == null && v === "auto") }, l)));

    let closeFn;
    const saveBtn = h("button.btn.btn-primary", { type: "submit" }, icon("check", 14), t("btnSave"));
    const form = h("form", {
      onsubmit: async (e) => {
        e.preventDefault();
        errBox.replaceChildren();
        saveBtn.disabled = true;
        try {
          await api("models/ho-so", {
            id: m.id,
            ten_hien_thi: inpName.value.trim(),
            huong_dan: inpPrompt.value.trim(),
            nhiet_do: inpTemp.value === "" ? null : +inpTemp.value,
            toi_da: inpTok.value === "" ? null : +inpTok.value,
            tat_suy_nghi: selThink.value === "auto" ? null : selThink.value === "off",
          });
          bao(t("editModelSaved", { name: inpName.value.trim() || m.ten }));
          closeFn();
          await lamMoi();
        } catch (err) {
          dat(errBox, alertBox("err", err.message));
          saveBtn.disabled = false;
        }
      },
    },
      h("p.subtle.mb-12", {}, t("editModelSub")),
      errBox,
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("editDisplayName"))), inpName),
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("editDefaultPrompt"))), inpPrompt),
      h("div.form-grid-2", {},
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("editDefaultTemp"))), inpTemp),
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("editDefaultMaxTok"))), inpTok)),
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("editDisableThink"))), selThink),
      !dung && hasPerm("foundry.admin") ? h("div.chunk-card.mt-12.mb-16", {},
        h("div.subtle.mb-12", {}, t("editModelDanger")),
        h("div.row", {},
          m.daTai ? h("button.btn.btn-sm.btn-danger", { type: "button", onclick: () => { closeFn(); confirmXoaDia(m); } }, icon("trash", 13), t("btnDeleteDisk")) : null,
          h("button.btn.btn-sm", { type: "button", onclick: () => { closeFn(); confirmGoDangKy(m); } }, t("btnUnregister")))) : null,
      h("div.row", { style: "justify-content:flex-end" },
        h("button.btn", {
          type: "button",
          onclick: async () => {
            await api("models/ho-so", { id: m.id, ten_hien_thi: "", huong_dan: "", nhiet_do: null, toi_da: null, tat_suy_nghi: null });
            bao(t("editModelSaved", { name: m.ten }));
            closeFn();
            await lamMoi();
          },
        }, t("btnResetDefault")),
        h("button.btn", { type: "button", onclick: () => closeFn() }, t("cancel")),
        saveBtn));

    closeFn = openModal({ title: t("editModelTitle", { name: m.alias || m.ten }), body: form, wide: true, hideFooter: true });
  }

  async function openFoundryConfigModal() {
    const wrap = h("div", {}, h("div.thinking", {}, h("span.dots", {}, h("i"), h("i"), h("i")), t("loading")));
    const closeFn = openModal({ title: t("cfgTitle"), body: wrap, wide: true, hideFooter: true });
    try {
      const cfg = await api("foundry/config");
      const rows = cfg.settings || [];
      const errBox = h("div");
      const drawCfg = (list) => {
        dat(wrap,
          h("p.subtle.mb-12", {}, t("cfgSub")),
          errBox,
          list.map((s) => {
            const inp = h("input", { type: "text", value: String(s.value ?? "") });
            const saveB = h("button.btn.btn-sm.btn-primary", {
              type: "button",
              onclick: async () => {
                saveB.disabled = true;
                try {
                  const res = await api("foundry/config", { key: s.key, value: inp.value.trim(), reset: false });
                  bao(t("cfgSaved", { key: s.key }));
                  drawCfg(res.config?.settings || list);
                } catch (e) { dat(errBox, alertBox("err", e.message)); saveB.disabled = false; }
              },
            }, t("btnSave"));
            const resetB = h("button.btn.btn-sm", {
              type: "button",
              disabled: !s.userSet,
              onclick: async () => {
                resetB.disabled = true;
                try {
                  const res = await api("foundry/config", { key: s.key, reset: true });
                  bao(t("cfgReset", { key: s.key }));
                  drawCfg(res.config?.settings || list);
                } catch (e) { dat(errBox, alertBox("err", e.message)); resetB.disabled = false; }
              },
            }, t("cfgResetBtn"));
            return h("div.cfg-row", {},
              h("div", {}, h("code", { style: "font-weight:600" }, s.key), s.userSet ? h("div.subtle", {}, t("badgeCustomProfile")) : null),
              inp,
              h("div.row", { style: "gap:6px" }, saveB, resetB));
          }),
          h("div.row.mt-16", { style: "justify-content:flex-end" },
            h("button.btn", { type: "button", onclick: () => closeFn() }, t("close"))));
      };
      drawCfg(rows);
    } catch (e) {
      dat(wrap, alertBox("err", e.message), h("div.row.mt-12", { style: "justify-content:flex-end" }, h("button.btn", { type: "button", onclick: () => closeFn() }, t("close"))));
    }
  }

  function renderButtons(m, dung, khoa) {
    const nut = [];
    const canManage = hasPerm("models.manage");
    const isAdmin = hasPerm("foundry.admin");
    if (dangLam?.id === m.id) {
      nut.push(h("span.badge.indigo", {}, dangLam.chu));
    } else if (!m.daTai && (!m.tai || m.tai.loi)) {
      if (canManage) nut.push(h("button.btn.btn-sm.btn-primary", { type: "button", onclick: () => lenh(m, "tai", t("actStarting")) }, icon("download", 14), t("btnDownload")));
    } else if (m.daTai && !dung) {
      if (canManage) {
        if (m.congCu && !d.lmStudio) {
          nut.push(h("button.btn.btn-sm.btn-primary", { type: "button", disabled: khoa, onclick: () => confirmDoi(m) }, icon("zap", 14), t("btnUseDts")));
        }
        if (m.dangNap) {
          nut.push(h("button.btn.btn-sm", { type: "button", disabled: khoa, onclick: () => lenh(m, "go", t("actUnloading")) }, t("btnUnload")));
        } else {
          nut.push(h("button.btn.btn-sm", { type: "button", disabled: khoa, onclick: () => lenh(m, "nap", t("actLoading")) }, t("btnLoad")));
        }
      }
      if (isAdmin) {
        nut.push(h("button.btn.btn-sm.btn-danger", { type: "button", disabled: khoa, title: t("btnDeleteDisk"), onclick: () => confirmXoaDia(m) }, icon("trash", 13)));
      }
    } else if (dung) {
      nut.push(h("a.btn.btn-sm", { href: "#/thu-model" }, icon("spark", 14), t("btnTryNow")));
    }
    if (canManage) {
      nut.push(h("button.btn.btn-sm.btn-ghost", { type: "button", title: t("btnEdit"), onclick: () => openEditModelModal(m) }, icon("edit", 13), t("btnEdit")));
    }
    return nut;
  }

  function ve() {
    dat(filterBar, FILTERS.map(([v, label]) => h("button.pill-btn" + (loc === v ? ".active" : ""), {
      type: "button",
      onclick: () => { loc = v; ve(); },
    }, label)));

    dat(viewToggle, [
      ["grid", t("viewGrid"), "grid"],
      ["table", t("viewTable"), "list"],
    ].map(([v, label, ic]) => h("button.pill-btn" + (viewMode === v ? ".active" : ""), {
      type: "button",
      title: label,
      onclick: () => { viewMode = v; ve(); },
    }, icon(ic, 14))));

    if (d.lmStudio) {
      bannerWrap.replaceChildren(alertBox("", t("lmBanner", { id: d.lmStudio })));
    }

    const totalRamMb = (sys.ram_gb || 32) * 1024;
    const loadedMb = d.models.filter((m) => m.dangNap).reduce((s, m) => s + (m.mb || 0), 0);
    const cachedMb = d.models.filter((m) => m.daTai).reduce((s, m) => s + (m.mb || 0), 0);
    const ramPct = Math.min(100, Math.round((loadedMb / totalRamMb) * 100));

    dat(statsWrap, h("div.card.mb-16", {},
      h("div.row.row-between.mb-12", {},
        h("div", {},
          h("h2", {}, t("memTitle")),
          h("div.subtle", {}, t("memSub", {
            cached: d.models.filter((m) => m.daTai).length,
            total: d.models.length,
            disk: gb(cachedMb),
            loaded: d.models.filter((m) => m.dangNap).length,
          }))),
        h("div.row", {},
          h("span.badge.ok", {}, t("memUsing", { size: gb(loadedMb) })),
          sys.ram_gb && h("span.badge", {}, t("memTotal", { ram: sys.ram_gb })))),
      h("div.progress" + (ramPct > 75 ? ".warn" : ""), {}, h("i", { style: `width:${Math.max(4, ramPct)}%` }))));

    const ds = d.models
      .filter((m) => {
        const matchText = (m.ten + " " + m.alias + " " + m.hang + " " + m.id).toLowerCase().includes(tim);
        if (!matchText) return false;
        if (loc === "da-tai") return m.daTai;
        if (loc === "cong-cu") return m.congCu;
        if (loc === "embedding") return (m.viec || "").includes("embed") || m.id.includes("embed");
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "mb-asc") return (a.mb || 0) - (b.mb || 0);
        if (sortBy === "mb-desc") return (b.mb || 0) - (a.mb || 0);
        if (sortBy === "ctx-desc") return (b.nguCanh || 0) - (a.nguCanh || 0);
        if (sortBy === "ten") return a.ten.localeCompare(b.ten);
        return d.dangDung.includes(b.id) - d.dangDung.includes(a.id) || b.dangNap - a.dangNap || b.daTai - a.daTai || a.ten.localeCompare(b.ten);
      });

    if (!ds.length) {
      dat(listWrap, h("div.card.empty-state", {}, t("modelEmpty")));
      return;
    }

    if (viewMode === "grid") {
      dat(listWrap, h("div.model-grid", {}, ds.map((m) => {
        const dung = d.dangDung.includes(m.id);
        const khoa = !!(dangLam || d.ban);
        const vs = vendorStyle(m.hang, m.ten);
        const statusBadge = m.tai?.loi
          ? h("span.badge.err", { title: m.tai.loi }, t("stDownloadErr"))
          : m.tai ? h("span.badge.cyan", {}, t("stDownloading", { pct: m.tai.phanTram }))
            : dung ? h("span.badge.ok", {}, h("span.pulse-dot.ok"), t("stServing"))
              : m.dangNap ? h("span.badge.warn", {}, t("stInRam"))
                : m.daTai ? h("span.badge", {}, t("stCached"))
                  : h("span.badge", {}, t("stNotCached"));

        const displayName = m.hoSo?.ten_hien_thi || m.ten;
        return h("article.model-card" + (dung ? ".active-model" : ""), {},
          h("div.model-card-head", {},
            h("div.vendor-icon", { style: `background:${vs.bg}` }, vs.code),
            h("div.model-title-wrap", {},
              h("div.model-name", { title: displayName }, displayName),
              h("div.model-id", {}, m.id)),
            statusBadge),
          h("div.row", { style: "gap:6px" },
            m.hoSo && h("span.badge.indigo", {}, t("badgeCustomProfile")),
            m.hang && h("span.badge", {}, m.hang),
            m.giayPhep && h("span.badge", {}, m.giayPhep),
            m.congCu && h("span.badge.indigo", {}, icon("wrench", 11), "Tool Calling"),
            m.thietBi && h("span.badge.cyan", {}, m.thietBi)),
          h("div.model-specs", {},
            h("div.model-spec-item", {}, h("span", {}, t("specSize")), h("strong", {}, gb(m.mb))),
            h("div.model-spec-item", {}, h("span", {}, t("specContext")), h("strong", {}, ctxFmt(m.nguCanh) + " tok")),
            h("div.model-spec-item", {}, h("span", {}, t("specTask")), h("strong", {}, (m.viec || "").includes("embed") ? "Embed" : "Chat"))),
          m.tai && !m.tai.loi ? h("div", {},
            h("div.row.row-between.subtle.mb-12", { style: "margin-bottom:5px" }, h("span", {}, t("downloadingCache")), h("strong", {}, `${m.tai.phanTram}%`)),
            h("div.progress", {}, h("i", { style: `width:${m.tai.phanTram}%` }))) : null,
          h("div.model-card-foot", {},
            h("span.subtle", {}, m.alias),
            h("div.row", { style: "gap:6px" }, renderButtons(m, dung, khoa))));
      })));
    } else {
      dat(listWrap, h("div.card.table-wrap", { style: "padding:6px 0" },
        h("table", {},
          h("thead", {}, h("tr", {},
            [t("tblModel"), t("tblSize"), t("tblContext"), t("tblTools"), t("tblDevice"), t("tblStatus"), ""].map((lbl, i) =>
              h("th" + (i === 1 || i === 2 ? ".num" : ""), {}, lbl)))),
          h("tbody", {}, ds.map((m) => {
            const dung = d.dangDung.includes(m.id);
            const khoa = !!(dangLam || d.ban);
            return h("tr", {},
              h("td", {}, h("strong", {}, m.hoSo?.ten_hien_thi || m.ten), h("div.subtle.mono", {}, m.id)),
              h("td.num", {}, gb(m.mb)),
              h("td.num", {}, m.nguCanh ? so(m.nguCanh) : "—"),
              h("td", {}, m.congCu ? h("span.badge.indigo", {}, t("yes")) : h("span.subtle", {}, t("no"))),
              h("td", {}, m.thietBi || "—"),
              h("td", {}, m.tai ? `${m.tai.phanTram}%` : dung ? h("span.badge.ok", {}, t("stUsingShort")) : m.dangNap ? h("span.badge.warn", {}, t("stRamShort")) : m.daTai ? t("stCached") : t("stNotCached")),
              h("td", {}, h("div.row", { style: "justify-content:flex-end;gap:6px" }, renderButtons(m, dung, khoa))));
          })))));
    }
  }

  dat(cho,
    pageHead(t("modelTitle"), t("modelSub"),
      hasPerm("foundry.admin") && h("button.btn.btn-primary", { type: "button", onclick: openRegisterModelModal }, icon("plus", 14), t("btnAddModel")),
      hasPerm("foundry.admin") && h("button.btn", { type: "button", onclick: openFoundryConfigModal }, icon("settings", 14), t("btnFoundryCfg")),
      h("button.btn", { type: "button", onclick: lamMoi }, icon("refresh", 14), t("refresh"))),
    !hasPerm("models.manage") ? alertBox("info", t("noPermBanner", { role: roleLabel(authUser?.role) })) : null,
    bannerWrap,
    statsWrap,
    h("div.toolbar", {},
      h("div.search-wrap", {}, icon("search", 16), searchInp),
      filterBar,
      sortSel,
      viewToggle),
    listWrap);

  ve();
  const hen = setInterval(() => {
    if (!con()) clearInterval(hen);
    else if (!dangLam && d.models.some((m) => m.tai && !m.tai.loi)) lamMoi();
  }, 1000);
}

// ==========================================================================
// 3. AI PLAYGROUND — STREAMING CHAT + MARKDOWN + PRESETS
// ==========================================================================
async function trangChat(cho) {
  let lich = [];
  let ctrl = null;
  let busy = false;
  const presets = t("presets");

  const [mdData] = await Promise.all([api("models").catch(() => null)]);
  const loadedChatModels = (mdData?.models || []).filter((m) => m.dangNap && !(m.viec || "").toLowerCase().includes("embed") && !m.id.toLowerCase().includes("embed"));
  const modelSel = h("select", {
    "aria-label": t("modelSelectLabel"),
    onchange: () => {
      const m = loadedChatModels.find((x) => x.id === modelSel.value);
      const hs = m?.hoSo;
      if (!hs) return;
      if (hs.huong_dan) hd.value = hs.huong_dan;
      if (hs.nhiet_do != null) { nhiet.value = hs.nhiet_do; nhiet.dispatchEvent(new Event("input")); }
      if (hs.toi_da != null) { dai.value = hs.toi_da; dai.dispatchEvent(new Event("input")); }
    },
  }, [
    h("option", { value: "" }, loadedChatModels.length ? `${t("modelAutoActive")} (${loadedChatModels.find((m) => mdData.dangDung.includes(m.id))?.alias || loadedChatModels[0].alias})` : t("modelAutoActive")),
    ...loadedChatModels.map((m) => h("option", { value: m.id }, `${m.hoSo?.ten_hien_thi || m.ten} · ${m.thietBi || "Local"}`)),
  ]);

  const hd = h("textarea", { rows: 5, value: presets[0].prompt });
  const tempVal = h("span.badge", {}, `0.3 · ${t("tempPrecise")}`);
  const nhiet = h("input", {
    type: "range", min: 0, max: 1.5, step: 0.1, value: 0.3,
    oninput: () => {
      const v = +nhiet.value;
      tempVal.textContent = `${v.toFixed(1)} · ${v <= 0.4 ? t("tempPrecise") : v <= 0.9 ? t("tempBalanced") : t("tempCreative")}`;
    },
  });
  const daiVal = h("span.badge", {}, "800 tok");
  const dai = h("input", {
    type: "range", min: 64, max: 4096, step: 64, value: 800,
    oninput: () => { daiVal.textContent = `${dai.value} tok`; },
  });

  const tin = h("div.chat-messages");
  const o = h("textarea", { rows: 2, placeholder: t("chatPlaceholder"), "aria-label": t("chatTitle") });
  const sendBtn = h("button.btn.btn-primary", { type: "button", onclick: () => gui(o.value) }, icon("send", 14), t("btnSend"));
  const stopBtn = h("button.btn.btn-danger", { type: "button", hidden: true, onclick: () => ctrl?.abort() }, icon("stop", 14), t("btnStop"));

  function renderEmpty() {
    dat(tin, h("div.chat-empty", {},
      h("div.chat-empty-orb", {}, icon("spark", 26)),
      h("h2", {}, t("chatEmptyTitle")),
      h("p.muted.mt-8", {}, t("chatEmptySub")),
      h("div.prompt-chips", {}, t("chatSuggestions").map((c) => h("button.prompt-chip", {
        type: "button",
        onclick: () => gui(c),
      }, h("span", {}, c), icon("arrow", 15))))));
  }

  function setBusy(b) {
    busy = b;
    sendBtn.hidden = b;
    stopBtn.hidden = !b;
  }

  async function gui(text) {
    const c = text.trim();
    if (!c || busy) return;
    tin.querySelector(".chat-empty")?.remove();
    o.value = "";
    tin.append(h("div.msg.user", {}, h("div.msg-bubble", {}, c)));
    tin.scrollTop = tin.scrollHeight;

    setBusy(true);
    ctrl = new AbortController();
    const t0 = performance.now();
    const waitEl = h("div.thinking", {}, h("span.dots", {}, h("i"), h("i"), h("i")), t("chatThinking"));
    tin.append(waitEl);
    tin.scrollTop = tin.scrollHeight;

    const gan = [...lich, { role: "user", content: c }];
    let chu = "", msgWrap = null, bubble = null;

    const pushChunk = (delta) => {
      if (!msgWrap) {
        waitEl.remove();
        bubble = h("div.msg-bubble");
        msgWrap = h("div.msg.assistant", {}, bubble);
        tin.append(msgWrap);
      }
      chu += delta;
      dat(bubble, renderMarkdown(chu));
      tin.scrollTop = tin.scrollHeight;
    };

    try {
      if (demoMode) {
        const modelTen = DEMO_STATE.models.find((m) => m.id === DEMO_STATE.activeChatId)?.ten || "Qwen 3.5 9B";
        const demoReply = c.toLowerCase().includes("python")
          ? (lang === "en"
            ? "Here is a clean, order-preserving Python function to deduplicate CSV rows:\n\n```python\nimport csv\n\ndef deduplicate_csv(path: str) -> list[dict]:\n    seen, rows = set(), []\n    with open(path, encoding=\"utf-8\", newline=\"\") as f:\n        for row in csv.DictReader(f):\n            key = tuple(row.items())\n            if key not in seen:\n                seen.add(key)\n                rows.append(row)\n    return rows\n```\n\n- Preserves original row ordering.\n- Average time complexity: `O(n)`."
            : "Dưới đây là hàm Python gọn sạch để lọc dòng trùng trong file CSV:\n\n```python\nimport csv\n\ndef loc_trung_csv(duong_dan: str) -> list[dict]:\n    da_thay, ket_qua = set(), []\n    with open(duong_dan, encoding=\"utf-8\", newline=\"\") as f:\n        for dong in csv.DictReader(f):\n            khoa = tuple(dong.items())\n            if khoa not in da_thay:\n                da_thay.add(khoa)\n                ket_qua.append(dong)\n    return ket_qua\n```\n\n- Giữ nguyên thứ tự dòng gốc.\n- Độ phức tạp thời gian trung bình `O(n)`.")
          : (lang === "en"
            ? `### Foundry Local Response (Demo)\n\nPrompt received: **${c}**\n\n- **Active Model**: \`${modelTen}\`\n- **Local Privacy**: Executed on-device behind AI Gateway with Presidio PII redaction.\n- **Tip**: Open **Agent Studio** to test automated MCP tool calling with human-in-the-loop approvals.`
            : `### Phản hồi từ Foundry Local (Demo)\n\nYêu cầu của bạn: **${c}**\n\n- **Mô hình**: \`${modelTen}\`\n- **Chạy cục bộ**: Dữ liệu không rời khỏi máy trạm, đã qua lớp che PII của AI Gateway.\n- **Đề xuất**: Chuyển sang **Agent Studio** nếu bạn muốn AI tự gọi công cụ MCP để tra cứu SQLite và quy định Noventiq.`);
        const words = demoReply.split(/(\s+)/);
        const tFirst = performance.now() + 240;
        await new Promise((r) => setTimeout(r, 240));
        for (const w of words) {
          if (ctrl.signal.aborted) break;
          pushChunk(w);
          await new Promise((r) => setTimeout(r, 16));
        }
        const dtSec = ((performance.now() - t0) / 1000).toFixed(1);
        const ttft = ((tFirst - t0) / 1000).toFixed(2);
        const toks = Math.max(18, Math.round(chu.length / 3.8));
        const tps = (toks / Math.max(0.3, (performance.now() - tFirst) / 1000)).toFixed(1);
        appendMeta(msgWrap, chu, [`${dtSec}s`, `TTFT ${ttft}s`, `${toks} tok`, `${tps} tok/s`]);
        lich = [...gan, { role: "assistant", content: chu }];
      } else {
        const r = await fetch("/api/chat", {
          method: "POST",
          signal: ctrl.signal,
          headers: { "content-type": "application/json", "x-dts": "1" },
          body: JSON.stringify({ tin: gan.slice(-40), huong_dan: hd.value, nhiet_do: +nhiet.value, toi_da: +dai.value, model: modelSel.value }),
        });
        if (r.status === 401) {
          hienManHinhDangNhap(t("sessionExpired"));
          return;
        }
        if (!r.ok) throw new Error(r.status === 422 ? t("chatLenErr") : t("chatSendErr"));
        const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
        let du = "", stats = null;
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          const lines = (du + value).split("\n");
          du = lines.pop() ?? "";
          for (const raw of lines) {
            if (!raw.trim()) continue;
            const d = JSON.parse(raw);
            if (d.loi) throw new Error(d.loi);
            if (d.chu) pushChunk(d.chu);
            if (d.xong) stats = d.xong;
          }
        }
        if (du.trim()) {
          const d = JSON.parse(du);
          if (d.chu) pushChunk(d.chu);
          if (d.xong) stats = d.xong;
        }
        if (!msgWrap) throw new Error(t("chatEmptyErr"));
        if (stats) {
          appendMeta(msgWrap, chu, [
            `${so(stats.giay)}s`,
            `TTFT ${so(stats.chu_dau)}s`,
            stats.token && `${stats.token} tok`,
            stats.toc_do && `${so(stats.toc_do)} tok/s`,
          ].filter(Boolean));
        }
        lich = [...gan, { role: "assistant", content: chu }];
      }
    } catch (e) {
      waitEl.remove();
      if (e.name !== "AbortError") {
        tin.append(alertBox("err", e.message, !demoMode && h("button.btn.btn-xs.btn-indigo", { type: "button", onclick: () => setDemoMode(true) }, t("tryDemoShort"))));
      } else if (msgWrap) {
        appendMeta(msgWrap, chu, [t("chatStopped")]);
      }
    } finally {
      waitEl.remove();
      setBusy(false);
      ctrl = null;
      o.focus();
    }
  }

  function appendMeta(wrap, text, chips) {
    if (!wrap) return;
    wrap.append(h("div.msg-meta", {},
      chips.map((c) => h("span", {}, c)),
      h("button.btn.btn-xs.btn-ghost", {
        type: "button",
        onclick: async () => { await navigator.clipboard?.writeText(text).catch(() => {}); bao(t("copiedReply")); },
      }, icon("copy", 12), t("copy"))));
  }

  o.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); gui(o.value); }
  });

  renderEmpty();

  const paramsCard = h("aside.card", {},
    h("div.row.row-between.mb-12", {}, h("h2", {}, t("paramsTitle")), icon("sliders", 16)),
    h("div.field", {}, h("div.field-head", {}, h("span", {}, t("modelSelectLabel"))), modelSel),
    h("div.field", {},
      h("div.field-head", {}, h("span", {}, t("presetsLabel"))),
      h("div.row", { style: "gap:6px" }, presets.map((p) => h("button.btn.btn-xs", {
        type: "button",
        onclick: () => { hd.value = p.prompt; bao(t("presetToast", { name: p.ten })); },
      }, p.ten)))),
    h("div.field", {}, h("div.field-head", {}, h("span", {}, t("sysPromptLabel"))), hd),
    h("div.field", {}, h("div.field-head", {}, h("span", {}, t("tempLabel")), tempVal), nhiet),
    h("div.field", {}, h("div.field-head", {}, h("span", {}, t("maxTokLabel")), daiVal), dai),
    h("p.subtle", {}, t("paramsNote")));

  dat(cho,
    pageHead(t("chatTitle"), t("chatSub"),
      h("button.btn", { type: "button", onclick: () => { if (!busy) { lich = []; renderEmpty(); } } }, icon("refresh", 14), t("btnNewChat"))),
    h("div.studio-split", {},
      h("section.card.chat-panel", {}, tin, h("div.chat-composer", {}, o, sendBtn, stopBtn)),
      paramsCard));
}

// ==========================================================================
// 4. AGENT STUDIO — MCP TOOL CALLS & HUMAN-IN-THE-LOOP APPROVAL
// ==========================================================================
async function trangAgent(cho) {
  const a = await api("agent");
  let phien = "";
  let busy = false;
  const paramLabels = t("paramLabels");

  const tin = h("div.chat-messages");
  const o = h("textarea", { rows: 2, placeholder: t("agentPlaceholder"), "aria-label": t("agentTitle") });
  const sendBtn = h("button.btn.btn-primary", { type: "button", onclick: () => chay(o.value) }, icon("send", 14), t("btnSend"));

  function renderEmpty() {
    dat(tin, h("div.chat-empty", {},
      h("div.chat-empty-orb", {}, icon("bot", 26)),
      h("h2", {}, t("agentEmptyTitle")),
      h("p.muted.mt-8", {}, t("agentEmptySub")),
      h("div.prompt-chips", {}, t("agentSuggestions").map((c) => h("button.prompt-chip", {
        type: "button",
        onclick: () => chay(c),
      }, h("span", {}, c), icon("arrow", 15))))));
  }

  async function xuLy(than) {
    const waitEl = h("div.thinking", {}, h("span.dots", {}, h("i"), h("i"), h("i")), t("agentThinking"));
    tin.append(waitEl);
    tin.scrollTop = tin.scrollHeight;
    let r;
    try {
      r = await api("agent", than);
    } finally {
      waitEl.remove();
    }
    phien = r.phien;

    for (const b of r.buoc || []) {
      if (b.ket_qua === null && r.cho_duyet?.length) continue;
      tin.append(h("details.tool-step", {},
        h("summary", {},
          icon("wrench", 14),
          h("span", {}, t("toolCallLabel")),
          h("code", {}, b.ten),
          h("span.badge" + (b.ket_qua ? ".ok" : ".warn"), { style: "margin-left:auto" }, b.ket_qua ? t("toolDone") : t("toolNotRun"))),
        h("div.tool-step-body", {},
          h("div.subtle.mt-8", {}, t("toolInput")),
          h("pre.json-pre", {}, JSON.stringify(docJson(b.tham_so) ?? b.tham_so, null, 2)),
          h("div.subtle.mt-12", {}, t("toolOutput")),
          h("pre.json-pre", {}, b.ket_qua ? JSON.stringify(docJson(b.ket_qua) ?? b.ket_qua, null, 2) : t("toolNoExec")))));
    }

    if (r.cho_duyet?.length) {
      return new Promise((resolve, reject) => {
        const chon = async (ok) => {
          const btns = [...card.querySelectorAll("button")];
          btns.forEach((b) => (b.disabled = true));
          const note = h("div.badge." + (ok ? "ok" : "err") + ".mt-12", {}, ok ? t("apprApproved") : t("apprRejected"));
          card.append(note);
          try {
            await xuLy({ phien, dong_y: Object.fromEntries(r.cho_duyet.map((c) => [c.ma, ok])) });
            resolve();
          } catch (err) {
            btns.forEach((b) => (b.disabled = false));
            note.remove();
            reject(err);
          }
        };
        const card = h("div.approval-card", { role: "group", "aria-label": t("apprTitle") },
          h("div.row", {}, icon("shield", 18), h("strong", {}, t("apprTitle"))),
          h("p.subtle.mt-8", {}, t("apprSub")),
          r.cho_duyet.map((c) => h("div", {},
            h("div.badge.warn.mt-8", {}, c.ten),
            h("dl.approval-dl", {}, Object.entries(docJson(c.tham_so) ?? {}).map(([k, v]) => [h("dt", {}, paramLabels[k] ?? k), h("dd", {}, String(v))])))),
          h("div.row", {},
            h("button.btn.btn-sm.btn-primary", { type: "button", onclick: () => chon(true) }, icon("check", 14), t("btnApprove")),
            h("button.btn.btn-sm.btn-danger", { type: "button", onclick: () => chon(false) }, icon("x", 14), t("btnReject"))));
        tin.append(card);
        tin.scrollTop = tin.scrollHeight;
      });
    }

    const reply = r.tra_loi || t("agentNoReply");
    tin.append(h("div.msg.assistant", {},
      h("div.msg-bubble", {}, renderMarkdown(reply)),
      h("div.msg-meta", {},
        h("span", {}, t("seconds", { s: so(r.giay) })),
        h("button.btn.btn-xs.btn-ghost", {
          type: "button",
          onclick: async () => { await navigator.clipboard?.writeText(reply).catch(() => {}); bao(t("copiedReply")); },
        }, icon("copy", 12), t("copy")))));
    tin.scrollTop = tin.scrollHeight;
  }

  async function chay(text) {
    const c = text.trim();
    if (!c || busy) return;
    tin.querySelector(".chat-empty")?.remove();
    o.value = "";
    tin.append(h("div.msg.user", {}, h("div.msg-bubble", {}, c)));
    tin.scrollTop = tin.scrollHeight;
    busy = true;
    sendBtn.disabled = true;
    try {
      await xuLy({ phien, cau: c });
    } catch (e) {
      tin.append(alertBox("err", e.message));
    } finally {
      busy = false;
      sendBtn.disabled = false;
      o.focus();
    }
  }

  o.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); chay(o.value); }
  });

  renderEmpty();

  const promptPre = h("pre.json-pre", {}, a.huong_dan);
  const customBadge = h("span.badge.indigo", { hidden: !a.tuy_chinh }, t("badgeCustomProfile"));

  function openAgentPromptModal() {
    const errBox = h("div");
    const ta = h("textarea.code-editor", { value: promptPre.textContent });
    const saveBtn = h("button.btn.btn-primary", { type: "submit" }, icon("check", 14), t("btnSave"));
    let closeFn;
    const form = h("form", {
      onsubmit: async (e) => {
        e.preventDefault();
        saveBtn.disabled = true;
        try {
          const r = await api("agent/prompt", { huong_dan: ta.value, mac_dinh: false });
          promptPre.textContent = r.huong_dan;
          customBadge.hidden = !r.tuy_chinh;
          phien = "";
          bao(t("agentPromptSaved"));
          closeFn();
        } catch (err) {
          dat(errBox, alertBox("err", err.message));
          saveBtn.disabled = false;
        }
      },
    },
      h("p.subtle.mb-12", {}, t("agentPromptSub")),
      errBox,
      h("div.field", {}, ta),
      h("div.row", { style: "justify-content:flex-end" },
        h("button.btn", {
          type: "button",
          onclick: async () => {
            const r = await api("agent/prompt", { huong_dan: "", mac_dinh: true });
            promptPre.textContent = r.huong_dan;
            customBadge.hidden = !r.tuy_chinh;
            phien = "";
            bao(t("agentPromptReset"));
            closeFn();
          },
        }, t("btnResetDefault")),
        h("button.btn", { type: "button", onclick: () => closeFn() }, t("cancel")),
        saveBtn));
    closeFn = openModal({ title: t("agentPromptTitle"), body: form, wide: true, hideFooter: true });
  }

  const inspector = h("aside.card", {},
    h("div.row.row-between.mb-12", {},
      h("h2", {}, t("mcpToolsTitle", { n: a.cong_cu.length })),
      h("span.badge.ok", {}, a.model)),
    a.cong_cu.map((c) => h("div.chunk-card", {},
      h("div.row.row-between", { style: "margin-bottom:4px" },
        h("code", { style: "font-weight:600" }, c.ten),
        c.can_duyet ? h("span.badge.warn", {}, t("badgeNeedsAppr")) : h("span.badge.ok", {}, t("badgeReadOnly"))),
      h("div.subtle", {}, c.mo_ta))),
    h("details.mt-12", {},
      h("summary", { style: "cursor:pointer;font-size:13px;font-weight:600;color:var(--text-2)" }, t("agentSysPromptToggle")),
      h("div.row.row-between.mt-8", {},
        customBadge,
        hasPerm("agent.prompt") ? h("button.btn.btn-xs", { type: "button", onclick: openAgentPromptModal }, icon("edit", 12), t("btnEditPrompt")) : null),
      promptPre));

  dat(cho,
    pageHead(t("agentTitle"), t("agentSub"),
      h("button.btn", { type: "button", onclick: () => { if (!busy) { phien = ""; renderEmpty(); } } }, icon("refresh", 14), t("btnNewSession"))),
    h("div.studio-split.left-side", {},
      inspector,
      h("section.card.chat-panel", {}, tin, h("div.chat-composer", {}, o, sendBtn))));
}

// ==========================================================================
// 5. KHO KIẾN THỨC / KNOWLEDGE BASE (RAG)
// ==========================================================================
async function trangKienThuc(cho, con) {
  const [d, rawRes] = await Promise.all([api("kien-thuc"), api("kien-thuc/tep").catch(() => ({ tep: [] }))]);
  const rawMap = new Map((rawRes.tep || []).map((f) => [f.ten, f.noi_dung]));
  let filterText = "";
  const kqWrap = h("div");
  const docsWrap = h("div");

  const veLai = () => con() && trangKienThuc(cho, con).catch((e) => bao(e.message));

  function openDocEditorModal(existingName) {
    const isNew = !existingName;
    const errBox = h("div");
    const inpName = h("input", {
      type: "text",
      value: existingName || "",
      disabled: !isNew,
      placeholder: t("docNamePh"),
    });
    const defaultTpl = lang === "en"
      ? "# Policy Title\n\n## Section 1\nWrite policy details here.\n\n## Section 2\nAdditional rules and deadlines.\n"
      : "# Quy định mới của Noventiq\n\n## Mục 1\nNội dung quy định chi tiết.\n\n## Mục 2\nThời hạn và lưu ý áp dụng.\n";
    const ta = h("textarea.code-editor", { value: isNew ? defaultTpl : (rawMap.get(existingName) || "") });
    const saveBtn = h("button.btn.btn-primary", { type: "submit" }, icon("check", 14), t("btnSave"));
    let closeFn;
    const form = h("form", {
      onsubmit: async (e) => {
        e.preventDefault();
        errBox.replaceChildren();
        saveBtn.disabled = true;
        try {
          const fname = inpName.value.trim();
          await api("kien-thuc/tep", { ten: fname, noi_dung: ta.value });
          bao(t("docSaved", { name: fname }));
          closeFn();
          veLai();
        } catch (err) {
          dat(errBox, alertBox("err", err.message));
          saveBtn.disabled = false;
        }
      },
    },
      errBox,
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("docNameLabel"))), inpName),
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("docContentLabel"))), ta),
      h("div.row", { style: "justify-content:flex-end" },
        h("button.btn", { type: "button", onclick: () => closeFn() }, t("cancel")),
        saveBtn));
    closeFn = openModal({
      title: isNew ? t("docNewTitle") : t("docEditTitle", { name: existingName }),
      body: form,
      wide: true,
      hideFooter: true,
    });
  }

  function confirmXoaDoc(ten) {
    openModal({
      title: t("docDelTitle", { name: ten }),
      body: h("p", {}, t("docDelBody")),
      confirmText: t("diffDel"),
      cancelText: t("cancel"),
      primaryClass: "btn-danger",
      onConfirm: async () => {
        try {
          await api("kien-thuc/tep/xoa", { ten });
          bao(t("docDelDone", { name: ten }));
          veLai();
        } catch (e) {
          bao(e.message);
        }
      },
    });
  }

  const canWriteRag = hasPerm("rag.write");
  const canDelRag = hasPerm("rag.delete");
  const addDocBtn = canWriteRag ? h("button.btn", { type: "button", onclick: () => openDocEditorModal(null) }, icon("plus", 14), t("btnAddDoc")) : null;
  const checkBtn = canWriteRag ? h("button.btn.btn-primary", { type: "button", onclick: kiemTra }, icon("zap", 14), t("btnCheckRag")) : null;
  const rollbackBtn = canWriteRag && d.phien_ban.length
    ? h("button.btn", {
      type: "button",
      onclick: async (e) => {
        e.currentTarget.disabled = true;
        try {
          const r = await api("kien-thuc/lui", {});
          bao(t("toastRollback", { ver: r.ban }));
          veLai();
        } catch (x) {
          bao(x.message);
          e.currentTarget.disabled = false;
        }
      },
    }, icon("refresh", 14), t("btnRollback", { n: d.phien_ban.length }))
    : null;

  async function kiemTra() {
    checkBtn.disabled = true;
    dat(kqWrap, h("div.card.mb-16", {}, h("div.thinking", {}, h("span.dots", {}, h("i"), h("i"), h("i")), t("ragChecking"))));
    try {
      const r = await api("kien-thuc/kiem-tra", {});
      if (!r.doi) {
        dat(kqWrap, alertBox("ok", t("ragNoChanges")));
      } else {
        const items = [
          ...r.them.map((x) => [t("diffAdd"), "ok", x]),
          ...r.sua.map((x) => [t("diffMod"), "warn", x]),
          ...r.xoa.map((x) => [t("diffDel"), "err", x]),
        ];
        dat(kqWrap, h("section.card.mb-16", {},
          h("div.row.row-between.mb-12", {},
            h("div", {},
              h("h2", {}, t("ragDiffHead", { add: r.them.length, mod: r.sua.length, del: r.xoa.length })),
              h("div.subtle", {}, t("ragDiffSub", { neu: r.vector_moi, tot: r.so_doan }))),
            h("span.badge." + (r.dat ? "ok" : "err"), {}, r.dat ? t("ragRegPass") : t("ragRegFail"))),
          items.map(([label, kind, x]) => h("div.chunk-card", {},
            h("div.row", { style: "margin-bottom:6px" }, h("span.badge." + kind, {}, label), h("strong", {}, x.nguon)),
            h("div.diff-pair", {},
              x.truoc ? h("div", {}, h("div.subtle", {}, t("diffBefore")), h("pre.json-pre", {}, x.truoc)) : h("div"),
              x.sau ? h("div", {}, h("div.subtle", {}, t("diffAfter")), h("pre.json-pre", {}, x.sau)) : h("div")))),
          h("div.table-wrap.mt-12", {},
            h("table", {},
              h("thead", {}, h("tr", {}, h("th", {}, t("ragEvalCol", { n: r.so_cau })), h("th.num", {}, t("ragTop1")), h("th.num", {}, t("ragTop3")))),
              h("tbody", {},
                [[t("diffBefore"), r.diem_cu], [t("diffAfter"), r.diem_moi]].map(([lbl, s]) => h("tr", {},
                  h("td", {}, h("strong", {}, lbl)),
                  h("td.num", {}, `${s[0]}/${r.so_cau}`),
                  h("td.num", {}, `${s[1]}/${r.so_cau}`)))))),
          r.dat
            ? h("div.row.mt-16", {},
              h("button.btn.btn-primary", {
                type: "button",
                onclick: async (e) => {
                  e.currentTarget.disabled = true;
                  try {
                    await api("kien-thuc/dua-vao-dung", { ma: r.ma });
                    bao(t("toastPublished"));
                    veLai();
                  } catch (x) { bao(x.message); }
                },
              }, icon("check", 14), t("btnPublishRag")),
              h("button.btn", { type: "button", onclick: () => kqWrap.replaceChildren() }, t("cancel")))
            : alertBox("err", h("div", {}, t("ragBlocked"), h("ul", { style: "margin:6px 0 0;padding-left:18px" }, r.truot.map((tr) => h("li", {}, tr)))))));
      }
    } catch (e) {
      dat(kqWrap, alertBox("err", e.message));
    }
    checkBtn.disabled = false;
  }

  function renderDocs() {
    const files = d.tep.map((f) => ({
      ten: f.ten,
      doan: f.doan.filter((x) => !filterText || (f.ten + " " + x.muc + " " + x.noi_dung).toLowerCase().includes(filterText)),
    })).filter((f) => f.doan.length);

    if (!files.length) {
      dat(docsWrap, h("div.card.empty-state", {}, t("ragEmptySearch")));
      return;
    }
    dat(docsWrap, files.map((f) => h("section.card", {},
      h("div.row.row-between.mb-12", {},
        h("div.row", {}, icon("book", 16), h("h2", {}, f.ten), h("span.badge", {}, t("ragChunksBadge", { n: f.doan.length }))),
        h("div.row", { style: "gap:6px" },
          canWriteRag && h("button.btn.btn-xs", { type: "button", onclick: () => openDocEditorModal(f.ten) }, icon("edit", 12), t("btnEdit")),
          canDelRag && h("button.btn.btn-xs.btn-danger", { type: "button", onclick: () => confirmXoaDoc(f.ten) }, icon("trash", 12)))),
      f.doan.map((x) => h("div.chunk-card", {},
        h("div.chunk-title", {}, x.muc),
        h("div.chunk-body", {}, x.noi_dung))))));
  }

  const totalChunks = d.tep.reduce((s, f) => s + f.doan.length, 0);
  const searchInp = h("input", {
    type: "search",
    placeholder: t("ragSearchPlaceholder"),
    oninput: (e) => { filterText = e.target.value.toLowerCase(); renderDocs(); },
  });

  dat(cho,
    pageHead(t("ragTitle"), t("ragSub"), addDocBtn, rollbackBtn, checkBtn),
    d.chua_lap_chi_muc ? alertBox("", t("ragUnindexed")) : null,
    h("div.kpi-grid", { style: "grid-template-columns:repeat(3,minmax(0,1fr))" },
      h("div.card", {}, h("div.kpi-label", {}, t("ragKpiFiles")), h("div.kpi-value.mt-8", {}, d.tep.length)),
      h("div.card", {}, h("div.kpi-label", {}, t("ragKpiChunks")), h("div.kpi-value.mt-8", {}, totalChunks)),
      h("div.card", {}, h("div.kpi-label", {}, t("ragKpiVersions")), h("div.kpi-value.mt-8", {}, d.phien_ban.length))),
    kqWrap,
    h("div.search-wrap.mb-16", {}, icon("search", 16), searchInp),
    docsWrap);

  renderDocs();
}

// ==========================================================================
// 6. GIÁM SÁT & CHI PHÍ / MONITORING & FINOPS
// ==========================================================================
async function trangGiamSat(cho, con) {
  let autoOn = true;
  let busy = false;
  const content = h("div");
  const stamp = h("span.subtle.mono");
  const autoBtn = h("button.btn.btn-sm", {
    type: "button",
    onclick: () => {
      autoOn = !autoOn;
      updateAutoBtn();
      if (autoOn) refresh();
    },
  });

  function updateAutoBtn() {
    autoBtn.className = "btn btn-sm" + (autoOn ? " btn-primary" : "");
    dat(autoBtn, h("span.pulse-dot" + (autoOn ? ".ok" : "")), autoOn ? t("autoRefreshOn") : t("autoRefreshOff"));
  }

  const links = {
    "AI Gateway": "http://localhost:4000/ui",
    "Open WebUI": "http://localhost:3000",
    n8n: "http://localhost:5678",
    Phoenix: "http://localhost:6006",
    Dify: "http://localhost:8088",
  };

  async function refresh() {
    if (busy || !con()) return;
    busy = true;
    try {
      const d = await api("giam-sat");
      if (!con()) return;
      const maxTokens = Math.max(...d.muc_dung.map((g) => g.token), 1);
      stamp.textContent = new Date().toLocaleTimeString(locale());

      dat(content,
        d.canh_bao.map((c) => alertBox("", c)),

        h("section.card.mb-16", {},
          h("div.row.row-between.mb-12", {},
            h("h2", {}, t("monSvcTitle")),
            h("span.badge.ok", {}, t("monSvcRunning", { on: d.dich_vu.filter((v) => v.mo).length, tot: d.dich_vu.length }))),
          h("div.service-grid", {}, d.dich_vu.map((v) => {
            const url = v.mo && links[v.ten];
            return h("div.service-tile" + (v.mo ? ".online" : ""), {},
              h("div", {},
                h("div.row", { style: "gap:8px" },
                  h("span.pulse-dot." + (v.mo ? "ok" : "")),
                  url ? h("a", { href: url, target: "_blank", rel: "noopener", style: "font-weight:600" }, v.ten) : h("strong", {}, v.ten)),
                h("div.subtle", {}, `127.0.0.1:${v.cong}`)),
              url ? h("a.btn.btn-xs.btn-ghost", { href: url, target: "_blank", rel: "noopener", title: t("monOpenAdmin") }, icon("external", 13))
                : h("span.badge" + (v.mo ? ".ok" : ""), {}, v.mo ? t("monOn") : t("monOff")));
          }))),

        h("div.grid-2", {},
          h("section.card", {},
            h("h2.mb-12", {}, t("monTokenTitle")),
            d.muc_dung.length
              ? h("div.bar-chart", {}, d.muc_dung.map((g) => h("div.bar-row", {},
                h("div.bar-head", {},
                  h("div.row", { style: "gap:8px" }, h("strong", {}, g.ten), h("span.subtle", {}, t("monCallsLatency", { calls: so(g.goi), sec: so(g.giay) }))),
                  h("strong.mono", {}, `${so(g.token)} tok`)),
                h("div.bar-track", {}, h("div.bar-fill", { style: `width:${Math.max(4, Math.round((g.token / maxTokens) * 100))}%` })))))
              : h("p.empty-state", {}, t("monNoTraffic"))),

          h("section.card", {},
            h("div.row.row-between.mb-12", {},
              h("h2", {}, t("monBudgetTitle")),
              h("span.subtle", {}, t("monBudgetSub"))),
            d.ngan_sach.length
              ? h("div.bar-chart", {}, d.ngan_sach.map((k) => {
                const pct = Math.min(100, k.phan_tram);
                const cls = pct >= 90 ? ".err" : pct >= 75 ? ".warn" : "";
                return h("div.bar-row", {},
                  h("div.bar-head", {},
                    h("div", {}, h("strong", {}, k.ten), h("span.subtle", { style: "margin-left:8px" }, k.model.join(", "))),
                    h("span.mono", {}, `$${k.da_dung.toLocaleString(locale(), { maximumFractionDigits: 4 })} / $${so(k.toi_da)}`)),
                  h("div.progress" + cls, {}, h("i", { style: `width:${Math.max(2, pct)}%` })));
              }))
              : h("p.empty-state", {}, t("monNoBudget")))),

        d.muc_dung.length ? h("section.card.mt-16", {},
          h("h2.mb-12", {}, t("monPerfTitle")),
          h("div.table-wrap", {},
            h("table", {},
              h("thead", {}, h("tr", {},
                [[t("colApp"), 0], [t("colCalls"), 1], [t("colErrors"), 1], [t("colTokens"), 1], [t("colLatency"), 1]].map(([lbl, n]) => h("th" + (n ? ".num" : ""), {}, lbl)))),
              h("tbody", {}, d.muc_dung.map((g) => h("tr", {},
                h("td", {}, h("strong", {}, g.ten)),
                h("td.num", {}, so(g.goi)),
                h("td.num", {}, g.loi ? h("span.badge.err", {}, so(g.loi)) : h("span.subtle", {}, "0")),
                h("td.num", {}, so(g.token)),
                h("td.num", {}, `${so(g.giay)}s`))))))) : null,

        d.sao_luu ? h("p.subtle.mt-12", {}, t("monLastBackup"), h("code", {}, d.sao_luu)) : null);
    } catch (e) {
      if (con()) dat(content, alertBox("err", e.message));
    } finally {
      busy = false;
    }
  }

  updateAutoBtn();
  dat(cho,
    pageHead(t("monTitle"), t("monSub"),
      stamp,
      autoBtn,
      h("button.btn.btn-sm", { type: "button", onclick: refresh }, icon("refresh", 14), t("btnUpdateMetrics"))),
    content);

  await refresh();
  const timer = setInterval(() => {
    if (!con()) clearInterval(timer);
    else if (autoOn) refresh();
  }, 5000);
}

// ==========================================================================
// 7. ĐÁNH GIÁ & NGHIỆM THU / EVALUATIONS
// ==========================================================================
async function trangDanhGia(cho) {
  const ds = await api("danh-gia");
  let activeIdx = 0;
  let filterStatus = "all";
  const body = h("div");

  function renderReport() {
    if (!ds.length) {
      dat(body, h("div.card.empty-state", {},
        h("h2", {}, t("evalEmptyTitle")),
        h("p.muted.mt-8", {}, t("evalEmptySub1"), h("code", {}, "./lab.sh 8"), t("evalEmptySub2"))));
      return;
    }
    const b = ds[activeIdx];
    const pass = b.muc.filter((m) => m.dat).length;
    const fail = b.muc.length - pass;
    const pct = b.muc.length ? (pass / b.muc.length) * 100 : 0;
    const avgSec = b.muc.length ? (b.muc.reduce((s, m) => s + (parseFloat(m.giay) || 0), 0) / b.muc.length).toFixed(2) : "0";
    const rows = b.muc.filter((m) => filterStatus === "all" || (filterStatus === "pass" ? m.dat : !m.dat));

    dat(body,
      h("section.card.mb-16", {},
        h("div.row.row-between", { style: "gap:20px" },
          h("div.row", { style: "gap:20px" },
            svgDonut(pct, pct === 100 ? "var(--accent)" : pct >= 70 ? "var(--warn)" : "var(--danger)", t("evalRingSub")),
            h("div", {},
              h("div.badge.indigo.mb-12", { style: "margin-bottom:6px" }, b.ngay),
              h("h2", { style: "font-size:20px" }, t("evalSummary", { pass, tot: b.muc.length })),
              h("p.subtle.mt-8", {}, t("evalAvg", { avg: avgSec, tail: fail ? t("evalNeedReview", { n: fail }) : t("evalPerfect") })))),
          h("div.pills", {}, [
            ["all", t("evalAll", { n: b.muc.length })],
            ["pass", t("evalPass", { n: pass })],
            ["fail", t("evalFail", { n: fail })],
          ].map(([k, lbl]) => h("button.pill-btn" + (filterStatus === k ? ".active" : ""), {
            type: "button",
            onclick: () => { filterStatus = k; renderReport(); },
          }, lbl))))),

      h("section.card.table-wrap", { style: "padding:6px 0" },
        h("table", {},
          h("thead", {}, h("tr", {}, h("th", {}, t("colItem")), h("th", {}, t("colResult")), h("th.num", {}, t("colTime")), h("th", {}, t("colDetails")))),
          h("tbody", {}, rows.map((m) => h("tr", {},
            h("td", {}, h("strong", {}, m.ten)),
            h("td", {}, h("span.badge." + (m.dat ? "ok" : "err"), {}, m.dat ? t("badgePass") : t("badgeFail"))),
            h("td.num", {}, `${m.giay}s`),
            h("td.muted", { style: "font-size:13px" }, m.chi_tiet)))))));
  }

  const selector = ds.length > 1
    ? h("select", {
      style: "width:auto",
      "aria-label": "Report",
      onchange: (e) => { activeIdx = +e.target.value; renderReport(); },
    }, ds.map((b, i) => h("option", { value: i }, `${b.ngay} (${b.muc.filter((m) => m.dat).length}/${b.muc.length})`)))
    : null;

  dat(cho, pageHead(t("evalTitle"), t("evalSub"), selector), body);
  renderReport();
}

// ==========================================================================
// 8. NGƯỜI DÙNG & PHÂN QUYỀN (RBAC — ADMIN ONLY)
// ==========================================================================
function roleLabel(r) {
  if (r === "admin") return t("roleAdmin");
  if (r === "operator") return t("roleOperator");
  return t("roleViewer");
}

function roleBadgeClass(r) {
  if (r === "admin") return "indigo";
  if (r === "operator") return "cyan";
  return "";
}

async function trangNguoiDung(cho, con) {
  const res = await api("users");
  const reload = () => con() && trangNguoiDung(cho, con).catch((e) => bao(e.message));

  function openUserModal(existing) {
    const isNew = !existing;
    const errBox = h("div");
    const uInp = h("input", { type: "text", value: existing?.username || "", disabled: !isNew, placeholder: "nguyen.van.a" });
    const nameInp = h("input", { type: "text", value: existing?.ten || "", placeholder: "Nguyễn Văn A" });
    const roleSel = h("select", { disabled: !!existing?.root }, [
      ["admin", `${t("roleAdmin")} (admin)`],
      ["operator", `${t("roleOperator")} (operator)`],
      ["viewer", `${t("roleViewer")} (viewer)`],
    ].map(([v, lbl]) => h("option", { value: v, selected: (existing?.role || "viewer") === v }, lbl)));
    const pwInp = h("input", { type: "password", placeholder: isNew ? t("userPassNew") : t("userPassOpt") });
    const activeChk = h("input", { type: "checkbox", checked: existing ? existing.active : true, disabled: !!existing?.root });
    const saveBtn = h("button.btn.btn-primary", { type: "submit" }, icon("check", 14), t("btnSave"));

    let closeFn;
    const form = h("form", {
      onsubmit: async (e) => {
        e.preventDefault();
        errBox.replaceChildren();
        saveBtn.disabled = true;
        try {
          if (isNew) {
            await api("users", { username: uInp.value.trim(), ten: nameInp.value.trim(), role: roleSel.value, password: pwInp.value });
            bao(t("userCreated", { u: uInp.value.trim() }));
          } else {
            await api("users/cap-nhat", { username: existing.username, ten: nameInp.value.trim(), role: roleSel.value, active: activeChk.checked, password: pwInp.value });
            bao(t("userUpdated", { u: existing.username }));
          }
          closeFn();
          reload();
        } catch (err) {
          dat(errBox, alertBox("err", err.message));
          saveBtn.disabled = false;
        }
      },
    },
      errBox,
      h("div.form-grid-2", {},
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("colUser"))), uInp),
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("colName"))), nameInp)),
      h("div.form-grid-2", {},
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("colRole"))), roleSel),
        h("div.field", {}, h("div.field-head", {}, h("span", {}, t("loginPass"))), pwInp)),
      !isNew ? h("label.check-row.mb-16", {}, activeChk, h("span", {}, t("userActiveLbl"))) : null,
      h("div.row", { style: "justify-content:flex-end" },
        h("button.btn", { type: "button", onclick: () => closeFn() }, t("cancel")),
        saveBtn));

    closeFn = openModal({
      title: isNew ? t("userNewTitle") : t("userEditTitle", { u: existing.username }),
      body: form,
      wide: true,
      hideFooter: true,
    });
  }

  function confirmDelUser(u) {
    openModal({
      title: t("userDelTitle", { u: u.username }),
      body: h("p", {}, t("userDelBody")),
      confirmText: t("diffDel"),
      cancelText: t("cancel"),
      primaryClass: "btn-danger",
      onConfirm: async () => {
        try {
          await api("users/xoa", { username: u.username });
          bao(t("userDelDone", { u: u.username }));
          reload();
        } catch (e) { bao(e.message); }
      },
    });
  }

  dat(cho,
    pageHead(t("usersTitle"), t("usersSub"),
      h("button.btn.btn-primary", { type: "button", onclick: () => openUserModal(null) }, icon("plus", 14), t("btnAddUser"))),

    // Role Matrix Overview
    h("div.kpi-grid", { style: "grid-template-columns:repeat(3,minmax(0,1fr))" },
      h("div.card", {}, h("div.row.row-between.mb-12", {}, h("strong", {}, t("roleAdmin")), h("span.badge.indigo", {}, "admin")), h("p.subtle", {}, t("roleAdminDesc"))),
      h("div.card", {}, h("div.row.row-between.mb-12", {}, h("strong", {}, t("roleOperator")), h("span.badge.cyan", {}, "operator")), h("p.subtle", {}, t("roleOpDesc"))),
      h("div.card", {}, h("div.row.row-between.mb-12", {}, h("strong", {}, t("roleViewer")), h("span.badge", {}, "viewer")), h("p.subtle", {}, t("roleViewDesc")))),

    // Users Table
    h("section.card.table-wrap", { style: "padding:6px 0" },
      h("table", {},
        h("thead", {}, h("tr", {},
          [t("colUser"), t("colName"), t("colRole"), t("colActive"), t("colCreated"), ""].map((lbl) => h("th", {}, lbl)))),
        h("tbody", {}, (res.users || []).map((u) => h("tr", {},
          h("td", {}, h("strong.mono", {}, u.username), " ", u.root && h("span.badge.ok", {}, t("badgeRootAdmin"))),
          h("td", {}, u.ten),
          h("td", {}, h("span.badge." + roleBadgeClass(u.role), {}, roleLabel(u.role))),
          h("td", {}, h("span.badge." + (u.active ? "ok" : "err"), {}, u.active ? t("stActive") : t("stLocked"))),
          h("td.subtle", {}, u.ngay_tao || "—"),
          h("td", {}, h("div.row", { style: "justify-content:flex-end;gap:6px" },
            h("button.btn.btn-xs", { type: "button", onclick: () => openUserModal(u) }, icon("edit", 12), t("btnEdit")),
            !u.root && u.username !== authUser?.username
              ? h("button.btn.btn-xs.btn-danger", { type: "button", onclick: () => confirmDelUser(u) }, icon("trash", 12))
              : null))))))));
}

// ---------- Auth Session (Login / Logout / RBAC) ----------
let authUser = null; // { username, ten, role, quyen, root }
let authRequired = true;
let denInterval = null;

function hasPerm(perm) {
  if (!authUser) return false;
  return authUser.role === "admin" || (authUser.quyen || []).includes(perm);
}

function openChangePasswordModal() {
  const errBox = h("div");
  const oldInp = h("input", { type: "password", autocomplete: "current-password" });
  const newInp = h("input", { type: "password", autocomplete: "new-password" });
  const saveBtn = h("button.btn.btn-primary", { type: "submit" }, icon("check", 14), t("btnSave"));
  let closeFn;
  const form = h("form", {
    onsubmit: async (e) => {
      e.preventDefault();
      errBox.replaceChildren();
      saveBtn.disabled = true;
      try {
        await api("auth/doi-mat-khau", { mat_khau_cu: oldInp.value, mat_khau_moi: newInp.value });
        bao(t("pwSaved"));
        closeFn();
      } catch (err) {
        dat(errBox, alertBox("err", err.message));
        saveBtn.disabled = false;
      }
    },
  },
    errBox,
    h("div.field", {}, h("div.field-head", {}, h("span", {}, t("pwOld"))), oldInp),
    h("div.field", {}, h("div.field-head", {}, h("span", {}, t("pwNew"))), newInp),
    h("div.row", { style: "justify-content:flex-end" },
      h("button.btn", { type: "button", onclick: () => closeFn() }, t("cancel")),
      saveBtn));
  closeFn = openModal({ title: t("btnChangePw"), body: form, hideFooter: true });
}

function renderUserBar() {
  const bar = $("#user-bar");
  if (!bar) return;
  if (!authUser) { bar.hidden = true; return; }
  bar.hidden = false;
  dat(bar,
    h("div.user-avatar", {}, (authUser.username || "U").slice(0, 2).toUpperCase()),
    h("div.user-info", {},
      h("div.user-name", {}, authUser.ten || authUser.username),
      h("div.user-role", {}, `${authUser.username} · ${roleLabel(authUser.role)}`)),
    authRequired ? h("div.row", { style: "gap:4px;flex-wrap:nowrap" },
      h("button.logout-btn", { type: "button", title: t("btnChangePw"), "aria-label": t("btnChangePw"), onclick: openChangePasswordModal }, icon("key", 14)),
      h("button.logout-btn", { type: "button", title: t("logoutBtn"), "aria-label": t("logoutBtn"), onclick: dangXuat }, icon("logout", 14))) : null);
}

async function dangXuat() {
  try { await api("auth/logout", {}); } catch {}
  hienManHinhDangNhap();
  bao(t("logoutDone"));
}

function hienManHinhDangNhap(loiText = "") {
  authUser = null;
  if (denInterval) { clearInterval(denInterval); denInterval = null; }
  $("#app-shell").hidden = true;
  $("#login-root").hidden = false;
  renderLoginScreen(loiText);
}

function renderLoginScreen(loiText = "") {
  const root = $("#login-root");
  document.title = t("loginTitle");
  const errBox = h("div", {}, loiText ? alertBox("err", loiText) : null);
  const uInp = h("input", { type: "text", autocomplete: "username", value: "admin", placeholder: t("loginUserPh") });
  const pInp = h("input", { type: "password", autocomplete: "current-password", placeholder: t("loginPassPh") });
  let showPw = false;
  const eyeBtn = h("button.login-eye", {
    type: "button",
    onclick: () => {
      showPw = !showPw;
      pInp.type = showPw ? "text" : "password";
      dat(eyeBtn, icon(showPw ? "eyeOff" : "eye", 16));
    },
  }, icon("eye", 16));
  const submitBtn = h("button.btn.login-submit", { type: "submit" }, t("loginBtn"));

  const card = h("div.login-card", {},
    h("div.login-logo-box", {},
      h("img.logo-dark", { src: "/web/noventiq-logo-dark.svg", alt: "Noventiq" }),
      h("img.logo-light", { src: "/web/noventiq-logo.svg", alt: "Noventiq" })),
    h("div.login-head", {},
      h("h1", {}, t("loginTitle")),
      h("p.subtle", {}, t("loginSub"))),
    errBox,
    h("form", {
      onsubmit: async (e) => {
        e.preventDefault();
        errBox.replaceChildren();
        submitBtn.disabled = true;
        submitBtn.textContent = t("loginBusy");
        try {
          const r = await api("auth/login", { username: uInp.value.trim(), password: pInp.value });
          vaoUngDung(r.user);
        } catch (err) {
          dat(errBox, alertBox("err", err.message));
          card.classList.remove("shake");
          void card.offsetWidth;
          card.classList.add("shake");
          submitBtn.disabled = false;
          submitBtn.textContent = t("loginBtn");
          pInp.select();
        }
      },
    },
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("loginUser"))), uInp),
      h("div.field", {}, h("div.field-head", {}, h("span", {}, t("loginPass"))), h("div.login-pw-wrap", {}, pInp, eyeBtn)),
      submitBtn),
    h("p.subtle.mt-12", { style: "text-align:center" }, t("loginHint")),
    h("div.login-foot", {},
      h("div.lang-switch", {}, [["vi", "VI"], ["en", "EN"]].map(([c, lbl]) =>
        h("button.lang-btn" + (lang === c ? ".active" : ""), { type: "button", onclick: () => setLang(c) }, lbl))),
      h("button.foot-btn", {
        type: "button",
        style: "padding:5px 10px",
        onclick: () => { applyTheme(currentTheme() === "light" ? "dark" : "light"); renderLoginScreen(); },
      }, icon(currentTheme() === "light" ? "moon" : "sun", 14), currentTheme() === "light" ? t("themeDark") : t("themeLight"))));

  dat(root, card);
  pInp.focus();
}

function vaoUngDung(user) {
  authUser = user;
  $("#login-root").hidden = true;
  $("#app-shell").hidden = false;
  renderUserBar();
  chuyen();
  den();
  if (denInterval) clearInterval(denInterval);
  denInterval = setInterval(den, 30000);
}

// ---------- Bootstrap ----------
applyTheme(localStorage.getItem("dts-theme") || "dark");
applyShellI18n();

$("#theme-btn").addEventListener("click", () => applyTheme(currentTheme() === "light" ? "dark" : "light"));
$("#demo-btn").addEventListener("click", () => setDemoMode(!demoMode));
$("#demo-pill").addEventListener("click", () => setDemoMode(false));
$("#cmd-btn").addEventListener("click", openCommandPalette);
$("#menu-btn").addEventListener("click", () => $("#sidebar").classList.toggle("open"));

addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && authUser) {
    e.preventDefault();
    openCommandPalette();
  }
});
addEventListener("hashchange", () => { if (authUser) { chuyen(); $("#trang").focus(); } });

(async () => {
  try {
    const me = await api("auth/me");
    authRequired = !!me.bat_buoc;
    if (me.da_dang_nhap) vaoUngDung(me.user);
    else hienManHinhDangNhap();
  } catch {
    hienManHinhDangNhap(t("errLostServer"));
  }
})();
