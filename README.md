<p align="center"><img src="anh/banner.svg" alt="Ngôn ngữ trung lập: viết code bằng tiếng Việt" width="100%"></p>

<p align="center"><b>Ngôn ngữ lập trình gõ bằng tiếng Việt, dịch thẳng ra mã máy WebAssembly.</b><br>
Lõi là các số lệnh của máy, tiếng Việt và các tiếng khác chỉ là lớp chữ ngang hàng nhau.</p>

<p align="center"><a href="bai-hoc/README.md">Học từ đầu</a> · <a href="#bắt-đầu-nhanh">Bắt đầu nhanh</a> · <a href="README.txt">Tài liệu đầy đủ</a></p>

## Thử một chút

Tệp `bai-hoc/01-mot-cong-mot.vi.cau`:

```
in(1 + 1)
```

Chạy: `node chay.js bai-hoc/01-mot-cong-mot.vi.cau`

```
2
```

Dài hơn một chút, có hàm và vòng lặp:

Tệp `bai-hoc/05-ham.vi.cau`:

```
// hàm: đặt tên cho một việc, đưa số vào (tham số), trả_về kết quả
hàm bìnhPhương(x) {
  trả_về x * x
}

hàm lớnHơn(a, b) {
  nếu (a > b) { trả_về a }
  trả_về b
}

// Hàm không cần trả_về thì cứ làm việc rồi thôi (máy tự trả về 0)
hàm chào(lần) {
  cho i = 1 đến lần { in("Chào lần ", i) }
}

in("5 bình phương = ", bìnhPhương(5))
in("Lớn hơn giữa 8 và 13: ", lớnHơn(8, 13))
chào(2)
```

Chạy: `node chay.js bai-hoc/05-ham.vi.cau`

```
5 bình phương = 25
Lớn hơn giữa 8 và 13: 13
Chào lần 1
Chào lần 2
```

<p align="center"><img src="anh/vach-chia.svg" alt="" width="100%"></p>

## Bắt đầu nhanh

1. Cài Node.js bản 18 trở lên (nodejs.org). Không cần cài thêm thư viện nào.
2. Tải kho về (Code > Download ZIP, hoặc `git clone`), mở cửa sổ lệnh trong thư mục kho.
3. Viết `in(1 + 1)` vào tệp `bai.vi.cau` (lưu dạng UTF-8), rồi chạy `node chay.js bai.vi.cau`.
4. Không muốn cài gì: mở `choi-thu.html` bằng trình duyệt, gõ và chạy ngay trên trang.
5. Muốn đưa bài cho người khác chạy mà không cần kho này: `node chay.js bai.vi.cau --dong-goi bai.wasm` ra một tệp chạy thẳng bằng máy chạy WASI, ví dụ `wasmtime bai.wasm`. Bản này đóng gói bài dùng số nguyên, số dài, chuỗi, mảng, nhập số nguyên; bài in hay nhập số thực thì chạy bằng `node chay.js`.

Trên điện thoại Android (Termux):

```
pkg install nodejs git
git clone -b thuan-viet https://github.com/NhiNhi19336/ngon-ngu-trung-lap
cd ngon-ngu-trung-lap
node chay.js bai-hoc/01-mot-cong-mot.vi.cau
```

Trên Windows: cài Node.js bản LTS từ nodejs.org, mở thư mục kho, bấm chuột phải chọn Open in Terminal
(hay gõ `cmd` vào thanh địa chỉ), rồi chạy cùng lệnh `node chay.js ...`. Lưu tệp bằng Notepad dạng UTF-8 (mặc định).
Nếu chữ tiếng Việt in ra bị lỗi trong cửa sổ cmd cũ, gõ `chcp 65001` một lần rồi chạy lại.

Dùng thư viện (ví dụ sin, vectơ, ma trận, đồ thị): thêm `--kem` và tên tệp khi chạy,
`node chay.js bai.vi.cau --kem thu-vien/toan-ly.vi.cau`. Mục lục mọi thư viện, hàm và ví dụ: [thu-vien/README.md](thu-vien/README.md).

