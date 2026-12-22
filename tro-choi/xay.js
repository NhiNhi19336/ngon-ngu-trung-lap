// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Xây game từ mã nguồn tiếng Việt:   node tro-choi/xay.js        (kiểm tệp đã có còn khớp: node tro-choi/xay.js --kiem)
//   game.vi.cau --(cau.js + ghep.js của kho)--> game.wasm  và  game.html (trang chơi, chạy không cần mạng)
const fs = require("fs"), path = require("path");
const G = require("../ghep.js"), C = require("../cau.js");
const đọc = f => fs.readFileSync(path.join(__dirname, f), "utf8");

const mã = đọc("game.vi.cau"), kiểm = process.argv.includes("--kiem");
const byte = C.biênDịch(G.chuẩn(mã), G.nạpGói("vi")).byte;
if (!WebAssembly.validate(byte)) throw new Error("byte không hợp lệ");

// Nhúng nguyên ghep.js, cau.js và các gói vào trang để trình duyệt tự biên dịch lúc mở.
const gói = Object.fromEntries(fs.readdirSync(path.join(__dirname, "../goi")).filter(f => f.endsWith(".json"))
  .map(f => [f.slice(0, -5), JSON.parse(đọc("../goi/" + f))]));
const bọc = (t, s) => `(function (require, module, __dirname) {\n${s}\n})(yêuCầu, mod[${JSON.stringify(t)}] = { exports: {} }, ".");\nmod[${JSON.stringify(t)}] = mod[${JSON.stringify(t)}].exports;`;
const môĐun = `const GÓI = ${JSON.stringify(gói)};
const mod = { fs: { readFileSync: p => JSON.stringify(GÓI[p.split("/").pop().replace(/\\.json$/, "")]), readdirSync: () => Object.keys(GÓI).map(k => k + ".json") } };
const yêuCầu = tên => { if (!(tên in mod)) throw new Error("không có " + tên); return mod[tên]; };
${bọc("./ghep.js", đọc("../ghep.js"))}
${bọc("./cau.js", đọc("../cau.js"))}`;
if (môĐun.includes("</script")) throw new Error("mã nhúng có </script>");
const trang = đọc("mau-trang.html").replace("/*MÔ-ĐUN*/", () => môĐun).replace("/*MÃ*/", () => JSON.stringify(mã));
if (kiểm) {   // không ghi gì, chỉ so với tệp đã có
  const cũ = f => { try { return fs.readFileSync(path.join(__dirname, f)); } catch { return Buffer.alloc(0); } };
  const lệch = [["game.wasm", Buffer.from(byte)], ["game.html", Buffer.from(trang)]].filter(([f, b]) => !cũ(f).equals(b)).map(([f]) => f);
  console.log(lệch.length ? `Chưa khớp: ${lệch.join(", ")} (chạy node tro-choi/xay.js để dựng lại)` : "game.wasm và game.html khớp với game.vi.cau");
  process.exit(lệch.length ? 1 : 0);
}
fs.writeFileSync(path.join(__dirname, "game.wasm"), byte);
fs.writeFileSync(path.join(__dirname, "game.html"), trang);
console.log(`game.wasm: ${byte.length} byte | game.html: ${trang.length} ký tự`);
