// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Tầng 3: bộ ghép lệnh. Gói ngôn ngữ = { từ: [loại, mã, số toán hạng] }
//   loại 0 = chỉ thị (mã 1 = khai báo hàm: tên + số tham số)
//   loại 1 = lệnh máy (mã là số byte thật)
// (Ngày 2: bỏ bản ghép cũ trong file này, dùng chung ghep.js để không lệch nhau.)
const { ghép, nạpGói, giống, chạy } = require("./ghep.js");

const gốc = [0,97,115,109,1,0,0,0, 1,7,1,96,2,127,127,1,127, 3,2,1,0, 7,10,1,6,99,225,187,153,110,103,0,0, 10,9,1,7,0,32,0,32,1,106,11];

const vi = ghép("hàm cộng 2\nlấy 0\nlấy 1\ncộng\nhết", nạpGói("vi"));
const en = ghép("fn cộng 2\nget 0\nget 1\nadd\nend", nạpGói("en"));
const ja = ghép("関数 足す 2\n取る 0\n取る 1\n足す\n終わり", nạpGói("ja"));

console.log("vi ra", vi.length, "byte | giống 44 byte viết tay:", giống(vi, gốc));
console.log("en ra", en.length, "byte | giống bản vi:", giống(en, vi));
const thânJa = ja.slice(ja.length - 9), thânVi = vi.slice(vi.length - 9);
console.log("ja: phần thân hàm giống bản vi:", giống(thânJa, thânVi));
console.log("chạy vi: cộng(2,3) =", chạy(vi)["cộng"](2, 3));
console.log("chạy ja: 足す(2,3) =", chạy(ja)["足す"](2, 3));
try { ghép("hàm x 2\nnhân_đôi", nạpGói("vi")); } catch (e) { console.log("lỗi thử:", e.message); }
