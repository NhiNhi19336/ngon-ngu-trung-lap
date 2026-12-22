// Các dạng bài code tiếng Việt (bản thuần Việt). Mỗi dạng nhận bộ ngẫu nhiên r, trả về
//   { de: đề bằng lời, ma: mã tiếng Việt, nhap: dữ liệu nhập (chuỗi), ra: đầu ra mong đợi, kem: [thư viện] }
// Đầu ra mong đợi tính độc lập bằng JavaScript (không gọi trình dịch). Máy chấm chỉ nhận bài khi trình dịch
// dịch được, chạy ra đúng y chuỗi này. Không có phụ thuộc ngoài.
"use strict";

// ---------- tiện ích ----------
function bộNgẫuNhiên(hạt) {           // mulberry32: cùng hạt, cùng dãy
  let a = hạt >>> 0;
  const r = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.số = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.chọn = ds => ds[Math.floor(r() * ds.length)];
  r.dãy = (n, a, b) => Array.from({ length: n }, () => r.số(a, b));
  r.trộn = ds => { const x = ds.slice(); for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; };
  return r;
}
const i32 = x => x | 0;
const chiaN = (a, b) => Math.trunc(a / b) | 0;
// Số thực in như trình dịch hứa trong tài liệu: ngắn nhất, số nguyên có thêm .0, inf, nan
function sốThực(x) {
  if (Number.isNaN(x)) return "nan";
  if (x === Infinity) return "inf"; if (x === -Infinity) return "-inf";
  if (Object.is(x, -0)) return "-0.0";
  const s = String(x); return /^-?\d+$/.test(s) ? s + ".0" : s;
}
function sốThực32(x) {
  x = Math.fround(x);
  if (!Number.isFinite(x) || x === 0) return sốThực(x);
  for (let p = 1; p <= 9; p++) { const s = x.toPrecision(p); if (Math.fround(Number(s)) === x) return sốThực(Number(s)); }
  return sốThực(x);
}
const tròn = x => Math.sign(x) * Math.round(Math.abs(x));     // làm_tròn kiểu sách: .5 xa số 0
const chữThực = (n, lẻ = 1) => (n / 10 ** lẻ).toFixed(lẻ);   // số thực viết trong mã (luôn có dấu chấm)
const dòng = (...d) => d.join("\n");
const ra = d => d.join("\n") + "\n";
const CHỮ = "aăâbcdđeêghiklmnoôơpqrstuưvxy";
const TÊN_BIẾN = ["tổng", "kếtQuả", "đáp", "giáTrị", "kq", "s", "số", "tích", "đếm", "lượng"];
const TÊN_NGƯỜI = ["An", "Bình", "Chi", "Dũng", "Hà", "Khoa", "Lan", "Minh", "Nhi", "Phúc", "Quân", "Thảo", "Tuấn", "Vy", "Yến", "Hiếu", "Trâm", "Lộc"];
const HỌ = ["Lê", "Nguyễn", "Trần", "Phạm", "Võ", "Huỳnh", "Đặng", "Bùi", "Đỗ", "Hồ"];
const NƠI = ["Cần Thơ", "Sóc Trăng", "Vĩnh Long", "Bến Tre", "Cà Mau", "Hà Nội", "Huế", "Đà Nẵng", "An Giang", "Hậu Giang"];
const MÓN = [["ly cà phê", 25000], ["ổ bánh mì", 20000], ["tô hủ tiếu", 40000], ["ly trà sữa", 35000], ["cuốn vở", 12000], ["cây bút", 5000], ["kí xoài", 30000], ["trái dừa", 15000]];

// ---------- các dạng ----------
const DẠNG = {};
const dạng = (tên, nhóm, f) => { DẠNG[tên] = { tên, nhóm, f }; };

// Biểu thức số nguyên ngẫu nhiên (chia, dư chỉ với số dương khác 0 bên phải)
function biểuThức(r, sâu) {
  if (sâu === 0 || r() < 0.3) { const v = r.số(-20, 99); return { c: v < 0 ? `(${v})` : String(v), v }; }
  const op = r.chọn(["+", "-", "*", "*", "/", "%"]);
  const a = biểuThức(r, sâu - 1);
  let b;
  if (op === "/" || op === "%") { const v = r.số(1, 12); b = { c: String(v), v }; } else b = biểuThức(r, sâu - 1);
  const v = op === "+" ? i32(a.v + b.v) : op === "-" ? i32(a.v - b.v) : op === "*" ? Math.imul(a.v, b.v) : op === "/" ? chiaN(a.v, b.v) : a.v % b.v;
  return { c: `(${a.c} ${op} ${b.c})`, v };
}
dạng("bieu_thuc", "số nguyên", r => {
  const e = biểuThức(r, r.số(2, 3)); const c = e.c.replace(/^\((.*)\)$/, "$1");
  const de = r.chọn([`Tính và in ra giá trị của biểu thức ${c}.`, `In kết quả phép tính ${c} (chia lấy phần nguyên).`, `Viết chương trình in ra ${c}.`]);
  return { de, ma: `in(${c})`, ra: ra([e.v]) };
});

dạng("tinh_tien", "số nguyên", r => {
  const [món, giá0] = r.chọn(MÓN); const giá = giá0 + r.số(-2, 4) * 1000, sl = r.số(1, 12), giảm = r.chọn([0, 5, 10, 15, 20]);
  const tiền = giá * sl, trả = tiền - chiaN(tiền * giảm, 100);
  const de = `Một ${món} giá ${giá} đồng. Mua ${sl} ${món.split(" ")[0]}, được giảm ${giảm}%. In tổng tiền trước và sau khi giảm.`;
  const ma = dòng(`biến giá = ${giá}`, `biến sốLượng = ${sl}`, `biến tiền = giá * sốLượng`, `in("Tiền hàng: ", tiền, " đồng")`,
    `biến phảiTrả = tiền - tiền * ${giảm} / 100`, `in("Phải trả: ", phảiTrả, " đồng")`);
  return { de, ma, ra: ra([`Tiền hàng: ${tiền} đồng`, `Phải trả: ${trả} đồng`]) };
});

dạng("tong_den_n", "vòng lặp", r => {
  const n = r.số(5, 2000), t = r.chọn(TÊN_BIẾN.slice(0, 5)); let s = 0; for (let i = 1; i <= n; i++) s = i32(s + i);
  const dùngKhi = r() < 0.5;
  const ma = dùngKhi ? dòng(`biến ${t} = 0`, `biến i = 1`, `khi (i <= ${n}) {`, `  ${t} = ${t} + i`, `  i = i + 1`, `}`, `in(${t})`)
    : dòng(`biến ${t} = 0`, `cho i = 1 đến ${n} {`, `  ${t} = ${t} + i`, `}`, `in(${t})`);
  return { de: `Tính tổng 1 + 2 + ... + ${n} bằng vòng ${dùngKhi ? "khi" : "cho"} rồi in ra.`, ma, ra: ra([s]) };
});

