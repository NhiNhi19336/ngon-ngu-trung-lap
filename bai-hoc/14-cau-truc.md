# Bài 14: Cấu trúc

[Mục lục](README.md) · [Bài trước](13-toan-ly.md) · [Bài sau](15-danh-sach.md)

Một học sinh có tên, tuổi, chỗ ngồi. Thay vì ba biến rời, gom lại thành một **cấu trúc** (sách C gọi là kiểu cấu trúc,
sách Pascal gọi là bản ghi):

- Khai ở ngoài hàm: `cấu_trúc Điểm { x: số_thực, y: số_thực }`. Trường không ghi kiểu là số nguyên; trường có thể là số thực,
  số dài, chuỗi, hay một cấu trúc khai trước nó.
- Tạo: `Điểm(3.0, 4.0)`, đưa giá trị từng trường theo đúng thứ tự khai.
- Đọc trường: `p.x`. Gán trường: `p.x = 1.5`. Lồng nhau: `nhi.chỗNgồi.x`.
- Tham số và kết quả của hàm: `hàm f(a: Điểm): Điểm { ... }`.

Tệp `bai-hoc/14-cau-truc.vi.cau`:

```
// Cấu trúc gom nhiều trường vào một giá trị. Khai một lần ở ngoài hàm, rồi tạo bằng Tên(giá trị của từng trường).
cấu_trúc Điểm { x: số_thực, y: số_thực }
cấu_trúc HọcSinh { tên: chuỗi, tuổi, chỗNgồi: Điểm }

hàm khoảngCách(a: Điểm, b: Điểm): số_thực {
  trả_về căn_bậc_hai((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y))
}

biến bảng = Điểm(0.0, 0.0)
biến nhi = HọcSinh("Tuệ Nhi", 22, Điểm(3.0, 4.0))
in(nhi.tên, " ", nhi.tuổi, " tuổi, ngồi cách bảng ", khoảngCách(bảng, nhi.chỗNgồi), " mét")

nhi.tuổi = nhi.tuổi + 1
nhi.chỗNgồi.x = 0.0
in("Năm sau: ", nhi.tuổi, " tuổi, đổi chỗ, cách bảng ", khoảngCách(bảng, nhi.chỗNgồi), " mét")
```

Chạy: `node chay.js bai-hoc/14-cau-truc.vi.cau`

```
Tuệ Nhi 22 tuổi, ngồi cách bảng 5.0 mét
Năm sau: 23 tuổi, đổi chỗ, cách bảng 4.0 mét
```

- `biến q = p` không chép ra cấu trúc mới: `q` và `p` là cùng một cấu trúc, sửa `q.x` thì `p.x` cũng đổi. Đưa vào hàm cũng vậy.
  Muốn bản riêng thì tạo mới: `biến q = Điểm(p.x, p.y)`.
- Cấu trúc không so sánh bằng `==`, không in cả khối được: so và in từng trường.
- Nhiều cấu trúc thì dùng danh sách ([bài 15](15-danh-sach.md)): `danh_sách(Điểm)`. Trường không trỏ thẳng tới chính cấu trúc
  của nó được, nhưng chứa được danh sách của nó (làm cây).
