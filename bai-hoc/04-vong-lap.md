# Bài 4: Vòng lặp

[Mục lục](README.md) · [Bài trước](03-neu.md) · [Bài sau: Hàm](05-ham.md)

Vòng lặp làm đi làm lại một việc mà không phải viết lại nhiều lần.

Tệp `bai-hoc/04-vong-lap.vi.cau`:

```
// cho: đếm từ số đầu đến số cuối (tính cả số cuối)
cho i = 1 đến 5 {
  in("Lần thứ ", i)
}

// khi: lặp lại chừng nào điều kiện còn đúng
biến tổng = 0
biến k = 1
khi (k <= 100) {
  tổng = tổng + k
  k = k + 1
}
in("1 + 2 + ... + 100 = ", tổng)

// thoát: ra khỏi vòng ngay
cho n = 2 đến 1000 {
  nếu (n * n > 200) {
    in("Số nhỏ nhất có bình phương lớn hơn 200 là ", n)
    thoát
  }
}
```

Chạy: `node chay.js bai-hoc/04-vong-lap.vi.cau`

```
Lần thứ 1
Lần thứ 2
Lần thứ 3
Lần thứ 4
Lần thứ 5
1 + 2 + ... + 100 = 5050
Số nhỏ nhất có bình phương lớn hơn 200 là 15
```

- `cho i = 1 đến 5 { ... }` cho `i` lần lượt bằng 1, 2, 3, 4, 5. Biết trước số lần thì dùng `cho`.
- `khi (điều kiện) { ... }` lặp chừng nào điều kiện còn đúng. Nhớ đổi biến bên trong (ở đây `k = k + 1`), không thì vòng không bao giờ dừng.
- `thoát` ra khỏi vòng ngay, không đợi hết lượt.