dạng("tong_chan_le", "vòng lặp", r => {
  const n = r.số(5, 500), chẵn = r() < 0.5; let s = 0; for (let i = 1; i <= n; i++) if (i % 2 === (chẵn ? 0 : 1)) s += i;
  const ma = dòng(`biến tổng = 0`, `cho i = 1 đến ${n} {`, `  nếu (i % 2 == ${chẵn ? 0 : 1}) { tổng = tổng + i }`, `}`, `in("Tổng các số ${chẵn ? "chẵn" : "lẻ"}: ", tổng)`);
  return { de: `In tổng các số ${chẵn ? "chẵn" : "lẻ"} từ 1 đến ${n}.`, ma, ra: ra([`Tổng các số ${chẵn ? "chẵn" : "lẻ"}: ${s}`]) };
});

dạng("giai_thua_dai", "số dài", r => {
  const n = r.số(1, 20); let p = 1n; for (let i = 2n; i <= BigInt(n); i++) p *= i;
  const ma = dòng(`hàm giaiThừa(n): số_dài {`, `  biến tích = số_dài(1)`, `  cho i = 2 đến n { tích = tích * i }`, `  trả_về tích`, `}`, `in("${n}! = ", giaiThừa(${n}))`);
  return { de: `Viết hàm tính giai thừa trả về số dài 64 bit, in ${n}!.`, ma, ra: ra([`${n}! = ${p}`]) };
});

dạng("fibonacci", "vòng lặp", r => {
  const n = r.số(1, 46); let a = 0, b = 1; for (let i = 1; i < n; i++) [a, b] = [b, a + b];
  const ma = dòng(`biến a = 0`, `biến b = 1`, `cho i = 2 đến ${n} {`, `  biến c = a + b`, `  a = b`, `  b = c`, `}`, `in("Số Fibonacci thứ ${n}: ", b)`);
  return { de: `In số Fibonacci thứ ${n} (F1 = 1, F2 = 1), dùng vòng lặp.`, ma, ra: ra([`Số Fibonacci thứ ${n}: ${n === 1 ? 1 : b}`]) };
});

dạng("fib_de_quy", "hàm", r => {
  const n = r.số(1, 22); const f = k => k <= 2 ? 1 : f(k - 1) + f(k - 2);
  const ma = dòng(`hàm fib(n) {`, `  nếu (n <= 2) { trả_về 1 }`, `  trả_về fib(n - 1) + fib(n - 2)`, `}`, `in(fib(${n}))`);
  return { de: `Viết hàm đệ quy fib(n) tính số Fibonacci thứ n, in fib(${n}).`, ma, ra: ra([f(n)]) };
});

const làNT = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
dạng("nguyen_to_den_n", "hàm", r => {
  const n = r.số(10, 80), ds = []; for (let k = 2; k <= n; k++) if (làNT(k)) ds.push(k);
  const ma = dòng(`hàm làNguyênTố(n) {`, `  nếu (n < 2) { trả_về 0 }`, `  biến d = 2`, `  khi (d * d <= n) {`, `    nếu (n % d == 0) { trả_về 0 }`, `    d = d + 1`, `  }`, `  trả_về 1`, `}`,
    `biến dãy = ""`, `cho k = 2 đến ${n} {`, `  nếu (làNguyênTố(k) == 1) { dãy = dãy + chuỗi_số(k) + " " }`, `}`, `in("Số nguyên tố đến ${n}: ", dãy)`);
  return { de: `Liệt kê các số nguyên tố từ 2 đến ${n} trên một dòng, cách nhau dấu cách.`, ma, ra: ra([`Số nguyên tố đến ${n}: ${ds.map(x => x + " ").join("")}`]) };
});

dạng("la_nguyen_to", "hàm", r => {
  const n = r() < 0.5 ? r.chọn([97, 101, 211, 997, 7919, 104729, 2, 3, 13, 31]) : r.số(1, 20000);
  const ma = dòng(`hàm làNguyênTố(n) {`, `  nếu (n < 2) { trả_về 0 }`, `  cho d = 2 đến n {`, `    nếu (d * d > n) { thoát }`, `    nếu (n % d == 0) { trả_về 0 }`, `  }`, `  trả_về 1`, `}`,
    `nếu (làNguyênTố(${n}) == 1) { in("${n} là số nguyên tố") } không_thì { in("${n} không phải số nguyên tố") }`);
  return { de: `Kiểm tra ${n} có phải số nguyên tố không và in câu trả lời.`, ma, ra: ra([`${n} ${làNT(n) ? "là số nguyên tố" : "không phải số nguyên tố"}`]) };
});

const ucln = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
dạng("ucln_bcnn", "hàm", r => {
  const g = r.số(1, 30), a = g * r.số(1, 40), b = g * r.số(1, 40), u = ucln(a, b), bc = a / u * b;
  const ma = dòng(`hàm ưcln(a, b) {`, `  khi (b != 0) {`, `    biến dư = a % b`, `    a = b`, `    b = dư`, `  }`, `  trả_về a`, `}`, `biến x = ${a}`, `biến y = ${b}`,
    `in("ƯCLN(", x, ", ", y, ") = ", ưcln(x, y))`, `in("BCNN(", x, ", ", y, ") = ", x / ưcln(x, y) * y)`);
  return { de: `Tìm ước chung lớn nhất và bội chung nhỏ nhất của ${a} và ${b} (thuật toán Ơ-clít).`, ma, ra: ra([`ƯCLN(${a}, ${b}) = ${u}`, `BCNN(${a}, ${b}) = ${bc}`]) };
});

dạng("tong_chu_so", "vòng lặp", r => {
  const n = r.số(1, 2000000000); const s = String(n).split("").reduce((x, c) => x + +c, 0);
  const ma = dòng(`biến n = ${n}`, `biến tổng = 0`, `khi (n > 0) {`, `  tổng = tổng + n % 10`, `  n = n / 10`, `}`, `in("Tổng chữ số: ", tổng)`);
  return { de: `Tính tổng các chữ số của ${n}.`, ma, ra: ra([`Tổng chữ số: ${s}`]) };
});

