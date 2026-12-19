# Bài 3: Nếu, chọn đường đi

[Mục lục](README.md) · [Bài trước](02-bien.md) · [Bài sau: Vòng lặp](04-vong-lap.md)

`nếu (điều kiện) { ... }` chỉ làm phần trong ngoặc nhọn khi điều kiện đúng.
`không_thì { ... }` là phần làm khi điều kiện sai.

Tệp `bai-hoc/03-neu.vi.cau`:

```
biến điểm = 7
nếu (điểm >= 5) {
  in("Đậu")
} không_thì {
  in("Rớt")
}

biến nhiệt = 33
nếu (nhiệt >= 35) { in("Nắng gắt, nhớ uống nước") }
không_thì nếu (nhiệt >= 28) { in("Trời nóng") }
không_thì { in("Trời mát") }

// Ghép điều kiện: và, hoặc, không
biến tuổi = 20
biến cóBằngLái = 1
nếu (tuổi >= 18 và cóBằngLái == 1) { in("Được lái xe máy") }
nếu (tuổi < 6 hoặc tuổi > 60) { in("Được miễn vé") } không_thì { in("Mua vé thường") }
nếu (không (tuổi == 20)) { in("Không phải 20 tuổi") } không_thì { in("Đúng 20 tuổi") }
```

Chạy: `node chay.js bai-hoc/03-neu.vi.cau`

```
Đậu
Trời nóng
Được lái xe máy
Mua vé thường
Đúng 20 tuổi
```

So sánh:

- `==` bằng, `!=` khác (một dấu `=` là gán, hai dấu `==` là so sánh)
- `<` nhỏ hơn, `>` lớn hơn, `<=` nhỏ hơn hoặc bằng, `>=` lớn hơn hoặc bằng

Ghép điều kiện:

- `a và b`: đúng khi cả hai cùng đúng
- `a hoặc b`: đúng khi có ít nhất một cái đúng
- `không (a)`: đảo đúng thành sai, sai thành đúng

`không_thì nếu` xét thêm một điều kiện khi điều kiện trước sai. Máy dừng ở nhánh đầu tiên đúng.
