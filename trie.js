// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Từ khóa được lưu theo từng ký tự (cây tiền tố), không lưu nguyên chữ "hàm".
const từ = { "hàm":1, "hằng":2, "biến":3, "khi":4, "chọn":5, "trường_hợp":6, "dừng":7, "trả_về":8, "đúng":9, "sai":10 };
const gốc = {}; let nút = 0, tổngKýTự = 0;
for (const [w, id] of Object.entries(từ)) {
  let n = gốc;
  for (const ch of Array.from(w.normalize("NFD"))) { tổngKýTự++; if (!n[ch]) { n[ch] = {}; nút++; } n = n[ch]; }
  n.$ = id;
}
console.log(`10 từ khóa: ${tổngKýTự} ký tự nếu lưu nguyên chữ, ${nút} nút trong cây tiền tố`);

function đọc(chuỗi) {                       // đọc từng ký tự một, như người đánh vần
  let n = gốc;
  for (const ch of Array.from(chuỗi)) {
    n = n[ch];
    console.log("  đọc U+" + ch.codePointAt(0).toString(16).toUpperCase().padStart(4, "0"), n ? "→ đi tiếp" : "→ không có nhánh này");
    if (!n) return null;
  }
  return n.$ ?? null;
}
console.log('Đánh vần "h","a","dấu huyền","m":');
console.log("  => số hiệu:", đọc(["h", "a", "\u0300", "m"].join("")));
console.log('Cùng chữ hàm viết liền (sau khi tách dấu):', đọc("hàm".normalize("NFD")));
