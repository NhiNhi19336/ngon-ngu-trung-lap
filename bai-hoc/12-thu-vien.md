# Bài 12: Dùng thư viện

[Mục lục](README.md) · [Bài trước](11-ham-co-san.md) · [Bài sau: Toán lý, vectơ, vật lý](13-toan-ly.md)

Thư viện là những hàm viết sẵn bằng chính ngôn ngữ này, nằm trong thư mục `thu-vien/`.
Không cần chép hàm vào bài: viết `--kem` và tên tệp thư viện khi chạy, máy ghép thư viện vào sau bài.

Tệp `bai-hoc/12-thu-vien.vi.cau`:

```
// Bài này dùng hàm của thư viện, nên chạy kèm hai tệp trong thu-vien/
mảng điểm[6]
điểm[0] = 7; điểm[1] = 10; điểm[2] = 5; điểm[3] = 8; điểm[4] = 10; điểm[5] = 6

in("ƯCLN(84, 36) = ", ướcChungLớnNhất(84, 36))
in("97 là số nguyên tố? ", làSốNguyênTố(97))
in("Điểm cao nhất: ", lớnNhấtMảng(điểm), ", có ", đếm(điểm, 10), " bạn được 10")
sắpXếp(điểm)
in("Sau khi sắp xếp: ", điểm[0], " ", điểm[1], " ", điểm[2], " ", điểm[3], " ", điểm[4], " ", điểm[5])
in("Trung bình: ", trungBình(điểm))
```

Chạy: `node chay.js bai-hoc/12-thu-vien.vi.cau --kem thu-vien/so-hoc.vi.cau --kem thu-vien/mang.vi.cau`

```
ƯCLN(84, 36) = 12
97 là số nguyên tố? 1
Điểm cao nhất: 10, có 2 bạn được 10
Sau khi sắp xếp: 5 6 7 8 10 10
Trung bình: 7.666666666666667
```

Có những gì:

- `thu-vien/so-hoc.vi.cau`: `ướcChungLớnNhất`, `bộiChungNhỏNhất`, `làSốNguyênTố` (1 là có, 0 là không), `tổngChữSố`, `đảoSố`, `giaiThừa` (số dài), `lũyThừaDư`,
  `tổHợp`, `chỉnhHợp`, `sốFibonacci`, `làSốChínhPhương`, `tổngƯớc`, `làSốHoànHảo`, `nghịchĐảoModulo`, `phânTíchThừaSố`, `sàngNguyênTố`, `đổiCơSố`.
- `thu-vien/mang.vi.cau`: `lớnNhấtMảng`, `nhỏNhấtMảng`, `vịTríLớnNhất`, `tìm` (không có thì -1), `đếm`, `trungBình`, `đảoMảng`, `sắpXếp`, `tìmNhịPhân`, `chépMảng`.
  Mảng số thực dùng bản có chữ `Thực` ở cuối tên: `sắpXếpThực`, `trungBìnhThực`...
- `thu-vien/cau-truc.vi.cau`: ngăn xếp (`tạoNgănXếp`, `đẩyVàoNgăn`, `lấyRaNgăn`, `đỉnhNgăn`, `cỡNgăn`), hàng đợi (`tạoHàngĐợi`,
  `xếpVàoHàng`, `lấyRaHàng`, `đầuHàng`, `cỡHàng`), đống lấy ra số nhỏ nhất (`tạoĐống`, `đẩyVàoĐống`, `lấyNhỏNhấtĐống`, `nhỏNhấtĐống`,
  `cỡĐống`), dựng trên một mảng bạn khai sẵn; có bản `Thực` cho mảng số thực.
- `thu-vien/ma-tran.vi.cau`: ma trận là mảng số thực xếp theo hàng. `nhânMaTrận`, `chuyểnVị`, `vết`, `đặtMaTrậnĐơnVị`, `địnhThức`,
  `nghịchĐảo`, `giảiHệ` (hệ phương trình bậc nhất), `inMaTrận`.
- `thu-vien/thong-ke.vi.cau`: `trungBìnhCộng`, `phươngSai`, `phươngSaiMẫu`, `độLệchChuẩn`, `độLệchChuẩnMẫu`, `trungVị`, `hiệpPhươngSai`,
  `hệSốTươngQuan`, `hồiQuyHệSốGóc`, `hồiQuyTungĐộGốc` (trên mảng số thực).
- `thu-vien/hinh-hoc.vi.cau` (kèm cả `toan-ly.vi.cau`): `diệnTíchTamGiác`, `diệnTíchHêRông`, `gócĐốiCạnh`, `điểmTrongTamGiác`, `giaoĐiểm`,
  `haiĐoạnCắtNhau`, `khoảngCáchTớiĐườngThẳng`, `diệnTíchĐaGiác`, `chuViĐaGiác`, hình tròn, mặt cầu, thể tích cầu, trụ, nón.
- `thu-vien/do-thi.vi.cau`: đồ thị cho bằng ma trận kề. `tìmTheoChiềuRộng`, `thànhPhầnLiênThông`, `đườngNgắnNhất` (Đai-xtra),
  `khoảngCáchMọiCặp` (Phlôi-Uơ-san), `sắpXếpTôPô`.
- Toán lý, vectơ, vật lý: xem [bài 13](13-toan-ly.md).

Trên trang chạy thử `choi-thu.html`: bật ô Kèm thư viện (số học, mảng, cấu trúc dữ liệu, ma trận...) dưới ô soạn là dùng được, có sẵn bài mẫu "Bài 12: dùng thư viện".

Mở tệp thư viện ra đọc là học được cách viết từng hàm. Đặt tên hàm trong bài trùng tên hàm thư viện thì máy báo trùng.
