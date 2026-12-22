#!/usr/bin/env node
// Sinh + chấm bộ dữ liệu code tiếng Việt (bản thuần Việt). Không mạng, không thư viện ngoài.
//   node xay.js --trinh-dich <thư mục kho ngon-ngu-trung-lap> [--hat 1] [--so-bai 30000] [--sua-loi 8000]
//               [--ra <thư mục ra>] [--thoi-gian 2000] [--luong 4]
// Máy chấm: chính trình dịch (cau.js) dịch bài ra byte WebAssembly, chạy trong luồng riêng (worker) có hạn giờ,
// bài chỉ được nhận khi chạy ra đúng y đầu ra mong đợi (tính độc lập bằng JS trong dang.js).
// Mô-đun WebAssembly chỉ được nối các hàm in/nhập của trình dịch: không đọc tệp, không mạng.
"use strict";
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads");
const path = require("path");

if (!isMainThread) {                       // ---------- luồng chạy bài ----------
  const { chạy, lỗiChạy } = require(path.join(workerData.trìnhDịch, "ghep.js"));
  const { TÊN_CHẠY_THẲNG } = require(path.join(workerData.trìnhDịch, "cau.js"));
  const TRẦN = 65536;
  parentPort.on("message", ({ id, byte, nhap }) => {
    let ra = "";
    try {
      const f = chạy(byte, c => { ra += c; if (ra.length > TRẦN) throw new Error("đầu ra quá dài"); }, nhap || "")[TÊN_CHẠY_THẲNG];
      if (!f) throw new Error("bài không có lệnh chạy thẳng");
      try { f(); } catch (e) { throw new Error("khi chạy: " + lỗiChạy(e)); }
      parentPort.postMessage({ id, ra });
    } catch (e) { parentPort.postMessage({ id, ra, lỗi: String(e && e.message || e) }); }
  });
  return;
}

// ---------- luồng chính ----------
const fs = require("fs"), crypto = require("crypto"), { execFileSync } = require("child_process");
const { DẠNG, GIỮ_RIÊNG, HỎNG, bộNgẫuNhiên } = require("./dang.js");
const đối = process.argv.slice(2);
const lấy = (t, mặc) => { const k = đối.indexOf(t); return k < 0 ? mặc : đối[k + 1]; };
const TRÌNH_DỊCH = path.resolve(lấy("--trinh-dich", ""));
if (!fs.existsSync(path.join(TRÌNH_DỊCH, "cau.js"))) { console.error("Cần --trinh-dich trỏ tới thư mục kho ngon-ngu-trung-lap (nhánh thuan-viet)"); process.exit(1); }
const HẠT = +lấy("--hat", 1), SỐ_BÀI = +lấy("--so-bai", 30000), SỐ_SỬA = +lấy("--sua-loi", Math.round(SỐ_BÀI / 4));
const RA = path.resolve(lấy("--ra", path.join(__dirname, "..", "ra"))), HẠN = +lấy("--thoi-gian", 2000), LUỒNG = +lấy("--luong", 4);
const { biênDịch, TÊN_CHẠY_THẲNG } = require(path.join(TRÌNH_DỊCH, "cau.js"));
const gói = JSON.parse(fs.readFileSync(path.join(TRÌNH_DỊCH, "goi", "vi.json"), "utf8"));
const thưViện = t => fs.readFileSync(path.join(TRÌNH_DỊCH, "thu-vien", `${t}.vi.cau`), "utf8");
const băm = s => crypto.createHash("sha256").update(s).digest("hex");
const hạtCon = (...x) => parseInt(băm(x.join("|")).slice(0, 8), 16);

// Dịch: trả { byte } hoặc { lỗi } (lời báo của trình dịch, y như chay.js in sau "Lỗi:")
function dịch(ma, kem = []) {
  try {
    const { byte, chặnGọiNgoài } = biênDịch([ma, ...kem.map(thưViện)].join("\n"), gói);
    if (!WebAssembly.validate(byte)) return { lỗi: "Dãy byte không phải mô-đun WebAssembly hợp lệ" };
    if (chặnGọiNgoài && chặnGọiNgoài[TÊN_CHẠY_THẲNG]) return { lỗi: chặnGọiNgoài[TÊN_CHẠY_THẲNG] };
    return { byte };
  } catch (e) { return { lỗi: String(e && e.message || e) }; }
}

