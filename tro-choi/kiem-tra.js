// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Kiểm tra mã tiếng Việt chạy đúng:   node tro-choi/kiem-tra.js
const fs = require("fs");
const G = require("../ghep.js"), C = require("../cau.js");
const byte = C.biênDịch(G.chuẩn(fs.readFileSync(__dirname + "/game.vi.cau", "utf8")), G.nạpGói("vi")).byte;
const f = G.chạy(byte);
let hỏng = 0;
const kt = (tên, ok, ghiChú = "") => { console.log((ok ? "đạt   " : "HỎNG  ") + tên + (ghiChú ? "  (" + ghiChú + ")" : "")); if (!ok) hỏng++; };
const rỗng = i => f.ô(0, i) === 0;

kt("byte là mô-đun WebAssembly hợp lệ", WebAssembly.validate(byte), byte.length + " byte");

// 1. Luật thắng: 8 dòng x 2 người, và nhận đúng dòng + ô sáng
const DÒNG = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
let ok = true;
DÒNG.forEach((d, k) => [1, 2].forEach(p => {
  const b = d.reduce((s, i) => s + p * 3 ** i, 0);
  if (f.ngườiThắng(b) !== p || f.dòng(b) !== k + 1) ok = false;
  for (let i = 0; i < 9; i++) if (f.ôThắng(b, i) !== (d.includes(i) ? 1 : 0)) ok = false;
}));
kt("8 dòng thắng x 2 người, dòng và ô sáng đúng", ok);

// 2. Máy khó không bao giờ thua: duyệt MỌI cách người chơi đi (cả hai thứ tự đi trước)
function duyệt(b, lượt, người, đếm) {
  const w = f.ngườiThắng(b); if (w) { đếm.n++; return w !== người; }
  if (f.đầy(b)) { đếm.n++; return true; }
  if (lượt !== người) { const m = f.nướcĐi(b, lượt); if (f.ô(b, m) !== 0) return false; return duyệt(b + lượt * 3 ** m, 3 - lượt, người, đếm); }
  for (let i = 0; i < 9; i++) if (f.ô(b, i) === 0 && !duyệt(b + lượt * 3 ** i, 3 - lượt, người, đếm)) return false;
  return true;
}
for (const người of [1, 2]) {
  const đếm = { n: 0 };
  kt(`máy khó không thua khi bạn đi ${người === 1 ? "trước" : "sau"}`, duyệt(0, 1, người, đếm), `${đếm.n} ván, đã duyệt hết`);
}
// 3. Máy dễ luôn chọn ô trống
ok = true;
for (let b = 0; b < 3 ** 9; b += 37) {
  if (f.ngườiThắng(b) || f.đầy(b)) continue;
  for (let h = 0; h < 20; h++) if (f.ô(b, f.nướcDễ(b, h)) !== 0) ok = false;
}
kt("máy dễ luôn chọn ô trống", ok);

// 3. Game of Life so với bản tính lại bằng JavaScript
const tham = b => { let r = 0; for (let i = 0; i < 30; i++) { const x = i % 5, y = Math.floor(i / 5); let n = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) n += Math.floor(b / 2 ** (((y + dy + 6) % 6) * 5 + (x + dx + 5) % 5)) % 2;
  if (n === 3 || (n === 2 && Math.floor(b / 2 ** i) % 2)) r += 2 ** i; } return r; };
ok = true; for (let k = 0; k < 3000; k++) { const s = Math.floor(Math.random() * 2 ** 30); if (f.bước(s) !== tham(s)) ok = false; }
kt("Life khớp bản tham chiếu trên 3000 lưới ngẫu nhiên", ok);
const nháy = 2 ** 11 + 2 ** 12 + 2 ** 13;
kt("đèn nháy chu kỳ 2", f.bước(f.bước(nháy)) === nháy && f.bước(nháy) !== nháy);
const tàu = 2 ** 1 + 2 ** 7 + 2 ** 10 + 2 ** 11 + 2 ** 12; let s = tàu; for (let i = 0; i < 120; i++) s = f.bước(s);
kt("tàu lượn đi hết một vòng lưới 5x6 sau 120 thế hệ", s === tàu);
kt("đếmSống", f.đếmSống(tàu) === 5);

// 4. Trung lập: ra chữ bằng mỗi tiếng rồi ghép lại phải ra ĐÚNG byte cũ
const ds = G.góiCóSẵn(); ok = true;
for (const g of ds) if (!G.giống(G.ghép(G.đọcNgược(byte, G.nạpGói(g)), G.nạpGói(g)), byte)) { ok = false; console.log("  lệch ở gói", g); }
kt(`đọc ngược sang ${ds.length} tiếng rồi ghép lại ra đúng byte`, ok);
kt("đọc ngược bằng @số lệnh rồi ghép lại ra đúng byte", G.giống(G.ghép(G.đọcNgược(byte, {}), {}), byte));

console.log(hỏng ? `\n${hỏng} bài hỏng` : "\nTất cả đạt");
process.exit(hỏng ? 1 : 0);
