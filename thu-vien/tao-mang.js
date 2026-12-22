// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Sinh thu-vien/mang.vi.cau: mỗi hàm mảng có hai bản, cho mảng số nguyên và mảng số thực (tên thêm "Thực").
// Hai bản chỉ khác kiểu, nên viết một khuôn rồi sinh cả hai, không chép tay hai lần.
//   node thu-vien/tao-mang.js        ghi lại mang.vi.cau (bài thử kiểm tệp trong kho y như đầu ra này)
const KHUÔN = `
// Giá trị lớn nhất trong mảng (mảng phải có ít nhất một phần tử)
hàm lớnNhấtMảng@S(dãySố[]@T)@T {
  biến kếtQuả = dãySố[0]
  cho chỉSố = 1 đến độ_dài(dãySố) - 1 { nếu (dãySố[chỉSố] > kếtQuả) { kếtQuả = dãySố[chỉSố] } }
  trả_về kếtQuả
}

// Giá trị nhỏ nhất trong mảng (mảng phải có ít nhất một phần tử)
hàm nhỏNhấtMảng@S(dãySố[]@T)@T {
  biến kếtQuả = dãySố[0]
  cho chỉSố = 1 đến độ_dài(dãySố) - 1 { nếu (dãySố[chỉSố] < kếtQuả) { kếtQuả = dãySố[chỉSố] } }
  trả_về kếtQuả
}

// Chỉ số của phần tử lớn nhất; bằng nhau thì lấy chỉ số nhỏ nhất
hàm vịTríLớnNhất@S(dãySố[]@T) {
  biến vịTríTìm = 0
  cho chỉSố = 1 đến độ_dài(dãySố) - 1 { nếu (dãySố[chỉSố] > dãySố[vịTríTìm]) { vịTríTìm = chỉSố } }
  trả_về vịTríTìm
}

// Chỉ số đầu tiên có giá trị x, không có thì -1
hàm tìm@S(dãySố[]@T, giáTrị@T) {
  cho chỉSố = 0 đến độ_dài(dãySố) - 1 { nếu (dãySố[chỉSố] == giáTrị) { trả_về chỉSố } }
  trả_về -1
}

// Có bao nhiêu phần tử bằng x
hàm đếm@S(dãySố[]@T, giáTrị@T) {
  biến sốLượng = 0
  cho chỉSố = 0 đến độ_dài(dãySố) - 1 { nếu (dãySố[chỉSố] == giáTrị) { sốLượng = sốLượng + 1 } }
  trả_về sốLượng
}

// Trung bình cộng (luôn là số thực)
hàm trungBình@S(dãySố[]@T): số_thực {
  biến tổng = @Z
  cho chỉSố = 0 đến độ_dài(dãySố) - 1 { tổng = tổng + dãySố[chỉSố] }
  trả_về tổng / (độ_dài(dãySố) * 1.0)
}

// Đảo ngược thứ tự các phần tử ngay trong mảng
hàm đảoMảng@S(dãySố[]@T) {
  biến chỉSố = 0
  biến chỉSốSau = độ_dài(dãySố) - 1
  khi (chỉSố < chỉSốSau) { biến tạm = dãySố[chỉSố]; dãySố[chỉSố] = dãySố[chỉSốSau]; dãySố[chỉSốSau] = tạm; chỉSố = chỉSố + 1; chỉSốSau = chỉSốSau - 1 }
}

// Sắp xếp tăng dần ngay trong mảng (sắp xếp chèn)
hàm sắpXếp@S(dãySố[]@T) {
  cho chỉSố = 1 đến độ_dài(dãySố) - 1 {
    biến giáTrị = dãySố[chỉSố]
    biến chỉSốSau = chỉSố - 1
    khi (chỉSốSau >= 0 và dãySố[chỉSốSau] > giáTrị) { dãySố[chỉSốSau + 1] = dãySố[chỉSốSau]; chỉSốSau = chỉSốSau - 1 }
    dãySố[chỉSốSau + 1] = giáTrị
  }
}

// Tìm x trong mảng đã sắp tăng dần bằng cách chia đôi; trả về một chỉ số có giá trị x, không có thì -1
hàm tìmNhịPhân@S(dãySố[]@T, giáTrị@T) {
  biến đầu = 0
  biến cuối = độ_dài(dãySố) - 1
  khi (đầu <= cuối) {
    biến giữa = (đầu + cuối) / 2
    nếu (dãySố[giữa] == giáTrị) { trả_về giữa }
    không_thì nếu (dãySố[giữa] < giáTrị) { đầu = giữa + 1 }
    không_thì { cuối = giữa - 1 }
  }
  trả_về -1
}

// Chép phần tử từ nguồn sang đích (chép theo mảng ngắn hơn); trả về số phần tử đã chép
hàm chépMảng@S(dãyĐích[]@T, dãyNguồn[]@T) {
  biến sốLượng = nhỏ_nhất(độ_dài(dãyĐích), độ_dài(dãyNguồn))
  cho chỉSố = 0 đến sốLượng - 1 { dãyĐích[chỉSố] = dãyNguồn[chỉSố] }
  trả_về sốLượng
}
`;
const BẢN = [{ S: "", T: "", Z: "0" }, { S: "Thực", T: ": số_thực", Z: "0.0" }];
function tạo() {
  return `// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi\n// SPDX-License-Identifier: Apache-2.0\n// Thư viện mảng, SINH TỰ ĐỘNG bởi thu-vien/tao-mang.js (sửa khuôn trong đó rồi chạy lại, đừng sửa tay tệp này).
// Dùng kèm bài của bạn:  node chay.js bai.vi.cau --kem thu-vien/mang.vi.cau
// Mỗi hàm có bản cho mảng số nguyên và bản cho mảng số thực (tên thêm "Thực", ví dụ sắpXếp và sắpXếpThực).
` + BẢN.map(b => `\n// ---- Bản cho mảng số ${b.S ? "thực" : "nguyên"} ----\n` + KHUÔN.replace(/@S/g, b.S).replace(/@T/g, b.T).replace(/@Z/g, b.Z).replace(/^\n/, "")).join("");
}
module.exports = { tạo, BẢN };
if (require.main === module) {
  require("fs").writeFileSync(require("path").join(__dirname, "mang.vi.cau"), tạo());
  console.log("Đã ghi thu-vien/mang.vi.cau");
}
