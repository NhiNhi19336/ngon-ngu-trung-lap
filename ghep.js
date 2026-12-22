// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Tầng 3 <-> tầng 4: ghép lệnh chữ thành byte WebAssembly, và đọc ngược byte ra chữ.
// Gói ngôn ngữ = { từ: [loại, mã, số toán hạng] }
//   loại 0 = chỉ thị     (mã 1 = khai báo hàm: tên + số tham số; mã 2 = thêm một nhóm biến cục bộ số nguyên (i32);
//                          mã 5 = thêm một nhóm biến cục bộ số thực (f64). Các nhóm xếp theo thứ tự viết, số thứ tự biến
//                          đếm tiếp sau tham số: "biến 2 / biến_thực 1" là biến 2, 3 số nguyên rồi biến 4 số thực (khi có 2 tham số);
//                          mã 3 = một đoạn dữ liệu: chuỗi trong ngoặc kép, đặt nối tiếp vào bộ nhớ từ vị trí 0;
//                          mã 4 = cỡ bộ nhớ tính bằng trang 64 KiB, 0..256; không ghi thì vừa đủ cho dữ liệu, ít nhất 1 trang;
//                          mã 6 = tham số số k (đếm từ 0) của hàm là số thực (f64); mã 7 = hàm trả về số thực (f64).
//                          Hai chỉ thị này ghi ngay sau dòng khai báo hàm, trước biến và lệnh; không ghi thì tham số
//                          và kết quả là số nguyên (i32), như mọi bài trước đó)
//   lệnh đọc ô / lưu ô (i32.load 40 / i32.store 54) đọc, ghi 4 byte; số đi kèm là độ lệch cộng vào địa chỉ;
//            canh lề luôn là 4 byte (byte canh = 2), nên tầng 3 không cần ghi. Đọc ô / lưu ô số thực
//            (f64.load 43 / f64.store 57) đọc, ghi 8 byte, canh lề 8 byte (byte canh = 3)
//   loại 1 = lệnh máy    (mã là byte thật, hoặc một dãy byte như [4, 127])
//   loại 2 = từ khóa câu (chỉ dùng ở tầng 1, không sinh byte; mã 1 = vòng "khi")
//   loại 3 = hàm có sẵn của máy chủ. Mô-đun nhập nó từ ngoài dưới tên trung lập: mô-đun "@", tên "3:<mã>".
//            mã 1 = in một số nguyên rồi xuống dòng          (lấy 1 số trên ngăn xếp)
//            mã 2 = ghi một chuỗi trong bộ nhớ, không xuống dòng (lấy vị trí, độ dài tính bằng byte UTF-8)
//            mã 3 = ghi một số nguyên, không xuống dòng       (lấy 1 số)
//            mã 4 = báo chỉ số nằm ngoài mảng rồi dừng bài     (lấy chỉ số, số phần tử)
//            mã 5 = nhập một số nguyên từ dữ liệu nhập       (không lấy gì, để lại 1 số trên ngăn xếp)
//            mã 6 = ghi một số thực, không xuống dòng       (lấy 1 số thực f64)
//            mã 7 = báo không có mảng số nguyên mang số thứ tự đó rồi dừng bài (lấy số thứ tự, số mảng số nguyên của bài)
//            mã 8 = nhập một số thực từ dữ liệu nhập         (không lấy gì, để lại 1 số thực f64; số nguyên như 3 cũng nhận, ra 3.0)
//            mã 9 = báo không có mảng số thực mang số thứ tự đó rồi dừng bài (lấy số thứ tự, số mảng số thực của bài)
//            mã 10 = báo hết chỗ cho mảng khai trong hàm rồi dừng bài (lấy số byte cần, số byte vùng đó có)
//   Số thực là f64 (IEEE 754, 8 byte). "nạp_thực" (f64.const 68) đi kèm một số thực viết bằng dấu chấm: 3.5, -0.25, 1e+21,
//   inf, -inf, nan. Ghi ra 8 byte (thứ tự byte nhỏ trước); đọc ngược ra cách viết ngắn nhất mà đọc lại vẫn đúng từng bit.
//            Không dùng hàm nào thì mô-đun không có đoạn nhập. Có dữ liệu, dùng mã 2, đọc/lưu ô hay ghi cỡ bộ nhớ thì mô-đun có
//            bộ nhớ, xuất ra dưới tên trung lập "@" (tên hàm không được bắt đầu bằng @ nên không trùng).
// Số đi kèm ghi bằng LEB128: có dấu cho "nạp" (i32.const), không dấu cho mọi chỗ khác (trừ số thực của nạp_thực: 8 byte).
//
// Lõi không thuộc tiếng nào: nó là danh sách nghĩa LÕI bên dưới, mỗi nghĩa là một con số của mã máy.
// Gói tiếng nào (kể cả tiếng Anh) cũng chỉ đặt tên hiển thị cho các nghĩa đó, ngang hàng nhau.
// Gói thiếu tên cho nghĩa nào thì nghĩa đó hiện bằng tên trung lập: @ + số lệnh.
//   @33 = lệnh 33 (gán)   @4.127 = dãy [4, 127] (nếu ra giá trị)   @0:1 = khai báo hàm   @0:2 = số biến   @2:1 = vòng khi
//   @3:1 = in một số nguyên   @3:2 = ghi chuỗi   @3:3 = ghi số   @0:3 = đoạn dữ liệu
//   @0:4 = cỡ bộ nhớ   @40 = đọc ô   @54 = lưu ô   @79 = lớn hơn hoặc bằng (không dấu)   @0 = dừng
//   @2:2 = khai báo mảng (chỉ trong câu)   @3:4 = báo ngoài mảng   @3:5 = nhập một số nguyên
//   Số thực: @0:5 = nhóm biến số thực   @68 = nạp số thực   @160 @161 @162 @163 = cộng trừ nhân chia   @154 = đổi dấu
//   @97 @98 @99 @100 @101 @102 = so sánh == != < > <= >=   @156 = làm tròn xuống   @183 = đổi số nguyên sang số thực
//   @170 = đổi số thực sang số nguyên (bỏ phần lẻ)   @3:6 = ghi số thực   @2:3 = phần nguyên (chỉ trong câu)
//   Truyền mảng: @2:4 = độ dài mảng (chỉ trong câu)   @3:7 = báo không có mảng
//   Hàm dùng số thực: @0:6 = tham số số thực   @0:7 = kết quả số thực   @2:5 = chữ số_thực trong câu (x: số_thực)
//   Nhập số thực: @3:8 = nhập một số thực
//   Logic (chỉ trong câu): @2:6 = và   @2:7 = hoặc   @2:8 = không
//   Hàm toán: @159 = căn bậc hai   @153 = giá trị tuyệt đối số thực   @164 @165 = nhỏ nhất, lớn nhất của hai số thực
//             @2:9 = giá trị tuyệt đối   @2:10 = nhỏ nhất   @2:11 = lớn nhất (chỉ trong câu, nhận cả số nguyên lẫn số thực)
//   Mảng số thực: @43 = đọc ô số thực   @57 = lưu ô số thực (8 byte)   @3:9 = báo không có mảng số thực
//   Vòng đếm (chỉ trong câu): @2:12 = cho   @2:13 = đến   (cho i = 1 đến 10 { ... }); câu dùng @12 (thoát) để ra khỏi vòng
//   Nếu ra số thực: @4.124 = nếu có giá trị số thực   Lũy thừa: @2:15 = lũy thừa (chỉ trong câu)
//   Hằng: @2:16 = khai báo hằng (chỉ trong câu, không có trong mã máy)
//   Phép bit số nguyên: @113 = và từng bit   @114 = hoặc từng bit   @115 = hoặc loại trừ   @116 = dịch trái   @117 = dịch phải (giữ dấu)
//   Số nguyên dài 64 bit: @0:8 = tham số số dài   @0:9 = kết quả số dài   @0:10 = nhóm biến số dài   @66 = nạp số dài
//     @124 @125 @126 @127 @129 = cộng trừ nhân chia dư   @81 @82 @83 @85 @87 @89 = so sánh == != < > <= >=
//     @172 = đổi số nguyên sang số dài   @185 = đổi số dài sang số thực   @4.126 = nếu có giá trị số dài
//     @3:11 = ghi số dài   @3:12 = nhập một số dài   @2:18 = chữ số_dài trong câu
//   Chuỗi nối, so sánh: @252.10 = chép vùng nhớ (memory.copy)   @45 = đọc một byte   @58 = lưu một byte   @3:14 = báo hết chỗ chuỗi
//     @167 = đổi số dài sang số nguyên (giữ 32 bit thấp)   @2:22 = chuỗi_số (đổi số nguyên, số dài ra chuỗi, chỉ trong câu)
//   Chạy song song (SIMD, 128 bit một lần): @0:11 = nhóm biến 128 bit   @253.0 = đọc 16 byte   @253.11 = lưu 16 byte
//     @253.174 @253.181 = cộng, nhân 4 số nguyên cùng lúc   @253.240 @253.242 = cộng, nhân 2 số thực cùng lúc
//     @253.27 @253.33 = lấy một làn số nguyên / số thực   @3:13 = báo hai mảng khác số phần tử
//   Đủ 236 lệnh song song (bước 42, khối sinh bởi cong-cu/tao-simd.js): đọc/lưu ô viết độ lệch; đọc/lưu một làn viết độ lệch rồi làn;
//     lấy/thay làn viết làn; @253.12 (nạp_128) viết 16 byte -128..255; @253.13 (trộn_16_nguyên_8) viết 16 chỉ số làn 0..31
//     Câu: @2:19 = cộng_mảng   @2:20 = nhân_mảng   @2:21 = tổng_mảng (trình dịch sinh lệnh song song và phần dư)
//   Chuỗi là giá trị: @2:17 = chữ chuỗi trong câu (x: chuỗi, hàm f(): chuỗi); trong máy chuỗi là một số nguyên chỉ chỗ
//   Mảng khai trong hàm: @3:10 = báo hết chỗ cho mảng khai trong hàm
//   Làm tròn: @155 = làm tròn lên   @166 = chép dấu (độ lớn của số trước, dấu của số sau)   @2:14 = làm tròn kiểu sách (chỉ trong câu)
const fs = require("fs");

