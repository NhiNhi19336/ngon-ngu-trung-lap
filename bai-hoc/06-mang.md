# Bài 6: Mảng và hằng

[Mục lục](README.md) · [Bài trước](05-ham.md) · [Bài sau: Số thực](07-so-thuc.md)

Mảng là một dãy ô, mỗi ô giữ một số. Ô đánh số từ 0. `hằng` đặt tên cho một số không đổi.

Tệp `bai-hoc/06-mang.vi.cau`:

```
// hằng: tên cho một số cố định. mảng: một dãy ô số, đánh số từ 0, ban đầu đều bằng 0
hằng N = 5
mảng điểm[N]

// Hàm nhận mảng: viết tên[], biết số ô bằng độ_dài
hàm trungBình(d[]) {
  biến tổng = 0
  cho i = 0 đến độ_dài(d) - 1 { tổng = tổng + d[i] }
  trả_về tổng / độ_dài(d)
}

điểm[0] = 7
điểm[1] = 9
điểm[2] = 6
điểm[3] = 10
điểm[4] = 8
cho i = 0 đến N - 1 { in("Bạn số ", i, ": ", điểm[i], " điểm") }
in("Trung bình (chia nguyên): ", trungBình(điểm))
```

Chạy: `node chay.js bai-hoc/06-mang.vi.cau`

```
Bạn số 0: 7 điểm
Bạn số 1: 9 điểm
Bạn số 2: 6 điểm
Bạn số 3: 10 điểm
Bạn số 4: 8 điểm
Trung bình (chia nguyên): 8
```

- `mảng điểm[5]` tạo 5 ô: `điểm[0]` đến `điểm[4]`, ban đầu đều bằng 0.
- Mảng và hằng khai ngoài hàm thì mọi hàm và phần viết thẳng đều dùng chung.
- Hàm nhận mảng viết `d[]`. `độ_dài(d)` cho biết mảng có mấy ô.

Đọc hay ghi ô ngoài mảng, máy dừng và báo chứ không đọc ghi lung tung:

Tệp `bai-hoc/06-ngoai-mang.vi.cau`:

```
mảng a[3]
a[3] = 1
```

Chạy: `node chay.js bai-hoc/06-ngoai-mang.vi.cau`

```
Lỗi: khi chạy: chỉ số 3 nằm ngoài mảng (mảng có 3 phần tử, chỉ số từ 0 đến 2)
```