dạng("dao_nguoc_so", "vòng lặp", r => {
  const n = r.số(1, 99999999); const d = +String(n).split("").reverse().join("");
  const ma = dòng(`biến n = ${n}`, `biến đảo = 0`, `khi (n > 0) {`, `  đảo = đảo * 10 + n % 10`, `  n = n / 10`, `}`, `in(đảo)`);
  return { de: `Đảo ngược các chữ số của ${n} rồi in ra (số 0 ở đầu bị bỏ).`, ma, ra: ra([d]) };
});

dạng("lon_nhat_3", "điều kiện", r => {
  const [a, b, c] = r.dãy(3, -500, 500), m = Math.max(a, b, c);
  const ma = dòng(`biến a = ${a}`, `biến b = ${b}`, `biến c = ${c}`, `biến lớn = a`, `nếu (b > lớn) { lớn = b }`, `nếu (c > lớn) { lớn = c }`, `in("Số lớn nhất: ", lớn)`);
  return { de: `Tìm số lớn nhất trong ba số ${a}, ${b}, ${c} bằng câu nếu.`, ma, ra: ra([`Số lớn nhất: ${m}`]) };
});

dạng("xep_loai", "điều kiện", r => {
  const đ = r.số(0, 10), ai = r.chọn(TÊN_NGƯỜI);
  const loại = đ >= 9 ? "Xuất sắc" : đ >= 8 ? "Giỏi" : đ >= 6 ? "Khá" : đ >= 5 ? "Trung bình" : "Yếu";
  const ma = dòng(`hàm xếpLoại(điểm): chuỗi {`, `  nếu (điểm >= 9) { trả_về "Xuất sắc" }`, `  không_thì nếu (điểm >= 8) { trả_về "Giỏi" }`, `  không_thì nếu (điểm >= 6) { trả_về "Khá" }`,
    `  không_thì nếu (điểm >= 5) { trả_về "Trung bình" }`, `  trả_về "Yếu"`, `}`, `in("${ai} được ${đ} điểm: ", xếpLoại(${đ}))`);
  return { de: `Viết hàm xếp loại theo điểm (>=9 Xuất sắc, >=8 Giỏi, >=6 Khá, >=5 Trung bình, còn lại Yếu). In xếp loại của ${ai} được ${đ} điểm.`, ma, ra: ra([`${ai} được ${đ} điểm: ${loại}`]) };
});

dạng("nam_nhuan", "điều kiện", r => {
  const y = r() < 0.3 ? r.chọn([1900, 2000, 2100, 2024, 2400, 1800]) : r.số(1600, 2400);
  const nh = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const ma = dòng(`biến năm = ${y}`, `nếu ((năm % 4 == 0 và năm % 100 != 0) hoặc năm % 400 == 0) {`, `  in(năm, " là năm nhuận")`, `} không_thì {`, `  in(năm, " không phải năm nhuận")`, `}`);
  return { de: `Kiểm tra năm ${y} có phải năm nhuận không.`, ma, ra: ra([`${y} ${nh ? "là năm nhuận" : "không phải năm nhuận"}`]) };
});

dạng("bang_cuu_chuong", "vòng lặp", r => {
  const k = r.số(2, 19), đến = r.chọn([9, 10]);
  const ma = dòng(`biến k = ${k}`, `cho i = 1 đến ${đến} {`, `  in(k, " x ", i, " = ", k * i)`, `}`);
  return { de: `In bảng nhân ${k} từ 1 đến ${đến}.`, ma, ra: ra(Array.from({ length: đến }, (_, i) => `${k} x ${i + 1} = ${k * (i + 1)}`)) };
});

dạng("mang_thong_ke", "mảng", r => {
  const n = r.số(3, 10), a = r.dãy(n, -50, 100), tổng = a.reduce((x, y) => x + y, 0);
  const ma = dòng(`hằng N = ${n}`, `mảng a[N]`, a.map((v, i) => `a[${i}] = ${v}`).join("; "), `biến tổng = 0`, `biến lớn = a[0]`, `biến nhỏ = a[0]`,
    `cho i = 0 đến N - 1 {`, `  tổng = tổng + a[i]`, `  nếu (a[i] > lớn) { lớn = a[i] }`, `  nếu (a[i] < nhỏ) { nhỏ = a[i] }`, `}`,
    `in("Tổng: ", tổng, ", lớn nhất: ", lớn, ", nhỏ nhất: ", nhỏ)`, `in("Trung bình (chia nguyên): ", tổng / N)`);
  return { de: `Cho mảng ${n} số: ${a.join(", ")}. In tổng, số lớn nhất, số nhỏ nhất và trung bình chia nguyên.`, ma,
    ra: ra([`Tổng: ${tổng}, lớn nhất: ${Math.max(...a)}, nhỏ nhất: ${Math.min(...a)}`, `Trung bình (chia nguyên): ${chiaN(tổng, n)}`]) };
});

dạng("mang_dem_chan", "mảng", r => {
  const n = r.số(3, 12), a = r.dãy(n, 0, 99), c = a.filter(x => x % 2 === 0).length;
  const ma = dòng(`mảng số[${n}]`, a.map((v, i) => `số[${i}] = ${v}`).join("; "), `hàm đếmChẵn(d[]) {`, `  biến đếm = 0`, `  cho i = 0 đến độ_dài(d) - 1 {`, `    nếu (d[i] % 2 == 0) { đếm = đếm + 1 }`, `  }`, `  trả_về đếm`, `}`,
    `in("Có ", đếmChẵn(số), " số chẵn")`);
  return { de: `Viết hàm nhận mảng, đếm số phần tử chẵn. Dùng với mảng ${a.join(", ")}.`, ma, ra: ra([`Có ${c} số chẵn`]) };
});

dạng("mang_sap_xep", "mảng", r => {
  const n = r.số(3, 9), a = r.dãy(n, -30, 99), b = a.slice().sort((x, y) => x - y), tăng = r() < 0.6; if (!tăng) b.reverse();
  const ma = dòng(`mảng a[${n}]`, a.map((v, i) => `a[${i}] = ${v}`).join("; "), `hàm sắpXếp(d[]) {`, `  cho i = 0 đến độ_dài(d) - 2 {`, `    cho j = 0 đến độ_dài(d) - 2 - i {`,
    `      nếu (d[j] ${tăng ? ">" : "<"} d[j + 1]) {`, `        biến tạm = d[j]`, `        d[j] = d[j + 1]`, `        d[j + 1] = tạm`, `      }`, `    }`, `  }`, `}`,
    `sắpXếp(a)`, `biến chữ = ""`, `cho i = 0 đến ${n - 1} { chữ = chữ + chuỗi_số(a[i]) + " " }`, `in(chữ)`);
  return { de: `Sắp xếp ${tăng ? "tăng" : "giảm"} dần mảng ${a.join(", ")} bằng sắp xếp nổi bọt, in mảng trên một dòng.`, ma, ra: ra([b.map(x => x + " ").join("")]) };
});

