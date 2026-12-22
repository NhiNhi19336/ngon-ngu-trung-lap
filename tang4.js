// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Tầng 4 thật: chỉ có các byte, không có chữ "fn" hay "function" nào.
// Một mô-đun WebAssembly viết tay, có hàm tên "cộng" (tên lưu bằng UTF-8).
const byte = [
  0x00,0x61,0x73,0x6D, 0x01,0x00,0x00,0x00,        // mở đầu + phiên bản
  0x01,0x07, 0x01, 0x60, 0x02,0x7F,0x7F, 0x01,0x7F, // kiểu: nhận 2 số nguyên, trả 1 số nguyên
  0x03,0x02, 0x01, 0x00,                            // có 1 hàm, dùng kiểu số 0
  0x07,0x0A, 0x01, 0x06, 0x63,0xE1,0xBB,0x99,0x6E,0x67, 0x00, 0x00, // xuất hàm tên "cộng"
  0x0A,0x09, 0x01, 0x07, 0x00, 0x20,0x00, 0x20,0x01, 0x6A, 0x0B     // thân: lấy a, lấy b, cộng, hết
];
const mã = new Uint8Array(byte);
console.log("hợp lệ:", WebAssembly.validate(mã), "| số byte:", mã.length);
const chạy = new WebAssembly.Instance(new WebAssembly.Module(mã)).exports;
console.log("tên hàm xuất ra:", Object.keys(chạy));
console.log("cộng(2, 3) =", chạy["cộng"](2, 3));