// Hồ luồng chạy bài có hạn giờ: quá hạn thì giết luồng, dựng luồng mới
function tạoHồ() {
  const chờ = [], rảnh = [];
  const mới = () => { const w = new Worker(__filename, { workerData: { trìnhDịch: TRÌNH_DỊCH }, resourceLimits: { maxOldGenerationSizeMb: 256 } });
    w.on("message", m => { const v = w.việc; w.việc = null; clearTimeout(w.giờ); v.xong(m); kế(w); });
    w.on("error", e => { const v = w.việc; if (v) { w.việc = null; clearTimeout(w.giờ); v.xong({ lỗi: "luồng chạy hỏng: " + e.message }); } });
    return w; };
  const kế = w => { const v = chờ.shift(); if (!v) { rảnh.push(w); return; }
    w.việc = v; w.giờ = setTimeout(() => { w.việc = null; w.terminate(); v.xong({ lỗi: "quá hạn giờ", quáGiờ: true }); kế(mới()); }, HẠN);
    w.postMessage({ id: 0, byte: v.byte, nhap: v.nhap }); };
  for (let i = 0; i < LUỒNG; i++) rảnh.push(mới());
  return {
    chạy: (byte, nhap) => new Promise(xong => { chờ.push({ byte, nhap, xong }); const w = rảnh.pop(); if (w) kế(w); }),
    đóng: () => Promise.all(rảnh.map(w => w.terminate())),
  };
}