// ---- SINH BỞI cong-cu/tao-simd.js: đừng sửa tay, sửa script rồi chạy lại (node cong-cu/tao-simd.js) ----
// Lệnh song song (SIMD): 236 lệnh, byte 253 rồi số lệnh LEB128. [loại, mã, số toán hạng]; canh lề tự nhiên theo số byte đọc/lưu.
const SIMD_LÕI = [
  [1, [253, 0], 1], [1, [253, 1], 1], [1, [253, 2], 1], [1, [253, 3], 1], [1, [253, 4], 1], [1, [253, 5], 1], [1, [253, 6], 1], [1, [253, 7], 1], [1, [253, 8], 1], [1, [253, 9], 1], [1, [253, 10], 1], [1, [253, 11], 1],
  [1, [253, 12], 16], [1, [253, 13], 16], [1, [253, 14], 0], [1, [253, 15], 0], [1, [253, 16], 0], [1, [253, 17], 0], [1, [253, 18], 0], [1, [253, 19], 0], [1, [253, 20], 0], [1, [253, 21], 1], [1, [253, 22], 1], [1, [253, 23], 1],
  [1, [253, 24], 1], [1, [253, 25], 1], [1, [253, 26], 1], [1, [253, 27], 1], [1, [253, 28], 1], [1, [253, 29], 1], [1, [253, 30], 1], [1, [253, 31], 1], [1, [253, 32], 1], [1, [253, 33], 1], [1, [253, 34], 1], [1, [253, 35], 0],
  [1, [253, 36], 0], [1, [253, 37], 0], [1, [253, 38], 0], [1, [253, 39], 0], [1, [253, 40], 0], [1, [253, 41], 0], [1, [253, 42], 0], [1, [253, 43], 0], [1, [253, 44], 0], [1, [253, 45], 0], [1, [253, 46], 0], [1, [253, 47], 0],
  [1, [253, 48], 0], [1, [253, 49], 0], [1, [253, 50], 0], [1, [253, 51], 0], [1, [253, 52], 0], [1, [253, 53], 0], [1, [253, 54], 0], [1, [253, 55], 0], [1, [253, 56], 0], [1, [253, 57], 0], [1, [253, 58], 0], [1, [253, 59], 0],
  [1, [253, 60], 0], [1, [253, 61], 0], [1, [253, 62], 0], [1, [253, 63], 0], [1, [253, 64], 0], [1, [253, 65], 0], [1, [253, 66], 0], [1, [253, 67], 0], [1, [253, 68], 0], [1, [253, 69], 0], [1, [253, 70], 0], [1, [253, 71], 0],
  [1, [253, 72], 0], [1, [253, 73], 0], [1, [253, 74], 0], [1, [253, 75], 0], [1, [253, 76], 0], [1, [253, 77], 0], [1, [253, 78], 0], [1, [253, 79], 0], [1, [253, 80], 0], [1, [253, 81], 0], [1, [253, 82], 0], [1, [253, 83], 0],
  [1, [253, 84], 2], [1, [253, 85], 2], [1, [253, 86], 2], [1, [253, 87], 2], [1, [253, 88], 2], [1, [253, 89], 2], [1, [253, 90], 2], [1, [253, 91], 2], [1, [253, 92], 1], [1, [253, 93], 1], [1, [253, 94], 0], [1, [253, 95], 0],
  [1, [253, 96], 0], [1, [253, 97], 0], [1, [253, 98], 0], [1, [253, 99], 0], [1, [253, 100], 0], [1, [253, 101], 0], [1, [253, 102], 0], [1, [253, 103], 0], [1, [253, 104], 0], [1, [253, 105], 0], [1, [253, 106], 0], [1, [253, 107], 0],
  [1, [253, 108], 0], [1, [253, 109], 0], [1, [253, 110], 0], [1, [253, 111], 0], [1, [253, 112], 0], [1, [253, 113], 0], [1, [253, 114], 0], [1, [253, 115], 0], [1, [253, 116], 0], [1, [253, 117], 0], [1, [253, 118], 0], [1, [253, 119], 0],
  [1, [253, 120], 0], [1, [253, 121], 0], [1, [253, 122], 0], [1, [253, 123], 0], [1, [253, 124], 0], [1, [253, 125], 0], [1, [253, 126], 0], [1, [253, 127], 0], [1, [253, 128], 0], [1, [253, 129], 0], [1, [253, 130], 0], [1, [253, 131], 0],
  [1, [253, 132], 0], [1, [253, 133], 0], [1, [253, 134], 0], [1, [253, 135], 0], [1, [253, 136], 0], [1, [253, 137], 0], [1, [253, 138], 0], [1, [253, 139], 0], [1, [253, 140], 0], [1, [253, 141], 0], [1, [253, 142], 0], [1, [253, 143], 0],
  [1, [253, 144], 0], [1, [253, 145], 0], [1, [253, 146], 0], [1, [253, 147], 0], [1, [253, 148], 0], [1, [253, 149], 0], [1, [253, 150], 0], [1, [253, 151], 0], [1, [253, 152], 0], [1, [253, 153], 0], [1, [253, 155], 0], [1, [253, 156], 0],
  [1, [253, 157], 0], [1, [253, 158], 0], [1, [253, 159], 0], [1, [253, 160], 0], [1, [253, 161], 0], [1, [253, 163], 0], [1, [253, 164], 0], [1, [253, 167], 0], [1, [253, 168], 0], [1, [253, 169], 0], [1, [253, 170], 0], [1, [253, 171], 0],
  [1, [253, 172], 0], [1, [253, 173], 0], [1, [253, 174], 0], [1, [253, 177], 0], [1, [253, 181], 0], [1, [253, 182], 0], [1, [253, 183], 0], [1, [253, 184], 0], [1, [253, 185], 0], [1, [253, 186], 0], [1, [253, 188], 0], [1, [253, 189], 0],
  [1, [253, 190], 0], [1, [253, 191], 0], [1, [253, 192], 0], [1, [253, 193], 0], [1, [253, 195], 0], [1, [253, 196], 0], [1, [253, 199], 0], [1, [253, 200], 0], [1, [253, 201], 0], [1, [253, 202], 0], [1, [253, 203], 0], [1, [253, 204], 0],
  [1, [253, 205], 0], [1, [253, 206], 0], [1, [253, 209], 0], [1, [253, 213], 0], [1, [253, 214], 0], [1, [253, 215], 0], [1, [253, 216], 0], [1, [253, 217], 0], [1, [253, 218], 0], [1, [253, 219], 0], [1, [253, 220], 0], [1, [253, 221], 0],
  [1, [253, 222], 0], [1, [253, 223], 0], [1, [253, 224], 0], [1, [253, 225], 0], [1, [253, 227], 0], [1, [253, 228], 0], [1, [253, 229], 0], [1, [253, 230], 0], [1, [253, 231], 0], [1, [253, 232], 0], [1, [253, 233], 0], [1, [253, 234], 0],
  [1, [253, 235], 0], [1, [253, 236], 0], [1, [253, 237], 0], [1, [253, 239], 0], [1, [253, 240], 0], [1, [253, 241], 0], [1, [253, 242], 0], [1, [253, 243], 0], [1, [253, 244], 0], [1, [253, 245], 0], [1, [253, 246], 0], [1, [253, 247], 0],
  [1, [253, 248], 0], [1, [253, 249], 0], [1, [253, 250], 0], [1, [253, 251], 0], [1, [253, 252], 0], [1, [253, 253], 0], [1, [253, 254], 0], [1, [253, 255], 0],
];
const SIMD_CANH = { "[253,0]": 4, "[253,1]": 3, "[253,2]": 3, "[253,3]": 3, "[253,4]": 3, "[253,5]": 3, "[253,6]": 3, "[253,7]": 0, "[253,8]": 1, "[253,9]": 2, "[253,10]": 3, "[253,11]": 4, "[253,92]": 2, "[253,93]": 3 };   // đọc/lưu ô: byte canh lề (2^k byte)
const SIMD_LÀN = { "[253,21]": 16, "[253,22]": 16, "[253,23]": 16, "[253,24]": 8, "[253,25]": 8, "[253,26]": 8, "[253,27]": 4, "[253,28]": 4, "[253,29]": 2, "[253,30]": 2, "[253,31]": 4, "[253,32]": 4, "[253,33]": 2, "[253,34]": 2 };   // một byte chỉ làn: số làn
const SIMD_Ô_LÀN = { "[253,84]": [0, 16], "[253,85]": [1, 8], "[253,86]": [2, 4], "[253,87]": [3, 2], "[253,88]": [0, 16], "[253,89]": [1, 8], "[253,90]": [2, 4], "[253,91]": [3, 2] };   // đọc/lưu một làn: [canh lề, số làn]; viết độ_lệch rồi làn
// ---- HẾT PHẦN SINH ----

// [loại, mã, số toán hạng] của mọi nghĩa ngôn ngữ biết
const LÕI = [
  [0, 1, 0], [0, 2, 0], [0, 3, 0], [0, 4, 0], [0, 5, 0], [0, 6, 1], [0, 7, 0],
  [1, 32, 1], [1, 33, 1], [1, 34, 1], [1, 65, 1],
  [1, 106, 0], [1, 107, 0], [1, 108, 0], [1, 109, 0], [1, 111, 0],
  [1, 74, 0], [1, 72, 0], [1, 70, 0], [1, 71, 0], [1, 78, 0], [1, 76, 0], [1, 69, 0],
  [1, [4, 127], 0], [1, [4, 64], 0], [1, 5, 0], [1, [2, 64], 0], [1, [3, 64], 0],
  [1, 12, 1], [1, 13, 1], [1, 15, 0], [1, 16, 1], [1, 26, 0], [1, 11, 0],
  [1, 40, 1], [1, 54, 1], [1, 79, 0], [1, 0, 0],
  [1, 68, 1], [1, 160, 0], [1, 161, 0], [1, 162, 0], [1, 163, 0], [1, 154, 0],
  [1, 97, 0], [1, 98, 0], [1, 99, 0], [1, 100, 0], [1, 101, 0], [1, 102, 0],
  [1, 156, 0], [1, 183, 0], [1, 170, 0],
  [1, 159, 0], [1, 153, 0], [1, 164, 0], [1, 165, 0],
  [1, 43, 1], [1, 57, 1],
  [1, 155, 0], [1, 166, 0], [1, [4, 124], 0],
  [1, 113, 0], [1, 114, 0], [1, 115, 0], [1, 116, 0], [1, 117, 0],
  [1, 118, 0], [1, 110, 0], [1, 112, 0], [1, 73, 0], [1, 75, 0], [1, 77, 0], [1, 173, 0], [2, 23, 0],
  [0, 8, 1], [0, 9, 0], [0, 10, 0], [1, 66, 1], [1, 124, 0], [1, 125, 0], [1, 126, 0], [1, 127, 0], [1, 129, 0],
  [1, 81, 0], [1, 82, 0], [1, 83, 0], [1, 85, 0], [1, 87, 0], [1, 89, 0], [1, 172, 0], [1, 185, 0], [1, [4, 126], 0],
  [1, [252, 10], 0], [1, 45, 1], [1, 58, 1], [1, 167, 0], [2, 22, 0], [3, 14, 0],
  [1, 41, 1], [1, 55, 1], [3, 15, 0], [1, [253, 206], 0], [1, [253, 213], 0], [1, [253, 29], 1],
  [0, 12, 1], [0, 13, 0], [0, 14, 0], [1, 67, 1], [1, 146, 0], [1, 147, 0], [1, 148, 0], [1, 149, 0], [1, 91, 0], [1, 92, 0], [1, 93, 0], [1, 94, 0], [1, 95, 0], [1, 96, 0],
  [1, 140, 0], [1, 142, 0], [1, 168, 0], [1, 178, 0], [1, 180, 0], [1, 182, 0], [1, 187, 0], [1, [4, 125], 0], [3, 16, 0], [3, 17, 0], [1, 42, 1], [1, 56, 1],
  [1, [253, 228], 0], [1, [253, 230], 0], [1, [253, 31], 1], [2, 24, 0],
  [0, 11, 0], [1, [253, 0], 1], [1, [253, 11], 1], [1, [253, 174], 0], [1, [253, 181], 0], [1, [253, 240], 0], [1, [253, 242], 0], [1, [253, 27], 1], [1, [253, 33], 1],
  [2, 27, 0], [2, 28, 0], [3, 18, 0], [3, 19, 0], [1, 121, 0], [1, 186, 0],
  [2, 29, 0], [2, 30, 0], [2, 31, 0], [2, 32, 0], [3, 20, 0], [3, 21, 0], [2, 33, 0], [3, 22, 0], [2, 34, 0], [2, 35, 0], [2, 36, 0], [3, 23, 0], [3, 24, 0], [1, 17, 1], [0, 15, 0], [2, 37, 0],
  [2, 25, 0], [2, 26, 0], [1, 80, 0], [1, 84, 0], [1, 86, 0], [1, 128, 0], [1, 130, 0], [1, 131, 0], [1, 132, 0], [1, 133, 0], [1, 134, 0], [1, 135, 0], [1, 136, 0],
  [2, 1, 0], [2, 2, 0], [2, 3, 0], [2, 4, 0], [2, 5, 0], [2, 6, 0], [2, 7, 0], [2, 8, 0], [2, 9, 0], [2, 10, 0], [2, 11, 0], [2, 12, 0], [2, 13, 0], [2, 14, 0], [2, 15, 0], [2, 16, 0], [2, 17, 0], [2, 18, 0], [2, 19, 0], [2, 20, 0], [2, 21, 0],
  [3, 1, 0], [3, 2, 0], [3, 3, 0], [3, 4, 0], [3, 5, 0], [3, 6, 0], [3, 7, 0], [3, 8, 0], [3, 9, 0], [3, 10, 0], [3, 11, 0], [3, 12, 0], [3, 13, 0],
];
for (const m of SIMD_LÕI) if (!LÕI.some(x => JSON.stringify(x) === JSON.stringify(m))) LÕI.push(m);   // đủ 236 lệnh song song, 14 lệnh đầu đã có từ bước 23
const SỐ_NGUYÊN = 0x7F, SỐ_THỰC = 0x7C, SỐ_DÀI = 0x7E, SỐ_128 = 0x7B, SỐ_THỰC_32 = 0x7D;   // kiểu i32, f64, i64, v128, f32 trong mã máy
const TÊN_KIỂU = { [SỐ_THỰC]: "số thực", [SỐ_DÀI]: "số dài", [SỐ_THỰC_32]: "số thực 32 bit" };
// Hàm có sẵn (loại 3): số tham số nhận vào (i32, trừ khi kiểu ghi khác), có trả một số hay không (số nguyên, trừ khi kiểuTrả ghi khác)
const HÀM_SẴN = { 1: { thamSố: 1, trả: false }, 2: { thamSố: 2, trả: false }, 3: { thamSố: 1, trả: false }, 4: { thamSố: 2, trả: false },
  5: { thamSố: 0, trả: true }, 6: { thamSố: 1, kiểu: [0x7C], trả: false }, 7: { thamSố: 2, trả: false },
  8: { thamSố: 0, trả: true, kiểuTrả: 0x7C }, 9: { thamSố: 2, trả: false }, 10: { thamSố: 2, trả: false },
  11: { thamSố: 1, kiểu: [0x7E], trả: false }, 12: { thamSố: 0, trả: true, kiểuTrả: 0x7E }, 13: { thamSố: 2, trả: false }, 14: { thamSố: 2, trả: false }, 15: { thamSố: 2, trả: false },
  18: { thamSố: 2, trả: false }, 19: { thamSố: 3, trả: false }, 20: { thamSố: 3, trả: false }, 21: { thamSố: 1, trả: false }, 22: { thamSố: 0, trả: false }, 23: { thamSố: 0, trả: false }, 24: { thamSố: 2, trả: false },
  16: { thamSố: 1, kiểu: [0x7D], trả: false }, 17: { thamSố: 2, trả: false } };
