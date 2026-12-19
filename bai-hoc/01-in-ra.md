# Bài 1: In ra màn hình và làm tính

[Mục lục](README.md) · [Bài sau: Biến](02-bien.md)

## Chương trình ngắn nhất

Một chương trình chỉ cần một dòng:

Tệp `bai-hoc/01-mot-cong-mot.vi.cau`:

```
in(1 + 1)
```

Chạy: `node chay.js bai-hoc/01-mot-cong-mot.vi.cau`

```
2
```

`in(...)` là lệnh in ra màn hình. Máy tính `1 + 1` trước, rồi in kết quả.
Lệnh viết thẳng trong tệp như thế này chạy lần lượt từ trên xuống, không cần bọc trong hàm nào.

## In chữ và nhiều phần trên một dòng

Tệp `bai-hoc/01-phep-tinh.vi.cau`:

```
// Dòng bắt đầu bằng hai dấu gạch chéo là lời ghi chú, máy bỏ qua.
in("Xin chào!")
in("1 + 1 = ", 1 + 1)
in("7 - 10 = ", 7 - 10)
in("6 x 7 = ", 6 * 7)
in("7 chia 2 được ", 7 / 2, ", dư ", 7 % 2)
in("(2 + 3) x 4 = ", (2 + 3) * 4)
in("2 + 3 x 4 = ", 2 + 3 * 4)
```

Chạy: `node chay.js bai-hoc/01-phep-tinh.vi.cau`

```
Xin chào!
1 + 1 = 2
7 - 10 = -3
6 x 7 = 42
7 chia 2 được 3, dư 1
(2 + 3) x 4 = 20
2 + 3 x 4 = 14
```

Điều cần nhớ:

- Chữ để in đặt trong ngoặc kép: `"Xin chào!"`. Mỗi lệnh `in` in một dòng.
- Các phần cách nhau bằng dấu phẩy, in nối liền nhau. Muốn có dấu cách thì viết dấu cách trong ngoặc kép.
- Phép tính: `+` cộng, `-` trừ, `*` nhân, `/` chia, `%` lấy số dư.
- Hai số nguyên chia nhau thì bỏ phần lẻ: `7 / 2` ra `3`. Muốn có phần lẻ, xem [Bài 7](07-so-thuc.md).
- Nhân chia làm trước cộng trừ, như trong sách toán. Muốn làm trước phần nào thì đặt trong ngoặc tròn.

## Tự làm

Sửa tệp `01-mot-cong-mot.vi.cau` thành `in(123 * 456)` rồi chạy lại.
