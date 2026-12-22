#!/usr/bin/env node
// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Chạy một bài viết bằng bất kỳ gói nào. Gói tự nhận ra từ chữ đầu tiên (hàm / fn / 関数 / 함수 / fonction ...).
//   node chay.js <tệp> [tên_hàm số...]       chạy một hàm
//   echo "3 5" | node chay.js <tệp> tên_hàm   số cho nhập() lấy từ đầu vào chuẩn (gõ phím hoặc dẫn ống), cần tới đâu đọc tới đó
//   node chay.js <tệp>                        bài có lệnh viết thẳng ngoài hàm: chạy từ trên xuống;
//                                             bài chỉ có hàm: in lệnh tầng 3, danh sách hàm và mã máy (hex)
//   node chay.js <tệp> --may                  chỉ in mã máy: hex và bit
//   node chay.js <tệp> --doc en               in lệnh tầng 3 bằng gói khác (đọc ngược từ byte)
//   node chay.js <tệp> --doc @                in bằng tên trung lập: chỉ có số lệnh, không thuộc tiếng nào
//   node chay.js <tệp> --ra bai.wasm          ghi byte ra tệp .wasm
//   node chay.js <tệp> --dong-goi bai.wasm    đóng gói: tệp .wasm chạy thẳng bằng máy chạy WASI (wasmtime bai.wasm), không cần chay.js
//   node chay.js <tệp> --kem thu-vien/mang.vi.cau   ghép thêm thư viện vào sau bài (được kèm nhiều lần)
// Loại tệp:  .cau = câu (tầng 1)   .wasm = byte   .hex / .bit = mã máy viết bằng chữ số   còn lại = lệnh chữ (tầng 3)
// Mã máy đưa vào thì được đọc ngược ra chữ (mặc định gói vi, đổi bằng --doc).
const fs = require("fs");
const { StringDecoder } = require("string_decoder");
// Đọc đầu vào chuẩn từng khúc, chỉ khi bài gọi nhập(). Bài không nhập thì không đọc, không chờ.
function khúcĐầuVào() {
  const giải = new StringDecoder("utf8"), đệm = Buffer.alloc(65536); let hết = false;
  return () => {
    if (hết) return null;
    for (;;) {
      let n;
      try { n = fs.readSync(0, đệm, 0, đệm.length, null); }
      catch (e) {
        if (e.code === "EAGAIN") { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20); continue; }
        if (e.code === "EOF") n = 0; else throw e;
      }
      if (n === 0) { hết = true; return giải.end() || null; }
      const k = giải.write(đệm.subarray(0, n)); if (k) return k;
    }
  };
}
const { đốiSố, viếtGiáTrị, SỐ_THỰC, lỗiChạy, ghép, nạpGói, góiCóSẵn, đọcNgược, đọcMãMáy, tháo, hex, bit, chạy, chuẩn, tra } = require("./ghep.js");
const { biênDịch, TÊN_CHẠY_THẲNG } = require("./cau.js");
const lấyGói = g => g === "@" ? {} : nạpGói(g);       // "@" = không gói nào, mọi nghĩa hiện bằng số lệnh

const đối = process.argv.slice(2);
const CÁCH_DÙNG = `Cách dùng: node chay.js <tệp> [tên_hàm số...] [--may] [--doc gói|@] [--ra bai.wasm] [--dong-goi bai.wasm]
  node chay.js bai.vi.cau              bài có lệnh viết thẳng ngoài hàm: chạy từ trên xuống
  node chay.js bai.vi.cau chính        chạy hàm chính (số đưa vào hàm viết tiếp sau tên hàm)
  node chay.js bai.vi.cau              bài chỉ có hàm: in lệnh tầng 3, danh sách hàm và mã máy
  --may                                chỉ in mã máy (hex và bit)
  --doc en                             in lệnh tầng 3 bằng gói khác (cả với bài chạy thẳng); --doc @ in bằng số lệnh
  --ra bai.wasm                        ghi mã máy ra tệp
  --dong-goi bai.wasm                  đóng gói phần viết thẳng của bài thành tệp chạy ngay: wasmtime bai.wasm
  --kem thu-vien/so-hoc.vi.cau         ghép thêm thư viện vào sau bài (viết --kem nhiều lần để kèm nhiều tệp)`;
