// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Đóng gói: từ byte của một bài, ra một tệp .wasm chạy thẳng bằng máy chạy WASI (wasmtime, wasmer, Node...), không cần
// trình dịch hay chay.js. Hàm có sẵn (in, nhập, báo lỗi...) được viết lại bằng lệnh tầng 3 tiếng Việt ngay trong mô-đun,
// chỉ nhờ máy chạy ba việc của WASI: fd_write (ghi ra), fd_read (đọc vào), proc_exit (dừng, báo mã thoát).
// Mô-đun chạy phần viết thẳng ngoài hàm của bài (hàm "_"). Lỗi lúc chạy ghi ra luồng lỗi "Lỗi: khi chạy: <lời>" như
// chay.js rồi thoát mã 1. Bản này chưa đóng gói bài in hay nhập số thực, số thực 32 bit, số lớn (báo rõ khi gặp).
// Lỗi do máy bẫy (chia cho 0, tràn, đệ quy quá sâu) thì máy chạy WASI tự báo bằng lời của nó.
// Dữ liệu nhập: các số cách nhau bằng khoảng trắng ASCII (dấu cách, tab, xuống dòng); chay.js nhận thêm khoảng trắng Unicode.
const G = require("./ghep.js");

// Lời báo của hàm có sẵn, viết thành từng phần: chuỗi, { đối: k } (số nguyên thứ k), { đối: k, trừ1: true } (đối k trừ 1),
// { đối: k, đổiDấu: true } (âm đối k), { nếu: "âm" | "bằng0", đối: k, thì: [...], khác: [...] }. Bài thử so từng lời với ghep.js.
const loạiMảng = l => [{ nếu: "âm", đối: 0, thì: [`không có ${l} ở chỗ `, { đối: 0, đổiDấu: true }, " (số thứ tự âm chỉ dùng khi bài tự đưa mảng khai trong hàm vào hàm khác)"],
  khác: [`không có ${l} số thứ tự `, { đối: 0 }, " (", { nếu: "bằng0", đối: 1, thì: [`bài chưa khai ${l} nào`], khác: ["bài có ", { đối: 1 }, ` ${l}, số thứ tự từ 0 đến `, { đối: 1, trừ1: true }, ", theo thứ tự khai"] }, ")"] }];
const LỜI = {
  4: ["chỉ số ", { đối: 0 }, " nằm ngoài mảng (mảng có ", { đối: 1 }, " phần tử, chỉ số từ 0 đến ", { đối: 1, trừ1: true }, ")"],
  7: loạiMảng("mảng số nguyên"), 9: loạiMảng("mảng số thực"), 15: loạiMảng("mảng số dài"), 17: loạiMảng("mảng số thực 32 bit"),
  19: [{ nếu: "âm", đối: 0, thì: ["không có mảng số lớn ", { đối: 2 }, " bit ở chỗ ", { đối: 0, đổiDấu: true }, " (số thứ tự âm chỉ dùng khi bài tự đưa mảng khai trong hàm vào hàm khác)"],
    khác: ["không có mảng số lớn ", { đối: 2 }, " bit số thứ tự ", { đối: 0 }, " (", { nếu: "bằng0", đối: 1, thì: ["bài chưa khai mảng số lớn ", { đối: 2 }, " bit nào"],
      khác: ["bài có ", { đối: 1 }, " mảng số lớn ", { đối: 2 }, " bit, số thứ tự từ 0 đến ", { đối: 1, trừ1: true }, ", theo thứ tự khai"] }, ")"] }],
  10: ["hết chỗ cho mảng khai trong hàm (cần ", { đối: 0 }, " byte, vùng này có ", { đối: 1 }, " byte; thường do hàm gọi lồng nhau quá sâu)"],
  13: ["hai mảng khác số phần tử (", { đối: 0 }, " và ", { đối: 1 }, "); cộng_mảng, nhân_mảng cần các mảng cùng số phần tử"],
  14: ["hết chỗ cho chuỗi mới (cần thêm ", { đối: 0 }, " byte, vùng chuỗi có ", { đối: 1 }, " byte; thường do nối chuỗi trong vòng lặp quá nhiều lần)"],
  20: [{ nếu: "bằng0", đối: 2, thì: ["vị trí chữ ", { đối: 0 }, " nằm ngoài chuỗi (chuỗi rỗng, không có chữ nào)"],
    khác: ["vị trí chữ ", { đối: 0 }, " nằm ngoài khoảng 0 đến ", { đối: 1 }, " (chuỗi có ", { đối: 2 }, " chữ, chữ đầu ở vị trí 0)"] }],
  21: ["mã chữ ", { đối: 0 }, " không hợp lệ (mã Unicode từ 0 đến 1114111, trừ khoảng 55296 đến 57343 dành cho UTF-16)"],
  22: [G.lờiChưaTrảVề], 23: [G.lờiDanhSáchRỗng],
  24: [{ nếu: "bằng0", đối: 1, thì: ["chỉ số ", { đối: 0 }, " nằm ngoài danh sách (danh sách đang rỗng)"],
    khác: ["chỉ số ", { đối: 0 }, " nằm ngoài danh sách (danh sách có ", { đối: 1 }, " phần tử, chỉ số từ 0 đến ", { đối: 1, trừ1: true }, ")"] }],
};
const CHƯA_LÀM = { 6: "in số thực", 8: "nhập số thực", 16: "in số thực 32 bit", 18: "nhập số lớn" };
const LÀM_ĐƯỢC = new Set([1, 2, 3, 5, 11, 12, ...Object.keys(LỜI).map(Number)]);

