// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Ngày 3: bộ phân tích câu hiểu nếu / không_thì, phép so sánh, vòng khi, biến, gọi hàm.
const { nạpGói, hex, chạy } = require("./ghep.js");
const { biênDịch } = require("./cau.js");

const câu = `
hàm fib(n) {
  biến a = 0; biến b = 1; biến i = 0
  khi (i < n) { biến t = a + b; a = b; b = t; i = i + 1 }
  trả_về a
}
hàm phânLoại(x) {
  nếu (x < 0) { trả_về -1 } không_thì nếu (x == 0) { trả_về 0 } không_thì { trả_về 1 }
}
hàm ước(a, b) {                  // ước chung lớn nhất
  khi (b != 0) { biến t = a % b; a = b; b = t }
  trả_về a
}
hàm lớnNhất(x, y) { trả_về nếu (x >= y) { x } không_thì { y } }
hàm tổngFib(n) { trả_về fib(n) + fib(n + 1) }
`;
const { tk, ast, hợpNgữ, byte } = biênDịch(câu, nạpGói("vi"));
console.log("TẦNG 1  từ khóa  :", [...new Set(tk.filter(t => t.k === "khóa").map(t => t.v))].join(", "));
console.log("        hàm      :", ast.map(h => `${h.tên}(${h.thamSố.join(", ")})`).join("  "));
const dòng = hợpNgữ.split("\n"), hếtFib = dòng.findIndex(l => l.startsWith("hàm phânLoại"));
console.log("TẦNG 3  hàm fib  :\n" + dòng.slice(0, hếtFib).map(l => "           " + l).join("\n"));
console.log("TẦNG 4  byte     :", byte.length, "byte, hợp lệ:", WebAssembly.validate(byte));
const f = chạy(byte);
console.log("CHẠY    fib(10) =", f.fib(10), "| fib(30) =", f.fib(30));
console.log("        phânLoại(-7, 0, 9) =", [-7, 0, 9].map(x => f["phânLoại"](x)).join(", "));
console.log("        ước(84, 36) =", f["ước"](84, 36), "| lớnNhất(4, 11) =", f["lớnNhất"](4, 11), "| tổngFib(10) =", f["tổngFib"](10));