dạng("mang_dao", "mảng", r => {
  const n = r.số(2, 10), a = r.dãy(n, 0, 999);
  const ma = dòng(`hằng N = ${n}`, `mảng a[N]`, a.map((v, i) => `a[${i}] = ${v}`).join("; "), `cho i = 0 đến N / 2 - 1 {`, `  biến tạm = a[i]`, `  a[i] = a[N - 1 - i]`, `  a[N - 1 - i] = tạm`, `}`,
    `cho i = 0 đến N - 1 { in(a[i]) }`);
  return { de: `Đảo ngược mảng ${a.join(", ")} ngay trong mảng (không dùng mảng phụ), in mỗi phần tử một dòng.`, ma, ra: ra(a.slice().reverse()) };
});

dạng("mang_tim", "mảng", r => {
  const n = r.số(3, 10), a = r.dãy(n, 0, 30), x = r() < 0.7 ? r.chọn(a) : r.số(0, 30), vt = a.indexOf(x);
  const ma = dòng(`mảng a[${n}]`, a.map((v, i) => `a[${i}] = ${v}`).join("; "), `hàm tìm(d[], x) {`, `  cho i = 0 đến độ_dài(d) - 1 {`, `    nếu (d[i] == x) { trả_về i }`, `  }`, `  trả_về -1`, `}`,
    `in("Vị trí đầu tiên của ${x}: ", tìm(a, ${x}))`);
  return { de: `Tìm vị trí đầu tiên (đánh số từ 0) của ${x} trong mảng ${a.join(", ")}; không có thì in -1.`, ma, ra: ra([`Vị trí đầu tiên của ${x}: ${vt}`]) };
});

dạng("nhap_tong", "nhập", r => {
  const n = r.số(1, 10), a = r.dãy(n, -1000, 1000);
  const ma = dòng(`biến n = nhập()`, `biến tổng = 0`, `cho i = 1 đến n {`, `  tổng = tổng + nhập()`, `}`, `in("Tổng ", n, " số: ", tổng)`);
  return { de: `Đọc số n, rồi đọc n số nguyên và in tổng của chúng.`, ma, nhap: [n, ...a].join(" "), ra: ra([`Tổng ${n} số: ${a.reduce((x, y) => x + y, 0)}`]) };
});

dạng("nhap_lon_nhat", "nhập", r => {
  const n = r.số(1, 10), a = r.dãy(n, -1000, 1000);
  const ma = dòng(`biến n = nhập()`, `biến lớn = nhập()`, `cho i = 2 đến n {`, `  biến x = nhập()`, `  nếu (x > lớn) { lớn = x }`, `}`, `in("Lớn nhất: ", lớn)`);
  return { de: `Đọc n rồi n số nguyên, in số lớn nhất.`, ma, nhap: [n, ...a].join("\n"), ra: ra([`Lớn nhất: ${Math.max(...a)}`]) };
});

dạng("nhap_thuc_tb", "số thực", r => {
  const n = r.số(1, 6), a = r.dãy(n, -500, 1000).map(x => x / 10); let s = 0; for (const x of a) s += x;
  const ma = dòng(`biến n = nhập()`, `biến tổng = 0.0`, `cho i = 1 đến n {`, `  tổng = tổng + nhập_thực()`, `}`, `in("Trung bình: ", tổng / n)`);
  return { de: `Đọc n rồi n số thực, in trung bình cộng.`, ma, nhap: [n, ...a.map(x => x.toFixed(1))].join(" "), ra: ra([`Trung bình: ${sốThực(s / n)}`]) };
});

dạng("hinh_tron", "số thực", r => {
  const rr = r.số(1, 200) / 10, pi = r.chọn(["3.14", "3.14159"]), p = +pi;
  const ma = dòng(`biến bánKính = ${rr.toFixed(1)}`, `biến diệnTích = ${pi} * bánKính * bánKính`, `biến chuVi = 2.0 * ${pi} * bánKính`, `in("Diện tích: ", diệnTích)`, `in("Chu vi: ", chuVi)`, `in("Diện tích làm tròn: ", làm_tròn(diệnTích))`);
  const dt = p * rr * rr, cv = 2.0 * p * rr;
  return { de: `Hình tròn bán kính ${rr.toFixed(1)}, lấy pi = ${pi}. In diện tích, chu vi và diện tích làm tròn.`, ma, ra: ra([`Diện tích: ${sốThực(dt)}`, `Chu vi: ${sốThực(cv)}`, `Diện tích làm tròn: ${sốThực(tròn(dt))}`]) };
});

dạng("doi_do", "số thực", r => {
  const c = r.số(-400, 1200) / 10, ngược = r() < 0.4;
  if (ngược) { const f = r.số(-200, 2500) / 10;
    const ma = dòng(`hàm độC(f: số_thực): số_thực {`, `  trả_về (f - 32.0) * 5.0 / 9.0`, `}`, `in(${f.toFixed(1)}, " độ F = ", độC(${f.toFixed(1)}), " độ C")`);
    return { de: `Viết hàm đổi độ F sang độ C, in ${f.toFixed(1)} độ F.`, ma, ra: ra([`${sốThực(f)} độ F = ${sốThực((f - 32.0) * 5.0 / 9.0)} độ C`]) }; }
  const ma = dòng(`hàm độF(c: số_thực): số_thực {`, `  trả_về c * 9.0 / 5.0 + 32.0`, `}`, `in(${c.toFixed(1)}, " độ C = ", độF(${c.toFixed(1)}), " độ F")`);
  return { de: `Viết hàm đổi độ C sang độ F, in ${c.toFixed(1)} độ C.`, ma, ra: ra([`${sốThực(c)} độ C = ${sốThực(c * 9.0 / 5.0 + 32.0)} độ F`]) };
});

dạng("khoang_cach", "số thực", r => {
  const [x1, y1, x2, y2] = r.dãy(4, -50, 50);
  const ma = dòng(`hàm khoảngCách(x1: số_thực, y1: số_thực, x2: số_thực, y2: số_thực): số_thực {`, `  biến dx = x2 - x1`, `  biến dy = y2 - y1`, `  trả_về căn_bậc_hai(dx * dx + dy * dy)`, `}`,
    `in(khoảngCách(${x1}.0, ${y1}.0, ${x2}.0, ${y2}.0))`);
  const dx = x2 - x1, dy = y2 - y1;
  return { de: `Tính khoảng cách giữa hai điểm (${x1}, ${y1}) và (${x2}, ${y2}).`, ma, ra: ra([sốThực(Math.sqrt(dx * dx + dy * dy))]) };
});

