# Bài 11: Hàm có sẵn

[Mục lục](README.md) · [Bài trước](10-so-dai.md) · [Bài sau: Dùng thư viện](12-thu-vien.md)

Những hàm này có sẵn, gọi là dùng được, không cần tự viết.

Tệp `bai-hoc/11-ham-co-san.vi.cau`:

```
in("Căn bậc hai của 2: ", căn_bậc_hai(2.0))
in("Giá trị tuyệt đối của -8: ", giá_trị_tuyệt_đối(-8))
in("Nhỏ nhất, lớn nhất của 4, 9, 1: ", nhỏ_nhất(4, 9, 1), ", ", lớn_nhất(4, 9, 1))
in("2 mũ 10 = ", lũy_thừa(2, 10))
in("Làm tròn 2.5 lên, xuống, thường: ", làm_tròn_lên(2.5), ", ", làm_tròn_xuống(2.5), ", ", làm_tròn(2.5))
in("12 và_bit 10 = ", và_bit(12, 10), ", 1 dịch_trái 4 = ", dịch_trái(1, 4))

mảng a[4]
mảng b[4]
mảng c[4]
cho i = 0 đến 3 { a[i] = i + 1; b[i] = 10 }
cộng_mảng(c, a, b)
in("c = ", c[0], " ", c[1], " ", c[2], " ", c[3], ", tổng = ", tổng_mảng(c))
```

Chạy: `node chay.js bai-hoc/11-ham-co-san.vi.cau`

```
Căn bậc hai của 2: 1.4142135623730951
Giá trị tuyệt đối của -8: 8
Nhỏ nhất, lớn nhất của 4, 9, 1: 1, 9
2 mũ 10 = 1024
Làm tròn 2.5 lên, xuống, thường: 3.0, 2.0, 3.0
12 và_bit 10 = 8, 1 dịch_trái 4 = 16
c = 11 12 13 14, tổng = 50
```

- Toán: `căn_bậc_hai`, `giá_trị_tuyệt_đối`, `nhỏ_nhất`, `lớn_nhất` (từ hai số trở lên), `lũy_thừa(cơ số, số mũ)`.
- Làm tròn: `làm_tròn`, `làm_tròn_lên`, `làm_tròn_xuống`, `phần_nguyên`.
- Phép bit trên số nguyên: `và_bit`, `hoặc_bit`, `hoặc_loại_trừ`, `dịch_trái`, `dịch_phải`.
- Chạy song song trên mảng: `cộng_mảng(đích, a, b)`, `nhân_mảng(đích, a, b)`, `tổng_mảng(a)`. Máy làm nhiều ô cùng lúc nên nhanh hơn tự viết vòng lặp.

Bảng đủ mọi từ và hàm có trong `README.txt`. Bài mẫu dài hơn trong `vi-du/`.
