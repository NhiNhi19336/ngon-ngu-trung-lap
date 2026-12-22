// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Sinh thu-vien/README.md: mục lục thư viện (tên, cách kèm, tệp cần kèm thêm, ví dụ một dòng, mọi hàm và lời giải thích).
// Đọc thẳng từ các tệp .vi.cau và chạy thật từng ví dụ, nên mục lục luôn khớp thư viện.
//   node thu-vien/tao-muc-luc.js     ghi lại README.md (bài thử kiểm tệp trong kho y như đầu ra này)
const fs = require("fs"), path = require("path");
const { chạy, nạpGói } = require("../ghep.js"), { biênDịch } = require("../cau.js");
const THƯ = __dirname;
// tên tệp, tên đọc, tệp cần kèm thêm, ví dụ (mảng khai trước nếu cần)
const DANH_SÁCH = [
  ["so-hoc", "Số học", [], 'in(ướcChungLớnNhất(84, 36), " ", tổHợp(10, 3), " ", đổiCơSố(255, 16))'],
  ["mang", "Mảng", [], 'mảng d[4]\nd[0] = 7; d[1] = 2; d[2] = 9; d[3] = 4\nsắpXếp(d)\nin(d[0], " ", d[3], " ", trungBình(d))'],
  ["toan-ly", "Toán lý", [], 'in(sin(độSangRadian(90.0)), " ", ln(SỐ_E), " ", lg(1000.0))'],
  ["vecto", "Vectơ", ["toan-ly"], 'mảng a[3]: số_thực\nđặtVectơ3(a, 3.0, 4.0, 0.0)\nin(độDàiVectơ(a))'],
  ["vat-ly", "Vật lý", ["toan-ly"], "in(độngNăng(2.0, 3.0), \" \", tầmXa(20.0, 45.0))"],
  ["cau-truc", "Cấu trúc dữ liệu", [], "mảng ngăn[11]\ntạoNgănXếp(ngăn)\nđẩyVàoNgăn(ngăn, 5); đẩyVàoNgăn(ngăn, 8)\nin(lấyRaNgăn(ngăn), \" \", cỡNgăn(ngăn))"],
  ["ma-tran", "Ma trận", [], "mảng a[4]: số_thực\nmảng b[2]: số_thực\nmảng x[2]: số_thực\na[0] = 2.0; a[1] = 1.0; a[2] = 1.0; a[3] = 3.0; b[0] = 5.0; b[1] = 10.0\nin(giảiHệ(a, b, x, 2), \" \", x[0], \" \", x[1], \" \", địnhThức(a, 2))"],
  ["thong-ke", "Thống kê", [], "mảng d[5]: số_thực\nd[0] = 2.0; d[1] = 4.0; d[2] = 4.0; d[3] = 5.0; d[4] = 9.0\nin(trungBìnhCộng(d), \" \", trungVị(d), \" \", độLệchChuẩn(d))"],
  ["hinh-hoc", "Hình học", ["toan-ly"], "in(diệnTíchTamGiác(0.0, 0.0, 4.0, 0.0, 0.0, 3.0), \" \", diệnTíchHìnhTròn(1.0))"],
  ["do-thi", "Đồ thị", [], "mảng k[9]\nmảng kc[3]\nk[1] = 1; k[5] = 1\nin(tìmTheoChiềuRộng(k, 3, 0, kc), \" \", kc[2])"],
  ["chuoi", "Chuỗi", [], 'in(viếtHoa("Cần Thơ"), " ", thayThế("chợ nổi", "nổi", "đêm"), " ", đảoChuỗi("abc"), " ", đếmTừ(" Đi  chợ "))'],
];
const MÔ_TẢ = {"so-hoc": "Ước chung, bội chung, số nguyên tố, giai thừa, tổ hợp, Fibonacci, sàng nguyên tố, đổi cơ số.", "mang": "Lớn nhất, nhỏ nhất, tìm, đếm, trung bình, đảo, sắp xếp, tìm nhị phân, chép mảng; mỗi hàm có bản cho mảng số thực.", "toan-ly": "Lượng giác, mũ, logarit, căn bậc ba, số pi, số e; góc tính bằng radian. Sai số so với thư viện C chuẩn vài đơn vị ở chữ số cuối.", "vecto": "Vectơ là mảng số thực 2 phần tử (mặt phẳng) hay 3 phần tử (không gian). Hàm ra vectơ thì ghi vào mảng đưa vào sau cùng.", "vat-ly": "Hằng số và công thức vật lý cơ bản, đơn vị SI (mét, giây, ki-lô-gam).", "cau-truc": "Ngăn xếp, hàng đợi, đống (lấy ra số nhỏ nhất) dựng trên một mảng bạn khai sẵn; nhớ gọi hàm tạo... trước. Có bản Thực cho mảng số thực.", "ma-tran": "Ma trận m hàng n cột là mảng số thực m*n ô xếp theo hàng (hàng i cột j ở ô i*n + j). Định thức, nghịch đảo, giải hệ tới 32 x 32.", "thong-ke": "Thống kê trên cả mảng số thực: trung bình, phương sai, độ lệch chuẩn, trung vị, tương quan, hồi quy tuyến tính.", "hinh-hoc": "Hình học phẳng theo tọa độ (x, y): tam giác, đường thẳng, đoạn thẳng, đa giác; diện tích, thể tích hình tròn, cầu, trụ, nón.", "do-thi": "Đồ thị n đỉnh cho bằng ma trận kề (mảng số nguyên n*n, ô u*n + v là cạnh u tới v; số dương là có cạnh, cũng là độ dài). Tới 1024 đỉnh.", "chuoi": "Chữ thứ mấy, chứa, bắt đầu, kết thúc, tìm cuối, đếm, thay thế, lặp, đảo, cắt gọn, viết hoa, viết thường (chữ Latin và tiếng Việt có dấu), so sánh, đổi chuỗi ra số, đệm, đếm từ, lấy từ. Vị trí tính theo chữ, từ 0."};
const vi = nạpGói("vi");
const đọc = t => fs.readFileSync(path.join(THƯ, t + ".vi.cau"), "utf8");

