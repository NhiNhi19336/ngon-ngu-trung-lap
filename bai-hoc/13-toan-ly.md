# Bài 13: Toán lý, vectơ, vật lý

[Mục lục](README.md) · [Bài trước](12-thu-vien.md) · [Bài sau](14-cau-truc.md)

Ba thư viện trong `thu-vien/` cho bài toán và bài vật lý, cũng viết bằng chính ngôn ngữ này:

- `toan-ly.vi.cau`: `sin`, `cos`, `tan`, `arcsin`, `arccos`, `arctan`, `arctan2`, `eMũ` (e mũ x), `ln`, `lg` (cơ số 10), `log2`, `logCơSố`,
  `lũyThừaThực` (số mũ thực), `cănBậcBa`, `độSangRadian`, `radianSangĐộ`, hằng `SỐ_PI`, `SỐ_E`. Góc tính bằng radian.
- `vecto.vi.cau`: vectơ là mảng số thực, 2 phần tử (mặt phẳng) hay 3 phần tử (không gian). `đặtVectơ2`, `đặtVectơ3`, `cộngVectơ`,
  `trừVectơ`, `nhânVôHướng`, `tíchVôHướng`, `tíchCóHướng`, `độDàiVectơ`, `khoảngCách`, `chuẩnHóa`, `gócGiữa`, `inVectơ`.
  Hàm ra vectơ thì ghi vào mảng đưa vào sau cùng.
- `vat-ly.vi.cau`: hằng `GIA_TỐC_RƠI`, `TỐC_ĐỘ_ÁNH_SÁNG`, `HẰNG_SỐ_HẤP_DẪN`; `độngNăng`, `thếNăng`, `quãngĐườngRơi`, `vậnTốcRơi`, `lực`,
  `lựcHấpDẫn`, `lựcĐànHồi`, `tầmXa`, `độCaoCựcĐại` (ném xiên, góc bằng độ), `chuKỳConLắc`, `cườngĐộDòngĐiện`, `côngSuấtĐiện`, `năngLượngNghỉ`.
  Đơn vị SI (mét, giây, ki-lô-gam).

`vecto.vi.cau` và `vat-ly.vi.cau` dùng hàm của `toan-ly.vi.cau` (arccos, sin, SỐ_PI), nên luôn kèm cả `toan-ly.vi.cau`.

Tệp `bai-hoc/13-toan-ly.vi.cau`:

```
// Bài này dùng ba thư viện toán lý, vectơ, vật lý, nên chạy kèm ba tệp trong thu-vien/
in("sin 30 độ = ", sin(độSangRadian(30.0)))
in("cos(pi/3) = ", cos(SỐ_PI / 3.0), ", tan(pi/4) = ", tan(SỐ_PI / 4.0))
in("e mũ 1 = ", eMũ(1.0), ", ln(e) = ", ln(SỐ_E), ", lg(1000) = ", lg(1000.0))
in("arctan2(1, -1) = ", radianSangĐộ(arctan2(1.0, -1.0)), " độ")

mảng a[3]: số_thực
mảng b[3]: số_thực
mảng tích[3]: số_thực
đặtVectơ3(a, 1.0, 0.0, 0.0)
đặtVectơ3(b, 0.0, 2.0, 0.0)
tíchCóHướng(a, b, tích)
in("Tích có hướng a x b:")
inVectơ(tích)
in("a.b = ", tíchVôHướng(a, b), ", |b| = ", độDàiVectơ(b), ", góc = ", radianSangĐộ(gócGiữa(a, b)), " độ")

in("Ném xiên 20 m/s, góc 45 độ: tầm xa ", tầmXa(20.0, 45.0), " m, cao nhất ", độCaoCựcĐại(20.0, 45.0), " m")
in("Con lắc đơn dài 1 m: chu kỳ ", chuKỳConLắc(1.0), " s")
```

Chạy: `node chay.js bai-hoc/13-toan-ly.vi.cau --kem thu-vien/toan-ly.vi.cau --kem thu-vien/vecto.vi.cau --kem thu-vien/vat-ly.vi.cau`

```
sin 30 độ = 0.49999999999999994
cos(pi/3) = 0.5000000000000001, tan(pi/4) = 0.9999999999999999
e mũ 1 = 2.7182818284590455, ln(e) = 1.0, lg(1000) = 3.0
arctan2(1, -1) = 135.0 độ
Tích có hướng a x b:
(0.0, 0.0, 2.0)
a.b = 0.0, |b| = 2.0, góc = 90.0 độ
Ném xiên 20 m/s, góc 45 độ: tầm xa 40.78864851911713 m, cao nhất 10.19716212977928 m
Con lắc đơn dài 1 m: chu kỳ 2.0064092925890407 s
```

Số thực máy tính chỉ giữ khoảng 16 chữ số, nên sin 30 độ ra 0.49999999999999994 chứ không đúng 0.5: pi đã bị làm tròn
từ đầu. Thư viện C chuẩn cũng ra y như vậy. Muốn in gọn thì làm tròn trước khi in.

Kết quả của `sin`, `cos`, `eMũ`, `ln`... lệch với thư viện C chuẩn nhiều nhất vài đơn vị ở chữ số cuối (bài thử kiểm từng hàm).
`sin`, `cos`, `tan` chính xác khi góc không quá khoảng 1,6 triệu radian. Tên biến, tên mảng trong bài không được trùng
tên tham số của hàm thư viện, nên thư viện đặt tên tham số dài (`vectơA`, `khốiLượng`...) để bạn tự do đặt `a`, `b`, `v`.

Trên trang chạy thử `choi-thu.html`: bật ô Kèm thư viện (toán lý, vectơ, vật lý), có sẵn bài mẫu "Bài 13: toán lý, vectơ, vật lý".