(async () => {
  const hồ = tạoHồ(), tênDạng = Object.keys(DẠNG), r = bộNgẫuNhiên(HẠT);
  const thốngKê = {}, loại = { trùng: 0, khôngDịch: 0, lỗiChạy: 0, quáGiờ: 0, sai: 0, dạngHỏng: 0 }, ghiLệch = [];
  const tk = d => (thốngKê[d] ||= { đạt: 0, loại: 0, sửaLỗi: 0 });
  const đã = new Set(), đạt = [];
  // 1. Sinh và chấm bài viết mã
  for (let i = 0; i < SỐ_BÀI; i++) {
    const d = tênDạng[Math.floor(r() * tênDạng.length)], hạt = hạtCon(HẠT, "bai", i);
    let b; try { b = DẠNG[d].f(bộNgẫuNhiên(hạt)); } catch (e) { loại.dạngHỏng++; continue; }
    b.nhap ||= ""; b.kem ||= [];
    const khóa = băm(b.ma + "\0" + b.nhap); if (đã.has(khóa)) { loại.trùng++; continue; } đã.add(khóa);
    const x = dịch(b.ma, b.kem);
    if (x.lỗi) { loại.khôngDịch++; tk(d).loại++; if (ghiLệch.length < 40) ghiLệch.push({ dang: d, ly_do: "không dịch", loi: x.lỗi, ma: b.ma }); continue; }
    const k = await hồ.chạy(x.byte, b.nhap);
    if (k.lỗi) { loại[k.quáGiờ ? "quáGiờ" : "lỗiChạy"]++; tk(d).loại++; if (ghiLệch.length < 40) ghiLệch.push({ dang: d, ly_do: "lỗi chạy", loi: k.lỗi, ma: b.ma }); continue; }
    if (k.ra !== b.ra) { loại.sai++; tk(d).loại++; if (ghiLệch.length < 40) ghiLệch.push({ dang: d, ly_do: "lệch đầu ra", mong: b.ra, ra: k.ra, ma: b.ma, nhap: b.nhap }); continue; }
    tk(d).đạt++;
    đạt.push({ id: `tv-${HẠT}-${i}`, loai: "viet_ma", dang: d, nhom: DẠNG[d].nhóm, de: b.de, ma: b.ma, nhap: b.nhap, ra: b.ra, kem: b.kem, hat: hạt });
  }
  // 2. Bài sửa lỗi: làm hỏng bài đạt, bắt buộc trình dịch (hoặc lúc chạy) báo lỗi
  const sửa = [], cách = Object.keys(HỎNG), loạiSửa = { khôngHỏng: 0, trùng: 0 };
  for (let j = 0, thử = 0; sửa.length < SỐ_SỬA && thử < SỐ_SỬA * 6 && đạt.length; thử++) {
    const rr = bộNgẫuNhiên(hạtCon(HẠT, "sua", thử)), c = rr.chọn(cách); let gốc, h = null;
    for (let t = 0; t < 8 && !h; t++) { gốc = rr.chọn(đạt); h = HỎNG[c](gốc.ma, rr); }
    if (!h || h.ma === gốc.ma) continue;
    const khóa = băm("sua\0" + h.ma + "\0" + gốc.nhap); if (đã.has(khóa)) { loạiSửa.trùng++; continue; } đã.add(khóa);
    let lỗi = dịch(h.ma, gốc.kem).lỗi, lúc = "dịch";
    if (!lỗi) { const x = dịch(h.ma, gốc.kem); const k = await hồ.chạy(x.byte, gốc.nhap); if (k.lỗi && !k.quáGiờ) { lỗi = k.lỗi; lúc = "chạy"; } }
    if (!lỗi) { loạiSửa.khôngHỏng++; continue; }
    tk(gốc.dang).sửaLỗi++;
    sửa.push({ id: `sl-${HẠT}-${j++}`, loai: "sua_loi", dang: gốc.dang, nhom: gốc.nhom, cach_hong: c, de: gốc.de, ma_sai: h.ma, loi: lỗi, luc: lúc, goi_y: h.goiY, ma: gốc.ma, nhap: gốc.nhap, ra: gốc.ra, kem: gốc.kem, goc: gốc.id });
  }
  await hồ.đóng();
  // 3. Chia tập: dạng giữ riêng chỉ vào kiem-giu-rieng; còn lại ~4% vào kiem (theo băm id, cố định)
  const tập = { hoc: [], kiem: [], "kiem-giu-rieng": [] };
  for (const b of [...đạt, ...sửa]) {
    if (GIỮ_RIÊNG.has(b.dang)) tập["kiem-giu-rieng"].push(b);
    else (parseInt(băm(b.goc || b.id).slice(0, 4), 16) % 100 < 4 ? tập.kiem : tập.hoc).push(b);
  }
  fs.mkdirSync(RA, { recursive: true });
  for (const [t, ds] of Object.entries(tập)) fs.writeFileSync(path.join(RA, `${t}.jsonl`), ds.map(b => JSON.stringify(b)).join("\n") + "\n");
  let commit = null; try { commit = execFileSync("git", ["-C", TRÌNH_DỊCH, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(); } catch {}
  const báoCáo = {
    hat: HẠT, so_bai_sinh: SỐ_BÀI, so_sua_loi_muon: SỐ_SỬA, trinh_dich_commit: commit,
    trinh_dich_sha256: Object.fromEntries(["cau.js", "ghep.js", "goi/vi.json", "thu-vien/so-hoc.vi.cau", "thu-vien/mang.vi.cau"].map(f => [f, băm(fs.readFileSync(path.join(TRÌNH_DỊCH, f)))])),
    viet_ma_dat: đạt.length, sua_loi: sửa.length, loai_bo: loại, loai_sua: loạiSửa, tap: Object.fromEntries(Object.entries(tập).map(([t, d]) => [t, d.length])),
    dang_giu_rieng: [...GIỮ_RIÊNG], theo_dang: thốngKê, mau_lech: ghiLệch,
  };
  fs.writeFileSync(path.join(RA, "bao-cao.json"), JSON.stringify(báoCáo, null, 1));
  console.log(JSON.stringify({ viet_ma_dat: đạt.length, sua_loi: sửa.length, loai_bo: loại, loai_sua: loạiSửa, tap: báoCáo.tap }));
})().catch(e => { console.error(e); process.exit(1); });
