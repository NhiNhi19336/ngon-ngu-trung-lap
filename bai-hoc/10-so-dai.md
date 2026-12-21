# Bài 10: Số dài

[Mục lục](README.md) · [Bài trước](09-chuoi.md) · [Bài sau: Hàm có sẵn](11-ham-co-san.md)

Số nguyên thường đi từ -2147483648 đến 2147483647. Cần số lớn hơn thì dùng số dài (64 bit).

Tệp `bai-hoc/10-so-dai.vi.cau`:

```
// Số nguyên thường chỉ tới 2147483647; quá thì quay vòng thành số âm.
biến lớn = 2147483647
in("Số nguyên thường + 1: ", lớn + 1)

// số_dài(x) đổi sang số dài 64 bit, tới 9223372036854775807
biến dài = số_dài(lớn)
in("Số dài + 1: ", dài + 1)

hàm giaiThừa(n): số_dài {
  biến tích = số_dài(1)
  cho i = 2 đến n { tích = tích * i }
  trả_về tích
}
in("20! = ", giaiThừa(20))
```

Chạy: `node chay.js bai-hoc/10-so-dai.vi.cau`

```
Số nguyên thường + 1: -2147483648
Số dài + 1: 2147483648
20! = 2432902008176640000
```

- Số nguyên thường vượt giới hạn thì quay vòng sang số âm, không báo lỗi. Thấy số âm lạ là dấu hiệu cần số dài.
- `số_dài(x)` đổi sang số dài. Phép tính có một vế số dài thì kết quả là số dài.
- Tham số và kết quả số dài khai bằng `: số_dài`.
- Mảng số dài khai bằng `mảng a[10]: số_dài`, tham số mảng số dài viết `d[]: số_dài` (bài mẫu `vi-du/mang-dai.vi.cau`).
