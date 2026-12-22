// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Ngày 4: một chương trình, mọi vỏ. Cùng một bài viết bằng mọi tiếng có gói (goi/*.json) ra đúng cùng một dãy byte;
// rồi đọc ngược dãy byte đó ra chữ của từng tiếng, và ra tên trung lập (@số lệnh, không thuộc tiếng nào).
// Bài của mỗi tiếng không viết tay: lấy bài tiếng Việt, thay 6 từ khóa câu theo nghĩa (số lệnh) của chúng.
// (Tên hàm, tên biến là của người viết, không thuộc tiếng nào, nên giữ như nhau để so byte.)
const { nạpGói, góiCóSẵn, đọcNgược, giống, chạy, hex, từCủa, chuẩn } = require("./ghep.js");
const { biênDịch } = require("./cau.js");

const NGHĨA_CÂU = [[0, 1], [0, 2], [1, [4, 127]], [1, 5], [1, 15], [2, 1]];   // hàm, biến, nếu, không_thì, trả_về, khi
const vi = nạpGói("vi");
const bàiVi = `hàm giaiThừa(n) { biến r = 1  khi (n > 1) { r = r * n; n = n - 1 }  trả_về r }
hàm chọn(a, b) { nếu (a > b) { trả_về a } không_thì { trả_về b } }`;

// vi -> gói khác: mỗi từ khóa câu đổi sang từ cùng số lệnh trong gói kia
function sangGói(câu, gói) {
  const đổi = new Map(NGHĨA_CÂU.map(([l, m]) => [từCủa(vi, l, m), từCủa(gói, l, m)]));
  return chuẩn(câu).replace(/[\p{L}_][\p{L}\p{M}\p{N}_]*/gu, w => đổi.get(w) ?? w);
}

const byteVi = biênDịch(bàiVi, vi).byte;
console.log(`byte bản vi (${byteVi.length}):`, hex(byteVi), "\n");
for (const g of góiCóSẵn()) {
  const gói = nạpGói(g), câu = sangGói(bàiVi, gói), b = biênDịch(câu, gói).byte;
  console.log(`${g.padEnd(3)} giống bản vi: ${giống(b, byteVi)} | giaiThừa(6) = ${chạy(b)["giaiThừa"](6)} | ${câu.split("\n")[1]}`);
}

console.log("\nĐọc ngược cùng dãy byte, hàm chọn, bằng mỗi gói và bằng @:");
for (const g of [...góiCóSẵn(), "@"]) {
  const chữ = đọcNgược(byteVi, g === "@" ? {} : nạpGói(g)).split("\n");
  const từ = chữ.findIndex(l => / chọn 2$/.test(l));
  console.log(`--- ${g}\n` + chữ.slice(từ).join("\n"));
}