const báo = lời => { console.error("Lỗi:", lời); process.exit(1); };
const cờ = tên => { const k = đối.indexOf(tên); if (k < 0) return null; const v = đối[k + 1]; if (v === undefined || v.startsWith("--")) báo(`sau ${tên} cần viết thêm một chữ\n${CÁCH_DÙNG}`); đối.splice(k, 2); return v; };
const cờĐơn = tên => { const k = đối.indexOf(tên); if (k < 0) return false; đối.splice(k, 1); return true; };
const góiĐọc = cờ("--doc"), tệpRa = cờ("--ra"), tệpGói = cờ("--dong-goi"), chỉMãMáy = cờĐơn("--may");
const kèm = []; for (let k; (k = cờ("--kem")) !== null;) kèm.push(k);   // tệp thư viện ghép thêm vào sau bài
const cờLạ = đối.find(d => d.startsWith("--"));
if (cờLạ) báo(`không biết tùy chọn "${cờLạ}"\n${CÁCH_DÙNG}`);
const [tệp, tênHàm, ...số] = đối;
if (!tệp) { console.log(CÁCH_DÙNG); process.exit(1); }
// Lỗi đọc ghi tệp của Node đổi ra lời thường (không để lọt "ENOENT: no such file or directory")
const LỜI_TỆP = { ENOENT: "không có tệp hay thư mục này", EISDIR: "đây là thư mục, không phải tệp", ENOTDIR: "một phần đường dẫn không phải thư mục",
  EACCES: "không có quyền", EPERM: "không có quyền", EROFS: "ổ chỉ cho đọc", ENOSPC: "ổ đầy", EMFILE: "mở quá nhiều tệp" };
const quaTệp = (việc, tên, làm) => { try { return làm(); } catch (e) { if (!e || !e.code) throw e; throw new Error(`không ${việc} được "${tên}": ${LỜI_TỆP[e.code] || "lỗi tệp " + e.code}`); } };
const đọcTệp = (tên, mã) => quaTệp("đọc", tên, () => fs.readFileSync(tên, mã));

