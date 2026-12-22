# Bài 16: Hàm làm giá trị

[Mục lục](README.md) · [Bài trước](15-danh-sach.md) · [Bài sau](17-suy-kieu.md)

Tên hàm viết không kèm ngoặc là chính cái hàm đó, dùng như một giá trị: đưa vào hàm khác, cất vào biến, vào trường của cấu trúc,
vào danh sách. Gọi nó như gọi hàm thường: `f(x)`, `p.làm(x)`, `ds[i](x)`.

- Kiểu viết `hàm(kiểu tham số, ...): kiểu kết quả`. Trong ngoặc, số nguyên ghi rõ là `số_nguyên`; kết quả không ghi là số nguyên.
  Ví dụ `hàm(số_thực, số_thực): số_thực`, `hàm(số_nguyên)`, `danh_sách(hàm(chuỗi): chuỗi)`.
- Hàm nhận mảng chưa dùng làm giá trị được (đưa danh sách thay cho mảng).

Tệp `bai-hoc/16-ham-lam-gia-tri.vi.cau`:

```
// Hàm cũng là một giá trị: đưa vào hàm khác, cất vào biến, vào danh sách. Kiểu của nó viết hàm(kiểu tham số): kiểu kết quả.
hàm gấpĐôi(x) { trả_về x * 2 }
hàm bìnhPhương(x) { trả_về x * x }

// Đổi từng phần tử của danh sách bằng hàm đổi được đưa vào
hàm đổiHết(ds: danh_sách(), đổi: hàm(số_nguyên)) {
  cho i = 0 đến độ_dài(ds) - 1 { ds[i] = đổi(ds[i]) }
  trả_về độ_dài(ds)
}

biến số = danh_sách()
cho i = 1 đến 5 { thêm_vào(số, i) }
đổiHết(số, gấpĐôi)
in("Gấp đôi: ", số[0], " ", số[1], " ", số[2], " ", số[3], " ", số[4])
đổiHết(số, bìnhPhương)
in("Rồi bình phương: ", số[0], " ", số[1], " ", số[2], " ", số[3], " ", số[4])

biến phép = bìnhPhương
in("Biến phép giữ hàm bìnhPhương: phép(12) = ", phép(12))
```

Chạy: `node chay.js bai-hoc/16-ham-lam-gia-tri.vi.cau`

```
Gấp đôi: 2 4 6 8 10
Rồi bình phương: 4 16 36 64 100
Biến phép giữ hàm bìnhPhương: phép(12) = 144
```

- Máy kiểm kiểu khi dịch: đưa nhầm hàm khác số đối hay khác kiểu thì báo ngay, không chờ tới lúc chạy.
- Trong máy, hàm làm giá trị là số ô của nó trong bảng hàm; gọi nó là lệnh gọi gián tiếp (`gọi_gián_tiếp` ở tầng 3, `@17`, mã máy 0x11).
