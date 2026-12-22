// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Sinh thu-vien/cau-truc.vi.cau: ngăn xếp, hàng đợi, đống (hàng đợi ưu tiên) dựng trên mảng.
// Mỗi cấu trúc có bản cho mảng số nguyên và bản cho mảng số thực (tên thêm "Thực"); hai bản chỉ khác kiểu,
// nên viết một khuôn rồi sinh cả hai, không chép tay hai lần.
//   node thu-vien/tao-cau-truc.js     ghi lại cau-truc.vi.cau (bài thử kiểm tệp trong kho y như đầu ra này)
// Trong khuôn: @S là đuôi tên, @T là kiểu phần tử, @C(x) đọc ô đếm x ra số nguyên.
const KHUÔN = `
// ---- Ngăn xếp (vào sau ra trước). Ô 0 giữ số phần tử, phần tử ở ô 1 trở đi; chứa được độ_dài - 1 phần tử.
hàm tạoNgănXếp@S(vùngNgăn[]@T) {
  vùngNgăn[0] = 0
}

hàm cỡNgăn@S(vùngNgăn[]@T) {
  trả_về @C(vùngNgăn[0])
}

// Đầy mà đẩy thêm thì báo lỗi ngoài mảng
hàm đẩyVàoNgăn@S(vùngNgăn[]@T, giáTrịMới@T) {
  biến cỡ = @C(vùngNgăn[0]) + 1
  vùngNgăn[cỡ] = giáTrịMới
  vùngNgăn[0] = cỡ
}

// Rỗng mà lấy ra (hay xem đỉnh) thì báo lỗi chỉ số -1 nằm ngoài mảng
hàm lấyRaNgăn@S(vùngNgăn[]@T)@T {
  biến cỡ = @C(vùngNgăn[0])
  nếu (cỡ == 0) { trả_về vùngNgăn[-1] }
  vùngNgăn[0] = cỡ - 1
  trả_về vùngNgăn[cỡ]
}

hàm đỉnhNgăn@S(vùngNgăn[]@T)@T {
  biến cỡ = @C(vùngNgăn[0])
  nếu (cỡ == 0) { trả_về vùngNgăn[-1] }
  trả_về vùngNgăn[cỡ]
}

// ---- Hàng đợi (vào trước ra trước), vòng tròn. Ô 0 giữ vị trí đầu, ô 1 giữ số phần tử,
// phần tử ở ô 2 trở đi; chứa được độ_dài - 2 phần tử.
hàm tạoHàngĐợi@S(vùngHàng[]@T) {
  vùngHàng[0] = 0
  vùngHàng[1] = 0
}

hàm cỡHàng@S(vùngHàng[]@T) {
  trả_về @C(vùngHàng[1])
}

// Đầy mà xếp thêm thì báo lỗi ngoài mảng
hàm xếpVàoHàng@S(vùngHàng[]@T, giáTrịMới@T) {
  biến sức = độ_dài(vùngHàng) - 2
  biến cỡ = @C(vùngHàng[1])
  nếu (cỡ == sức) { vùngHàng[độ_dài(vùngHàng)] = giáTrịMới }
  vùngHàng[2 + (@C(vùngHàng[0]) + cỡ) % sức] = giáTrịMới
  vùngHàng[1] = cỡ + 1
}

// Rỗng mà lấy ra (hay xem đầu) thì báo lỗi chỉ số -1 nằm ngoài mảng
hàm lấyRaHàng@S(vùngHàng[]@T)@T {
  biến cỡ = @C(vùngHàng[1])
  nếu (cỡ == 0) { trả_về vùngHàng[-1] }
  biến đầu = @C(vùngHàng[0])
  vùngHàng[0] = (đầu + 1) % (độ_dài(vùngHàng) - 2)
  vùngHàng[1] = cỡ - 1
  trả_về vùngHàng[2 + đầu]
}

hàm đầuHàng@S(vùngHàng[]@T)@T {
  nếu (@C(vùngHàng[1]) == 0) { trả_về vùngHàng[-1] }
  trả_về vùngHàng[2 + @C(vùngHàng[0])]
}

// ---- Đống (hàng đợi ưu tiên): lấy ra luôn là số nhỏ nhất. Ô 0 giữ số phần tử, phần tử ở ô 1 trở đi
// (con của ô i là ô 2i và 2i + 1); chứa được độ_dài - 1 phần tử.
hàm tạoĐống@S(vùngĐống[]@T) {
  vùngĐống[0] = 0
}

hàm cỡĐống@S(vùngĐống[]@T) {
  trả_về @C(vùngĐống[0])
}

// Đầy mà đẩy thêm thì báo lỗi ngoài mảng
hàm đẩyVàoĐống@S(vùngĐống[]@T, giáTrịMới@T) {
  biến vị = @C(vùngĐống[0]) + 1
  vùngĐống[vị] = giáTrịMới
  vùngĐống[0] = vị
  khi (vị > 1 và vùngĐống[vị / 2] > giáTrịMới) {
    vùngĐống[vị] = vùngĐống[vị / 2]
    vị = vị / 2
  }
  vùngĐống[vị] = giáTrịMới
}

// Rỗng mà lấy ra (hay xem) thì báo lỗi chỉ số -1 nằm ngoài mảng
hàm nhỏNhấtĐống@S(vùngĐống[]@T)@T {
  nếu (@C(vùngĐống[0]) == 0) { trả_về vùngĐống[-1] }
  trả_về vùngĐống[1]
}

hàm lấyNhỏNhấtĐống@S(vùngĐống[]@T)@T {
  biến cỡ = @C(vùngĐống[0])
  nếu (cỡ == 0) { trả_về vùngĐống[-1] }
  biến nhỏ = vùngĐống[1]
  biến cuối = vùngĐống[cỡ]
  cỡ = cỡ - 1
  vùngĐống[0] = cỡ
  biến vị = 1
  khi (2 * vị <= cỡ) {
    biến con = 2 * vị
    nếu (con < cỡ và vùngĐống[con + 1] < vùngĐống[con]) { con = con + 1 }
    nếu (vùngĐống[con] >= cuối) { thoát }
    vùngĐống[vị] = vùngĐống[con]
    vị = con
  }
  nếu (cỡ > 0) { vùngĐống[vị] = cuối }
  trả_về nhỏ
}
`;
const BẢN = [{ S: "", T: "", C: x => x }, { S: "Thực", T: ": số_thực", C: x => `phần_nguyên(${x})` }];
function tạo() {
  return `// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi\n// SPDX-License-Identifier: Apache-2.0\n// Thư viện cấu trúc dữ liệu, SINH TỰ ĐỘNG bởi thu-vien/tao-cau-truc.js (sửa khuôn trong đó rồi chạy lại, đừng sửa tay tệp này).
// Dùng kèm bài của bạn:  node chay.js bai.vi.cau --kem thu-vien/cau-truc.vi.cau
// Ngăn xếp, hàng đợi, đống dựng trên một mảng bạn khai sẵn (vd mảng ngăn[101] chứa được 100 số), nhớ gọi hàm tạo... trước.
// Mỗi hàm có bản cho mảng số nguyên và bản cho mảng số thực (tên thêm "Thực", ví dụ đẩyVàoNgăn và đẩyVàoNgănThực).
` + BẢN.map(b => `\n// ======== Bản cho mảng số ${b.S ? "thực" : "nguyên"} ========\n` + KHUÔN.replace(/^\n/, "")
    .replace(/@C\(([^()]*(?:\([^()]*\))?[^()]*)\)/g, (_, x) => b.C(x)).replace(/@S/g, b.S).replace(/@T/g, b.T)).join("");
}
module.exports = { tạo };
if (require.main === module) require("fs").writeFileSync(require("path").join(__dirname, "cau-truc.vi.cau"), tạo());
