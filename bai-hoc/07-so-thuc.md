# Bài 7: Số thực

[Mục lục](README.md) · [Bài trước](06-mang.md) · [Bài sau: Nhập số](08-nhap.md)

Số thực là số có phần lẻ, viết bằng dấu chấm: `2.5`, `3.14159`, `30.0`.

Tệp `bai-hoc/07-so-thuc.vi.cau`:

```
// Số thực có dấu chấm thập phân. Có một vế số thực thì kết quả là số thực.
in("7 / 2 = ", 7 / 2)
in("7.0 / 2 = ", 7.0 / 2)

biến bánKính = 2.5
biến diệnTích = 3.14159 * bánKính * bánKính
in("Diện tích hình tròn: ", diệnTích)
in("Làm tròn: ", làm_tròn(diệnTích), ", phần nguyên: ", phần_nguyên(diệnTích))

// Tham số và kết quả số thực khai bằng : số_thực
hàm đổiĐộF(độC: số_thực): số_thực {
  trả_về độC * 9.0 / 5.0 + 32.0
}
in("30 độ C = ", đổiĐộF(30.0), " độ F")
```

Chạy: `node chay.js bai-hoc/07-so-thuc.vi.cau`

```
7 / 2 = 3
7.0 / 2 = 3.5
Diện tích hình tròn: 19.6349375
Làm tròn: 20.0, phần nguyên: 19
30 độ C = 86.0 độ F
```

- Phép tính có một vế là số thực thì kết quả là số thực: `7.0 / 2` ra `3.5`.
- `làm_tròn(x)` làm tròn như trong sách (từ .5 trở lên thì lên), kết quả vẫn là số thực.
- `phần_nguyên(x)` bỏ phần lẻ, cho ra số nguyên.
- Tham số và kết quả số thực khai bằng `: số_thực`.
- Cần gọn hơn (mảng rất lớn) thì có số thực 32 bit: `số_thực_32(0.1)`, khai `: số_thực_32`. Nó chỉ giữ khoảng 7 chữ số đúng (bài mẫu `vi-du/so-thuc-32.vi.cau`).
