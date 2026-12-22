# Thư viện chuẩn

Mục lục này SINH TỰ ĐỘNG bởi `thu-vien/tao-muc-luc.js` từ chính các tệp thư viện (đừng sửa tay); ví dụ nào cũng đã chạy thật.

Thư viện là hàm viết sẵn bằng chính ngôn ngữ này. Không cần chép vào bài: khi chạy, viết `--kem` và tên tệp,
máy ghép thư viện vào sau bài của bạn. Kèm nhiều tệp thì viết `--kem` nhiều lần. Trên trang `choi-thu.html`,
bật ô Kèm thư viện dưới ô soạn.

Lưu ý khi đặt tên: biến, tham số không được trùng tên mảng, và hàm không được trùng tên hàm thư viện;
máy báo lỗi kèm số dòng nếu trùng. Thư viện đặt tên tham số dài (`vùngNgăn`, `maTrận`...) để bạn tự do đặt `a`, `b`, `x`.

| Thư viện | Tệp | Cần kèm thêm |
|---|---|---|
| [Số học](#số-học) | `thu-vien/so-hoc.vi.cau` | không |
| [Mảng](#mảng) | `thu-vien/mang.vi.cau` | không |
| [Toán lý](#toán-lý) | `thu-vien/toan-ly.vi.cau` | không |
| [Vectơ](#vectơ) | `thu-vien/vecto.vi.cau` | `toan-ly.vi.cau` |
| [Vật lý](#vật-lý) | `thu-vien/vat-ly.vi.cau` | `toan-ly.vi.cau` |
| [Cấu trúc dữ liệu](#cấu-trúc-dữ-liệu) | `thu-vien/cau-truc.vi.cau` | không |
| [Ma trận](#ma-trận) | `thu-vien/ma-tran.vi.cau` | không |
| [Thống kê](#thống-kê) | `thu-vien/thong-ke.vi.cau` | không |
| [Hình học](#hình-học) | `thu-vien/hinh-hoc.vi.cau` | `toan-ly.vi.cau` |
| [Đồ thị](#đồ-thị) | `thu-vien/do-thi.vi.cau` | không |
| [Chuỗi](#chuỗi) | `thu-vien/chuoi.vi.cau` | không |

## Số học

Tệp `thu-vien/so-hoc.vi.cau`. Ước chung, bội chung, số nguyên tố, giai thừa, tổ hợp, Fibonacci, sàng nguyên tố, đổi cơ số.

Chạy: `node chay.js bai.vi.cau --kem thu-vien/so-hoc.vi.cau`

Ví dụ:

```
in(ướcChungLớnNhất(84, 36), " ", tổHợp(10, 3), " ", đổiCơSố(255, 16))
```

Máy in:

```
12 120 FF
```

- `ướcChungLớnNhất(sốA, sốB)`: Ước chung lớn nhất (thuật toán Ơ-clít). Số âm tính theo giá trị tuyệt đối; ước chung của 0 và 0 là 0.
- `bộiChungNhỏNhất(sốA, sốB)`: Bội chung nhỏ nhất; có một số bằng 0 thì là 0.
- `làSốNguyênTố(sốN)`: 1 nếu n là số nguyên tố, 0 nếu không.
- `tổngChữSố(sốN)`: Tổng các chữ số của n (bỏ dấu âm).
- `đảoSố(sốN)`: Viết ngược các chữ số: 1230 thành 321, -45 thành -54.
- `giaiThừa(sốN): số_dài`: n! bằng số dài (đúng tới 20!).
- `lũyThừaDư(sốA: số_dài, sốB: số_dài, môđunM: số_dài): số_dài`: a mũ b chia lấy dư cho m (m từ 1 tới 3037000499 để tích không tràn số dài), b không âm.
- `tổHợp(sốPhầnTử, sốChọn): số_dài`: Số tổ hợp chập k của n, C(n, k), bằng số dài (đúng mọi k khi n tới 66). k âm hay lớn hơn n thì là 0.
- `chỉnhHợp(sốPhầnTử, sốChọn): số_dài`: Số chỉnh hợp chập k của n, A(n, k) = n.(n-1)...(n-k+1), bằng số dài. k âm hay lớn hơn n thì là 0.
- `sốFibonacci(thứTự): số_dài`: Số Fibonacci thứ n (F0 = 0, F1 = 1), bằng số dài (đúng tới n = 92).
- `làSốChínhPhương(số)`: 1 nếu n là số chính phương (bình phương của một số nguyên), 0 nếu không.
- `tổngƯớc(số): số_dài`: Tổng các ước dương nhỏ hơn n (n dương), bằng số dài.
- `làSốHoànHảo(số)`: 1 nếu n là số hoàn hảo (bằng tổng các ước nhỏ hơn nó, như 6 = 1 + 2 + 3), 0 nếu không.
- `nghịchĐảoModulo(số, môđun)`: Nghịch đảo của a theo môđun m (m từ 2 trở lên): số x trong [0, m) mà a.x chia m dư 1; không có thì -1.
- `phânTíchThừaSố(số, thừaSố[])`: Phân tích n (từ 2 trở lên) ra thừa số nguyên tố, ghi lần lượt vào mảng thừaSố (lặp lại theo số mũ, 12 ra 2 2 3), trả về số thừa số đã ghi. Mảng chứa được 31 số là đủ cho mọi số nguyên 32 bit.
- `sàngNguyênTố(đánhDấu[])`: Sàng Ơ-ra-tô-xten: ô i của mảng thành 1 nếu i là số nguyên tố, 0 nếu không (i từ 0 tới độ_dài - 1). Trả về số các số nguyên tố tìm được.
- `đổiCơSố(số, cơSố): chuỗi`: Viết n trong cơ số 2 tới 16 (chữ số từ 10 trở lên viết A tới F), ra chuỗi: đổiCơSố(255, 16) là "FF".

## Mảng

Tệp `thu-vien/mang.vi.cau`. Lớn nhất, nhỏ nhất, tìm, đếm, trung bình, đảo, sắp xếp, tìm nhị phân, chép mảng; mỗi hàm có bản cho mảng số thực.

Chạy: `node chay.js bai.vi.cau --kem thu-vien/mang.vi.cau`

Ví dụ:

```
mảng d[4]
d[0] = 7; d[1] = 2; d[2] = 9; d[3] = 4
sắpXếp(d)
in(d[0], " ", d[3], " ", trungBình(d))
```

Máy in:

```
2 9 5.5
```

- `lớnNhấtMảng(dãySố[])` (có bản `lớnNhấtMảngThực` cho mảng số thực): Giá trị lớn nhất trong mảng (mảng phải có ít nhất một phần tử)
- `nhỏNhấtMảng(dãySố[])` (có bản `nhỏNhấtMảngThực` cho mảng số thực): Giá trị nhỏ nhất trong mảng (mảng phải có ít nhất một phần tử)
- `vịTríLớnNhất(dãySố[])` (có bản `vịTríLớnNhấtThực` cho mảng số thực): Chỉ số của phần tử lớn nhất; bằng nhau thì lấy chỉ số nhỏ nhất
- `tìm(dãySố[], giáTrị)` (có bản `tìmThực` cho mảng số thực): Chỉ số đầu tiên có giá trị x, không có thì -1
- `đếm(dãySố[], giáTrị)` (có bản `đếmThực` cho mảng số thực): Có bao nhiêu phần tử bằng x
- `trungBình(dãySố[]): số_thực` (có bản `trungBìnhThực` cho mảng số thực): Trung bình cộng (luôn là số thực)
- `đảoMảng(dãySố[])` (có bản `đảoMảngThực` cho mảng số thực): Đảo ngược thứ tự các phần tử ngay trong mảng
- `sắpXếp(dãySố[])` (có bản `sắpXếpThực` cho mảng số thực): Sắp xếp tăng dần ngay trong mảng (sắp xếp chèn)
- `tìmNhịPhân(dãySố[], giáTrị)` (có bản `tìmNhịPhânThực` cho mảng số thực): Tìm x trong mảng đã sắp tăng dần bằng cách chia đôi; trả về một chỉ số có giá trị x, không có thì -1
- `chépMảng(dãyĐích[], dãyNguồn[])` (có bản `chépMảngThực` cho mảng số thực): Chép phần tử từ nguồn sang đích (chép theo mảng ngắn hơn); trả về số phần tử đã chép

## Toán lý

Tệp `thu-vien/toan-ly.vi.cau`. Lượng giác, mũ, logarit, căn bậc ba, số pi, số e; góc tính bằng radian. Sai số so với thư viện C chuẩn vài đơn vị ở chữ số cuối.

Chạy: `node chay.js bai.vi.cau --kem thu-vien/toan-ly.vi.cau`

Ví dụ:

```
in(sin(độSangRadian(90.0)), " ", ln(SỐ_E), " ", lg(1000.0))
```

Máy in:

```
1.0 1.0 3.0
```

Hằng: `SỐ_PI` = 3.141592653589793, `SỐ_E` = 2.718281828459045.

- `độSangRadian(độ: số_thực): số_thực`: Đổi độ sang radian và ngược lại
- `radianSangĐộ(rad: số_thực): số_thực`
- `lõiSin(gócNhỏ: số_thực, phầnLẻ: số_thực): số_thực`: Phần lõi của sin, cos trên [-pi/4, pi/4]; y là phần lẻ còn lại sau khi rút gọn (fdlibm __kernel_sin, __kernel_cos)
- `lõiCos(gócNhỏ: số_thực, phầnLẻ: số_thực): số_thực`
- `sin(góc: số_thực): số_thực`: sin(x), x tính bằng radian
- `cos(góc: số_thực): số_thực`: cos(x), x tính bằng radian
- `tan(góc: số_thực): số_thực`: tan(x) = sin(x) / cos(x), x tính bằng radian
- `lũyThừaHai(sốMũ): số_thực`: 2 mũ k (k số nguyên), không tràn giữa chừng: k quá 1023 thì vô cùng, dưới -1074 thì 0
- `eMũ(sốMũ: số_thực): số_thực`: e mũ x (fdlibm __ieee754_exp)
- `ln(giáTrị: số_thực): số_thực`: Logarit tự nhiên ln(x) (fdlibm __ieee754_log): x âm ra nan, 0 ra âm vô cùng
- `lg(giáTrị: số_thực): số_thực`: Logarit cơ số 10 (lg trong sách giáo khoa); lũy thừa đúng của 10 (từ 10 mũ -22 tới 10 mũ 22) ra số nguyên đúng
- `log2(giáTrị: số_thực): số_thực`: Logarit cơ số 2; lũy thừa đúng của 2 ra số nguyên đúng
- `logCơSố(cơSố: số_thực, giáTrị: số_thực): số_thực`: Logarit cơ số a của x
- `lũyThừaThực(cơSố: số_thực, sốMũ: số_thực): số_thực`: a mũ x với x thực. a âm chỉ nhận x nguyên. Kết quả rất lớn hay rất nhỏ thì sai số tương đối lớn dần, tới khoảng 3e-14
- `cănBậcBa(giáTrị: số_thực): số_thực`: Căn bậc ba, nhận cả số âm: cănBậcBa(-8.0) = -2.0
- `arctan(giáTrị: số_thực): số_thực`: arctan(x), ra trong [-pi/2, pi/2] (fdlibm atan)
- `arctan2(tung: số_thực, hoành: số_thực): số_thực`: Góc của điểm (x, y) so với trục hoành, ra trong [-pi, pi] (chú ý: tung độ y viết trước, như atan2 của C)
- `arcsin(giáTrị: số_thực): số_thực`: arcsin(x), ra trong [-pi/2, pi/2]; |x| > 1 ra nan
- `arccos(giáTrị: số_thực): số_thực`: arccos(x), ra trong [0, pi]; |x| > 1 ra nan

## Vectơ

Tệp `thu-vien/vecto.vi.cau`. Vectơ là mảng số thực 2 phần tử (mặt phẳng) hay 3 phần tử (không gian). Hàm ra vectơ thì ghi vào mảng đưa vào sau cùng.

Chạy: `node chay.js bai.vi.cau --kem thu-vien/vecto.vi.cau --kem thu-vien/toan-ly.vi.cau`

Ví dụ:

```
mảng a[3]: số_thực
đặtVectơ3(a, 3.0, 4.0, 0.0)
in(độDàiVectơ(a))
```

Máy in:

```
5.0
```

- `đặtVectơ2(vectơ[]: số_thực, hoànhĐộ: số_thực, tungĐộ: số_thực)`: Gán tọa độ cho vectơ trong mặt phẳng và trong không gian
- `đặtVectơ3(vectơ[]: số_thực, hoànhĐộ: số_thực, tungĐộ: số_thực, caoĐộ: số_thực)`
- `cộngVectơ(vectơA[]: số_thực, vectơB[]: số_thực, vectơKq[]: số_thực)`: kq = a + b
- `trừVectơ(vectơA[]: số_thực, vectơB[]: số_thực, vectơKq[]: số_thực)`: kq = a - b
- `nhânVôHướng(hệSố: số_thực, vectơA[]: số_thực, vectơKq[]: số_thực)`: kq = k nhân a (nhân vectơ với một số)
- `tíchVôHướng(vectơA[]: số_thực, vectơB[]: số_thực): số_thực`: Tích vô hướng a.b
- `tíchCóHướng(vectơA[]: số_thực, vectơB[]: số_thực, vectơKq[]: số_thực)`: Tích có hướng kq = a x b, chỉ cho vectơ trong không gian (3 phần tử). kq không được là a hay b. Vectơ mặt phẳng thì viết thành vectơ không gian có z = 0.
- `độDàiVectơ(vectơA[]: số_thực): số_thực`: Độ dài (mô-đun) của vectơ, |a|
- `khoảngCách(vectơA[]: số_thực, vectơB[]: số_thực): số_thực`: Khoảng cách giữa hai điểm a và b, |a - b|
- `chuẩnHóa(vectơA[]: số_thực, vectơKq[]: số_thực)`: kq = a chia cho độ dài của nó (vectơ đơn vị cùng hướng). Vectơ không thì ra nan.
- `gócGiữa(vectơA[]: số_thực, vectơB[]: số_thực): số_thực`: Góc giữa hai vectơ, bằng radian, trong [0, pi]. Có vectơ không thì ra nan.
- `inVectơ(vectơA[]: số_thực)`: In vectơ dạng (x, y) hay (x, y, z)

## Vật lý

Tệp `thu-vien/vat-ly.vi.cau`. Hằng số và công thức vật lý cơ bản, đơn vị SI (mét, giây, ki-lô-gam).

Chạy: `node chay.js bai.vi.cau --kem thu-vien/vat-ly.vi.cau --kem thu-vien/toan-ly.vi.cau`

Ví dụ:

```
in(độngNăng(2.0, 3.0), " ", tầmXa(20.0, 45.0))
```

Máy in:

```
9.0 40.78864851911713
```

Hằng: `GIA_TỐC_RƠI` = 9.80665, `TỐC_ĐỘ_ÁNH_SÁNG` = 299792458.0, `HẰNG_SỐ_HẤP_DẪN` = 0.000000000066743.

- `độngNăng(khốiLượng: số_thực, tốcĐộ: số_thực): số_thực`: Động năng của vật khối lượng m, tốc độ v: m.v2/2
- `thếNăng(khốiLượng: số_thực, độCao: số_thực): số_thực`: Thế năng trọng trường ở độ cao h: m.g.h
- `quãngĐườngRơi(thờiGian: số_thực): số_thực`: Rơi tự do không vận tốc đầu: quãng đường g.t2/2 và vận tốc g.t sau t giây
- `vậnTốcRơi(thờiGian: số_thực): số_thực`
- `lực(khốiLượng: số_thực, giaTốc: số_thực): số_thực`: Định luật II Niu-tơn: lực F = m.a
- `lựcHấpDẫn(khốiLượng1: số_thực, khốiLượng2: số_thực, cựLy: số_thực): số_thực`: Lực hấp dẫn giữa hai vật khối lượng m1, m2 cách nhau r: G.m1.m2/r2
- `lựcĐànHồi(độCứng: số_thực, độBiếnDạng: số_thực): số_thực`: Lực đàn hồi của lò xo độ cứng k, dãn hay nén một đoạn x (độ lớn): k.x
- `tầmXa(tốcĐộ: số_thực, gócĐộ: số_thực): số_thực`: Ném xiên từ mặt đất với tốc độ v, góc ném (độ) so với mặt đất, bỏ qua sức cản không khí
- `độCaoCựcĐại(tốcĐộ: số_thực, gócĐộ: số_thực): số_thực`
- `chuKỳConLắc(chiềuDài: số_thực): số_thực`: Chu kỳ dao động nhỏ của con lắc đơn dài l: 2.pi.căn(l/g)
- `cườngĐộDòngĐiện(hiệuĐiệnThế: số_thực, điệnTrở: số_thực): số_thực`: Định luật Ôm: cường độ dòng điện I = U/R, công suất điện P = U.I
- `côngSuấtĐiện(hiệuĐiệnThế: số_thực, cườngĐộ: số_thực): số_thực`
- `năngLượngNghỉ(khốiLượng: số_thực): số_thực`: Năng lượng nghỉ E = m.c2

## Cấu trúc dữ liệu

Tệp `thu-vien/cau-truc.vi.cau`. Ngăn xếp, hàng đợi, đống (lấy ra số nhỏ nhất) dựng trên một mảng bạn khai sẵn; nhớ gọi hàm tạo... trước. Có bản Thực cho mảng số thực.

Chạy: `node chay.js bai.vi.cau --kem thu-vien/cau-truc.vi.cau`

Ví dụ:

```
mảng ngăn[11]
tạoNgănXếp(ngăn)
đẩyVàoNgăn(ngăn, 5); đẩyVàoNgăn(ngăn, 8)
in(lấyRaNgăn(ngăn), " ", cỡNgăn(ngăn))
```

Máy in:

```
8 1
```

- `tạoNgănXếp(vùngNgăn[])` (có bản `tạoNgănXếpThực` cho mảng số thực)
- `cỡNgăn(vùngNgăn[])` (có bản `cỡNgănThực` cho mảng số thực)
- `đẩyVàoNgăn(vùngNgăn[], giáTrịMới)` (có bản `đẩyVàoNgănThực` cho mảng số thực): Đầy mà đẩy thêm thì báo lỗi ngoài mảng
- `lấyRaNgăn(vùngNgăn[])` (có bản `lấyRaNgănThực` cho mảng số thực): Rỗng mà lấy ra (hay xem đỉnh) thì báo lỗi chỉ số -1 nằm ngoài mảng
- `đỉnhNgăn(vùngNgăn[])` (có bản `đỉnhNgănThực` cho mảng số thực)
- `tạoHàngĐợi(vùngHàng[])` (có bản `tạoHàngĐợiThực` cho mảng số thực): phần tử ở ô 2 trở đi; chứa được độ_dài - 2 phần tử.
- `cỡHàng(vùngHàng[])` (có bản `cỡHàngThực` cho mảng số thực)
- `xếpVàoHàng(vùngHàng[], giáTrịMới)` (có bản `xếpVàoHàngThực` cho mảng số thực): Đầy mà xếp thêm thì báo lỗi ngoài mảng
- `lấyRaHàng(vùngHàng[])` (có bản `lấyRaHàngThực` cho mảng số thực): Rỗng mà lấy ra (hay xem đầu) thì báo lỗi chỉ số -1 nằm ngoài mảng
- `đầuHàng(vùngHàng[])` (có bản `đầuHàngThực` cho mảng số thực)
- `tạoĐống(vùngĐống[])` (có bản `tạoĐốngThực` cho mảng số thực): (con của ô i là ô 2i và 2i + 1); chứa được độ_dài - 1 phần tử.
- `cỡĐống(vùngĐống[])` (có bản `cỡĐốngThực` cho mảng số thực)
- `đẩyVàoĐống(vùngĐống[], giáTrịMới)` (có bản `đẩyVàoĐốngThực` cho mảng số thực): Đầy mà đẩy thêm thì báo lỗi ngoài mảng
- `nhỏNhấtĐống(vùngĐống[])` (có bản `nhỏNhấtĐốngThực` cho mảng số thực): Rỗng mà lấy ra (hay xem) thì báo lỗi chỉ số -1 nằm ngoài mảng
- `lấyNhỏNhấtĐống(vùngĐống[])` (có bản `lấyNhỏNhấtĐốngThực` cho mảng số thực)

## Ma trận

Tệp `thu-vien/ma-tran.vi.cau`. Ma trận m hàng n cột là mảng số thực m*n ô xếp theo hàng (hàng i cột j ở ô i*n + j). Định thức, nghịch đảo, giải hệ tới 32 x 32.

Chạy: `node chay.js bai.vi.cau --kem thu-vien/ma-tran.vi.cau`

Ví dụ:

```
mảng a[4]: số_thực
mảng b[2]: số_thực
mảng x[2]: số_thực
a[0] = 2.0; a[1] = 1.0; a[2] = 1.0; a[3] = 3.0; b[0] = 5.0; b[1] = 10.0
in(giảiHệ(a, b, x, 2), " ", x[0], " ", x[1], " ", địnhThức(a, 2))
```

Máy in:

```
1 1.0 3.0 5.0
```

- `đặtMaTrậnĐơnVị(maTrận[]: số_thực, cỡ)`: Ma trận đơn vị n x n (1 trên đường chéo, còn lại 0)
- `nhânMaTrận(maTrậnA[]: số_thực, maTrậnB[]: số_thực, maTrậnKq[]: số_thực, sốHàng, sốGiữa, sốCột)`: Nhân ma trận: kq (m x p) = A (m x n) nhân B (n x p). kq không được là A hay B.
- `chuyểnVị(maTrậnA[]: số_thực, maTrậnKq[]: số_thực, sốHàng, sốCột)`: Ma trận chuyển vị: kq (n x m) từ A (m x n). kq không được là A.
- `vết(maTrận[]: số_thực, cỡ): số_thực`: Vết: tổng các phần tử trên đường chéo của ma trận vuông n x n
- `khửGauXơ(bảng[]: số_thực, cỡ, rộng): số_thực`: Khử Gau-xơ trên bảng tạm cỡ hàng x rộng (rộng = cỡ + số cột vế phải), chọn phần tử trội từng cột. Trả về định thức của phần vuông bên trái; bằng 0 là ma trận suy biến. Nếu khử hết (ngược khác 0) thì phần vuông thành ma trận đơn vị và phần bên phải thành nghiệm.
- `địnhThức(maTrận[]: số_thực, cỡ): số_thực`: Định thức của ma trận vuông n x n
- `nghịchĐảo(maTrận[]: số_thực, maTrậnKq[]: số_thực, cỡ)`: Ma trận nghịch đảo: ghi vào kq, trả về 1 nếu được, 0 nếu ma trận suy biến (khi đó kq không đổi)
- `giảiHệ(maTrậnA[]: số_thực, vếPhải[]: số_thực, nghiệm[]: số_thực, cỡ)`: Giải hệ n phương trình bậc nhất A.x = b: ghi nghiệm vào x, trả về 1 nếu có nghiệm duy nhất, 0 nếu ma trận suy biến (vô nghiệm hay vô số nghiệm; khi đó x không đổi)
- `inMaTrận(maTrận[]: số_thực, sốHàng, sốCột)`: In ma trận m x n, mỗi hàng một dòng (tới 4 cột; rộng hơn thì mỗi phần tử một dòng)

## Thống kê

Tệp `thu-vien/thong-ke.vi.cau`. Thống kê trên cả mảng số thực: trung bình, phương sai, độ lệch chuẩn, trung vị, tương quan, hồi quy tuyến tính.

Chạy: `node chay.js bai.vi.cau --kem thu-vien/thong-ke.vi.cau`

Ví dụ:

```
mảng d[5]: số_thực
d[0] = 2.0; d[1] = 4.0; d[2] = 4.0; d[3] = 5.0; d[4] = 9.0
in(trungBìnhCộng(d), " ", trungVị(d), " ", độLệchChuẩn(d))
```

Máy in:

```
4.8 4.0 2.315167380558045
```

- `trungBìnhCộng(dữLiệu[]: số_thực): số_thực`: Trung bình cộng
- `tổngBìnhPhươngLệch(dữLiệu[]: số_thực): số_thực`: Tổng bình phương độ lệch so với trung bình
- `phươngSai(dữLiệu[]: số_thực): số_thực`: Phương sai tổng thể (chia n) và phương sai mẫu (chia n - 1, cần ít nhất 2 số)
- `phươngSaiMẫu(dữLiệu[]: số_thực): số_thực`
- `độLệchChuẩn(dữLiệu[]: số_thực): số_thực`: Độ lệch chuẩn tổng thể và độ lệch chuẩn mẫu
- `độLệchChuẩnMẫu(dữLiệu[]: số_thực): số_thực`
- `trungVị(dữLiệu[]: số_thực): số_thực`: Trung vị (số đứng giữa khi xếp tăng dần; số phần tử chẵn thì lấy trung bình hai số giữa). Không làm đổi mảng đưa vào; nhận tới 4096 số.
- `hiệpPhươngSai(dãyX[]: số_thực, dãyY[]: số_thực): số_thực`: Hiệp phương sai tổng thể của hai dãy cùng độ dài
- `hệSốTươngQuan(dãyX[]: số_thực, dãyY[]: số_thực): số_thực`: Hệ số tương quan Pearson, trong [-1, 1]; dãy không đổi thì ra nan
- `hồiQuyHệSốGóc(dãyX[]: số_thực, dãyY[]: số_thực): số_thực`: Đường hồi quy tuyến tính y = a.x + b theo bình phương nhỏ nhất: hệ số góc a và tung độ gốc b
- `hồiQuyTungĐộGốc(dãyX[]: số_thực, dãyY[]: số_thực): số_thực`

## Hình học

Tệp `thu-vien/hinh-hoc.vi.cau`. Hình học phẳng theo tọa độ (x, y): tam giác, đường thẳng, đoạn thẳng, đa giác; diện tích, thể tích hình tròn, cầu, trụ, nón.

Chạy: `node chay.js bai.vi.cau --kem thu-vien/hinh-hoc.vi.cau --kem thu-vien/toan-ly.vi.cau`

Ví dụ:

```
in(diệnTíchTamGiác(0.0, 0.0, 4.0, 0.0, 0.0, 3.0), " ", diệnTíchHìnhTròn(1.0))
```

Máy in:

```
6.0 3.141592653589793
```

- `hướngBaĐiểm(x1: số_thực, y1: số_thực, x2: số_thực, y2: số_thực, x3: số_thực, y3: số_thực): số_thực`: Tích có hướng (x2 - x1, y2 - y1) x (x3 - x1, y3 - y1): dương nếu ba điểm đi ngược chiều kim đồng hồ, âm nếu cùng chiều, 0 nếu thẳng hàng
- `diệnTíchTamGiác(x1: số_thực, y1: số_thực, x2: số_thực, y2: số_thực, x3: số_thực, y3: số_thực): số_thực`: Diện tích tam giác biết tọa độ ba đỉnh
- `diệnTíchHêRông(cạnhA: số_thực, cạnhB: số_thực, cạnhC: số_thực): số_thực`: Diện tích tam giác biết ba cạnh (công thức Hê-rông, viết lại cho đỡ sai số); không là tam giác thì ra nan
- `gócĐốiCạnh(cạnhA: số_thực, cạnhB: số_thực, cạnhC: số_thực): số_thực`: Góc (radian) đối diện cạnh a của tam giác có ba cạnh a, b, c (định lý cô-sin)
- `điểmTrongTamGiác(px: số_thực, py: số_thực, x1: số_thực, y1: số_thực, x2: số_thực, y2: số_thực, x3: số_thực, y3: số_thực)`: 1 nếu điểm (px, py) nằm trong tam giác hay trên cạnh, 0 nếu ở ngoài
- `khoảngCáchTớiĐườngThẳng(px: số_thực, py: số_thực, x1: số_thực, y1: số_thực, x2: số_thực, y2: số_thực): số_thực`: Khoảng cách từ điểm (px, py) tới đường thẳng qua hai điểm (x1, y1), (x2, y2) khác nhau
- `giaoĐiểm(x1: số_thực, y1: số_thực, x2: số_thực, y2: số_thực, x3: số_thực, y3: số_thực, x4: số_thực, y4: số_thực, điểmRa[]: số_thực)`: Giao điểm của đường thẳng qua (x1, y1), (x2, y2) và đường thẳng qua (x3, y3), (x4, y4): ghi (x, y) vào mảng điểmRa (2 phần tử), trả về 1; hai đường song song hay trùng nhau thì trả về 0, điểmRa không đổi
- `haiĐoạnCắtNhau(x1: số_thực, y1: số_thực, x2: số_thực, y2: số_thực, x3: số_thực, y3: số_thực, x4: số_thực, y4: số_thực)`: 1 nếu đoạn thẳng (x1, y1)-(x2, y2) và đoạn (x3, y3)-(x4, y4) có điểm chung (kể cả chạm đầu mút), 0 nếu không
- `nằmTrongHộp(px: số_thực, py: số_thực, x1: số_thực, y1: số_thực, x2: số_thực, y2: số_thực)`: 1 nếu (px, py) nằm trong hình chữ nhật nhận (x1, y1), (x2, y2) làm hai góc đối nhau
- `diệnTíchĐaGiác(hoành[]: số_thực, tung[]: số_thực): số_thực`: Diện tích và chu vi đa giác (đỉnh theo thứ tự đi vòng, không tự cắt), công thức dây giày
- `chuViĐaGiác(hoành[]: số_thực, tung[]: số_thực): số_thực`
- `diệnTíchHìnhTròn(bánKính: số_thực): số_thực`: Hình tròn, hình cầu, hình trụ, hình nón bán kính r (và chiều cao h)
- `chuViHìnhTròn(bánKính: số_thực): số_thực`
- `diệnTíchMặtCầu(bánKính: số_thực): số_thực`
- `thểTíchCầu(bánKính: số_thực): số_thực`
- `thểTíchTrụ(bánKính: số_thực, chiềuCao: số_thực): số_thực`
- `thểTíchNón(bánKính: số_thực, chiềuCao: số_thực): số_thực`

## Đồ thị

Tệp `thu-vien/do-thi.vi.cau`. Đồ thị n đỉnh cho bằng ma trận kề (mảng số nguyên n*n, ô u*n + v là cạnh u tới v; số dương là có cạnh, cũng là độ dài). Tới 1024 đỉnh.

Chạy: `node chay.js bai.vi.cau --kem thu-vien/do-thi.vi.cau`

Ví dụ:

```
mảng k[9]
mảng kc[3]
k[1] = 1; k[5] = 1
in(tìmTheoChiềuRộng(k, 3, 0, kc), " ", kc[2])
```

Máy in:

```
3 2
```

- `tìmTheoChiềuRộng(đồThịKề[], sốĐỉnh, đỉnhGốc, khoảngCáchRa[])`: Tìm theo chiều rộng từ đỉnh gốc: khoảngCáchRa[v] là số cạnh ít nhất đi từ gốc tới v, -1 nếu không tới được. Trả về số đỉnh tới được (kể cả gốc).
- `thànhPhầnLiênThông(đồThịKề[], sốĐỉnh, nhãnRa[])`: Thành phần liên thông (coi mọi cạnh là hai chiều): nhãnRa[v] là số thứ tự thành phần chứa v, từ 0. Trả về số thành phần.
- `đườngNgắnNhất(đồThịTrọngSố[], sốĐỉnh, đỉnhGốc, khoảngCáchRa[], đỉnhTrướcRa[])`: Đường đi ngắn nhất từ đỉnh gốc (Đai-xtra), cạnh có trọng số dương: khoảngCáchRa[v] là tổng độ dài ngắn nhất, -1 nếu không tới được; đỉnhTrướcRa[v] là đỉnh liền trước v trên đường ngắn nhất (-1 với gốc và đỉnh không tới được).
- `khoảngCáchMọiCặp(đồThịTrọngSố[], sốĐỉnh, khoảngCáchRa[])`: Khoảng cách ngắn nhất giữa mọi cặp đỉnh (Phlôi-Uơ-san): ô u*n + v của mảng khoảngCáchRa (n*n ô) là tổng độ dài ngắn nhất từ u tới v, -1 nếu không tới được, 0 khi u = v.
- `sắpXếpTôPô(đồThịKề[], sốĐỉnh, thứTựRa[])`: Sắp xếp tô-pô (Kan) cho đồ thị có hướng: ghi các đỉnh vào thứTựRa sao cho mọi cạnh u tới v thì u đứng trước v (cùng lúc nhiều đỉnh thì số nhỏ trước). Trả về 1 nếu được, 0 nếu đồ thị có chu trình.

## Chuỗi

Tệp `thu-vien/chuoi.vi.cau`. Chữ thứ mấy, chứa, bắt đầu, kết thúc, tìm cuối, đếm, thay thế, lặp, đảo, cắt gọn, viết hoa, viết thường (chữ Latin và tiếng Việt có dấu), so sánh, đổi chuỗi ra số, đệm, đếm từ, lấy từ. Vị trí tính theo chữ, từ 0.

Chạy: `node chay.js bai.vi.cau --kem thu-vien/chuoi.vi.cau`

Ví dụ:

```
in(viếtHoa("Cần Thơ"), " ", thayThế("chợ nổi", "nổi", "đêm"), " ", đảoChuỗi("abc"), " ", đếmTừ(" Đi  chợ "))
```

Máy in:

```
CẦN THƠ chợ đêm cba 2
```

- `chữThứ(văn: chuỗi, vịTrí): chuỗi`: Chuỗi một chữ ở vị trí vịTrí
- `chứaChuỗi(văn: chuỗi, mẫu: chuỗi)`: 1 khi văn có chứa mẫu, 0 khi không (mẫu rỗng thì luôn có)
- `bắtĐầuBằng(văn: chuỗi, mẫu: chuỗi)`: 1 khi văn bắt đầu bằng mẫu
- `kếtThúcBằng(văn: chuỗi, mẫu: chuỗi)`: 1 khi văn kết thúc bằng mẫu
- `tìmCuối(văn: chuỗi, mẫu: chuỗi)`: Vị trí cuối cùng mẫu xuất hiện, không có thì -1 (mẫu rỗng ra độ_dài(văn))
- `đếmLầnXuấtHiện(văn: chuỗi, mẫu: chuỗi)`: Số lần mẫu xuất hiện, không chồng lên nhau ("aaa" có 1 lần "aa"); mẫu rỗng ra 0
- `thayThế(văn: chuỗi, cũ: chuỗi, mới: chuỗi): chuỗi`: Thay mọi chỗ cũ bằng mới, từ trái sang, không chồng lên nhau; cũ rỗng thì giữ nguyên văn
- `lặpChuỗi(văn: chuỗi, sốLần): chuỗi`: Chuỗi văn lặp lại sốLần lần (sốLần <= 0 ra chuỗi rỗng); gấp đôi dần nên chỉ cần khoảng log2(sốLần) lần nối
- `đảoChuỗi(văn: chuỗi): chuỗi`: Đảo ngược thứ tự các chữ
- `đảoĐoạnChuỗi(văn: chuỗi, đầuĐoạn, cuốiĐoạn): chuỗi`
- `làKhoảngTrắng(mã)`: 1 khi mã là khoảng trắng: dấu cách, tab, xuống dòng (\n, \r)
- `cắtGọn(văn: chuỗi): chuỗi`: Bỏ khoảng trắng ở hai đầu
- `mãChữHoa(mã)`: Mã chữ hoa của mã chữ thường (chữ Latin và mọi chữ tiếng Việt có dấu); chữ khác giữ nguyên
- `mãChữThường(mã)`: Mã chữ thường của mã chữ hoa (cùng phạm vi như mãChữHoa)
- `viếtHoa(văn: chuỗi): chuỗi`: Viết hoa mọi chữ: viếtHoa("Cần Thơ") ra "CẦN THƠ"
- `viếtThường(văn: chuỗi): chuỗi`: Viết thường mọi chữ: viếtThường("ĐÀ LẠT") ra "đà lạt"
- `đổiHoaThườngĐoạn(văn: chuỗi, đầuĐoạn, cuốiĐoạn, lên): chuỗi`
- `viếtHoaChữĐầu(văn: chuỗi): chuỗi`: Viết hoa chữ đầu, giữ nguyên phần còn lại
- `soSánhChuỗi(thứNhất: chuỗi, thứHai: chuỗi)`: So hai chuỗi theo mã chữ từ trái sang (thứ tự Unicode, chưa theo bảng chữ cái tiếng Việt): -1 khi thứNhất đứng trước, 0 khi bằng nhau, 1 khi thứNhất đứng sau; chuỗi là phần đầu của chuỗi kia thì chuỗi ngắn đứng trước
- `làSốNguyên(văn: chuỗi)`: 1 khi văn là một số nguyên viết bằng chữ số thập phân, có thể có dấu + hay - ở đầu (không khoảng trắng)
- `chuỗiSangSố(văn: chuỗi)`: Đổi chuỗi chữ số ra số nguyên: chuỗiSangSố("-120") ra -120. Chuỗi không phải số nguyên (xem làSốNguyên) ra 0; số quá lớn quay vòng như phép tính số nguyên 32 bit
- `đệmTrái(văn: chuỗi, độRộng, chữĐệm: chuỗi): chuỗi`: Thêm chữĐệm vào bên trái cho đủ độRộng chữ (văn đã đủ thì giữ nguyên): đệmTrái("7", 3, "0") ra "007"
- `đệmPhải(văn: chuỗi, độRộng, chữĐệm: chuỗi): chuỗi`: Thêm chữĐệm vào bên phải cho đủ độRộng chữ
- `đếmTừ(văn: chuỗi)`: Số từ (các đoạn không có khoảng trắng): đếmTừ("  Đi  chợ nổi ") ra 3
- `từThứ(văn: chuỗi, thứTự): chuỗi`: Từ thứ (đếm từ 0) trong văn, không có thì chuỗi rỗng: từThứ("Đi chợ nổi", 1) ra "chợ"
