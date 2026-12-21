<p align="center"><img src="anh/banner.svg" alt="Ngôn ngữ trung lập: viết code bằng tiếng Việt" width="100%"></p>

<p align="center"><b>Ngôn ngữ lập trình nhiều tiếng, dịch thẳng ra mã máy WebAssembly.</b><br>
Lõi là các số lệnh của máy. Tiếng Việt, tiếng Anh, tiếng Nhật... chỉ là lớp chữ, ngang hàng nhau.</p>

<p align="center"><a href="../../tree/thuan-viet/bai-hoc">Học từ đầu (nhánh thuan-viet)</a> · <a href="#bắt-đầu-nhanh">Bắt đầu nhanh</a> · <a href="README.txt">Tài liệu đầy đủ</a></p>

## Thử một chút

`vi-du/giai-thua-fib.vi.cau`:

```
hàm giaiThừa(n) {
  biến kq = 1
  khi (n > 1) { kq = kq * n; n = n - 1 }
  trả_về kq
}

hàm fib(n) {
  biến a = 0; biến b = 1; biến i = 0
  khi (i < n) { biến t = a + b; a = b; b = t; i = i + 1 }
  trả_về a
}
```

Chạy: `node chay.js vi-du/giai-thua-fib.vi.cau fib 10`

```
fib(10) = 55
```

Cùng bài đó viết bằng 13 tiếng nằm trong `vi-du/giai-thua-fib.<tiếng>.cau`.

<p align="center"><img src="anh/vach-chia.svg" alt="" width="100%"></p>

## Bắt đầu nhanh

1. Cài Node.js bản 18 trở lên (nodejs.org). Không cần cài thêm thư viện nào.
2. Tải kho về (Code > Download ZIP, hoặc `git clone`), mở cửa sổ lệnh trong thư mục kho.
3. Chạy một hàm: `node chay.js vi-du/giai-thua-fib.vi.cau fib 10`
4. Không muốn cài gì: mở `choi-thu.html` bằng trình duyệt, gõ và chạy ngay trên trang.

Chạy toàn bộ bài thử: `node chay-tat-ca.js`.

## Có gì ở nhánh này (bản 0.3.0)

- 13 gói tiếng trong `goi/`: vi, en, ja, ko, zh, fr, de, es, pt, id, ru, ar, hi.
- Câu có hàm, biến, nếu / không_thì, vòng khi, so sánh, gọi hàm, đệ quy.
- Đi qua từng tầng: câu, lệnh chữ, byte. Đọc ngược mã máy ra chữ bằng tiếng nào cũng được.
- Đổi từ khóa sang tiếng khác, mã máy vẫn y nguyên; viết bằng số lệnh (@33) cũng được.
EX demo game  maybe ≈ 6-10% code: https://claude.ai/code/artifact/c47a0769-77ec-4a78-b5ee-26a03fb2ca3d
## Nhánh thuan-viet

Bản lớn dần với tiếng Việt làm mẫu chính: viết thẳng `in(1 + 1)` là chạy, có số thực, số dài, chuỗi, mảng, nhập số,
hàm có sẵn, chạy song song, lời báo lỗi tiếng Việt và [11 bài học cho người mới](../../tree/thuan-viet/bai-hoc).

<p align="center"><img src="anh/vach-chia.svg" alt="" width="100%"></p>

## Lời cảm ơn

Dự án là một bản nháp để học và thử ý tưởng, không nhằm thay thế ngôn ngữ hay công cụ nào.
Xin cảm ơn WebAssembly, Unicode, Node.js và những người đã đưa lập trình về tiếng mẹ đẻ:
Hedy, Scratch, 易语言, 文言, قلب, எழில், Portugol, PSeInt và nhiều dự án khác. Lời cảm ơn đầy đủ trong [README.txt](README.txt).

Tranh trong `anh/` vẽ bằng mã, theo cảm hứng bầu trời đêm có sao xoáy.

## Giấy phép

MIT, xem [LICENSE](LICENSE).
