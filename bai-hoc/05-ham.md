# Bài 5: Hàm

[Mục lục](README.md) · [Bài trước](04-vong-lap.md) · [Bài sau: Mảng và hằng](06-mang.md)

Hàm là một việc được đặt tên. Viết một lần, gọi bao nhiêu lần cũng được.

Tệp `bai-hoc/05-ham.vi.cau`:

```
// hàm: đặt tên cho một việc, đưa số vào (tham số), trả_về kết quả
hàm bìnhPhương(x) {
  trả_về x * x
}

hàm lớnHơn(a, b) {
  nếu (a > b) { trả_về a }
  trả_về b
}

// Hàm không cần trả_về thì cứ làm việc rồi thôi (máy tự trả về 0)
hàm chào(lần) {
  cho i = 1 đến lần { in("Chào lần ", i) }
}

in("5 bình phương = ", bìnhPhương(5))
in("Lớn hơn giữa 8 và 13: ", lớnHơn(8, 13))
chào(2)
```

Chạy: `node chay.js bai-hoc/05-ham.vi.cau`

```
5 bình phương = 25
Lớn hơn giữa 8 và 13: 13
Chào lần 1
Chào lần 2
```

- `hàm tên(tham số) { ... }` khai hàm. Tham số là những số đưa vào, cách nhau bằng dấu phẩy.
- `trả_về giá trị` kết thúc hàm và đưa kết quả ra chỗ gọi.
- Gọi hàm: `bìnhPhương(5)`. Hàm có thể khai trước hay sau chỗ gọi đều được.

## Gọi một hàm từ cửa sổ lệnh

Viết tên hàm và các số sau tên tệp thì máy chỉ chạy hàm đó (không chạy các lệnh viết thẳng), rồi in kết quả:

Chạy: `node chay.js bai-hoc/05-ham.vi.cau bìnhPhương 9`

```
bìnhPhương(9) = 81
```

Biến khai trong một hàm chỉ sống trong hàm đó. Biến khai ở lệnh viết thẳng cũng chỉ dùng được ở phần viết thẳng.
Muốn nhiều hàm dùng chung dữ liệu thì dùng mảng hay hằng ở [Bài 6](06-mang.md), hoặc đưa qua tham số.
