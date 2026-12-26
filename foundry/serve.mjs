// Máy chủ model: nạp model chat và model embedding bằng Foundry Local,
// rồi mở API kiểu OpenAI tại http://127.0.0.1:5273/v1
import { writeFileSync } from "node:fs";
import { FoundryLocalManager } from "foundry-local-sdk";
import { taoQuanLy } from "./quan-ly.mjs";

const CHAT = process.env.CHAT_MODEL ?? "qwen3.5-9b";
const EMBED = process.env.EMBED_MODEL ?? "qwen3-embedding-0.6b";
const URL_ = process.env.FOUNDRY_URL ?? "http://127.0.0.1:5273";

const manager = FoundryLocalManager.create({ appName: "dts-ai-lab", webServiceUrls: URL_ });
const models = [];

async function nap(alias) {
  const model = await manager.catalog.getModel(alias);
  if (!model.isCached) {
    console.log(`Đang tải ${model.id} ...`);
    let moc = -10;
    await model.download((p) => {
      if (p >= moc + 10) { moc = p; console.log(`  ${alias}: ${p.toFixed(0)}%`); }
    });
  }
  await model.load();
  models.push(model);
  console.log(`Đã nạp ${model.id}`);
  return model.id;
}

// Ghi id model ra file cho lab.sh đọc, vì gateway cần đúng id
async function ghiModel(chatId, embedId) {
  let tatSuyNghi = false;
  if (chatId) {
    // Qwen 3.5 có phần suy nghĩ dài. Thử tắt; model nào không cho tắt thì giữ mặc định.
    const thu = await fetch(`${manager.urls[0].replace(/\/$/, "")}/v1/chat/completions`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: chatId, max_tokens: 8, messages: [{ role: "user", content: "Chào" }],
                             chat_template_kwargs: { enable_thinking: false } }),
    });
    await thu.text();
    tatSuyNghi = thu.ok;
    console.log("Tắt suy nghĩ:", thu.ok ? "được" : `không được (HTTP ${thu.status})`);
  }
  writeFileSync(new URL("../.models", import.meta.url), `CHAT_ID=${chatId}\nEMBED_ID=${embedId}\nTAT_SUY_NGHI=${tatSuyNghi ? 1 : 0}\n`);
}

let dangTat = false;
async function tat() {
  if (dangTat) return;
  dangTat = true;
  try { if (manager.isWebServiceRunning) manager.stopWebService(); } catch {}
  for (const m of models) { try { await m.unload(); } catch {} }
  manager.dispose();
  process.exit(0);
}
process.on("SIGINT", tat);
process.on("SIGTERM", tat);

try {
  await manager.downloadAndRegisterEps();
  for (const ep of manager.discoverEps()) console.log(ep.name, ep.isRegistered ? "OK" : "LỖI");
  // CHAT_MODEL=khong: model chat nằm ở LM Studio, Foundry Local chỉ lo embedding
  const chatId = CHAT === "khong" ? "" : await nap(CHAT);
  const embedId = await nap(EMBED);
  manager.startWebService();
  let dangChat = chatId;
  await ghiModel(dangChat, embedId);

  // Đổi model chat từ giao diện web: gỡ model cũ trước để đủ RAM, không nạp được thì quay lại model cũ
  async function doiModelChat(moi) {
    const cu = models.find((m) => m.id === dangChat);
    if (moi.id === dangChat) return;
    if (cu) await cu.unload();
    try { await moi.load(); } catch (e) { if (cu) await cu.load(); throw e; }
    models.splice(cu ? models.indexOf(cu) : 0, cu ? 1 : 0, moi);
    dangChat = moi.id;
    await ghiModel(dangChat, embedId);
    writeFileSync(new URL("../.chat-model", import.meta.url), moi.alias + "\n");
  }
  const quanLy = taoQuanLy(manager, { doiModelChat, dangDung: () => [dangChat, embedId].filter(Boolean) });
  quanLy.on("error", (e) => console.log("Cổng quản lý model không mở được:", e.message));
  quanLy.listen(Number(process.env.CONG_QUAN_LY ?? 5280), "127.0.0.1");
  console.log("SẴN SÀNG", manager.urls[0]);
  setInterval(() => {}, 1 << 30);
} catch (e) {
  console.error("LỖI:", e.message);
  await tat();
}
