# Bài 2: Biến

[Mục lục](README.md) · [Bài trước](01-in-ra.md) · [Bài sau: Nếu](03-neu.md)

Biến là một cái tên giữ một con số. Khai biến bằng `biến tên = giá trị`, rồi dùng tên đó trong phép tính.

Tệp `bai-hoc/02-bien.vi.cau`:

```
biến giá = 25000
biến sốLy = 3
biến tiền = giá * sốLy
in("Ba ly cà phê: ", tiền, " đồng")

// Gán lại: biến nhận giá trị mới, giá trị cũ mất đi
sốLy = sốLy + 2
tiền = giá * sốLy
in("Năm ly cà phê: ", tiền, " đồng")
```

Chạy: `node chay.js bai-hoc/02-bien.vi.cau`

```
Ba ly cà phê: 75000 đồng
Năm ly cà phê: 125000 đồng
```

- Tên biến tự đặt, viết tiếng Việt có dấu thoải mái: `giá`, `sốLy`, `tiền`. Không có dấu cách trong tên.
- `biến` chỉ viết lần đầu. Đổi giá trị sau đó thì viết `tên = giá trị mới`.
- `sốLy = sốLy + 2` nghĩa là: lấy giá trị cũ cộng 2, cất lại vào `sốLy`.

## Khi viết sai

Dùng một tên chưa khai, máy dừng và báo bằng tiếng Việt, kèm số dòng:

Tệp `bai-hoc/02-loi.vi.cau`:

```
biến a = 5
in(a + b)
```

Chạy: `node chay.js bai-hoc/02-loi.vi.cau`

```
Lỗi: Dòng 2: phần chạy thẳng chưa có biến "b"
```

Đọc lời báo, sửa đúng dòng đó (ở đây là khai `biến b = ...` trước khi dùng) rồi chạy lại.
