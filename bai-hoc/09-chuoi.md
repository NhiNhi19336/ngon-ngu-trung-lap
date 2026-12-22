# Bài 9: Chuỗi

[Mục lục](README.md) · [Bài trước](08-nhap.md) · [Bài sau: Số dài](10-so-dai.md)

Chuỗi là chữ đặt trong ngoặc kép. Chuỗi cất được vào biến, đưa vào hàm, trả về từ hàm.

Tệp `bai-hoc/09-chuoi.vi.cau`:

```
// Chuỗi là chữ đặt trong ngoặc kép. Cất vào biến, in ra, đếm số chữ bằng độ_dài.
biến tên = "Tuệ Nhi"
biến quê = "Cần Thơ"
in("Chào ", tên, " ở ", quê, "!")
in("Tên có ", độ_dài(tên), " chữ (chữ có dấu tính là một chữ)")

// Tham số chuỗi viết : chuỗi, hàm trả chuỗi viết ): chuỗi
hàm buổi(giờ): chuỗi {
  nếu (giờ < 11) { trả_về "buổi sáng" }
  nếu (giờ < 18) { trả_về "buổi chiều" }
  trả_về "buổi tối"
}
hàm chào(ai: chuỗi, giờ) {
  in("Chào ", buổi(giờ), ", ", ai)
}
chào(tên, 9)
chào("Minh", 20)
```

Chạy: `node chay.js bai-hoc/09-chuoi.vi.cau`

```
Chào Tuệ Nhi ở Cần Thơ!
Tên có 7 chữ (chữ có dấu tính là một chữ)
Chào buổi sáng, Tuệ Nhi
Chào buổi tối, Minh
```

- `độ_dài(tên)` đếm số chữ. Chữ có dấu như `ệ` tính là một chữ.
- Tham số chuỗi viết `ai: chuỗi`, hàm trả chuỗi viết `hàm buổi(giờ): chuỗi`.
- Trong ngoặc kép: `\"` là dấu ngoặc kép, `\n` là xuống dòng.

## Nối và so sánh chuỗi

Dấu `+` nối hai chuỗi thành chuỗi mới. `==` và `!=` so hai chuỗi: bằng nhau khi giống hệt từng chữ (chữ hoa khác chữ thường).

Tệp `bai-hoc/09-noi-chuoi.vi.cau`:

```
// Nối chuỗi bằng +, so sánh bằng == hay !=. chuỗi_số(n) đổi số nguyên ra chuỗi để nối.
biến họ = "Lê"
biến tên = "Tuệ Nhi"
biến đầyĐủ = họ + " " + tên
in(đầyĐủ, " có ", độ_dài(đầyĐủ), " chữ")

biến dãy = ""
cho i = 1 đến 5 { dãy = dãy + chuỗi_số(i * i) + " " }
in("Bình phương: ", dãy)

biến mậtKhẩu = "cần thơ"
in(nếu (mậtKhẩu == "cần thơ") { "Đúng mật khẩu" } không_thì { "Sai mật khẩu" })
in("Hai chuỗi khác nhau: ", "Nhi" != "nhi")
```

Chạy: `node chay.js bai-hoc/09-noi-chuoi.vi.cau`

```
Lê Tuệ Nhi có 10 chữ
Bình phương: 1 4 9 16 25 
Đúng mật khẩu
Hai chuỗi khác nhau: 1
```

- Nối chuỗi với số thì đổi số trước: `"Có " + chuỗi_số(n) + " bạn"`. Nối thẳng `"a" + 1` thì máy báo lỗi.
- `in("Chào " + tên)` in thẳng từng vế, không tốn chỗ cho chuỗi mới.
- Chuỗi chỉ so sánh `==`, `!=`; chưa có `<`, `>` cho chuỗi (thư viện chuỗi có `soSánhChuỗi`).

## Lấy từng chữ, cắt, tìm

Bốn hàm có sẵn, vị trí tính theo chữ (chữ có dấu là một chữ), chữ đầu ở vị trí 0:

- `mã_chữ(s, i)`: mã Unicode của chữ thứ i (ví dụ "ố" là 7889).
- `chữ_từ_mã(m)`: chuỗi một chữ có mã m.
- `cắt_chuỗi(s, đầu, cuối)`: các chữ từ vị trí đầu tới trước vị trí cuối; `cắt_chuỗi(s, i, i + 1)` là chữ thứ i.
- `tìm_chuỗi(s, t)`: vị trí đầu tiên chuỗi t xuất hiện trong s, không có thì -1; `tìm_chuỗi(s, t, từ)` tìm từ vị trí từ trở đi.

Tệp `bai-hoc/09-cat-chuoi.vi.cau`:

```
// Lấy từng chữ, cắt, tìm. Vị trí tính theo chữ (chữ có dấu là một chữ), chữ đầu ở vị trí 0.
biến câu = "Chợ nổi Cái Răng"
in("Chữ đầu: ", cắt_chuỗi(câu, 0, 1), ", mã của nó: ", mã_chữ(câu, 0))
in("Bốn chữ cuối: ", cắt_chuỗi(câu, độ_dài(câu) - 4, độ_dài(câu)))
in("Chữ \"Cái\" ở vị trí ", tìm_chuỗi(câu, "Cái"), ", chữ \"Huế\": ", tìm_chuỗi(câu, "Huế"))
in("Chữ có mã 7889: ", chữ_từ_mã(7889))

// Đi qua từng chữ: đếm chữ "ă" và dựng chuỗi đảo ngược
biến đếmĂ = 0
biến đảo = ""
cho i = 0 đến độ_dài(câu) - 1 {
  nếu (mã_chữ(câu, i) == mã_chữ("ă", 0)) { đếmĂ = đếmĂ + 1 }
  đảo = cắt_chuỗi(câu, i, i + 1) + đảo
}
in("Có ", đếmĂ, " chữ ă; đảo lại: ", đảo)
```

Chạy: `node chay.js bai-hoc/09-cat-chuoi.vi.cau`

```
Chữ đầu: C, mã của nó: 67
Bốn chữ cuối: Răng
Chữ "Cái" ở vị trí 8, chữ "Huế": -1
Chữ có mã 7889: ố
Có 1 chữ ă; đảo lại: gnăR iáC iổn ợhC
```

- Vị trí ngoài chuỗi (âm, quá số chữ) hay mã chữ sai thì máy báo rồi dừng, không đọc lung tung trong bộ nhớ.
- Thư viện `thu-vien/chuoi.vi.cau` có sẵn viết hoa, viết thường, thay thế, đảo, cắt gọn, so sánh, đếm từ... viết bằng bốn hàm này.