dạng("chi_so_bmi", "số thực", r => {
  const cân = r.số(350, 1100) / 10, cao = r.số(140, 195) / 100, bmi = cân / (cao * cao);
  const loại = bmi < 18.5 ? "Gầy" : bmi < 23.0 ? "Bình thường" : bmi < 25.0 ? "Thừa cân" : "Béo phì";
  const ma = dòng(`biến cân = ${cân.toFixed(1)}`, `biến cao = ${cao.toFixed(2)}`, `biến bmi = cân / (cao * cao)`, `in("BMI làm tròn: ", làm_tròn(bmi))`,
    `nếu (bmi < 18.5) { in("Gầy") } không_thì nếu (bmi < 23.0) { in("Bình thường") } không_thì nếu (bmi < 25.0) { in("Thừa cân") } không_thì { in("Béo phì") }`);
  return { de: `Người nặng ${cân.toFixed(1)} kg, cao ${cao.toFixed(2)} m. Tính BMI = cân / (cao * cao), in BMI làm tròn và phân loại (<18.5 Gầy, <23 Bình thường, <25 Thừa cân, còn lại Béo phì).`,
    ma, ra: ra([`BMI làm tròn: ${sốThực(tròn(bmi))}`, loại]) };
});

const độDài = s => [...s.normalize("NFC")].length;
dạng("chuoi_ho_ten", "chuỗi", r => {
  const họ = r.chọn(HỌ), tên = r.chọn(TÊN_NGƯỜI), nơi = r.chọn(NƠI), đầy = họ + " " + tên;
  const ma = dòng(`biến họ = "${họ}"`, `biến tên = "${tên}"`, `biến quê = "${nơi}"`, `biến đầyĐủ = họ + " " + tên`, `in("Chào ", đầyĐủ, " đến từ ", quê, "!")`, `in("Họ tên có ", độ_dài(đầyĐủ), " chữ")`);
  return { de: `Ghép họ "${họ}" và tên "${tên}" thành họ tên đầy đủ, in lời chào người ở ${nơi} và số chữ của họ tên.`, ma, ra: ra([`Chào ${đầy} đến từ ${nơi}!`, `Họ tên có ${độDài(đầy)} chữ`]) };
});

dạng("chuoi_day_so", "chuỗi", r => {
  const n = r.số(2, 12), kiểu = r.chọn(["bình phương", "lập phương", "gấp đôi"]);
  const f = kiểu === "bình phương" ? i => i * i : kiểu === "lập phương" ? i => i * i * i : i => 2 * i, c = kiểu === "bình phương" ? "i * i" : kiểu === "lập phương" ? "i * i * i" : "2 * i";
  const ma = dòng(`biến dãy = ""`, `cho i = 1 đến ${n} {`, `  dãy = dãy + chuỗi_số(${c})`, `  nếu (i < ${n}) { dãy = dãy + ", " }`, `}`, `in(dãy)`);
  return { de: `Tạo chuỗi các số ${kiểu} của 1 đến ${n}, cách nhau dấu phẩy, rồi in ra.`, ma, ra: ra([Array.from({ length: n }, (_, i) => f(i + 1)).join(", ")]) };
});

dạng("chuoi_so_sanh", "chuỗi", r => {
  const đúng = r.chọn(["cần thơ", "mekong", "bánh xèo", "sông hậu", "mùa nước nổi"]), gõ = r() < 0.5 ? đúng : r.chọn(["cần thơ", "Cần Thơ", "mekong", "bánh xèo", "sóng hậu", "abc"]);
  const ma = dòng(`hàm kiểmTra(gõ: chuỗi): chuỗi {`, `  nếu (gõ == "${đúng}") { trả_về "Mời vào" }`, `  trả_về "Sai mật khẩu"`, `}`, `in(kiểmTra("${gõ}"))`);
  return { de: `Mật khẩu đúng là "${đúng}". Viết hàm kiểm tra chuỗi gõ vào, in "Mời vào" hoặc "Sai mật khẩu". Thử với "${gõ}".`, ma, ra: ra([gõ === đúng ? "Mời vào" : "Sai mật khẩu"]) };
});

dạng("so_dai_luy_thua", "số dài", r => {
  const n = r.số(31, 62), cơ = r.chọn([2, 3]), nn = cơ === 3 ? r.số(20, 39) : n; let p = 1n; for (let i = 0; i < nn; i++) p *= BigInt(cơ);
  const ma = dòng(`biến kq = số_dài(1)`, `cho i = 1 đến ${nn} { kq = kq * ${cơ} }`, `in("${cơ} mũ ${nn} = ", kq)`);
  return { de: `Tính ${cơ} mũ ${nn} bằng số dài 64 bit.`, ma, ra: ra([`${cơ} mũ ${nn} = ${p}`]) };
});

dạng("so_dai_tran", "số dài", r => {
  const a = r.số(50000, 2000000), b = r.số(50000, 2000000);
  const ma = dòng(`biến a = ${a}`, `biến b = ${b}`, `in("Số nguyên thường: ", a * b)`, `in("Số dài: ", số_dài(a) * b)`);
  return { de: `Nhân ${a} với ${b} bằng số nguyên thường (bị quay vòng nếu tràn) và bằng số dài, in cả hai.`, ma, ra: ra([`Số nguyên thường: ${Math.imul(a, b)}`, `Số dài: ${BigInt(a) * BigInt(b)}`]) };
});

dạng("so_lon_luy_thua", "số lớn", r => {
  const bit = r.chọn([128, 256]), n = r.số(64, bit - 2); const p = 1n << BigInt(n);
  const ma = dòng(`hàm lũyThừa2(n): số_lớn_${bit} {`, `  biến kq = số_lớn_${bit}(1)`, `  cho i = 1 đến n { kq = kq * 2 }`, `  trả_về kq`, `}`, `in("2 mũ ${n} = ", lũyThừa2(${n}))`, `in("Chia 7 dư ", lũyThừa2(${n}) % 7)`);
  return { de: `Dùng số lớn ${bit} bit tính 2 mũ ${n} và số dư khi chia cho 7.`, ma, ra: ra([`2 mũ ${n} = ${p}`, `Chia 7 dư ${p % 7n}`]) };
});

dạng("so_lon_giai_thua", "số lớn", r => {
  const bit = r.chọn([128, 256]), n = r.số(21, bit === 128 ? 33 : 57); let p = 1n; for (let i = 2n; i <= BigInt(n); i++) p *= i;
  const ma = dòng(`biến tích = số_lớn_${bit}(1)`, `cho i = 2 đến ${n} { tích = tích * i }`, `in("${n}! = ", tích)`);
  return { de: `Tính ${n}! bằng số lớn ${bit} bit.`, ma, ra: ra([`${n}! = ${p}`]) };
});