Chạy toàn bộ bài thử: `node chay-tat-ca.js`. Kiểm chéo với kho 13 tiếng (chỉ đọc kho đó): `git clone --depth 1 https://github.com/NhiNhi19336/neutral-language /tmp/neutral-language` rồi `node cong-cu/kiem-cheo-13-tieng.js /tmp/neutral-language` (lõi, mã máy, 13 gói tiếng, bài mẫu; phần bên này có thêm ghi là mở rộng). Viết sai thì máy báo bằng tiếng Việt, kèm số dòng.

## Có gì

- Từ khóa tiếng Việt: `biến`, `nếu`, `không_thì`, `khi`, `cho ... đến`, `hàm`, `trả_về`, `in`, `nhập`...
- Số nguyên, số thực, số dài 64 bit, số lớn 128 và 256 bit, chuỗi, mảng (cả mảng khai trong hàm), hằng, cấu trúc, danh sách, hàm làm giá trị.
- Suy kiểu: biến mang kiểu của giá trị đầu, tham số mang kiểu của đối đưa vào, hàm mang kiểu của giá trị sau `trả_về`; không cần ghi kiểu mà byte ra y như ghi đủ.
- Hàm có sẵn: căn bậc hai, lũy thừa, làm tròn, nhỏ nhất, lớn nhất, phép bit, cộng và nhân mảng chạy song song, lấy từng chữ, cắt và tìm trong chuỗi.
- Đủ 236 lệnh song song 128 bit của máy (SIMD) ở tầng lệnh chữ, tên tiếng Việt sinh theo một quy tắc (`cong-cu/tao-simd.js`), ví dụ `cộng_bão_hòa_không_dấu_16_nguyên_8`; bài mẫu `vi-du/song-song-day-du.vi.lenh`.
- Đóng gói: `--dong-goi bai.wasm` ra một tệp chạy thẳng bằng máy chạy WASI (`wasmtime bai.wasm`), không cần Node hay kho này (bản này chưa có số thực).
- Ra mã máy WebAssembly thật, chạy ở Node.js hay trình duyệt. Xem được từng tầng: câu, lệnh chữ, byte.
- Cùng một bài viết bằng tiếng nào cũng ra đúng một dãy byte (13 gói tiếng trong `goi/`).
- Thư viện chuẩn viết bằng chính ngôn ngữ này (`thu-vien/`): sắp xếp, tìm kiếm, ước chung, số nguyên tố, sin, cos, logarit, vectơ 2D và 3D, công thức vật lý, ngăn xếp, hàng đợi, ma trận, giải hệ phương trình, thống kê, hình học, đồ thị, xử lý chuỗi (viết hoa, thay thế, đếm từ)... dùng bằng `--kem`.
- Trò chơi mẫu (`tro-choi/`): cờ ca-rô 3x3 với máy không thể thua và Game of Life, luật chơi viết bằng tiếng Việt, mở `game.html` là chơi.
- Lời báo lỗi, tài liệu, bài mẫu đều bằng tiếng Việt.

## Học từ đầu

[17 bài học](bai-hoc/README.md) cho người chưa từng lập trình: in ra, biến, nếu, vòng lặp, hàm, mảng, số thực, nhập số, chuỗi, số dài, hàm có sẵn, thư viện, toán lý và vectơ, cấu trúc, danh sách, hàm làm giá trị, suy kiểu.
Mã trong bài học được chạy lại mỗi lần chạy bài thử, nên luôn khớp với trình dịch.

<p align="center"><img src="anh/vach-chia.svg" alt="" width="100%"></p>

## Lời cảm ơn

Dự án là một bản nháp để học và thử ý tưởng, không nhằm thay thế ngôn ngữ hay công cụ nào.
Xin cảm ơn WebAssembly, Unicode, Node.js và những người đã đưa lập trình về tiếng mẹ đẻ:
Hedy, Scratch, 易语言, 文言, قلب, எழில், Portugol, PSeInt và nhiều dự án khác. Lời cảm ơn đầy đủ trong [README.txt](README.txt).

Tranh trong `anh/` vẽ bằng mã, theo cảm hứng bầu trời đêm có sao xoáy.

## Giấy phép

Apache 2.0, bản quyền 2026 Lê Nguyễn Tuệ Nhi. Xem [LICENSE](LICENSE) và [NOTICE](NOTICE). Mỗi tệp mã và thư viện có hai dòng đầu ghi bản quyền và `SPDX-License-Identifier: Apache-2.0`.
