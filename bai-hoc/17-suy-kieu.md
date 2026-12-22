# Bài 17: Suy kiểu

[Mục lục](README.md) · [Bài trước](16-ham-lam-gia-tri.md)

Biến vốn mang kiểu của giá trị đầu (`biến x = 2.5` là số thực). Từ bài này, hàm cũng vậy: không cần ghi kiểu.

- Tham số không ghi kiểu mang kiểu của đối đưa vào ở các chỗ gọi: số thực, chuỗi, cấu trúc, danh sách đều được.
- Hàm không ghi kiểu sau dấu `)` mang kiểu của giá trị sau `trả_về`.
- Chỗ này đưa số nguyên, chỗ kia đưa số thực thì tham số là số thực; số nguyên lẫn số dài thì là số dài. Lẫn kiểu khác
  (ví dụ chuỗi và số) thì máy báo, chỉ rõ hai dòng khác nhau.
- Hàm chưa được gọi thẳng lần nào thì tham số là số nguyên, như trước. Thư viện vẫn ghi rõ kiểu tham số vì người gọi ở ngoài.
- Ghi rõ vẫn được, kể cả `: số_nguyên`; ghi rõ thì máy theo đúng chữ đã ghi. Bài cũ ra byte y như trước.

Tệp `bai-hoc/17-suy-kieu.vi.cau`:

```
// Suy kiểu: hàm không cần ghi kiểu. Tham số mang kiểu của đối đưa vào, kết quả mang kiểu của giá trị sau trả_về.
hàm trungBình(a, b) {
  trả_về (a + b) / 2.0
}

hàm chào(tên) {
  trả_về "Chào " + tên + "!"
}

cấu_trúc Điểm { x: số_thực, y: số_thực }
hàm giữa(p, q) {
  trả_về Điểm(trungBình(p.x, q.x), trungBình(p.y, q.y))
}

in("Trung bình 7 và 8.5: ", trungBình(7.0, 8.5))
in(chào("Nhi"))
biến m = giữa(Điểm(0.0, 0.0), Điểm(4.0, 3.0))
in("Điểm giữa: (", m.x, ", ", m.y, ")")

// Muốn ghi rõ thì vẫn ghi được, kể cả số_nguyên; ghi rõ thì máy theo đúng chữ đã ghi
hàm bình_phương(n: số_nguyên): số_nguyên {
  trả_về n * n
}
in("12 bình phương: ", bình_phương(12))
```

Chạy: `node chay.js bai-hoc/17-suy-kieu.vi.cau`

```
Trung bình 7 và 8.5: 7.75
Chào Nhi!
Điểm giữa: (2.0, 1.5)
12 bình phương: 144
```

- Suy kiểu làm lúc dịch, không tốn gì lúc chạy: byte ra y như bài ghi đủ kiểu.
- Máy đoán trước mọi chỗ là số nguyên, dịch thử, ghi kiểu thấy được rồi đoán lại tới khi khớp (thường một hai lượt).