dạng("phep_bit", "phép bit", r => {
  const a = r.số(0, 4095), b = r.số(0, 4095), k = r.số(1, 8);
  const ma = dòng(`biến a = ${a}`, `biến b = ${b}`, `in("và_bit: ", và_bit(a, b))`, `in("hoặc_bit: ", hoặc_bit(a, b))`, `in("hoặc_loại_trừ: ", hoặc_loại_trừ(a, b))`, `in("dịch trái ${k}: ", dịch_trái(a, ${k}), ", dịch phải ${k}: ", dịch_phải(b, ${k}))`);
  return { de: `Với a = ${a}, b = ${b}: in a và_bit b, a hoặc_bit b, a hoặc_loại_trừ b, a dịch trái ${k} chỗ và b dịch phải ${k} chỗ.`, ma,
    ra: ra([`và_bit: ${a & b}`, `hoặc_bit: ${a | b}`, `hoặc_loại_trừ: ${a ^ b}`, `dịch trái ${k}: ${a << k}, dịch phải ${k}: ${b >> k}`]) };
});

dạng("khong_dau", "phép không dấu", r => {
  const a = -r.số(1, 100000), b = r.số(2, 1000), k = r.số(1, 31);
  const ma = dòng(`biến a = ${a}`, `in("Chia không dấu cho ${b}: ", chia_không_dấu(a, ${b}))`, `in("Dư không dấu khi chia ${b}: ", dư_không_dấu(a, ${b}))`, `in("Dịch phải không dấu ${k}: ", dịch_phải_không_dấu(a, ${k}), ", giữ dấu: ", dịch_phải(a, ${k}))`);
  const u = a >>> 0;
  return { de: `Xem ${a} như số không dấu 32 bit: in phép chia và phép dư không dấu cho ${b}, so sánh dịch phải ${k} chỗ không dấu và giữ dấu.`, ma,
    ra: ra([`Chia không dấu cho ${b}: ${Math.floor(u / b) | 0}`, `Dư không dấu khi chia ${b}: ${(u % b) | 0}`, `Dịch phải không dấu ${k}: ${(a >>> k) | 0}, giữ dấu: ${a >> k}`]) };
});

dạng("ham_toan", "hàm có sẵn", r => {
  const [a, b, c] = r.dãy(3, -99, 99), x = r.số(2, 9), n = r.số(0, 9);
  let lt = 1; for (let i = 0; i < n; i++) lt = Math.imul(lt, x);
  const ma = dòng(`in("Trị tuyệt đối của ${a}: ", giá_trị_tuyệt_đối(${a}))`, `in("Nhỏ nhất, lớn nhất: ", nhỏ_nhất(${a}, ${b}, ${c}), ", ", lớn_nhất(${a}, ${b}, ${c}))`, `in("${x} mũ ${n} = ", lũy_thừa(${x}, ${n}))`);
  return { de: `Dùng hàm có sẵn: in trị tuyệt đối của ${a}, số nhỏ nhất và lớn nhất của ${a}, ${b}, ${c}, và ${x} mũ ${n}.`, ma,
    ra: ra([`Trị tuyệt đối của ${a}: ${Math.abs(a)}`, `Nhỏ nhất, lớn nhất: ${Math.min(a, b, c)}, ${Math.max(a, b, c)}`, `${x} mũ ${n} = ${lt}`]) };
});

dạng("lam_tron", "hàm có sẵn", r => {
  const v = r.số(-999, 999), x = v / 10 + (r() < 0.3 ? 0.05 : 0), c = x.toFixed(2);
  const xv = +c;
  const ma = dòng(`biến x = ${c}`, `in("làm_tròn: ", làm_tròn(x))`, `in("làm_tròn_lên: ", làm_tròn_lên(x), ", làm_tròn_xuống: ", làm_tròn_xuống(x))`, `in("phần_nguyên: ", phần_nguyên(x))`);
  return { de: `Với x = ${c}, in làm tròn thường, làm tròn lên, làm tròn xuống và phần nguyên của x.`, ma,
    ra: ra([`làm_tròn: ${sốThực(tròn(xv))}`, `làm_tròn_lên: ${sốThực(Math.ceil(xv))}, làm_tròn_xuống: ${sốThực(Math.floor(xv))}`, `phần_nguyên: ${Math.floor(xv)}`]) };
});

dạng("thu_vien_so_hoc", "thư viện", r => {
  const a = r.số(2, 5000), b = r.số(2, 5000), p = r.số(2, 3000), n = r.số(1, 9999999);
  const sc = String(n).split("").reduce((x, c) => x + +c, 0);
  const ma = dòng(`// chạy kèm thu-vien/so-hoc.vi.cau`, `in("ƯCLN = ", ướcChungLớnNhất(${a}, ${b}), ", BCNN = ", bộiChungNhỏNhất(${a}, ${b}))`, `in("${p} là số nguyên tố? ", làSốNguyênTố(${p}))`, `in("Tổng chữ số của ${n}: ", tổngChữSố(${n}))`);
  return { de: `Dùng thư viện số học: in ƯCLN và BCNN của ${a} và ${b}, kiểm tra ${p} có nguyên tố không (1 hoặc 0), tổng chữ số của ${n}.`, ma, kem: ["so-hoc"],
    ra: ra([`ƯCLN = ${ucln(a, b)}, BCNN = ${a / ucln(a, b) * b}`, `${p} là số nguyên tố? ${làNT(p) ? 1 : 0}`, `Tổng chữ số của ${n}: ${sc}`]) };
});

dạng("thu_vien_mang", "thư viện", r => {
  const n = r.số(3, 8), a = r.dãy(n, 0, 20), x = r.chọn(a), s = a.slice().sort((p, q) => p - q);
  const ma = dòng(`// chạy kèm thu-vien/mang.vi.cau`, `mảng dãySố[${n}]`, a.map((v, i) => `dãySố[${i}] = ${v}`).join("; "), `in("Lớn nhất: ", lớnNhấtMảng(dãySố), ", có ", đếm(dãySố, ${x}), " số ${x}")`, `sắpXếp(dãySố)`,
    `biến chữ = ""`, `cho i = 0 đến ${n - 1} { chữ = chữ + chuỗi_số(dãySố[i]) + " " }`, `in("Sau sắp xếp: ", chữ)`);
  return { de: `Dùng thư viện mảng với mảng ${a.join(", ")}: in số lớn nhất, đếm số lần có ${x}, sắp xếp tăng rồi in mảng.`, ma, kem: ["mang"],
    ra: ra([`Lớn nhất: ${Math.max(...a)}, có ${a.filter(v => v === x).length} số ${x}`, `Sau sắp xếp: ${s.map(v => v + " ").join("")}`]) };
});

