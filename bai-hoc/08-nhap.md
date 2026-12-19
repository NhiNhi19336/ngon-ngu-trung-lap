# Bài 8: Nhập số

[Mục lục](README.md) · [Bài trước](07-so-thuc.md) · [Bài sau: Chuỗi](09-chuoi.md)

`nhập()` đọc số nguyên kế tiếp người dùng gõ vào. `nhập_thực()` đọc số thực.

Tệp `bai-hoc/08-nhap.vi.cau`:

```
// nhập() lấy số nguyên kế tiếp, nhập_thực() lấy số thực kế tiếp
biến n = nhập()
biến tổng = 0
cho i = 1 đến n {
  tổng = tổng + nhập()
}
in("Tổng ", n, " số: ", tổng)
biến cân = nhập_thực()
in("Cân nặng: ", cân, " kg")
```

Số đầu là có bao nhiêu số, sau đó là các số cần cộng, cuối cùng là cân nặng:

Chạy: `echo "3 4 5 6 52.5" | node chay.js bai-hoc/08-nhap.vi.cau`

```
Tổng 3 số: 15
Cân nặng: 52.5 kg
```

- Các số cách nhau bằng dấu cách hay xuống dòng.
- Không dùng `echo` thì chạy `node chay.js bai-hoc/08-nhap.vi.cau`, gõ số rồi Enter; xong thì bấm Ctrl+D (trên Windows: Ctrl+Z rồi Enter).
- Hết số hay gõ chữ không phải số thì máy dừng và báo, không lặng lẽ cho ra 0.
- Trên trang `choi-thu.html` có ô Dữ liệu nhập để gõ số.
