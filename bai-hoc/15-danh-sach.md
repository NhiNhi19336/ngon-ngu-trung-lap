# Bài 15: Danh sách

[Mục lục](README.md) · [Bài trước](14-cau-truc.md) · [Bài sau](16-ham-lam-gia-tri.md)

Mảng phải khai sẵn số phần tử. **Danh sách** thì tự nới: tạo rỗng rồi thêm dần, bao nhiêu cũng được (tới bộ nhớ tối đa 16 MiB).
Phần tử có thể là số, chuỗi, cấu trúc, cả danh sách khác.

- Tạo: `danh_sách()` (số nguyên), `danh_sách(số_thực)`, `danh_sách(chuỗi)`, `danh_sách(Món)`, `danh_sách(danh_sách(số_thực))`.
- `thêm_vào(ds, x)`: thêm x vào cuối. `lấy_cuối(ds)`: bỏ phần tử cuối và cho ra giá trị của nó.
- `ds[i]` đọc, `ds[i] = x` sửa (chỉ số từ 0), `độ_dài(ds)` là số phần tử. Lồng nhau: `lưới[i][j]`, `thựcĐơn[i].tên`.
- Tham số của hàm: `hàm tổng(d: danh_sách(số_thực)) { ... }`.

Tệp `bai-hoc/15-danh-sach.vi.cau`:

```
// Danh sách là mảng tự nới: tạo rỗng, thêm dần, không cần biết trước có bao nhiêu phần tử.
cấu_trúc Món { tên: chuỗi, giá }

biến thựcĐơn = danh_sách(Món)
thêm_vào(thựcĐơn, Món("Hủ tiếu", 35000))
thêm_vào(thựcĐơn, Món("Bánh xèo", 40000))
thêm_vào(thựcĐơn, Món("Chè chuối", 15000))

biến tổng = 0
cho i = 0 đến độ_dài(thựcĐơn) - 1 {
  in(i + 1, ". ", thựcĐơn[i].tên, ": ", thựcĐơn[i].giá, " đồng")
  tổng = tổng + thựcĐơn[i].giá
}
in("Tổng ", độ_dài(thựcĐơn), " món: ", tổng, " đồng")

// Danh sách số: thêm, sửa, lấy ra phần tử cuối
biến điểm = danh_sách(số_thực)
thêm_vào(điểm, 8.5); thêm_vào(điểm, 9); thêm_vào(điểm, 6.0)
điểm[2] = 7.5
in("Điểm cuối: ", lấy_cuối(điểm), ", còn ", độ_dài(điểm), " điểm")
```

Chạy: `node chay.js bai-hoc/15-danh-sach.vi.cau`

```
1. Hủ tiếu: 35000 đồng
2. Bánh xèo: 40000 đồng
3. Chè chuối: 15000 đồng
Tổng 3 món: 90000 đồng
Điểm cuối: 7.5, còn 2 điểm
```

- Chỉ số ngoài danh sách, hay `lấy_cuối` khi danh sách rỗng, thì máy báo rồi dừng.
- Như cấu trúc, `biến b = a` không chép danh sách: `a` và `b` là cùng một danh sách.
- Cấu trúc chứa danh sách chính nó làm được cây: `cấu_trúc Nút { tên: chuỗi, con: danh_sách(Nút) }`.
