// Sinh thu-vien/mang.vi.cau: mỗi hàm mảng có hai bản, cho mảng số nguyên và mảng số thực (tên thêm "Thực").
// Hai bản chỉ khác kiểu, nên viết một khuôn rồi sinh cả hai, không chép tay hai lần.
//   node thu-vien/tao-mang.js        ghi lại mang.vi.cau (bài thử kiểm tệp trong kho y như đầu ra này)
const KHUÔN = `
// Giá trị lớn nhất trong mảng (mảng phải có ít nhất một phần tử)
hàm lớnNhấtMảng@S(d[]@T)@T {
  biến kq = d[0]
  cho i = 1 đến độ_dài(d) - 1 { nếu (d[i] > kq) { kq = d[i] } }
  trả_về kq
}

// Giá trị nhỏ nhất trong mảng (mảng phải có ít nhất một phần tử)
hàm nhỏNhấtMảng@S(d[]@T)@T {
  biến kq = d[0]
  cho i = 1 đến độ_dài(d) - 1 { nếu (d[i] < kq) { kq = d[i] } }
  trả_về kq
}

// Chỉ số của phần tử lớn nhất; bằng nhau thì lấy chỉ số nhỏ nhất
hàm vịTríLớnNhất@S(d[]@T) {
  biến vt = 0
  cho i = 1 đến độ_dài(d) - 1 { nếu (d[i] > d[vt]) { vt = i } }
  trả_về vt
}

// Chỉ số đầu tiên có giá trị x, không có thì -1
hàm tìm@S(d[]@T, x@T) {
  cho i = 0 đến độ_dài(d) - 1 { nếu (d[i] == x) { trả_về i } }
  trả_về -1
}

// Có bao nhiêu phần tử bằng x
hàm đếm@S(d[]@T, x@T) {
  biến n = 0
  cho i = 0 đến độ_dài(d) - 1 { nếu (d[i] == x) { n = n + 1 } }
  trả_về n
}

// Trung bình cộng (luôn là số thực)
hàm trungBình@S(d[]@T): số_thực {
  biến tổng = @Z
  cho i = 0 đến độ_dài(d) - 1 { tổng = tổng + d[i] }
  trả_về tổng / (độ_dài(d) * 1.0)
}

// Đảo ngược thứ tự các phần tử ngay trong mảng
hàm đảoMảng@S(d[]@T) {
  biến i = 0
  biến j = độ_dài(d) - 1
  khi (i < j) { biến t = d[i]; d[i] = d[j]; d[j] = t; i = i + 1; j = j - 1 }
}

// Sắp xếp tăng dần ngay trong mảng (sắp xếp chèn)
hàm sắpXếp@S(d[]@T) {
  cho i = 1 đến độ_dài(d) - 1 {
    biến x = d[i]
    biến j = i - 1
    khi (j >= 0 và d[j] > x) { d[j + 1] = d[j]; j = j - 1 }
    d[j + 1] = x
  }
}

// Tìm x trong mảng đã sắp tăng dần bằng cách chia đôi; trả về một chỉ số có giá trị x, không có thì -1
hàm tìmNhịPhân@S(d[]@T, x@T) {
  biến đầu = 0
  biến cuối = độ_dài(d) - 1
  khi (đầu <= cuối) {
    biến giữa = (đầu + cuối) / 2
    nếu (d[giữa] == x) { trả_về giữa }
    không_thì nếu (d[giữa] < x) { đầu = giữa + 1 }
    không_thì { cuối = giữa - 1 }
  }
  trả_về -1
}

// Chép phần tử từ nguồn sang đích (chép theo mảng ngắn hơn); trả về số phần tử đã chép
hàm chépMảng@S(đích[]@T, nguồn[]@T) {
  biến n = nhỏ_nhất(độ_dài(đích), độ_dài(nguồn))
  cho i = 0 đến n - 1 { đích[i] = nguồn[i] }
  trả_về n
}
`;
const BẢN = [{ S: "", T: "", Z: "0" }, { S: "Thực", T: ": số_thực", Z: "0.0" }];
function tạo() {
  return `// Thư viện mảng, SINH TỰ ĐỘNG bởi thu-vien/tao-mang.js (sửa khuôn trong đó rồi chạy lại, đừng sửa tay tệp này).
// Dùng kèm bài của bạn:  node chay.js bai.vi.cau --kem thu-vien/mang.vi.cau
// Mỗi hàm có bản cho mảng số nguyên và bản cho mảng số thực (tên thêm "Thực", ví dụ sắpXếp và sắpXếpThực).
` + BẢN.map(b => `\n// ---- Bản cho mảng số ${b.S ? "thực" : "nguyên"} ----\n` + KHUÔN.replace(/@S/g, b.S).replace(/@T/g, b.T).replace(/@Z/g, b.Z).replace(/^\n/, "")).join("");
}
module.exports = { tạo, BẢN };
if (require.main === module) {
  require("fs").writeFileSync(require("path").join(__dirname, "mang.vi.cau"), tạo());
  console.log("Đã ghi thu-vien/mang.vi.cau");
}
