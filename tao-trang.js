// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Tạo trang chạy thử choi-thu.html từ trang-mau.html, nhúng nguyên ghep.js, cau.js và các gói.
// Trang dùng đúng mã của bộ ghép, không chép tay. Sửa ghep.js / cau.js / goi/ xong thì chạy lại:  node tao-trang.js
const fs = require("fs"), path = require("path");
const đọc = f => fs.readFileSync(path.join(__dirname, f), "utf8");
const gói = Object.fromEntries(fs.readdirSync(path.join(__dirname, "goi")).filter(f => f.endsWith(".json"))
  .map(f => [f.slice(0, -5), JSON.parse(đọc("goi/" + f))]));
const bọc = (tên, nguồn) => `(function (require, module, __dirname) {\n${nguồn}\n})(yêuCầu, mod[${JSON.stringify(tên)}] = { exports: {} }, ".");\nmod[${JSON.stringify(tên)}] = mod[${JSON.stringify(tên)}].exports;`;
const môĐun = `// Nhúng từ ghep.js, cau.js và goi/*.json bởi tao-trang.js
const GÓI = ${JSON.stringify(gói)};
const mod = { fs: {
  readFileSync: p => JSON.stringify(GÓI[p.split("/").pop().replace(/\\.json$/, "")]),
  readdirSync: () => Object.keys(GÓI).map(k => k + ".json"),
} };
const yêuCầu = tên => { if (!(tên in mod)) throw new Error("không có " + tên); return mod[tên]; };
${bọc("./ghep.js", đọc("ghep.js"))}
${bọc("./cau.js", đọc("cau.js"))}`;
for (const xấu of ["</script", "<script", "<!--"]) if (môĐun.includes(xấu)) throw new Error(`mã nhúng có ${xấu}`);
// Nhúng một lần, dưới dạng chuỗi: trang chạy chuỗi này, Worker của trang cũng chạy đúng chuỗi này (không chép tay hàm nào)
// Thư viện thu-vien/*.vi.cau và bài học 12 (mẫu dùng thư viện) nhúng nguyên văn
const thưViện = Object.fromEntries(fs.readdirSync(path.join(__dirname, "thu-vien")).filter(f => f.endsWith(".vi.cau")).sort().map(f => [f.slice(0, -7), đọc("thu-vien/" + f)]));
const chữNhúng = x => JSON.stringify(x).replace(/</g, "\\u003c");
const trang = đọc("trang-mau.html").replace("/*THƯ-VIỆN*/{}", () => chữNhúng(thưViện)).replace("/*BÀI-12*/``", () => chữNhúng(đọc("bai-hoc/12-thu-vien.vi.cau"))).replace(/\/\*BÀI:([\w-]+)\*\/``/g, (_, t) => chữNhúng(đọc(`bai-hoc/${t}.vi.cau`)))
    .replace(/\/\*VÍ_DỤ:([\w-]+)\*\/``/g, (_, t) => chữNhúng(đọc(`vi-du/${t}.vi.cau`))).replace("/*MÔ-ĐUN*/", () =>
  `const NGUỒN_MÔ_ĐUN = ${JSON.stringify(môĐun)};\nconst mod = new Function(NGUỒN_MÔ_ĐUN + "\\nreturn mod;")();`);
fs.writeFileSync(path.join(__dirname, "choi-thu.html"), trang);
console.log(`Đã tạo choi-thu.html (${trang.length} ký tự). Mở bằng trình duyệt là chạy, không cần mạng (trừ phông chữ).`);