const kiểuThamSốSẵn = m => HÀM_SẴN[m].kiểu ?? Array(HÀM_SẴN[m].thamSố).fill(0x7F);
const MÔ_ĐUN_SẴN = "@", tênNhập = mã => `3:${mã}`;
const tênTrungLập = (loại, mã) => loại === 1 ? "@" + [].concat(mã).join(".") : `@${loại}:${mã}`;
const THEO_TÊN_TL = new Map(LÕI.map(m => [tênTrungLập(m[0], m[1]), m]));
// Tra một từ: tên trong gói, hoặc tên trung lập (@...) có trong LÕI
const tra = (gói, w) => gói[w] ?? THEO_TÊN_TL.get(w) ?? null;

const chuẩn = s => s.normalize("NFC");               // gõ kiểu tổ hợp hay dựng sẵn đều ra cùng một chữ

function nạpGói(tên) {
  const thô = JSON.parse(fs.readFileSync(`${__dirname}/goi/${tên}.json`, "utf8"));
  const gói = {};
  for (const [từ, mục] of Object.entries(thô)) gói[chuẩn(từ)] = mục;
  return gói;
}
const góiCóSẵn = () => fs.readdirSync(`${__dirname}/goi`).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5)).sort();

// ---- LEB128: mỗi byte giữ 7 bit, bit cao = "còn nữa" ----
function uleb(n) {                                   // không dấu
  const ra = [];
  do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 0x80; ra.push(b); } while (n);
  return ra;
}
function sleb(n) {                                   // có dấu (i32)
  const ra = []; n |= 0;
  for (;;) {
    const b = n & 0x7F; n >>= 7;
    if ((n === 0 && !(b & 0x40)) || (n === -1 && (b & 0x40))) { ra.push(b); return ra; }
    ra.push(b | 0x80);
  }
}
function slebDài(n) {                                // có dấu (i64), n là BigInt
  const ra = [];
  for (;;) {
    const b = Number(n & 0x7Fn); n >>= 7n;
    if ((n === 0n && !(b & 0x40)) || (n === -1n && (b & 0x40))) { ra.push(b); return ra; }
    ra.push(b | 0x80);
  }
}
function đọcSlebDài(b, i) {
  let n = 0n, dời = 0n, x;
  do { x = b[i++]; n |= BigInt(x & 0x7F) << dời; dời += 7n; } while (x & 0x80);
  if (dời < 64n && (x & 0x40)) n |= -1n << dời;
  return [BigInt.asIntN(64, n), i];
}
const DÀI_NHỎ = -(2n ** 63n), DÀI_LỚN = 2n ** 63n - 1n;
function sốDài(chữ, chỗ) {                           // chữ số nguyên -> BigInt trong khoảng i64, sai thì báo
  if (!/^-?\d+$/.test(chữ) || BigInt(chữ) < DÀI_NHỎ || BigInt(chữ) > DÀI_LỚN) throw new Error(`${chỗ}: "${chữ}" không phải số dài hợp lệ (${DÀI_NHỎ}..${DÀI_LỚN})`);
  return BigInt(chữ);
}
function đọcUleb(b, i) { let n = 0, bậc = 1, x; do { x = b[i++]; n += (x & 0x7F) * bậc; bậc *= 128; } while (x & 0x80); return [n, i]; }
function đọcSleb(b, i) {
  let n = 0, dời = 0, x;
  do { x = b[i++]; n |= (x & 0x7F) << dời; dời += 7; } while (x & 0x80);
  if (dời < 32 && (x & 0x40)) n |= -1 << dời;
  return [n | 0, i];
}

const MÃ_NẠP = 0x41, MÃ_GỌI = 0x10;                 // i32.const, call
// Gọi gián tiếp (call_indirect, 0x11): toán hạng là chữ ký viết liền một chữ, "kiểu,kiểu:kết_quả" bằng số kiểu của máy
// (127 số nguyên, 124 số thực, 126 số dài, 125 số thực 32 bit), ví dụ 127,124:124 hay :127. Trình ghép tìm kiểu hàm trùng
// chữ ký (kiểu đầu tiên trùng), không có thì thêm kiểu mới; theo sau là byte 0 (bảng 0). Bảng hàm khai bằng bảng_hàm (@0:15).
const MÃ_GỌI_GIÁN = 0x11, KIỂU_MÁY = [0x7F, 0x7C, 0x7E, 0x7D];
const đọcChữKý = (s, chỗ) => {
  const m = /^((?:\d+)(?:,\d+)*)?:(\d+)?$/.exec(s ?? "");
  if (!m) throw new Error(`${chỗ}: chữ ký gọi gián tiếp viết "kiểu,kiểu:kết_quả" (số kiểu máy 127, 124, 126, 125), ví dụ 127,124:124, gặp "${s}"`);
  const tham = m[1] ? m[1].split(",").map(Number) : [], trả = m[2] ? [Number(m[2])] : [];
  if (![...tham, ...trả].every(k => KIỂU_MÁY.includes(k))) throw new Error(`${chỗ}: kiểu máy chỉ có 127, 124, 126, 125, gặp "${s}"`);
  return { tham, trả };
};
const viếtChữKý = k => `${k.tham.join(",")}:${k.trả.join("")}`;
const MÃ_NẠP_THỰC = 0x44;                             // f64.const: 8 byte số thực theo sau
const MÃ_NẠP_DÀI = 0x42;                              // i64.const: LEB128 có dấu 64 bit
const MÃ_NẠP_THỰC_32 = 0x43;                          // f32.const: 4 byte số thực 32 bit theo sau