// Vùng riêng của phần đóng gói, đặt ngay sau bộ nhớ của bài (bài không dùng tới vì không có lệnh lấy cỡ bộ nhớ):
// +0 iovec (vị trí, độ dài)  +8 số byte đã ghi/đọc  +12 luồng đang ghi (1 màn hình, 2 lỗi)  +13 byte cuối đã ghi ra màn hình
// +16..+48 chỗ viết chữ số  +64 vị trí đọc  +68 số byte đã có  +72 đã hết dữ liệu nhập  +256.. các lời  trang sau: đệm nhập 64 KiB
function đóngGói(byte) {
  const bài = G.tháoĐủ(byte), vi = G.nạpGói("vi");
  const chưa = bài.nhập.filter(m => !LÀM_ĐƯỢC.has(m));
  if (chưa.length) throw new Error(`đóng gói bản này chưa làm được bài ${[...new Set(chưa.map(m => CHƯA_LÀM[m] ?? `dùng hàm có sẵn @3:${m}`))].join(", ")}; bài này chạy bằng node chay.js`);
  const chính = bài.hàm.find(h => h.tên === "_");
  if (!chính || chính.thamSố) throw new Error('đóng gói chạy phần viết thẳng ngoài hàm của bài (hàm "_"), mà bài này không có phần đó');
  const S = (bài.trang ?? 0) * G.TRANG, nhập = bài.nhập.some(m => m === 5 || m === 12);
  const lời = [], chỗLời = new Map(), mãHóa = new TextEncoder();
  const đặtLời = t => { if (!chỗLời.has(t)) { chỗLời.set(t, S + 256 + lời.length); lời.push(...mãHóa.encode(t)); } return [chỗLời.get(t), mãHóa.encode(t).length]; };
  const ghiChuỗi = t => { const [vt, d] = đặtLời(t); return [`nạp ${vt}`, `nạp ${d}`, "gọi $viết", "bỏ"]; };
  const d = [];
  const hàm = (tên, nThamSố, đầu, thân, kq = "nạp 0") => d.push(`hàm ${tên} ${nThamSố}`, ...đầu.map(x => "  " + x), ...thân.map(x => "  " + x), ...(kq === null ? [] : ["  " + kq]), "hết");
  // ghi (vị trí, độ dài) ra luồng đang chọn; ghi đủ dù máy chạy nhận từng phần; nhớ byte cuối ra màn hình
  hàm("$viết", 2, ["biến 1"], [
    `nạp ${S}`, "đọc_byte 12", "nạp 1", "bằng", "lấy 1", "nạp 0", "lớn_hơn", "và_bit",
    "nếu_làm", `nạp ${S}`, "lấy 0", "lấy 1", "cộng", "nạp 1", "trừ", "đọc_byte 0", "lưu_byte 13", "hết",
    "khối", "lặp", "lấy 1", "bằng_không", "thoát_nếu 1",
    `nạp ${S}`, "lấy 0", "lưu_ô 0", `nạp ${S}`, "lấy 1", "lưu_ô 4",
    `nạp ${S}`, "đọc_byte 12", `nạp ${S}`, "nạp 1", `nạp ${S + 8}`, "gọi $fd_write", "thoát_nếu 1",
    `nạp ${S}`, "đọc_ô 8", "gán 2", "lấy 0", "lấy 2", "cộng", "gán 0", "lấy 1", "lấy 2", "trừ", "gán 1", "thoát 0", "hết", "hết"]);
  // ghi một số dài theo hệ mười
  hàm("$ghiSốDài", 1, ["tham_số_dài 0", "biến 2", "biến_dài 1"], [
    `nạp ${S + 48}`, "gán 1", "lấy 0", "nạp_dài 0", "nhỏ_hơn_dài", "gán 2", "lấy 0", "gán 3",
    "lấy 2", "nếu_làm", "nạp_dài 0", "lấy 0", "trừ_dài", "gán 3", "hết",
    "lặp", "lấy 1", "nạp 1", "trừ", "gán 1", "lấy 1", "lấy 3", "nạp_dài 10", "dư_không_dấu_dài", "đổi_nguyên_dài", "nạp 48", "cộng", "lưu_byte 0",
    "lấy 3", "nạp_dài 10", "chia_không_dấu_dài", "gán_giữ 3", "bằng_không_dài", "bằng_không", "thoát_nếu 0", "hết",
    "lấy 2", "nếu_làm", "lấy 1", "nạp 1", "trừ", "gán 1", "lấy 1", "nạp 45", "lưu_byte 0", "hết",
    "lấy 1", `nạp ${S + 48}`, "lấy 1", "trừ", "gọi $viết", "bỏ"]);
  // mở đầu lời báo lỗi: xuống dòng nếu màn hình đang dở một dòng, chọn luồng lỗi; kết thúc: xuống dòng, thoát mã 1
  hàm("$lỗiĐầu", 0, [], [`nạp ${S}`, "đọc_byte 13", "nạp 10", "khác", "nếu_làm", ...ghiChuỗi("\n"), "hết", `nạp ${S}`, "nạp 2", "lưu_byte 12", ...ghiChuỗi("Lỗi: khi chạy: ")]);
  hàm("$lỗiCuối", 0, [], [...ghiChuỗi("\n"), "nạp 1", "gọi $proc_exit"], "dừng");
  const số = p => ["lấy " + p.đối, "đổi_dài", ...(p.trừ1 ? ["nạp_dài 1", "trừ_dài"] : p.đổiDấu ? ["nạp_dài -1", "nhân_dài"] : []), "gọi $ghiSốDài", "bỏ"];
  const phần = ds => ds.flatMap(p => typeof p === "string" ? ghiChuỗi(p) : p.nếu
    ? ["lấy " + p.đối, "nạp 0", p.nếu === "âm" ? "nhỏ_hơn" : "bằng", "nếu_làm", ...phần(p.thì), "không_thì", ...phần(p.khác), "hết"] : số(p));
  const dùng = [...new Set(bài.nhập)];
  for (const m of dùng) {
    const n = G.HÀM_SẴN[m].thamSố;
    if (LỜI[m]) hàm("$sẵn" + m, n, [], ["gọi $lỗiĐầu", "bỏ", ...phần(LỜI[m]), "gọi $lỗiCuối", "bỏ"], null);
    else if (m === 1) hàm("$sẵn1", 1, [], ["lấy 0", "đổi_dài", "gọi $ghiSốDài", "bỏ", ...ghiChuỗi("\n")], null);
    else if (m === 2) hàm("$sẵn2", 2, [], ["lấy 0", "lấy 1", "gọi $viết", "bỏ"], null);
    else if (m === 3) hàm("$sẵn3", 1, [], ["lấy 0", "đổi_dài", "gọi $ghiSốDài", "bỏ"], null);
    else if (m === 11) hàm("$sẵn11", 1, ["tham_số_dài 0"], ["lấy 0", "gọi $ghiSốDài", "bỏ"], null);
  }
  if (nhập) {
    const Đ = S + G.TRANG, CỠ = G.TRANG;   // đệm nhập 64 KiB ở trang sau vùng riêng; +80 vị trí đầu chữ đang đọc (-1: chưa có)
    const lỗi = t => ["gọi $lỗiĐầu", "bỏ", ...ghiChuỗi(t), "gọi $lỗiCuối", "bỏ"];
    const trắng = ["lấy 1", "nạp 32", "bằng", "lấy 1", "nạp 9", "trừ", "nạp 5", "nhỏ_hơn_không_dấu", "hoặc_bit"];   // dấu cách, \t \n \v \f \r
    const bước = [`nạp ${S}`, `nạp ${S}`, "đọc_ô 64", "nạp 1", "cộng", "lưu_ô 64"];
    // còn byte chưa đọc không? Hết thì đọc thêm (fd_read); đang giữa một chữ thì dời chữ đó về đầu đệm trước
    hàm("$cònByte", 0, ["biến 2"], [
      `nạp ${S}`, "đọc_ô 64", `nạp ${S}`, "đọc_ô 68", "nhỏ_hơn", "nếu_làm", "nạp 1", "trả_về", "hết",
      `nạp ${S}`, "đọc_byte 72", "nếu_làm", "nạp 0", "trả_về", "hết",
      `nạp ${S}`, "đọc_ô 80", "gán 1",
      "lấy 1", "nạp 0", "nhỏ_hơn", "nếu_làm", `nạp ${S}`, "nạp 0", "lưu_ô 64", `nạp ${S}`, "nạp 0", "lưu_ô 68", "hết",
      "lấy 1", "nạp 0", "lớn_hơn", "nếu_làm",
      `nạp ${Đ}`, `nạp ${Đ}`, "lấy 1", "cộng", `nạp ${S}`, "đọc_ô 68", "lấy 1", "trừ", "chép_vùng",
      `nạp ${S}`, `nạp ${S}`, "đọc_ô 68", "lấy 1", "trừ", "lưu_ô 68", `nạp ${S}`, `nạp ${S}`, "đọc_ô 64", "lấy 1", "trừ", "lưu_ô 64", `nạp ${S}`, "nạp 0", "lưu_ô 80", "hết",
      `nạp ${S}`, "đọc_ô 68", `nạp ${CỠ}`, "bằng", "nếu_làm", ...lỗi(`một chữ trong dữ liệu nhập dài quá ${CỠ} byte`), "hết",
      `nạp ${S}`, `nạp ${Đ}`, `nạp ${S}`, "đọc_ô 68", "cộng", "lưu_ô 0", `nạp ${S}`, `nạp ${CỠ}`, `nạp ${S}`, "đọc_ô 68", "trừ", "lưu_ô 4",
      `nạp ${S}`, "nạp 0", "lưu_ô 8", "nạp 0", `nạp ${S}`, "nạp 1", `nạp ${S + 8}`, "gọi $fd_read", "bỏ",
      `nạp ${S}`, "đọc_ô 8", "gán 0", "lấy 0", "bằng_không", "nếu_làm", `nạp ${S}`, "nạp 1", "lưu_byte 72", "nạp 0", "trả_về", "hết",
      `nạp ${S}`, `nạp ${S}`, "đọc_ô 68", "lấy 0", "cộng", "lưu_ô 68"], "nạp 1");
    // chữ kế tiếp (dãy không có khoảng trắng): trả vị trí đầu chữ, độ dài để ở +76; hết dữ liệu thì báo như chay.js
    hàm("$chữKế", 0, ["biến 2"], [
      `nạp ${S}`, "nạp -1", "lưu_ô 80",
      "khối", "lặp", "gọi $cònByte", "bằng_không", "nếu_làm", ...lỗi(G.lờiHếtNhập), "hết",
      `nạp ${S}`, "đọc_ô 64", `nạp ${Đ}`, "cộng", "đọc_byte 0", "gán 1", ...trắng, "bằng_không", "thoát_nếu 1", ...bước, "thoát 0", "hết", "hết",
      `nạp ${S}`, `nạp ${S}`, "đọc_ô 64", "lưu_ô 80",
      "khối", "lặp", "gọi $cònByte", "bằng_không", "thoát_nếu 1",
      `nạp ${S}`, "đọc_ô 64", `nạp ${Đ}`, "cộng", "đọc_byte 0", "gán 1", ...trắng, "thoát_nếu 1", ...bước, "thoát 0", "hết", "hết",
      `nạp ${S}`, `nạp ${S}`, "đọc_ô 64", `nạp ${S}`, "đọc_ô 80", "trừ", "lưu_ô 76"], `nạp ${S}\n  đọc_ô 80\n  nạp ${Đ}\n  cộng`);
    // một số nguyên trong khoảng [-giới, giới - 1], giới = 2^31 (tham số 0 là 0) hay 2^63 (số dài); sai thì báo lời của ghep.js
    const [saiĐầu, saiNguyên] = G.lờiSốNhậpSai("\u0000").split("\u0000"), saiDài = G.lờiSốDàiNhậpSai("\u0000").split("\u0000")[1];
    hàm("$đọcSố", 1, ["kết_quả_dài", "biến 6", "biến_dài 2"], [   // biến 1 vị trí, 2 còn mấy byte, 3 âm, 4 đầu chữ, 5 độ dài chữ, 6 chữ số; 7 trị, 8 giới
      "gọi $chữKế", "gán_giữ 4", "gán 1", `nạp ${S}`, "đọc_ô 76", "gán_giữ 5", "gán 2",
      "lấy 0", "nếu_dài", "nạp_dài -9223372036854775808", "không_thì", "nạp_dài 2147483648", "hết", "gán 8",
      "khối",
      "lấy 1", "đọc_byte 0", "nạp 45", "bằng", "gán 3", "lấy 3", "lấy 1", "đọc_byte 0", "nạp 43", "bằng", "hoặc_bit",
      "nếu_làm", "lấy 1", "nạp 1", "cộng", "gán 1", "lấy 2", "nạp 1", "trừ", "gán 2", "hết",
      "lấy 2", "bằng_không", "thoát_nếu 0", "nạp_dài 0", "gán 7",
      "lặp",
      "lấy 1", "đọc_byte 0", "nạp 48", "trừ", "gán_giữ 6", "nạp 9", "lớn_hơn_không_dấu", "thoát_nếu 1",
      "lấy 7", "nạp_dài 922337203685477580", "lớn_hơn_không_dấu_dài", "thoát_nếu 1",
      "lấy 7", "nạp_dài 10", "nhân_dài", "lấy 6", "đổi_dài_không_dấu", "cộng_dài", "gán_giữ 7",
      "lấy 8", "lấy 3", "bằng_không", "đổi_dài_không_dấu", "trừ_dài", "lớn_hơn_không_dấu_dài", "thoát_nếu 1",
      "lấy 1", "nạp 1", "cộng", "gán 1", "lấy 2", "nạp 1", "trừ", "gán_giữ 2", "thoát_nếu 0", "hết",
      "lấy 3", "nếu_dài", "nạp_dài 0", "lấy 7", "trừ_dài", "không_thì", "lấy 7", "hết", "trả_về", "hết",
      "gọi $lỗiĐầu", "bỏ", ...ghiChuỗi(saiĐầu), "lấy 4", "lấy 5", "gọi $viết", "bỏ",
      "lấy 0", "nếu_làm", ...ghiChuỗi(saiDài), "không_thì", ...ghiChuỗi(saiNguyên), "hết", "gọi $lỗiCuối", "bỏ"], "dừng");
    if (dùng.includes(5)) hàm("$sẵn5", 0, [], [], "nạp 0\n  gọi $đọcSố\n  đổi_nguyên_dài");
    if (dùng.includes(12)) hàm("$sẵn12", 0, ["kết_quả_dài"], [], "nạp 1\n  gọi $đọcSố");
  }
  hàm("_start", 0, [], [`nạp ${S}`, "nạp 1", "lưu_byte 12", `nạp ${S}`, "nạp 10", "lưu_byte 13", "gọi _", "bỏ"], null);
  const văn = G.đọcNgược(byte, vi) + "\n" + d.join("\n");
  return G.ghép(văn, vi, { wasi: { trangBài: bài.trang ?? 0, thêmTrang: nhập ? 2 : 1, phụ: { chỗ: S + 256, byte: lời } } });
}
module.exports = { đóngGói, LỜI };