dạng("song_song", "chạy song song", r => {
  const n = r.số(2, 12), a = r.dãy(n, -50, 50), b = r.dãy(n, -50, 50), nhân = r() < 0.5;
  const c = a.map((v, i) => nhân ? v * b[i] : v + b[i]);
  const ma = dòng(`mảng a[${n}]`, `mảng b[${n}]`, `mảng c[${n}]`, a.map((v, i) => `a[${i}] = ${v}`).join("; "), b.map((v, i) => `b[${i}] = ${v}`).join("; "),
    `${nhân ? "nhân" : "cộng"}_mảng(c, a, b)`, `in("Tổng các phần tử của c: ", tổng_mảng(c))`, `in("c[0] = ", c[0], ", c[${n - 1}] = ", c[${n - 1}])`);
  return { de: `Cho hai mảng a = ${a.join(", ")} và b = ${b.join(", ")}. Dùng ${nhân ? "nhân" : "cộng"}_mảng tính c, in tổng các phần tử của c, c[0] và phần tử cuối.`, ma,
    ra: ra([`Tổng các phần tử của c: ${c.reduce((x, y) => x + y, 0)}`, `c[0] = ${c[0]}, c[${n - 1}] = ${c[n - 1]}`]) };
});

dạng("so_thuc_32", "số thực 32 bit", r => {
  const n = r.số(2, 6), a = r.dãy(n, 0, 40).map(x => x / 4);
  let s = Math.fround(0); for (const x of a) s = Math.fround(s + Math.fround(x));
  const ma = dòng(`mảng đ[${n}]: số_thực_32`, a.map((v, i) => `đ[${i}] = ${v.toFixed(2)}`).join("; "), `hàm tổng(d[]: số_thực_32): số_thực_32 {`, `  biến s = số_thực_32(0)`, `  cho i = 0 đến độ_dài(d) - 1 { s = s + d[i] }`, `  trả_về s`, `}`,
    `in("Tổng: ", tổng(đ), ", trung bình: ", tổng(đ) / ${n})`);
  return { de: `Mảng số thực 32 bit ${a.map(v => v.toFixed(2)).join(", ")}. Viết hàm tính tổng, in tổng và trung bình.`, ma,
    ra: ra([`Tổng: ${sốThực32(s)}, trung bình: ${sốThực32(Math.fround(s / n))}`]) };
});

dạng("mang_trong_ham", "mảng", r => {
  const n = r.số(2, 20);
  const ma = dòng(`hàm tổngBìnhPhương(n) {`, `  mảng t[${n}]`, `  cho i = 0 đến n - 1 { t[i] = (i + 1) * (i + 1) }`, `  biến s = 0`, `  cho i = 0 đến n - 1 { s = s + t[i] }`, `  trả_về s`, `}`, `in(tổngBìnhPhương(${n}))`);
  let s = 0; for (let i = 1; i <= n; i++) s += i * i;
  return { de: `Viết hàm khai mảng riêng ${n} ô, ghi bình phương của 1 đến ${n} vào mảng rồi trả về tổng.`, ma, ra: ra([s]) };
});

dạng("thap_ha_noi", "hàm", r => {
  const n = r.số(1, 25);
  const ma = dòng(`hàm sốBước(n) {`, `  nếu (n == 0) { trả_về 0 }`, `  trả_về 2 * sốBước(n - 1) + 1`, `}`, `in("Tháp ${n} đĩa cần ", sốBước(${n}), " bước")`);
  return { de: `Viết hàm đệ quy đếm số bước chuyển tháp Hà Nội ${n} đĩa.`, ma, ra: ra([`Tháp ${n} đĩa cần ${2 ** n - 1} bước`]) };
});

dạng("dem_chia_het", "vòng lặp", r => {
  const a = r.số(1, 500), b = a + r.số(0, 3000), k = r.số(2, 37); let c = 0; for (let i = a; i <= b; i++) if (i % k === 0) c++;
  const ma = dòng(`biến đếm = 0`, `cho i = ${a} đến ${b} {`, `  nếu (i % ${k} == 0) { đếm = đếm + 1 }`, `}`, `in("Có ", đếm, " số chia hết cho ${k}")`);
  return { de: `Đếm các số từ ${a} đến ${b} chia hết cho ${k}.`, ma, ra: ra([`Có ${c} số chia hết cho ${k}`]) };
});

dạng("liet_ke_uoc", "vòng lặp", r => {
  const n = r.số(1, 600), ds = []; for (let d = 1; d <= n; d++) if (n % d === 0) ds.push(d);
  const ma = dòng(`biến n = ${n}`, `biến dãy = ""`, `biến đếm = 0`, `cho d = 1 đến n {`, `  nếu (n % d == 0) {`, `    dãy = dãy + chuỗi_số(d) + " "`, `    đếm = đếm + 1`, `  }`, `}`, `in("Ước của ", n, ": ", dãy)`, `in("Có ", đếm, " ước")`);
  return { de: `Liệt kê các ước của ${n} và đếm số ước.`, ma, ra: ra([`Ước của ${n}: ${ds.map(x => x + " ").join("")}`, `Có ${ds.length} ước`]) };
});

dạng("so_hoan_hao", "hàm", r => {
  const n = r() < 0.4 ? r.chọn([6, 28, 496, 8128]) : r.số(2, 9000); let s = 0; for (let d = 1; d < n; d++) if (n % d === 0) s += d;
  const ma = dòng(`hàm tổngƯớc(n) {`, `  biến s = 0`, `  cho d = 1 đến n - 1 {`, `    nếu (n % d == 0) { s = s + d }`, `  }`, `  trả_về s`, `}`,
    `nếu (tổngƯớc(${n}) == ${n}) { in("${n} là số hoàn hảo") } không_thì { in("${n} không phải số hoàn hảo") }`);
  return { de: `Số hoàn hảo bằng tổng các ước nhỏ hơn nó. Kiểm tra ${n}.`, ma, ra: ra([`${n} ${s === n ? "là số hoàn hảo" : "không phải số hoàn hảo"}`]) };
});

