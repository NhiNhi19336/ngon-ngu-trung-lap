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

## Số lớn: 128 bit và 256 bit

Số dài chưa đủ (quá 19 chữ số) thì dùng số lớn: `số_lớn_128` (khoảng 39 chữ số) hay `số_lớn_256` (khoảng 77 chữ số).

Tệp `bai-hoc/10-so-lon.vi.cau`:

```
// Số dài chỉ tới 9223372036854775807 (19 chữ số). Cần hơn nữa thì dùng số lớn.
biến lớn = số_lớn_128(9223372036854775807)
in("Số lớn 128 bit: ", lớn * lớn)

hàm lũyThừa2(n): số_lớn_256 {
  biến kq = số_lớn_256(1)
  cho i = 1 đến n { kq = kq * 2 }
  trả_về kq
}
in("2 mũ 200 = ", lũyThừa2(200))
in("Chia 3 dư ", lũyThừa2(200) % 3)
```

Chạy: `node chay.js bai-hoc/10-so-lon.vi.cau`

```
Số lớn 128 bit: 85070591730234615847396907784232501249
2 mũ 200 = 1606938044258990275541962092341162602522202993782792835301376
Chia 3 dư 1
```

- `số_lớn_128(x)`, `số_lớn_256(x)` đổi số nguyên, số dài sang số lớn. Phép tính có một vế số lớn thì kết quả là số lớn.
- Số viết sẵn quá giới hạn số dài tự là số lớn.
- Có đủ `+ - * / %` và so sánh. Tràn thì quay vòng như số nguyên thường, chia cho 0 thì dừng và báo lỗi.
- Tham số và kết quả số lớn khai bằng `: số_lớn_128` hay `: số_lớn_256`; mảng số lớn khai bằng `mảng a[10]: số_lớn_128`.
- `chuỗi_số(x)`, `giá_trị_tuyệt_đối`, `nhỏ_nhất`, `lớn_nhất`, `lũy_thừa(x, n)` dùng được với số lớn. `nhập_lớn_128()` đọc một số lớn từ dữ liệu nhập. `số_dài(x)` giữ 64 bit thấp; số lớn đi với số thực thì đổi sang số thực gần nhất.
- Bài mẫu dài hơn: `vi-du/so-lon.vi.cau` (50!, số Fibonacci, tổng chữ số).
