// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Ngày 1: rẽ nhánh ở tầng 3/4 (nếu ... không_thì ... hết) — chưa cần bộ phân tích.
const { ghép, nạpGói, tháo, hex } = require("./ghep.js");
const mã = `hàm lớnNhất 2
lấy 0
lấy 1
lớn_hơn
nếu
  lấy 0
không_thì
  lấy 1
hết
hết`;
const byte = ghép(mã, nạpGói("vi"));
console.log("hợp lệ:", WebAssembly.validate(byte), "|", byte.length, "byte");
// Ngày 2: in đúng phần lệnh (trước đây cắt 17 byte cuối, lẫn cả số hàm và độ dài thân)
const [h] = tháo(byte);
console.log("thân hàm:", hex(h.lệnh), `(${h.lệnh.length} byte lệnh)`);
const f = new WebAssembly.Instance(new WebAssembly.Module(byte)).exports["lớnNhất"];
console.log("lớnNhất(7,3) =", f(7, 3), "| lớnNhất(2,9) =", f(2, 9), "| lớnNhất(5,5) =", f(5, 5));