dạng("collatz", "vòng lặp", r => {
  const n = r.số(1, 100000); let x = n, b = 0; while (x !== 1) { x = x % 2 === 0 ? x / 2 : 3 * x + 1; b++; }
  const ma = dòng(`biến x = ${n}`, `biến bước = 0`, `khi (x != 1) {`, `  nếu (x % 2 == 0) { x = x / 2 } không_thì { x = 3 * x + 1 }`, `  bước = bước + 1`, `}`, `in("Từ ${n} về 1 mất ", bước, " bước")`);
  return { de: `Dãy Collatz: chẵn thì chia 2, lẻ thì nhân 3 cộng 1. Đếm số bước để ${n} về 1.`, ma, ra: ra([`Từ ${n} về 1 mất ${b} bước`]) };
});

dạng("tien_lai_kep", "số thực", r => {
  const gốc = r.số(1, 50) * 1000000, lãi = r.chọn([4.5, 5.0, 6.2, 7.0, 8.5]), năm = r.số(1, 10);
  let t = gốc * 1.0; for (let i = 1; i <= năm; i++) t = t * (1.0 + lãi / 100.0);
  const ma = dòng(`biến tiền = ${gốc}.0`, `cho năm = 1 đến ${năm} {`, `  tiền = tiền * (1.0 + ${lãi.toFixed(1)} / 100.0)`, `}`, `in("Sau ${năm} năm: ", làm_tròn(tiền), " đồng")`);
  return { de: `Gửi ${gốc} đồng, lãi kép ${lãi.toFixed(1)}%/năm. In số tiền sau ${năm} năm (làm tròn).`, ma, ra: ra([`Sau ${năm} năm: ${sốThực(tròn(t))} đồng`]) };
});

dạng("nhap_dem_duong_am", "nhập", r => {
  const n = r.số(1, 12), a = r.dãy(n, -50, 50), d = a.filter(x => x > 0).length, â = a.filter(x => x < 0).length;
  const ma = dòng(`biến n = nhập()`, `biến dương = 0`, `biến âm = 0`, `cho i = 1 đến n {`, `  biến x = nhập()`, `  nếu (x > 0) { dương = dương + 1 } không_thì nếu (x < 0) { âm = âm + 1 }`, `}`, `in("Dương: ", dương, ", âm: ", âm, ", bằng 0: ", n - dương - âm)`);
  return { de: `Đọc n rồi n số nguyên, đếm số dương, số âm, số bằng 0.`, ma, nhap: [n, ...a].join(" "), ra: ra([`Dương: ${d}, âm: ${â}, bằng 0: ${n - d - â}`]) };
});

// Dạng giữ riêng: chỉ vào tập kiểm, không vào tập học (đo model có tự ghép kiến thức không)
const GIỮ_RIÊNG = new Set(["so_hoan_hao", "collatz", "thap_ha_noi", "mang_dao", "khoang_cach", "chuoi_day_so", "tien_lai_kep"]);

// ---------- bài sửa lỗi: làm hỏng một bài đúng ----------
// Mỗi cách trả về mã sai (hoặc null nếu bài không hợp). Máy chấm bắt mã sai PHẢI bị trình dịch báo lỗi
// (hoặc lỗi lúc chạy), mã sửa là bài gốc đã chấm đạt.
const TỪ = "[\\p{L}_][\\p{L}\\p{M}\\p{N}_]*";
const HỎNG = {
  sai_ten_bien(ma, r) {
    const tên = [...ma.matchAll(new RegExp(`biến (${TỪ})`, "gu"))].map(m => m[1]); if (!tên.length) return null;
    const t = r.chọn(tên), chỗ = [...ma.matchAll(new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_"])${t}(?![\\p{L}\\p{M}\\p{N}_])`, "gu"))].slice(1); if (!chỗ.length) return null;
    const m = r.chọn(chỗ), sai = t.length > 2 ? t.slice(0, -1) + r.chọn([...CHỮ]) : t + r.chọn([...CHỮ]); if (sai === t) return null;
    return { ma: ma.slice(0, m.index) + sai + ma.slice(m.index + t.length), goiY: `dùng nhầm tên biến "${sai}" thay vì "${t}"` };
  },
  thieu_ngoac(ma, r) {
    const loại = r.chọn(["}", ")"]); const chỗ = [...ma.matchAll(loại === "}" ? /\}/g : /\)/g)]; if (!chỗ.length) return null;
    const m = r.chọn(chỗ); return { ma: ma.slice(0, m.index) + ma.slice(m.index + 1), goiY: `thiếu dấu "${loại}"` };
  },
  sai_tu_khoa(ma, r) {
    const cặp = [["không_thì", "khong_thi"], ["trả_về", "tra_ve"], ["nếu", "neu"], ["khi", "while"], ["đến", "tới"], ["biến", "bien"], ["hàm", "ham"], ["độ_dài", "do_dai"], ["chuỗi_số", "chuoi_so"]]
      .filter(([a]) => new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_"])${a}(?![\\p{L}\\p{M}\\p{N}_])`, "u").test(ma)); if (!cặp.length) return null;
    const [a, b] = r.chọn(cặp), chỗ = [...ma.matchAll(new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_"])${a}(?![\\p{L}\\p{M}\\p{N}_])`, "gu"))], m = r.chọn(chỗ);
    return { ma: ma.slice(0, m.index) + b + ma.slice(m.index + a.length), goiY: `viết sai từ khóa "${a}" thành "${b}"` };
  },
  thieu_khai_bien(ma, r) {
    const chỗ = [...ma.matchAll(/^(\s*)biến /gmu)]; if (!chỗ.length) return null;
    const m = r.chọn(chỗ); return { ma: ma.slice(0, m.index) + m[1] + ma.slice(m.index + m[0].length), goiY: `quên chữ "biến" khi khai biến lần đầu` };
  },
  vuot_mang(ma, r) {
    const chỗ = [...ma.matchAll(/đến (N|độ_dài\((\p{L}+)\)) - 1/gu)]; if (!chỗ.length) return null;
    const m = r.chọn(chỗ); return { ma: ma.slice(0, m.index) + `đến ${m[1]}` + ma.slice(m.index + m[0].length), goiY: `vòng lặp chạy quá chỉ số cuối của mảng (thiếu "- 1")`, lúcChạy: true };
  },
  sai_kieu(ma, r) {
    const chỗ = [...ma.matchAll(/^(\s*biến \p{L}[\p{L}\p{N}_]* = )(-?\d+)$/gmu)]; if (!chỗ.length) return null;
    const m = r.chọn(chỗ); return { ma: ma.slice(0, m.index) + m[1] + `"${m[2]}"` + ma.slice(m.index + m[0].length), goiY: `số bị viết thành chuỗi trong ngoặc kép` };
  },
};

module.exports = { DẠNG, GIỮ_RIÊNG, HỎNG, bộNgẫuNhiên };