// Mỗi hàm: tên, phần trong ngoặc và kiểu trả, lời chú thích liền trên (bỏ dòng bắt đầu bằng ----)
function cácHàm(mã) {
  const dòng = mã.split("\n"), kq = [];
  dòng.forEach((d, i) => {
    const m = /^hàm ([^\s(]+)(\(.*\)[^{]*?)\s*\{$/.exec(d);
    if (!m) return;
    const lời = [];
    for (let j = i - 1; j >= 0 && dòng[j].startsWith("//"); j--) if (!/^\/\/ (-{4}|={4})/.test(dòng[j])) lời.unshift(dòng[j].slice(3));
    kq.push({ tên: m[1], dấu: m[2].replace(/\s+$/, ""), lời: lời.join(" ") });
  });
  return kq;
}

function tạo() {
  const phần = [`# Thư viện chuẩn

Mục lục này SINH TỰ ĐỘNG bởi \`thu-vien/tao-muc-luc.js\` từ chính các tệp thư viện (đừng sửa tay); ví dụ nào cũng đã chạy thật.

Thư viện là hàm viết sẵn bằng chính ngôn ngữ này. Không cần chép vào bài: khi chạy, viết \`--kem\` và tên tệp,
máy ghép thư viện vào sau bài của bạn. Kèm nhiều tệp thì viết \`--kem\` nhiều lần. Trên trang \`choi-thu.html\`,
bật ô Kèm thư viện dưới ô soạn.

Lưu ý khi đặt tên: biến, tham số không được trùng tên mảng, và hàm không được trùng tên hàm thư viện;
máy báo lỗi kèm số dòng nếu trùng. Thư viện đặt tên tham số dài (\`vùngNgăn\`, \`maTrận\`...) để bạn tự do đặt \`a\`, \`b\`, \`x\`.

| Thư viện | Tệp | Cần kèm thêm |
|---|---|---|
`];
  for (const [tệp, tên, cần] of DANH_SÁCH) phần.push(`| [${tên}](#${tên.toLowerCase().replace(/ /g, "-")}) | \`thu-vien/${tệp}.vi.cau\` | ${cần.length ? cần.map(c => `\`${c}.vi.cau\``).join(", ") : "không"} |\n`);
  for (const [tệp, tên, cần, vd] of DANH_SÁCH) {
    const mã = đọc(tệp), hàm = cácHàm(mã), tênCó = new Set(hàm.map(h => h.tên));
    const kèm = [tệp, ...cần].map(t => `--kem thu-vien/${t}.vi.cau`).join(" ");
    let ra = ""; chạy(biênDịch([vd, ...[tệp, ...cần].map(đọc)].join("\n"), vi).byte, s => { ra += s; }, "")["_"]();
    phần.push(`\n## ${tên}\n\nTệp \`thu-vien/${tệp}.vi.cau\`. ${MÔ_TẢ[tệp]}\n\nChạy: \`node chay.js bai.vi.cau ${kèm}\`\n\nVí dụ:\n\n\`\`\`\n${vd}\n\`\`\`\n\nMáy in:\n\n\`\`\`\n${ra}\`\`\`\n\n`);
    const hằng = [...mã.matchAll(/^hằng (\S+) = (\S+)/gm)];
    if (hằng.length) phần.push(`Hằng: ${hằng.map(h => `\`${h[1]}\` = ${h[2]}`).join(", ")}.\n\n`);
    for (const h of hàm) {
      if (h.tên.endsWith("Thực") && tênCó.has(h.tên.slice(0, -4))) continue;
      const thực = tênCó.has(h.tên + "Thực") ? ` (có bản \`${h.tên}Thực\` cho mảng số thực)` : "";
      phần.push(`- \`${h.tên}${h.dấu}\`${thực}${h.lời ? ": " + h.lời : ""}\n`);
    }
  }
  return phần.join("");
}
module.exports = { tạo, DANH_SÁCH };
if (require.main === module) fs.writeFileSync(path.join(THƯ, "README.md"), tạo());
