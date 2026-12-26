// Cổng quản lý model cho giao diện web (Lab 16). Chỉ mở trong máy này.
import { createServer } from "node:http";

const thongTin = async (m, tai) => {
  const i = m.info;
  return {
    id: m.id, alias: m.alias, ten: i.displayName ?? m.alias, hang: i.publisher ?? "", giayPhep: i.license ?? "",
    viec: i.task ?? "", mb: i.fileSizeMb ?? null, nguCanh: m.contextLength, congCu: m.supportsToolCalling === true,
    thietBi: i.runtime?.deviceType ?? i.deviceType ?? "", daTai: m.isCached, dangNap: m.isCached && await m.isLoaded(), tai: tai.get(m.id) ?? null,
  };
};

export function taoQuanLy(manager, { doiModelChat, dangDung }) {
  const tai = new Map(); // id model -> { phanTram } hoặc { loi }
  let ban = null;        // mỗi lúc chỉ nạp, gỡ hoặc đổi một model, tránh tràn RAM

  const motViec = async (ten, viec) => {
    if (ban) throw Object.assign(new Error(`Đang ${ban}, đợi xong rồi thử lại`), { ma: 409 });
    ban = ten;
    try { return await viec(); } finally { ban = null; }
  };

  const viec = {
    async tai(m) {
      if (m.isCached || (tai.get(m.id) && !tai.get(m.id).loi)) return;
      tai.set(m.id, { phanTram: 0 });
      m.download((p) => tai.set(m.id, { phanTram: Math.round(p) }))
        .then(() => tai.delete(m.id), (e) => tai.set(m.id, { loi: e.message }));
    },
    nap: (m) => motViec(`nạp ${m.alias}`, () => m.load()),
    go: (m) => {
      if (dangDung().includes(m.id)) throw Object.assign(new Error("Model này đang phục vụ DTS, hãy đổi model khác trước"), { ma: 409 });
      return motViec(`gỡ ${m.alias}`, () => m.unload());
    },
    "dung-cho-dts": (m) => {
      if (!m.isCached) throw Object.assign(new Error("Phải tải model về trước"), { ma: 409 });
      if (m.supportsToolCalling !== true) throw Object.assign(new Error("Model này không gọi được công cụ nên agent sẽ không chạy"), { ma: 409 });
      return motViec(`đổi sang ${m.alias}`, () => doiModelChat(m));
    },
  };

  return createServer(async (req, res) => {
    const tra = (ma, d) => { res.writeHead(ma, { "content-type": "application/json" }); res.end(JSON.stringify(d)); };
    try {
      // Chặn trang web lạ gọi vào cổng này qua trình duyệt
      if (!/^(127\.0\.0\.1|localhost):\d+$/.test(req.headers.host ?? "") || req.headers.origin) return tra(403, { loi: "Không được phép" });
      const [, goc, id, lenh] = new URL(req.url, "http://x").pathname.split("/").map(decodeURIComponent);
      if (goc !== "models") return tra(404, { loi: "Không có đường dẫn này" });
      if (req.method === "GET") {
        const ds = [];
        for (const m of await manager.catalog.getModels()) if (!m.info.isTestModel) ds.push(await thongTin(m, tai));
        return tra(200, { models: ds, dangDung: dangDung(), ban });
      }
      if (req.method !== "POST" || !Object.hasOwn(viec, lenh ?? "")) return tra(404, { loi: "Không có lệnh này" });
      const m = (await manager.catalog.getModels()).find((x) => x.id === id);
      if (!m) return tra(404, { loi: "Không thấy model" });
      await viec[lenh](m);
      tra(200, { ok: true });
    } catch (e) { tra(e.ma ?? 500, { loi: e.message }); }
  });
}