try {
  let byte, tênGói, chặn = {};
  if (tệp.endsWith(".wasm")) { byte = new Uint8Array(đọcTệp(tệp)); tênGói = "mã máy"; }
  else if (tệp.endsWith(".hex") || tệp.endsWith(".bit")) { byte = đọcMãMáy(đọcTệp(tệp, "utf8")); tênGói = "mã máy"; }
  else {
    const vănBản = đọcTệp(tệp, "utf8");      // không chuẩn hóa cả khối: bộ đọc tự chuẩn hóa từng chữ, chừa dấu thoát trong chuỗi
    // Chữ đầu bài là một từ mở đầu: khai báo hàm, đoạn dữ liệu, cỡ bộ nhớ (tầng 3) hay khai báo mảng, hằng (câu)
    if (!vănBản.replace(/\/\/[^\n]*|#[^\n]*/g, "").trim()) throw new Error(`bài trống: tệp "${tệp}" chưa có lệnh nào`);
    const chữĐầu = chuẩn(vănBản.replace(/\/\/[^\n]*|#[^\n]*/g, "").trim().split(/[\s(\[]/)[0]);
    const mởĐầu = m => !!m && ((m[0] === 0 && m[1] !== 2) || (m[0] === 2 && (m[1] === 2 || m[1] === 16)));
    tênGói = chữĐầu[0] === "@" ? (mởĐầu(tra({}, chữĐầu)) ? "@" : null) : góiCóSẵn().find(g => mởĐầu(nạpGói(g)[chữĐầu]));
    // Bài câu chạy thẳng (lệnh ngoài hàm, ví dụ chỉ một dòng in(1 + 1)): nhận gói theo từ khóa đầu tiên trong bài;
    // từ có ở nhiều gói thì chọn gói nhận ra nhiều chữ của bài nhất
    if (!tênGói && tệp.endsWith(".cau")) {
      const chữ = (vănBản.replace(/\/\/[^\n]*|"(?:[^"\\\n]|\\.)*"/g, " ").match(/[\p{L}_][\p{L}\p{M}\p{N}_]*/gu) || []).map(chuẩn);
      const từKhóa = chữ.find(w => góiCóSẵn().some(g => nạpGói(g)[w]));
      if (từKhóa) {
        const điểm = g => { const gg = nạpGói(g); return chữ.filter(w => gg[w]).length; };
        tênGói = góiCóSẵn().filter(g => nạpGói(g)[từKhóa]).sort((a, b) => điểm(b) - điểm(a))[0];
      }
    }
    if (!tênGói) throw new Error(`Không gói nào có "${chữĐầu}" là từ mở đầu bài (khai báo hàm, mảng, hằng, dữ liệu, cỡ bộ nhớ). Gói có: ${góiCóSẵn().join(", ")}, hoặc tên trung lập @0:1, @0:3, @0:4, @2:2, @2:16`);
    if (kèm.length && !tệp.endsWith(".cau")) throw new Error("--kem chỉ dùng với bài câu (.cau)");
    // Thư viện ghép vào SAU bài, nên số dòng trong lời báo lỗi của bài vẫn đúng như trong tệp bài
    const cảBài = [vănBản, ...kèm.map(t => đọcTệp(t, "utf8"))].join("\n");
    if (tệp.endsWith(".cau")) ({ byte, chặnGọiNgoài: chặn } = biênDịch(cảBài, lấyGói(tênGói))); else byte = ghép(vănBản, lấyGói(tênGói));
  }
  if (!WebAssembly.validate(byte)) throw new Error("Dãy byte không phải mô-đun WebAssembly hợp lệ");

  if (tệpRa) { quaTệp("ghi", tệpRa, () => fs.writeFileSync(tệpRa, byte)); console.log(`Đã ghi ${byte.length} byte vào ${tệpRa}`); }
  if (tệpGói) {
    const gói = require("./dong-goi.js").đóngGói(byte);
    quaTệp("ghi", tệpGói, () => fs.writeFileSync(tệpGói, gói));
    console.log(`Đã đóng gói ${gói.length} byte vào ${tệpGói}. Chạy: wasmtime ${tệpGói} (hay máy chạy WASI bất kỳ)`); process.exit(0);
  }
  if (chỉMãMáy) { console.log(`${byte.length} byte\nhex: ${hex(byte)}\nbit: ${bit(byte)}`); }
  else if (tênHàm || (!tệpRa && !góiĐọc && tháo(byte).some(h => h.tên === TÊN_CHẠY_THẲNG))) {
    const thẳng = !tênHàm;                            // không ghi tên hàm: chạy phần viết thẳng ngoài hàm, không in dòng kết quả
    const tên = thẳng ? TÊN_CHẠY_THẲNG : tênHàm;
    let cuốiChữ = "\n";                               // bài ghi dở một dòng thì xuống dòng trước khi in kết quả
    const f = chạy(byte, c => { if (c) { process.stdout.write(c); cuốiChữ = c[c.length - 1]; } }, khúcĐầuVào())[chuẩn(tên)], h = tháo(byte).find(x => x.tên === chuẩn(tên));
    if (!f || !h) throw new Error(`Không có hàm "${tên}" (có: ${tháo(byte).map(h => h.tên).join(", ")})`);
    if (chặn[h.tên]) throw new Error(chặn[h.tên]);
    const đối = đốiSố(số, h.thamSố, tên, h.kiểuTham);
    let kq; try { kq = f(...đối); } catch (e) { if (cuốiChữ !== "\n") process.stdout.write("\n"); throw new Error("khi chạy: " + lỗiChạy(e)); }
    if (cuốiChữ !== "\n") process.stdout.write("\n");
    if (!thẳng) console.log(`${tên}(${đối.map((x, k) => viếtGiáTrị(x, h.kiểuTham[k])).join(", ")}) = ${viếtGiáTrị(kq, h.kiểuTrả)}`);
  } else if (!tệpRa) {
    const gốc = tênGói === "mã máy" ? "vi" : tênGói;
    console.log(`gói: ${tênGói} | ${byte.length} byte | hàm: ${tháo(byte).map(h => `${h.tên}(${h.thamSố})`).join(", ")}`);
    console.log(đọcNgược(byte, lấyGói(góiĐọc ?? gốc)));
    console.log("byte:", hex(byte));
  }
} catch (e) {
  console.error("Lỗi:", e.message);
  process.exit(1);
}
