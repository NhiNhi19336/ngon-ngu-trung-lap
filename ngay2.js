// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Ngày 2: số lớn (LEB128) và vòng lặp ở tầng 3 — giai thừa viết tay bằng khối / lặp / thoát_nếu.
const { ghép, nạpGói, tháo, hex, chạy, uleb, sleb } = require("./ghep.js");
const vi = nạpGói("vi");

// 1) Số lớn: mỗi byte giữ 7 bit. Trước đây "nạp 100" ra -28 vì ghi thẳng 1 byte.
for (const n of [100, -1, 624485, 2147483647]) {
  const f = chạy(ghép(`hàm số 0\nnạp ${n}\nhết`, vi))["số"];
  console.log(`nạp ${n}`.padEnd(18), "-> byte:", hex(sleb(n)).padEnd(15), "| chạy ra:", f());
}
console.log("độ dài 300 (không dấu) -> byte:", hex(uleb(300)));

// 2) Vòng lặp: kq = 1; khi n > 1 thì kq = kq * n, n = n - 1
const mã = `hàm giaiThừa 1
biến 1           # biến số 1 = kq (biến số 0 là tham số n)
nạp 1
gán 1
khối             # thoát 1 = ra khỏi khối này
  lặp            # thoát 0 = quay lại đầu lặp
    lấy 0
    nạp 1
    lớn_hơn
    bằng_không
    thoát_nếu 1  # n <= 1 thì ra
    lấy 1
    lấy 0
    nhân
    gán 1        # kq = kq * n
    lấy 0
    nạp 1
    trừ
    gán 0        # n = n - 1
    thoát 0
  hết
hết
lấy 1
hết`;
const byte = ghép(mã, vi);
console.log("\nhợp lệ:", WebAssembly.validate(byte), "|", byte.length, "byte");
console.log("thân hàm:", hex(tháo(byte)[0].lệnh));
const g = chạy(byte)["giaiThừa"];
console.log("giaiThừa(5) =", g(5), "| giaiThừa(10) =", g(10), "| giaiThừa(12) =", g(12));