// ---- Số thực f64 ----
// Viết một số thực cho người đọc (máy chạy in ra): cách viết ngắn nhất mà đọc lại ra đúng số đó; số tròn thêm ".0"
// cho biết đây là số thực; vô cực và "không phải số" viết theo quy ước IEEE: inf, -inf, nan. Mọi tiếng in giống nhau.
function viếtSốThực(x) {
  if (Number.isNaN(x)) return "nan";
  if (x === Infinity) return "inf";
  if (x === -Infinity) return "-inf";
  if (Object.is(x, -0)) return "-0.0";
  const s = String(x);
  return /^-?\d+$/.test(s) ? s + ".0" : s;
}
// Cách viết số thực (một cách cho mọi chỗ: tầng 3, dữ liệu nhập, đối số): dấu chấm, có thể có mũ; inf, nan viết riêng
const VIẾT_SỐ_THỰC = /^[+-]?(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?$/;
const NAN_DƯƠNG = "000000000000f87f", NAN_ÂM = "000000000000f8ff";   // nan chuẩn (hex, byte nhỏ trước)
function byteSốThực(chữ, chỗ) {                      // chữ tầng 3 -> 8 byte
  const b = new Uint8Array(8), v = new DataView(b.buffer);
  if (chữ === "nan" || chữ === "-nan") return [...(chữ === "nan" ? NAN_DƯƠNG : NAN_ÂM).match(/../g).map(h => parseInt(h, 16))];
  let x;
  if (chữ === "inf" || chữ === "+inf") x = Infinity;
  else if (chữ === "-inf") x = -Infinity;
  else if (VIẾT_SỐ_THỰC.test(chữ)) { x = Number(chữ); if (!Number.isFinite(x)) throw new Error(`${chỗ}: "${chữ}" quá lớn, vượt giới hạn số thực (viết inf nếu muốn vô cực)`); }
  else throw new Error(`${chỗ}: "${chữ}" không phải số thực (viết bằng dấu chấm: 3.5, -0.25, 1e+21, inf, -inf, nan)`);
  v.setFloat64(0, x, true); return [...b];
}
function chữSốThực(byte8) {                          // 8 byte -> chữ tầng 3 (đọc lại ra đúng 8 byte đó)
  const x = new DataView(new Uint8Array(byte8).buffer).getFloat64(0, true);
  if (Number.isNaN(x)) {
    const h = byte8.map(c => c.toString(16).padStart(2, "0")).join("");
    if (h === NAN_DƯƠNG) return "nan"; if (h === NAN_ÂM) return "-nan";
    throw new Error(`Số thực nan loại riêng (byte ${h}) bản này chưa đọc ngược được`);
  }
  return viếtSốThực(x);
}
// ---- Số thực 32 bit (f32) ----
// Viết cho người đọc: cách viết ngắn nhất mà làm tròn về 32 bit ra đúng số đó (0.1 chứ không 0.10000000149011612)
function viếtSốThực32(x) {
  if (!Number.isFinite(x) || x === 0) return viếtSốThực(x);
  for (let p = 1; p <= 9; p++) { const s = x.toPrecision(p); if (Math.fround(Number(s)) === x) return viếtSốThực(Number(s)); }
  return viếtSốThực(x);
}
const NAN_32_DƯƠNG = "0000c07f", NAN_32_ÂM = "0000c0ff";
function byteSốThực32(chữ, chỗ) {                    // chữ tầng 3 -> 4 byte (làm tròn về số thực 32 bit gần nhất)
  if (chữ === "nan" || chữ === "-nan") return [...(chữ === "nan" ? NAN_32_DƯƠNG : NAN_32_ÂM).match(/../g).map(h => parseInt(h, 16))];
  const x = new DataView(new Uint8Array(byteSốThực(chữ, chỗ)).buffer).getFloat64(0, true);
  if (Number.isFinite(x) && !Number.isFinite(Math.fround(x))) throw new Error(`${chỗ}: "${chữ}" quá lớn, vượt giới hạn số thực 32 bit (khoảng 3.4e+38)`);
  const b = new Uint8Array(4); new DataView(b.buffer).setFloat32(0, x, true); return [...b];
}
function chữSốThực32(byte4) {                        // 4 byte -> chữ tầng 3 (đọc lại ra đúng 4 byte đó)
  const x = new DataView(new Uint8Array(byte4).buffer).getFloat32(0, true);
  if (Number.isNaN(x)) {
    const h = byte4.map(c => c.toString(16).padStart(2, "0")).join("");
    if (h === NAN_32_DƯƠNG) return "nan"; if (h === NAN_32_ÂM) return "-nan";
    throw new Error(`Số thực 32 bit nan loại riêng (byte ${h}) bản này chưa đọc ngược được`);
  }
  return viếtSốThực32(x);
}
// Lệnh đọc / lưu ô và byte canh lề của nó: i32.load, i32.store canh 2^2 = 4 byte; f64.load, f64.store canh 2^3 = 8 byte
const CANH_Ô = { "40": 2, "54": 2, "43": 3, "57": 3, "45": 0, "58": 0, "41": 3, "55": 3, "42": 2, "56": 2, "[253,0]": 4, "[253,11]": 4 , ...SIMD_CANH };   // theo khóa lệnh; 16 byte canh 2^4
const LÀN = { "[253,27]": 4, "[253,33]": 2, "[253,29]": 2, "[253,31]": 4 , ...SIMD_LÀN };    // lấy một làn: số làn (4 số nguyên, 2 số thực hay 2 số dài), một byte chỉ làn đi sau lệnh
const MÃ_NẠP_128 = "[253,12]", MÃ_TRỘN = "[253,13]";   // nạp_128: 16 byte (-128..255); trộn_16_nguyên_8: 16 chỉ số làn (0..31)
function mộtByte(chữ, chỗ, từ, nhỏ, lớn) {
  const n = Number(chữ);
  if (!/^-?\d+$/.test(chữ) || n < nhỏ || n > lớn) throw new Error(`${chỗ}: "${từ}" cần 16 số, mỗi số từ ${nhỏ} đến ${lớn}, gặp "${chữ}"`);
  return n;
}
const TIỀN_TỐ = 253;                             // lệnh song song: byte 253 rồi số lệnh (LEB128 không dấu)
const TIỀN_TỐ_NHỚ = 252;                         // lệnh bộ nhớ khối: byte 252 rồi số lệnh; chép_vùng (252 10) có thêm hai byte 0
const HAI_BYTE_0 = new Set(["[252,10]"]);
const TRANG = 65536, TRANG_TỐI_ĐA = 256;            // một trang bộ nhớ 64 KiB; tối đa 16 MiB
const khóa = mã => JSON.stringify(mã);              // 65 -> "65", [4,127] -> "[4,127]"

// Tìm chữ của một mục trong gói (dùng khi sinh chữ hoặc đọc ngược)
function từCủa(gói, loại, mã) {
  for (const [w, m] of Object.entries(gói)) if (m[0] === loại && khóa(m[1]) === khóa(mã)) return w;
  return tênTrungLập(loại, mã);                     // gói không đặt tên: hiện số lệnh
}

function sốNguyên(chữ, chỗ, cóDấu) {
  const n = Number(chữ);
  const nhỏ = cóDấu ? -2147483648 : 0, lớn = cóDấu ? 2147483647 : 4294967295;
  if (!/^-?\d+$/.test(chữ) || n < nhỏ || n > lớn) throw new Error(`${chỗ}: "${chữ}" không phải số nguyên hợp lệ (${nhỏ}..${lớn})`);
  return n;
}

// ---- Chuỗi ở tầng 3: "..." với \" \\ \n \t \u{mã chữ} \x{một byte} ----
// Đọc chuỗi bắt đầu ở vị trí i của dòng; trả [byte UTF-8, vị trí sau dấu " đóng]
// Chữ thường giữa các dấu thoát được chuẩn hóa NFC theo từng đoạn; dấu thoát giữ đúng byte đã ghi.
function đọcChuỗi(dòng, i, chỗ) {
  if (dòng[i] !== '"') throw new Error(`${chỗ}: cần một chuỗi trong ngoặc kép "..."`);
  const ra = [], mã = new TextEncoder(); let đoạn = ""; i++;
  const xả = () => { ra.push(...mã.encode(chuẩn(đoạn))); đoạn = ""; };
  for (;;) {
    if (i >= dòng.length) throw new Error(`${chỗ}: chuỗi chưa đóng (thiếu dấu ")`);
    const c = dòng.codePointAt(i), ch = String.fromCodePoint(c);
    if (ch === '"') { xả(); return [ra, i + 1]; }
    if (ch !== "\\") { đoạn += ch; i += ch.length; continue; }
    xả();
    const k = dòng[i + 1];
    if (k === "n") { ra.push(10); i += 2; }
    else if (k === "t") { ra.push(9); i += 2; }
    else if (k === '"' || k === "\\") { ra.push(k.charCodeAt(0)); i += 2; }
    else if ((k === "u" || k === "x") && dòng[i + 2] === "{") {
      const đóng = dòng.indexOf("}", i + 3), h = dòng.slice(i + 3, đóng), n = parseInt(h, 16);
      if (đóng < 0 || !/^[0-9a-fA-F]{1,6}$/.test(h)) throw new Error(`${chỗ}: \\${k}{...} cần số hex`);
      if (k === "x") { if (n > 255) throw new Error(`${chỗ}: \\x{${h}} quá một byte`); ra.push(n); }
      else { if (n > 0x10FFFF || (n >= 0xD800 && n <= 0xDFFF)) throw new Error(`${chỗ}: \\u{${h}} không phải mã chữ hợp lệ`); ra.push(...mã.encode(String.fromCodePoint(n))); }
      i = đóng + 1;
    }
    else throw new Error(`${chỗ}: "\\${k ?? ""}" không dùng được trong chuỗi (dùng \\" \\\\ \\n \\t \\u{..} \\x{..})`);
  }
}
// Viết byte ra chuỗi tầng 3, sao cho đọc lại ra đúng các byte đó (chữ nào chuẩn hóa NFC sẽ đổi thì viết bằng \u{..})
function viếtChuỗi(byte) {
  const giải = new TextDecoder("utf-8", { fatal: true }); let ra = '"', i = 0;
  while (i < byte.length) {
    const b = byte[i], dài = b < 0x80 ? 1 : b >= 0xF0 && b <= 0xF4 ? 4 : b >= 0xE0 ? 3 : b >= 0xC2 && b < 0xE0 ? 2 : 0;
    let ch = null;
    if (dài) try { ch = giải.decode(new Uint8Array(byte.slice(i, i + dài))); } catch { ch = null; }
    if (ch === null || [...ch].length !== 1) { ra += `\\x{${b.toString(16).toUpperCase().padStart(2, "0")}}`; i++; continue; }
    i += dài;
    if (ch === "\n") ra += "\\n"; else if (ch === "\t") ra += "\\t"; else if (ch === '"') ra += '\\"'; else if (ch === "\\") ra += "\\\\";
    else if (/[\p{C}\p{M}]/u.test(ch) || ch.normalize("NFC") !== ch) ra += `\\u{${ch.codePointAt(0).toString(16).toUpperCase()}}`;
    else ra += ch;
  }
  return ra + '"';
}

// ---- Ghép: chữ tầng 3 -> byte. Một bài có thể có nhiều hàm, hàm nào cũng được xuất ra ----
// tuỳ.wasi (dùng bởi dong-goi.js): ra mô-đun WASI chạy thẳng. Hàm có sẵn @3:k thành lời gọi hàm "$sẵn<k>" viết trong bài;
// hàm "$fd_write", "$fd_read", "$proc_exit" không khai thì nhập từ wasi_snapshot_preview1; bộ nhớ = trangBài + thêmTrang,
// xuất tên "memory"; chỉ xuất hàm "_start"; phụ = { chỗ, byte } là đoạn dữ liệu thứ hai đặt ở vị trí chỗ.
const WASI = { $fd_write: [[0x7F, 0x7F, 0x7F, 0x7F], [0x7F], "fd_write"], $fd_read: [[0x7F, 0x7F, 0x7F, 0x7F], [0x7F], "fd_read"], $proc_exit: [[0x7F], [], "proc_exit"] };
function ghép(vănBản, gói, tuỳ = {}) {
  const wasi = tuỳ.wasi;
  const dsHàm = [], dữLiệu = []; let hàm = null, cỡNhớ = null, dùngÔ = false, bảngHàm = null;
  vănBản.split("\n").forEach((dòngThô, k) => {
    const chỗ = `Dòng ${k + 1}`, đầu = dòngThô.match(/^\s*([^\s#]+)/);
    if (đầu) { const m = tra(gói, chuẩn(đầu[1])); if (m && m[0] === 0 && m[1] === 3) {   // đoạn dữ liệu: chuỗi có thể chứa # và dấu cách
      let i = đầu[0].length; while (/\s/.test(dòngThô[i] ?? "")) i++;
      const [b, sau] = đọcChuỗi(dòngThô, i, chỗ);                // đọc trên chữ gốc, chưa chuẩn hóa cả dòng
      if (!/^\s*(#.*)?$/.test(dòngThô.slice(sau))) throw new Error(`${chỗ}: sau chuỗi chỉ được có chú thích #`);
      dữLiệu.push(...b); return;
    } }
    const dòng = chuẩn(dòngThô);
    const từ = dòng.split("#")[0].trim().split(/\s+/).filter(Boolean);
    if (từ.length === 0) return;
    const mục = tra(gói, từ[0]);
    if (!mục) throw new Error(`${chỗ}: không biết từ "${từ[0]}" trong gói này`);
    const [loại, mã, nHạng] = mục, đối = từ.slice(1);
    if (loại === 0 && mã === 1) {
      if (đối.length !== 2) throw new Error(`${chỗ}: "${từ[0]}" cần tên hàm và số tham số`);
      if (đối[0][0] === "@") throw new Error(`${chỗ}: tên hàm không được bắt đầu bằng @ (dành cho tên trung lập)`);
      hàm = { tên: đối[0], thamSố: sốNguyên(đối[1], chỗ), nhómBiến: [], thân: [], kiểuTrả: SỐ_NGUYÊN };
      hàm.kiểuTham = Array(hàm.thamSố).fill(SỐ_NGUYÊN);
      dsHàm.push(hàm); return;
    }
    if (loại === 0 && mã === 4) {                   // cỡ bộ nhớ, ghi một lần, ở đâu cũng được
      if (cỡNhớ !== null) throw new Error(`${chỗ}: "${từ[0]}" chỉ ghi một lần`);
      if (đối.length !== 1) throw new Error(`${chỗ}: "${từ[0]}" cần 1 số (số trang 64 KiB)`);
      cỡNhớ = sốNguyên(đối[0], chỗ);
      if (cỡNhớ > TRANG_TỐI_ĐA) throw new Error(`${chỗ}: bộ nhớ tối đa ${TRANG_TỐI_ĐA} trang (16 MiB)`);
      return;
    }
    if (loại === 0 && mã === 15) {                  // bảng hàm: các hàm đặt vào bảng 0 từ ô 0, ghi một lần, ở đâu cũng được
      if (bảngHàm !== null) throw new Error(`${chỗ}: "${từ[0]}" chỉ ghi một lần`);
      bảngHàm = đối.map(t => ({ gọi: t, chỗ })); return;
    }
    if (!hàm) throw new Error(`${chỗ}: phải khai báo hàm trước "${từ[0]}"`);
    if (loại === 0 && [6, 7, 8, 9, 12, 13].includes(mã)) {   // kiểu tham số, kiểu kết quả: chỉ ngay sau dòng khai báo hàm
      if (hàm.nhómBiến.length || hàm.thân.length) throw new Error(`${chỗ}: "${từ[0]}" ghi ngay sau dòng khai báo hàm, trước biến và lệnh`);
      const kiểuMới = mã === 6 || mã === 7 ? SỐ_THỰC : mã === 8 || mã === 9 ? SỐ_DÀI : SỐ_THỰC_32;
      if (mã === 7 || mã === 9 || mã === 13) {
        if (đối.length) throw new Error(`${chỗ}: "${từ[0]}" không cần số đi kèm`);
        if (hàm.kiểuTrả === kiểuMới) throw new Error(`${chỗ}: "${từ[0]}" chỉ ghi một lần cho mỗi hàm`);
        if (hàm.kiểuTrả !== SỐ_NGUYÊN) throw new Error(`${chỗ}: kiểu kết quả của hàm đã ghi là ${TÊN_KIỂU[hàm.kiểuTrả]} rồi`);
        hàm.kiểuTrả = kiểuMới; return;
      }
      if (đối.length !== 1) throw new Error(`${chỗ}: "${từ[0]}" cần 1 số (số thứ tự tham số, đếm từ 0)`);
      const k = sốNguyên(đối[0], chỗ);
      if (k >= hàm.thamSố) throw new Error(`${chỗ}: hàm "${hàm.tên}" có ${hàm.thamSố} tham số${hàm.thamSố ? ` (số thứ tự từ 0 đến ${hàm.thamSố - 1})` : ""}, không có tham số ${k}`);
      if (hàm.kiểuTham[k] !== SỐ_NGUYÊN) throw new Error(`${chỗ}: tham số ${k} đã ghi là ${TÊN_KIỂU[hàm.kiểuTham[k]]} rồi`);
      hàm.kiểuTham[k] = kiểuMới; return;
    }
    if (loại === 0 && (mã === 2 || mã === 5 || mã === 10 || mã === 11 || mã === 14)) {   // một nhóm biến cục bộ, xếp tiếp sau các nhóm trước
      if (đối.length !== 1) throw new Error(`${chỗ}: "${từ[0]}" cần 1 số (số biến cục bộ)`);
      hàm.nhómBiến.push([sốNguyên(đối[0], chỗ), mã === 2 ? SỐ_NGUYÊN : mã === 5 ? SỐ_THỰC : mã === 10 ? SỐ_DÀI : mã === 14 ? SỐ_THỰC_32 : SỐ_128]); return;
    }
    if (loại === 3) {
      if (đối.length) throw new Error(`${chỗ}: "${từ[0]}" không cần số đi kèm (nó lấy giá trị trên đỉnh ngăn xếp)`);
      hàm.thân.push(MÃ_GỌI, wasi ? { gọi: "$sẵn" + mã, chỗ } : { sẵn: mã }); return;
    }
    if (loại !== 1) throw new Error(`${chỗ}: "${từ[0]}" chỉ dùng trong câu (tầng 1), không phải lệnh tầng 3`);
    if (đối.length !== nHạng) throw new Error(`${chỗ}: "${từ[0]}" cần ${nHạng} số đi kèm`);
    if (Array.isArray(mã) && (mã[0] === TIỀN_TỐ || mã[0] === TIỀN_TỐ_NHỚ)) hàm.thân.push(mã[0], ...uleb(mã[1]), ...(HAI_BYTE_0.has(khóa(mã)) ? [0, 0] : [])); else hàm.thân.push(...[].concat(mã));   // mã có thể là một dãy byte
    if (Object.hasOwn(CANH_Ô, khóa(mã))) { hàm.thân.push(CANH_Ô[khóa(mã)], ...uleb(sốNguyên(đối[0], chỗ))); dùngÔ = true; }
    else if (Object.hasOwn(SIMD_Ô_LÀN, khóa(mã))) {   // đọc/lưu một làn: canh lề, độ lệch, rồi một byte chỉ làn
      const [canh, sốLàn] = SIMD_Ô_LÀN[khóa(mã)], l = sốNguyên(đối[1], chỗ);
      if (l >= sốLàn) throw new Error(`${chỗ}: "${từ[0]}" chỉ có làn 0 đến ${sốLàn - 1}`);
      hàm.thân.push(canh, ...uleb(sốNguyên(đối[0], chỗ)), l); dùngÔ = true;
    }
    else if (khóa(mã) === MÃ_NẠP_128) hàm.thân.push(...đối.map(x => mộtByte(x, chỗ, từ[0], -128, 255) & 255));   // 16 byte, byte đầu là byte thấp nhất
    else if (khóa(mã) === MÃ_TRỘN) hàm.thân.push(...đối.map(x => mộtByte(x, chỗ, từ[0], 0, 31)));            // 16 chỉ số làn byte của hai số 128 bit
    else if (Object.hasOwn(LÀN, khóa(mã))) { const l = sốNguyên(đối[0], chỗ); if (l >= LÀN[khóa(mã)]) throw new Error(`${chỗ}: "${từ[0]}" chỉ có làn 0 đến ${LÀN[khóa(mã)] - 1}`); hàm.thân.push(l); }
    else if (mã === MÃ_GỌI) hàm.thân.push({ gọi: đối[0], chỗ });   // tên hàm, ghép xong mới đổi ra số
    else if (mã === MÃ_GỌI_GIÁN) hàm.thân.push({ chữKý: đọcChữKý(đối[0], chỗ) }, 0);   // chỉ số kiểu (ghép xong mới biết), rồi bảng 0
    else if (mã === MÃ_NẠP_THỰC) hàm.thân.push(...byteSốThực(đối[0], chỗ));
    else if (mã === MÃ_NẠP_THỰC_32) hàm.thân.push(...byteSốThực32(đối[0], chỗ));
    else if (mã === MÃ_NẠP_DÀI) hàm.thân.push(...slebDài(sốDài(đối[0], chỗ)));
    else for (const x of đối) hàm.thân.push(...(mã === MÃ_NẠP ? sleb(sốNguyên(x, chỗ, true)) : uleb(sốNguyên(x, chỗ))));
  });
  if (dsHàm.length === 0) throw new Error("Chưa có hàm nào (thiếu từ khai báo hàm)");

  // Hàm có sẵn nào được dùng thì nhập vào, xếp theo mã; hàm nhập đứng trước hàm của bài trong bảng chỉ số
  const sẵn = [...new Set(dsHàm.flatMap(h => h.thân.filter(x => x && x.sẵn !== undefined).map(x => x.sẵn)))].sort((a, b) => a - b);
  const tênHàmBài = new Set(dsHàm.map(h => h.tên));
  const nhậpWasi = wasi ? Object.keys(WASI).filter(t => !tênHàmBài.has(t) && dsHàm.some(h => h.thân.some(x => x && x.gọi === t))) : [];
  const sốNhập = wasi ? nhậpWasi.length : sẵn.length, cầnTrang = Math.ceil(dữLiệu.length / TRANG);
  const cóBộNhớ = cỡNhớ !== null || dữLiệu.length > 0 || sẵn.includes(2) || dùngÔ;
  if (cầnTrang > TRANG_TỐI_ĐA) throw new Error(`Dữ liệu ${dữLiệu.length} byte, quá 16 MiB`);
  if (cỡNhớ !== null && cỡNhớ < cầnTrang) throw new Error(`Bộ nhớ ${cỡNhớ} trang không đủ chứa ${dữLiệu.length} byte dữ liệu (cần ${cầnTrang} trang)`);
  const trang = cỡNhớ ?? Math.max(1, cầnTrang);
  const chỉSố = new Map(nhậpWasi.map((t, i) => [t, i]));
  dsHàm.forEach((h, i) => { if (chỉSố.has(h.tên)) throw new Error(`Hàm "${h.tên}" khai báo hai lần`); chỉSố.set(h.tên, sốNhập + i); });
  const vec = các => [...uleb(các.length), ...các.flat()];
  const đoạn = (id, nd) => [id, ...uleb(nd.length), ...nd];
  const tên = s => { const b = [...new TextEncoder().encode(s)]; return [...uleb(b.length), ...b]; };
  // Kiểu: hàm của bài, hàm nhập, rồi chữ ký gọi gián tiếp chưa trùng kiểu nào (theo thứ tự gặp)
  const dsKiểu = [...dsHàm.map(h => ({ tham: h.kiểuTham, trả: wasi && (h.tên === "_start" || (/^\$sẵn\d+$/.test(h.tên) && !HÀM_SẴN[h.tên.slice(4)]?.trả)) ? [] : [h.kiểuTrả] })),   // _start, hàm có sẵn không trả gì
    ...sẵn.map(m => ({ tham: kiểuThamSốSẵn(m), trả: HÀM_SẴN[m].trả ? [HÀM_SẴN[m].kiểuTrả ?? 0x7F] : [] })),
    ...nhậpWasi.map(t => ({ tham: WASI[t][0], trả: WASI[t][1] }))];
  const kiểuCủa = k => { let x = dsKiểu.findIndex(t => giống(t.tham, k.tham) && giống(t.trả, k.trả)); if (x < 0) { x = dsKiểu.length; dsKiểu.push(k); } return x; };
  dsHàm.forEach(h => h.thân.forEach(x => { if (x && x.chữKý) x.kiểu = kiểuCủa(x.chữKý); }));
  const cóGián = dsHàm.some(h => h.thân.some(x => x && x.chữKý));
  if (cóGián && bảngHàm === null) throw new Error("Có gọi gián tiếp mà chưa có bảng hàm (khai bằng từ bảng hàm, @0:15)");
  const chỉSốHàm = x => { if (!chỉSố.has(x.gọi)) throw new Error(`${x.chỗ}: không có hàm "${x.gọi}" để gọi`); return chỉSố.get(x.gọi); };
  const thân = h => {
    const lệnh = h.thân.flatMap(x => {
      if (typeof x === "number") return [x];
      if (x.chữKý) return uleb(x.kiểu);
      if (x.sẵn !== undefined) return uleb(sẵn.indexOf(x.sẵn));
      if (!chỉSố.has(x.gọi)) throw new Error(`${x.chỗ}: không có hàm "${x.gọi}" để gọi`);
      return uleb(chỉSố.get(x.gọi));
    });
    const nd = [...vec(h.nhómBiến.map(([n, k]) => [...uleb(n), k])), ...lệnh];
    return [...uleb(nd.length), ...nd];
  };
  return new Uint8Array([
    0x00,0x61,0x73,0x6D, 0x01,0x00,0x00,0x00,                                       // mở đầu + phiên bản
    ...đoạn(1, vec(dsKiểu.map(t => [0x60, ...vec(t.tham), ...vec(t.trả)]))),          // kiểu: hàm của bài, hàm nhập, chữ ký gọi gián tiếp
    ...(sốNhập ? đoạn(2, vec(wasi ? nhậpWasi.map((t, k) => [...tên("wasi_snapshot_preview1"), ...tên(WASI[t][2]), 0, ...uleb(dsHàm.length + k)])
      : sẵn.map((m, k) => [...tên(MÔ_ĐUN_SẴN), ...tên(tênNhập(m)), 0, ...uleb(dsHàm.length + k)]))) : []), // nhập
    ...đoạn(3, vec(dsHàm.map((_, i) => uleb(i)))),                                  // hàm i dùng kiểu i
    ...(bảngHàm ? đoạn(4, vec([[0x70, 0, ...uleb(bảngHàm.length)]])) : []),             // bảng hàm (funcref, đúng số ô)
    ...(wasi ? đoạn(5, vec([[0, ...uleb(wasi.trangBài + wasi.thêmTrang)]])) : cóBộNhớ ? đoạn(5, vec([[0, ...uleb(trang)]])) : []),   // bộ nhớ (trang 64 KiB)
    ...(wasi ? đoạn(7, vec([[...tên("_start"), 0, ...uleb(chỉSố.get("_start"))], [...tên("memory"), 2, 0]]))   // WASI: chỉ xuất _start, memory
      : đoạn(7, vec([...dsHàm.map((h, i) => [...tên(h.tên), 0, ...uleb(sốNhập + i)]),  // xuất theo tên
      ...(cóBộNhớ ? [[...tên("@"), 2, 0]] : [])]))),                               // và bộ nhớ, tên "@"
    ...(bảngHàm && bảngHàm.length ? đoạn(9, vec([[0, 0x41, 0, 0x0B, ...vec(bảngHàm.map(x => uleb(chỉSốHàm(x))))]])) : []),   // hàm vào bảng từ ô 0
    ...đoạn(10, vec(dsHàm.map(thân))),                                              // thân
    ...(dữLiệu.length || wasi?.phụ ? đoạn(11, vec([...(dữLiệu.length ? [[0, 0x41, 0, 0x0B, ...uleb(dữLiệu.length), ...dữLiệu]] : []),   // dữ liệu từ vị trí 0
      ...(wasi?.phụ ? [[0, 0x41, ...sleb(wasi.phụ.chỗ), 0x0B, ...uleb(wasi.phụ.byte.length), ...wasi.phụ.byte]] : [])])) : []),
  ]);
}

// ---- Tháo: byte -> { nhập: [mã hàm có sẵn...], hàm: [{ tên, thamSố, biến, lệnh }] } ----
// Đọc loại mô-đun mà ghép() tạo ra. Trong lệnh "gọi", chỉ số nhỏ hơn số hàm nhập là hàm có sẵn.
function tháoĐủ(byte) {
  const b = [...byte]; let i = 8;
  const kiểu = [], kiểuHàm = [], tênHàm = {}, các = [], nhập = [], dữLiệu = []; let trang = null, bảng = null, sốÔ = null;
  const đọcChữ = () => { let d; [d, i] = đọcUleb(b, i); const s = new TextDecoder().decode(new Uint8Array(b.slice(i, i + d))); i += d; return s; };
  while (i < b.length) {
    const id = b[i++]; let cỡ; [cỡ, i] = đọcUleb(b, i); const cuốiĐoạn = i + cỡ;
    let n; [n, i] = đọcUleb(b, i);
    for (let k = 0; k < n; k++) {
      if (id === 2) {
        const mđ = đọcChữ(), t = đọcChữ(), loại = b[i++];
        const mã = mđ === MÔ_ĐUN_SẴN && /^3:\d+$/.test(t) ? Number(t.slice(2)) : NaN;
        if (loại !== 0 || !HÀM_SẴN[mã]) throw new Error(`Mô-đun này nhập hàm từ ngoài không có trong lõi: "${mđ}" "${t}"`);
        let x; [x, i] = đọcUleb(b, i);
        const kx = kiểu[x], cầnTham = kiểuThamSốSẵn(mã), cầnTrả = HÀM_SẴN[mã].trả ? [HÀM_SẴN[mã].kiểuTrả ?? SỐ_NGUYÊN] : [];
        if (!kx || !giống(kx.tham, cầnTham) || !giống(kx.trả, cầnTrả)) throw new Error(`Mô-đun này nhập hàm có sẵn "${t}" với kiểu khác lõi; bản này chưa đọc`);
        nhập.push(mã);
      }
      else if (id === 4) {                           // bảng hàm: một bảng funcref, cỡ cố định
        if (k > 0 || b[i] !== 0x70 || b[i + 1] !== 0) throw new Error("Bản này chỉ đọc một bảng hàm, không có giới hạn trên");
        [sốÔ, i] = đọcUleb(b, i + 2);
      }
      else if (id === 9) {                           // hàm vào bảng 0 từ ô 0
        if (k > 0 || b[i] !== 0 || b[i + 1] !== 0x41 || b[i + 2] !== 0 || b[i + 3] !== 0x0B) throw new Error("Bản này chỉ đọc một đoạn phần tử đặt từ ô 0 của bảng 0");
        let m; [m, i] = đọcUleb(b, i + 4); bảng = [];
        for (let q = 0; q < m; q++) { let x; [x, i] = đọcUleb(b, i); bảng.push(x); }
      }
      else if (id === 5) {
        const cờ = b[i++]; if (cờ !== 0 || k > 0) throw new Error("Bản này chỉ đọc một bộ nhớ, không có giới hạn trên");
        [trang, i] = đọcUleb(b, i);
      }
      else if (id === 11) {
        let cờ, vt, d; [cờ, i] = đọcUleb(b, i);
        if (cờ !== 0 || b[i] !== 0x41) throw new Error("Đoạn dữ liệu loại này bản này chưa đọc");
        [vt, i] = đọcSleb(b, i + 1);
        if (b[i++] !== 0x0B || vt !== dữLiệu.length) throw new Error("Bản này chỉ đọc dữ liệu đặt liền nhau từ vị trí 0");
        [d, i] = đọcUleb(b, i); dữLiệu.push(...b.slice(i, i + d)); i += d;
      }
      else if (id === 1) {                           // kiểu hàm: hàm của bài nhận số nguyên / số thực, trả đúng một số
        i++; let p, r; [p, i] = đọcUleb(b, i); const tham = b.slice(i, i + p); i += p; [r, i] = đọcUleb(b, i); const trả = b.slice(i, i + r); i += r;
        const sốĐọcĐược = x => x === SỐ_NGUYÊN || x === SỐ_THỰC || x === SỐ_DÀI || x === SỐ_THỰC_32;
        kiểu.push({ p, đọcĐược: tham.every(sốĐọcĐược) && r === 1 && sốĐọcĐược(trả[0]), tham, trả });
      }
      else if (id === 3) { let t; [t, i] = đọcUleb(b, i); kiểuHàm.push(t); }
      else if (id === 7) {
        let d, x; [d, i] = đọcUleb(b, i);
        const s = new TextDecoder().decode(new Uint8Array(b.slice(i, i + d))); i += d;
        const loại = b[i++]; [x, i] = đọcUleb(b, i); if (loại === 0) tênHàm[x] = s;
      }
      else if (id === 10) {
        let c, g, biến = 0; [c, i] = đọcUleb(b, i); const cuối = i + c; const nhómBiến = [];
        [g, i] = đọcUleb(b, i);
        for (let q = 0; q < g; q++) {
          let m; [m, i] = đọcUleb(b, i); const t = b[i++];
          if (![SỐ_NGUYÊN, SỐ_THỰC, SỐ_DÀI, SỐ_128, SỐ_THỰC_32].includes(t)) throw new Error(`Biến cục bộ kiểu ${t} bản này chưa đọc (chỉ có số nguyên, số thực, số dài, số thực 32 bit, 128 bit)`);
          biến += m; nhómBiến.push([m, t]);
        }
        các.push({ biến, nhómBiến, lệnh: b.slice(i, cuối) }); i = cuối;
      }
    }
    i = cuốiĐoạn;
  }
  const sốNhập = nhập.length;
  if (bảng === null && sốÔ === 0) bảng = [];        // bảng rỗng: không có đoạn phần tử
  if ((bảng === null) !== (sốÔ === null) || (bảng && bảng.length !== sốÔ)) throw new Error("Bảng hàm và đoạn phần tử không khớp nhau; bản này chưa đọc");
  return { nhập, dữLiệu, trang, kiểu, bảng: bảng && bảng.map(x => x < sốNhập ? (() => { throw new Error("Bảng hàm chứa hàm nhập; bản này chưa đọc"); })() : tênHàm[x] ?? `hàm${x - sốNhập}`), hàm: các.map((h, k) => {
    const tên = tênHàm[sốNhập + k] ?? `hàm${k}`, kh = kiểu[kiểuHàm[k]];
    if (!kh.đọcĐược) throw new Error(`Hàm "${tên}" nhận hay trả kiểu khác số nguyên, số thực, số dài, số thực 32 bit (hoặc không trả đúng một số); bản này chưa đọc`);
    return { tên, thamSố: kh.p, kiểuTham: [...kh.tham], kiểuTrả: kh.trả[0], trảThực: kh.trả[0] === SỐ_THỰC, ...h };
  }) };
}
const tháo = byte => tháoĐủ(byte).hàm;

// ---- Đọc ngược: byte -> chữ tầng 3, bằng từ của gói bất kỳ ----
function đọcNgược(byte, gói) {
  const theoMã = {};
  for (const m of LÕI) if (m[0] === 1) theoMã[khóa(m[1])] = [tênTrungLập(1, m[1]), m[2]];
  for (const [w, m] of Object.entries(gói)) if (m[0] === 1) theoMã[khóa(m[1])] = [w, m[2]];
  const { nhập, dữLiệu, trang, kiểu, bảng, hàm: dsHàm } = tháoĐủ(byte), dòng = [], sauDữLiệu = []; let dùngÔ = false;
  const cắt = new Set([0, dữLiệu.length]);           // chỗ cắt dữ liệu: đầu/cuối mỗi chuỗi mà mã dùng (nạp vị trí, nạp độ dài, ghi chuỗi)
  for (const h of dsHàm) {
    sauDữLiệu.push(`${từCủa(gói, 0, 1)} ${h.tên} ${h.thamSố}`);
    h.kiểuTham.forEach((k, n) => { if (k !== SỐ_NGUYÊN) sauDữLiệu.push(`  ${từCủa(gói, 0, k === SỐ_THỰC ? 6 : k === SỐ_DÀI ? 8 : 12)} ${n}`); });
    if (h.kiểuTrả !== SỐ_NGUYÊN) sauDữLiệu.push(`  ${từCủa(gói, 0, h.kiểuTrả === SỐ_THỰC ? 7 : h.kiểuTrả === SỐ_DÀI ? 9 : 13)}`);
    for (const [n, k] of h.nhómBiến) sauDữLiệu.push(`  ${từCủa(gói, 0, k === SỐ_NGUYÊN ? 2 : k === SỐ_THỰC ? 5 : k === SỐ_DÀI ? 10 : k === SỐ_THỰC_32 ? 14 : 11)} ${n}`);
    const b = h.lệnh, vừaNạp = []; let i = 0, thụt = 1;
    while (i < b.length) {
      let op = b[i++];
      if (op >= 2 && op <= 4) op = [op, b[i++]];       // khối / lặp / nếu mang theo kiểu khối
      else if (op === TIỀN_TỐ || op === TIỀN_TỐ_NHỚ) {   // lệnh song song, lệnh bộ nhớ khối
        let s; [s, i] = đọcUleb(b, i); op = [op, s];
        if (HAI_BYTE_0.has(khóa(op))) { if (b[i] !== 0 || b[i + 1] !== 0) throw new Error(`Lệnh ${khóa(op)} cần hai byte 0 theo sau`); i += 2; }
      }
      const m = theoMã[khóa(op)];
      if (!m) throw new Error(`Mã ${khóa(op)} không có trong lõi`);
      const [w, nHạng] = m, đối = [];
      if (Object.hasOwn(CANH_Ô, khóa(op))) {           // byte canh lề (4 byte số nguyên, 8 byte số thực, 16 byte song song) rồi độ lệch
        let canh, lệch; [canh, i] = đọcUleb(b, i);
        if (canh !== CANH_Ô[khóa(op)]) throw new Error(`Lệnh ${w} canh lề 2^${canh} byte, bản này chỉ đọc canh lề ${2 ** CANH_Ô[khóa(op)]} byte`);
        [lệch, i] = đọcUleb(b, i); đối.push(lệch); dùngÔ = true;
      }
      else if (Object.hasOwn(SIMD_Ô_LÀN, khóa(op))) {
        let canh, lệch; [canh, i] = đọcUleb(b, i);
        if (canh !== SIMD_Ô_LÀN[khóa(op)][0]) throw new Error(`Lệnh ${w} canh lề 2^${canh} byte, bản này chỉ đọc canh lề ${2 ** SIMD_Ô_LÀN[khóa(op)][0]} byte`);
        [lệch, i] = đọcUleb(b, i); đối.push(lệch, b[i++]); dùngÔ = true;
      }
      else if (khóa(op) === MÃ_NẠP_128 || khóa(op) === MÃ_TRỘN) { đối.push(...b.slice(i, i + 16)); i += 16; }
      else if (op === MÃ_NẠP_THỰC) { đối.push(chữSốThực(b.slice(i, i + 8))); i += 8; }
      else if (op === MÃ_NẠP_THỰC_32) { đối.push(chữSốThực32(b.slice(i, i + 4))); i += 4; }
      else if (Object.hasOwn(LÀN, khóa(op))) đối.push(b[i++]);
      else if (op === MÃ_NẠP_DÀI) { let x; [x, i] = đọcSlebDài(b, i); đối.push(String(x)); }
      else if (op === MÃ_GỌI_GIÁN) {                  // chỉ số kiểu -> chữ ký; bảng phải là 0
        let x; [x, i] = đọcUleb(b, i); if (b[i++] !== 0 || !kiểu[x]) throw new Error("Gọi gián tiếp bản này chỉ đọc bảng 0 với kiểu có sẵn");
        đối.push(viếtChữKý({ tham: [...kiểu[x].tham], trả: [...kiểu[x].trả] }));
      }
      else for (let k = 0; k < nHạng; k++) {
        let x;
        if (op === MÃ_NẠP) [x, i] = đọcSleb(b, i);
        else { [x, i] = đọcUleb(b, i); if (op === MÃ_GỌI) x = x < nhập.length ? { sẵn: nhập[x] } : dsHàm[x - nhập.length].tên; }
        đối.push(x);
      }
      if (đối[0] && đối[0].sẵn !== undefined) {
        const [a, c] = vừaNạp.slice(-2);
        if (đối[0].sẵn === 2 && vừaNạp.length >= 2 && a >= 0 && c >= 0 && a + c <= dữLiệu.length) { cắt.add(a); cắt.add(a + c); }
        sauDữLiệu.push("  ".repeat(thụt) + từCủa(gói, 3, đối[0].sẵn)); vừaNạp.length = 0; continue;
      }
      if (op === MÃ_NẠP) vừaNạp.push(đối[0]); else vừaNạp.length = 0;
      if (op === 11 || op === 5) thụt--;              // hết, không_thì lùi vào
      sauDữLiệu.push("  ".repeat(Math.max(thụt, 0)) + [w, ...đối].join(" "));
      if ((Array.isArray(op) && op[0] !== TIỀN_TỐ && op[0] !== TIỀN_TỐ_NHỚ) || op === 5) thụt++;   // khối, lặp, nếu, không_thì thụt vào
    }
  }
  // cỡ bộ nhớ chỉ ghi ra khi khác với cỡ ghép() tự chọn
  const tựCó = dữLiệu.length > 0 || nhập.includes(2) || dùngÔ, tựTrang = Math.max(1, Math.ceil(dữLiệu.length / TRANG));
  if (trang !== null && (!tựCó || trang !== tựTrang)) dòng.push(`${từCủa(gói, 0, 4)} ${trang}`);
  const mốc = [...cắt].sort((a, b) => a - b);
  for (let k = 0; k + 1 < mốc.length; k++) dòng.push(`${từCủa(gói, 0, 3)} ${viếtChuỗi(dữLiệu.slice(mốc[k], mốc[k + 1]))}`);
  if (bảng) dòng.push([từCủa(gói, 0, 15), ...bảng].join(" "));
  return [...dòng, ...sauDữLiệu].join("\n");
}

// Đổi vỏ: cùng một bài tầng 3, viết lại bằng từ của gói khác (đi qua byte)
const đổiVỏ = (vănBản, góiNguồn, góiĐích) => đọcNgược(ghép(vănBản, góiNguồn), góiĐích);

// Mã máy dạng chữ: đọc dãy hex ("00 61 73 6D ...") hoặc dãy bit ("00000000 01100001 ...") thành byte
function đọcMãMáy(chữ) {
  const gọn = chữ.replace(/0x/gi, "").replace(/[\s,]/g, "");
  if (/^[01]+$/.test(gọn) && gọn.length >= 8) {            // chỉ có 0 và 1: coi là dãy bit
    if (gọn.length % 8 === 0) return new Uint8Array(gọn.match(/.{8}/g).map(x => parseInt(x, 2)));
    throw new Error(`${gọn.length} bit, không chia hết cho 8 (thừa ${gọn.length % 8} bit)`);
  }
  if (!/^[0-9a-f]+$/i.test(gọn)) throw new Error("Mã máy chỉ được có chữ số hex (0-9, A-F) hoặc bit (0, 1)");
  if (gọn.length % 2) throw new Error(`${gọn.length} chữ số hex, phải là số chẵn (mỗi byte 2 chữ số)`);
  return new Uint8Array(gọn.match(/../g).map(x => parseInt(x, 16)));
}

// Đối số khi chạy, đưa từ ngoài (chay.js, trang chạy thử): đủ số lượng, mỗi đối đọc y như dữ liệu nhập (đọcSốNguyênGõ,
// đọcSốThựcGõ), sai thì báo cùng lời. kiểu[k] === SỐ_THỰC: đối k là số thực; còn lại là số nguyên i32.
function đốiSố(dsChữ, cần, tênHàm, kiểu = []) {
  if (dsChữ.length !== cần) throw new Error(`Hàm "${tênHàm}" cần ${cần} đối, đưa ${dsChữ.length}`);
  return dsChữ.map((x, k) => {
    const c = String(x).trim(), thực = kiểu[k] === SỐ_THỰC || kiểu[k] === SỐ_THỰC_32, dài = kiểu[k] === SỐ_DÀI, v = thực ? đọcSốThựcGõ(c) : dài ? đọcSốDàiGõ(c) : đọcSốNguyênGõ(c);
    if (v === undefined) throw new Error(`Đối ${k + 1} của "${tênHàm}": ${(thực ? lờiSốThựcNhậpSai : dài ? lờiSốDàiNhậpSai : lờiSốNhậpSai)(c)}`);
    return kiểu[k] === SỐ_THỰC_32 ? Math.fround(v) : v;   // số thực 32 bit: làm tròn như máy làm khi nhận đối
  });
}

// Viết một giá trị để người đọc: số thực theo cách ngắn nhất có .0 (3.0, -0.0, inf, nan), số nguyên như thường
const viếtGiáTrị = (x, kiểu) => kiểu === SỐ_THỰC ? viếtSốThực(x) : kiểu === SỐ_THỰC_32 ? viếtSốThực32(x) : String(x);

// Lỗi lúc chạy (bẫy của WebAssembly) nói bằng lời thường
function lỗiChạy(e) {
  const m = String(e && e.message || e);
  if (/divide by zero|remainder by zero/i.test(m)) return "chia cho 0";
  if (/float unrepresentable|float.*integer|integer.*float/i.test(m)) return "số thực quá lớn, hay là inf, nan: không đổi sang số nguyên được";
  if (/unrepresentable|integer overflow/i.test(m)) return "tràn số: số nhỏ nhất chia -1 vượt giới hạn (số nguyên: -2147483648, số dài: -9223372036854775808)";
  if (/call stack|too much recursion/i.test(m)) return "gọi hàm lồng nhau quá sâu (đệ quy không dừng?)";
  if (/unreachable/i.test(m)) return "chạy tới chỗ không được tới";
  if (/indirect call|null function|signature mismatch|table index/i.test(m)) return "gọi hàm qua giá trị không đúng (không có hàm ở ô đó, hay hàm khác chữ ký)";
  if (/out of bounds/i.test(m)) return "đọc hay ghi ra ngoài bộ nhớ";
  return e instanceof WebAssembly.RuntimeError ? `lỗi lạ, máy báo: ${m}` : m;   // lời của hàm có sẵn đã là tiếng Việt
}

const bit = byte => [...byte].map(x => x.toString(2).padStart(8, "0")).join(" ");
const hex = byte => [...byte].map(x => x.toString(16).toUpperCase().padStart(2, "0")).join(" ");
// Chạy: các hàm có sẵn gửi chữ cho ghiRa (mặc định ghi thẳng ra màn hình; "in" tự thêm xuống dòng).
// Trả về các hàm của bài (bộ nhớ "@" không nằm trong đó).
// Dữ liệu nhập: các số cách nhau bởi khoảng trắng (dấu cách, tab, xuống dòng). nguồn là cả chuỗi, hoặc một hàm
// trả từng khúc chữ (null là hết; dùng cho bàn phím, đọc tới đâu lấy tới đó). Gọi nhập() lấy số kế tiếp là số nguyên
// (@3:5); gọi nhập.thực() lấy số kế tiếp là số thực (@3:8). Hai cách lấy chung một dòng dữ liệu, theo đúng thứ tự gọi.
// Số thực viết như bài in ra: dấu chấm (3.5, -0.25), có thể có mũ (1e+21), hoặc inf, -inf, nan; số nguyên (3) cũng nhận.
const lờiHếtNhập = "hết dữ liệu nhập: bài cần thêm một số";
const lờiSốNhậpSai = t => `"${t}" không phải số nguyên (nhập số từ -2147483648 đến 2147483647)`;
const lờiSốThựcNhậpSai = t => /^[+-]?\d+,\d+$/.test(t) ? `"${t}" không phải số thực: số thực viết bằng dấu chấm, viết ${t.replace(",", ".")}`
  : VIẾT_SỐ_THỰC.test(t) ? `"${t}" quá lớn, vượt giới hạn số thực`
  : `"${t}" không phải số thực (viết bằng dấu chấm: 3.5, -0.25, 1e+21, inf, -inf, nan)`;
// Đọc một số người gõ (dữ liệu nhập hay đối số); sai cách viết hay vượt biên thì trả undefined
const đọcSốDàiGõ = t => /^[+-]?\d+$/.test(t) && BigInt(t) >= DÀI_NHỎ && BigInt(t) <= DÀI_LỚN ? BigInt(t) : undefined;
// Số lớn 128 / 256 bit (nhập_số_lớn @3:18 ghi từng mảnh 64 bit vào bộ nhớ, mảnh thấp trước)
const GIỚI_SỐ_LỚN = bit => [-(2n ** BigInt(bit - 1)), 2n ** BigInt(bit - 1) - 1n];
const đọcSốLớnGõ = (t, bit) => { if (!/^[+-]?\d+$/.test(t)) return undefined; const x = BigInt(t), [a, b] = GIỚI_SỐ_LỚN(bit); return x >= a && x <= b ? x : undefined; };
const lờiSốLớnNhậpSai = (t, bit) => `"${t}" không phải số lớn ${bit} bit (nhập số nguyên từ ${GIỚI_SỐ_LỚN(bit)[0]} đến ${GIỚI_SỐ_LỚN(bit)[1]})`;
const lờiSốDàiNhậpSai = t => `"${t}" không phải số dài (nhập số nguyên từ ${DÀI_NHỎ} đến ${DÀI_LỚN})`;
const đọcSốNguyênGõ = t => /^[+-]?\d+$/.test(t) && Number(t) >= -2147483648 && Number(t) <= 2147483647 ? Number(t) | 0 : undefined;
const SỐ_THỰC_RIÊNG = { inf: Infinity, "+inf": Infinity, "-inf": -Infinity, nan: NaN };
const đọcSốThựcGõ = t => Object.hasOwn(SỐ_THỰC_RIÊNG, t) ? SỐ_THỰC_RIÊNG[t]
  : VIẾT_SỐ_THỰC.test(t) && Number.isFinite(Number(t)) ? Number(t) : undefined;
function tạoNhập(nguồn = "") {
  let đệm = typeof nguồn === "string" ? nguồn : "", còn = typeof nguồn === "function";
  const thêm = () => { const k = còn ? nguồn() : null; if (k == null) { còn = false; return false; } đệm += k; return true; };
  const lấyChữ = () => {                                // chữ kế tiếp (một dãy không có khoảng trắng)
    for (;;) { đệm = đệm.replace(/^\s+/u, ""); if (đệm || !thêm()) break; }
    if (!đệm) throw new Error(lờiHếtNhập);
    let m; while ((m = đệm.match(/^\S+/u))[0].length === đệm.length && thêm()) {}   // số có thể bị cắt giữa hai khúc
    const t = (m = đệm.match(/^\S+/u))[0]; đệm = đệm.slice(t.length); return t;
  };
  const nhập = () => { const t = lấyChữ(), x = đọcSốNguyênGõ(t); if (x === undefined) throw new Error(lờiSốNhậpSai(t)); return x; };
  nhập.dài = () => { const t = lấyChữ(), x = đọcSốDàiGõ(t); if (x === undefined) throw new Error(lờiSốDàiNhậpSai(t)); return x; };
  nhập.lớn = bit => { const t = lấyChữ(), x = đọcSốLớnGõ(t, bit); if (x === undefined) throw new Error(lờiSốLớnNhậpSai(t, bit)); return x; };
  nhập.thực = () => { const t = lấyChữ(), x = đọcSốThựcGõ(t); if (x === undefined) throw new Error(lờiSốThựcNhậpSai(t)); return x; };
  return nhập;
}
const lờiNgoàiMảng = (cs, n) => `chỉ số ${cs} nằm ngoài mảng (mảng có ${n} phần tử, chỉ số từ 0 đến ${n - 1})`;
// Hàm nhận mảng thì nhận số thứ tự của mảng (mảng số nguyên, mảng số thực đánh số riêng, mỗi loại từ 0 theo thứ tự
// khai); số không ứng với mảng nào của loại đó thì dừng bài
const lờiKhôngCóMảng = (st, n, thực = false) => { const loại = thực === "dài" ? "mảng số dài" : /^lớn\d+$/.test(thực) ? `mảng số lớn ${thực.slice(3)} bit` : thực === "thực32" ? "mảng số thực 32 bit" : thực ? "mảng số thực" : "mảng số nguyên";
  if (st < 0) return `không có ${loại} ở chỗ ${-st} (số thứ tự âm chỉ dùng khi bài tự đưa mảng khai trong hàm vào hàm khác)`;
  return `không có ${loại} số thứ tự ${st} (${n ? `bài có ${n} ${loại}, số thứ tự từ 0 đến ${n - 1}, theo thứ tự khai` : `bài chưa khai ${loại} nào`})`; };
const lờiKhácSốPhầnTử = (a, b) => `hai mảng khác số phần tử (${a} và ${b}); cộng_mảng, nhân_mảng cần các mảng cùng số phần tử`;
const lờiHếtChỗChuỗi = (cần, có) => `hết chỗ cho chuỗi mới (cần thêm ${cần} byte, vùng chuỗi có ${có} byte; thường do nối chuỗi trong vòng lặp quá nhiều lần)`;
const lờiNgoàiChuỗi = (vt, cao, n) => n === 0 ? `vị trí chữ ${vt} nằm ngoài chuỗi (chuỗi rỗng, không có chữ nào)` : `vị trí chữ ${vt} nằm ngoài khoảng 0 đến ${cao} (chuỗi có ${n} chữ, chữ đầu ở vị trí 0)`;
const lờiMãChữSai = x => `mã chữ ${x} không hợp lệ (mã Unicode từ 0 đến 1114111, trừ khoảng 55296 đến 57343 dành cho UTF-16)`;
const lờiChưaTrảVề = "hàm trả cấu trúc chạy tới cuối mà chưa trả về (mọi đường đi trong hàm cần trả_về một cấu trúc)";
const lờiDanhSáchRỗng = "danh sách rỗng, không còn phần tử nào để lấy ra";
const lờiNgoàiDanhSách = (cs, n) => n === 0 ? `chỉ số ${cs} nằm ngoài danh sách (danh sách đang rỗng)` : `chỉ số ${cs} nằm ngoài danh sách (danh sách có ${n} phần tử, chỉ số từ 0 đến ${n - 1})`;
const lờiHếtChỗMảng = (cần, có) => `hết chỗ cho mảng khai trong hàm (cần ${cần} byte, vùng này có ${có} byte; thường do hàm gọi lồng nhau quá sâu)`;
const ghiMặcĐịnh = typeof process !== "undefined" && process.stdout ? s => process.stdout.write(s) : s => console.log(s);
function chạy(byte, ghiRa = ghiMặcĐịnh, nguồnNhập = "") {
  let bộNhớ = null; const nhập = tạoNhập(nguồnNhập);
  const chuỗi = (vt, dài) => {
    vt >>>= 0; dài >>>= 0;
    if (!bộNhớ) throw new Error("mô-đun không có bộ nhớ để đọc chuỗi");
    if (vt + dài > bộNhớ.buffer.byteLength) throw new Error(`chuỗi nằm ngoài bộ nhớ (vị trí ${vt}, dài ${dài}, bộ nhớ có ${bộNhớ.buffer.byteLength} byte)`);
    return new TextDecoder().decode(new Uint8Array(bộNhớ.buffer, vt, dài));
  };
  const xuất = new WebAssembly.Instance(new WebAssembly.Module(byte), { [MÔ_ĐUN_SẴN]: {
    [tênNhập(1)]: x => { ghiRa(x + "\n"); }, [tênNhập(2)]: (vt, dài) => { ghiRa(chuỗi(vt, dài)); }, [tênNhập(3)]: x => { ghiRa(String(x)); },
    [tênNhập(4)]: (cs, n) => { throw new Error(lờiNgoàiMảng(cs, n)); }, [tênNhập(5)]: () => nhập(),
    [tênNhập(6)]: x => { ghiRa(viếtSốThực(x)); }, [tênNhập(7)]: (st, n) => { throw new Error(lờiKhôngCóMảng(st, n)); }, [tênNhập(8)]: () => nhập.thực(),
    [tênNhập(9)]: (st, n) => { throw new Error(lờiKhôngCóMảng(st, n, true)); }, [tênNhập(10)]: (cần, có) => { throw new Error(lờiHếtChỗMảng(cần, có)); }, [tênNhập(15)]: (st, n) => { throw new Error(lờiKhôngCóMảng(st, n, "dài")); },
    [tênNhập(18)]: (vt, mảnh) => { const x = nhập.lớn(64 * mảnh), d = new DataView(bộNhớ.buffer);
      for (let j = 0; j < mảnh; j++) d.setBigInt64((vt >>> 0) + 8 * j, BigInt.asIntN(64, x >> BigInt(64 * j)), true); },
    [tênNhập(19)]: (st, n, bit) => { throw new Error(lờiKhôngCóMảng(st, n, "lớn" + bit)); },
    [tênNhập(20)]: (vt, cao, n) => { throw new Error(lờiNgoàiChuỗi(vt, cao, n)); }, [tênNhập(21)]: x => { throw new Error(lờiMãChữSai(x)); }, [tênNhập(22)]: () => { throw new Error(lờiChưaTrảVề); }, [tênNhập(23)]: () => { throw new Error(lờiDanhSáchRỗng); }, [tênNhập(24)]: (cs, n) => { throw new Error(lờiNgoàiDanhSách(cs, n)); },
    [tênNhập(16)]: x => { ghiRa(viếtSốThực32(x)); }, [tênNhập(17)]: (st, n) => { throw new Error(lờiKhôngCóMảng(st, n, "thực32")); },
    [tênNhập(11)]: x => { ghiRa(String(x)); }, [tênNhập(12)]: () => nhập.dài(), [tênNhập(13)]: (a, b) => { throw new Error(lờiKhácSốPhầnTử(a, b)); }, [tênNhập(14)]: (cần, có) => { throw new Error(lờiHếtChỗChuỗi(cần, có)); },
  } }).exports;
  bộNhớ = xuất["@"] instanceof WebAssembly.Memory ? xuất["@"] : null;
  const ra = {};
  for (const [k, v] of Object.entries(xuất)) if (typeof v === "function") ra[k] = v;
  return ra;
}
const giống = (a, b) => a.length === b.length && [...a].every((x, i) => x === b[i]);

module.exports = { lờiSốLớnNhậpSai, viếtGiáTrị, viếtSốThực, viếtSốThực32, SỐ_THỰC_32, byteSốThực, chữSốThực, SỐ_NGUYÊN, SỐ_THỰC, SỐ_DÀI, SỐ_128, lờiSốDàiNhậpSai, lờiKhácSốPhầnTử, lờiHếtChỗChuỗi, lờiNgoàiChuỗi, lờiMãChữSai, lờiChưaTrảVề, lờiDanhSáchRỗng, lờiNgoàiDanhSách, tạoNhập, lờiHếtNhập, lờiSốNhậpSai, lờiSốThựcNhậpSai, lờiNgoàiMảng, lờiKhôngCóMảng, lờiHếtChỗMảng, TRANG, TRANG_TỐI_ĐA, đốiSố, lỗiChạy, LÕI, HÀM_SẴN, tháoĐủ, đọcChuỗi, viếtChuỗi, tra, tênTrungLập, ghép, nạpGói, góiCóSẵn, tháo, đọcNgược, đổiVỏ, đọcMãMáy, bit, từCủa, uleb, sleb, đọcUleb, đọcSleb, hex, chạy, giống, chuẩn };
