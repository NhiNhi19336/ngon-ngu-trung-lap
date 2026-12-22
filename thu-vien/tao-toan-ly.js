// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Sinh thu-vien/toan-ly.vi.cau: lượng giác, mũ, logarit viết bằng chính ngôn ngữ này (không gọi hàm ngoài).
// Cách tính theo fdlibm (thư viện toán tự do của Sun, cũng là gốc của nhiều thư viện C): rút gọn đối số rồi tính đa thức.
// Hệ số đa thức và các khúc của pi/2, ln 2 viết ở đây một lần, khuôn chép phần rút gọn vào sin, cos, tan; không chép tay.
//   node thu-vien/tao-toan-ly.js     ghi lại toan-ly.vi.cau (bài thử kiểm tệp trong kho y như đầu ra này)

// Số thực viết thường (ngôn ngữ chưa nhận dạng 1e-5), đọc lại ra đúng số thực ban đầu.
function thập(x) {
  if (!Number.isFinite(x)) throw new Error("không viết được " + x);
  const âm = x < 0 || Object.is(x, -0), s = String(Math.abs(x));
  const m = /^(\d)(?:\.(\d+))?e([+-]\d+)$/.exec(s);
  let kq = s;
  if (m) {
    const chữ = m[1] + (m[2] ?? ""), mũ = +m[3];
    kq = mũ < 0 ? "0." + "0".repeat(-mũ - 1) + chữ : chữ + "0".repeat(mũ - chữ.length + 1) + ".0";
  } else if (!kq.includes(".")) kq += ".0";
  if (Number(kq) !== Math.abs(x)) throw new Error("viết sai " + x);
  return (âm ? "-" : "") + kq;
}
const V = x => thập(x);
const đaThức = (z, hệ) => hệ.slice(0, -1).reduceRight((đuôi, c) => `${V(c)} + ${z} * (${đuôi})`, V(hệ.at(-1)));

const PI = Math.PI, NỬA_PI = PI / 2;
// pi/2 chia khúc (mỗi khúc 33 bit, nhân với n < 2^20 không sai số), như __ieee754_rem_pio2 của fdlibm
const P1 = 1.57079632673412561417e+00, P2 = 6.07710050630396597660e-11,
  P2T = 2.02226624879595063154e-21, P3 = 2.02226624871116645580e-21, P3T = 8.47842766036889956997e-32;
const S = [-1.66666666666666324348e-01, 8.33333333332248946124e-03, -1.98412698298579493134e-04,
  2.75573137070700676789e-06, -2.50507602534068634195e-08, 1.58969099521155010221e-10];
const C = [4.16666666666666019037e-02, -1.38888888888741095749e-03, 2.48015872894767294178e-05,
  -2.75573143513906633035e-07, 2.08757232129817482790e-09, -1.13596475577881948265e-11];
const LN2_CAO = 6.93147180369123816490e-01, LN2_THẤP = 1.90821492927058770002e-10;
const P = [1.66666666666666019037e-01, -2.77777777770155933842e-03, 6.61375632143793436117e-05,
  -1.65339022054652515390e-06, 4.13813679705723846039e-08];
const LG = [6.666666666666735130e-01, 3.999999999940941908e-01, 2.857142874366239149e-01, 2.222219843214978396e-01,
  1.818357216161805012e-01, 1.531383769920937332e-01, 1.479819860511658591e-01];
const ATAN_CAO = [4.63647609000806093515e-01, 7.85398163397448278999e-01, 9.82793723247329054082e-01, 1.57079632679489655800e+00];
const ATAN_THẤP = [2.26987774529616870924e-17, 3.06161699786838301793e-17, 1.39033110312309984516e-17, 6.12323399573676603587e-17];
const AT = [3.33333333333329318027e-01, -1.99999999998764832476e-01, 1.42857142725034663711e-01, -1.11111104054623557880e-01,
  9.09088713343650656196e-02, -7.69187620504482999495e-02, 6.66107313738753120669e-02, -5.83357013379057348645e-02,
  4.97687799461593236017e-02, -3.65315727442169155270e-02, 1.62858201153657823623e-02];
const PI_THẤP = 1.2246467991473531772e-16;

// Rút gọn x về y0 + y1 trong [-pi/4, pi/4], x = n*(pi/2) + y0 + y1; m = n chia 4 lấy dư (0..3)
const RÚT_GỌN = `  biến n = làm_tròn(x * ${V(2 / PI)})
  biến r = x - n * ${V(P1)}
  biến t = r
  biến w = n * ${V(P2)}
  r = t - w
  w = n * ${V(P2T)} - ((t - r) - w)
  t = r
  w = n * ${V(P3)}
  r = t - w
  w = n * ${V(P3T)} - ((t - r) - w)
  biến y0 = r - w
  biến y1 = (r - y0) - w
  biến m = n - 4.0 * làm_tròn_xuống(n / 4.0)`;
const ĐẦU_LƯỢNG_GIÁC = `  nếu (x - x != 0.0) { trả_về x - x }`;   // vô cùng hay nan thì ra nan


function tạo() {
  return `// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi\n// SPDX-License-Identifier: Apache-2.0\n// Thư viện toán lý, SINH TỰ ĐỘNG bởi thu-vien/tao-toan-ly.js (sửa khuôn trong đó rồi chạy lại, đừng sửa tay tệp này).
// Dùng kèm bài của bạn:  node chay.js bai.vi.cau --kem thu-vien/toan-ly.vi.cau
// Lượng giác, mũ, logarit viết bằng chính ngôn ngữ này, theo cách tính của fdlibm (rút gọn đối số rồi tính đa thức).
// Mọi hàm nhận và trả số thực, góc tính bằng radian. Sai số so với thư viện C chuẩn: vài đơn vị ở chữ số cuối
// (bài thử kiểm từng hàm). sin, cos, tan chính xác khi |x| không quá khoảng 1,6 triệu; lớn hơn thì kém dần.

// Số pi và số e
hằng SỐ_PI = ${V(PI)}
hằng SỐ_E = ${V(Math.E)}

// Đổi độ sang radian và ngược lại
hàm độSangRadian(độ: số_thực): số_thực {
  trả_về độ * ${V(PI / 180)}
}

hàm radianSangĐộ(rad: số_thực): số_thực {
  trả_về rad * ${V(180 / PI)}
}

// Phần lõi của sin, cos trên [-pi/4, pi/4]; y là phần lẻ còn lại sau khi rút gọn (fdlibm __kernel_sin, __kernel_cos)
hàm lõiSin(x: số_thực, y: số_thực): số_thực {
  nếu (giá_trị_tuyệt_đối(x) < ${V(2 ** -27)}) { trả_về x }
  biến z = x * x
  biến v = z * x
  biến r = ${đaThức("z", S.slice(1))}
  trả_về x - ((z * (0.5 * y - v * r) - y) - v * ${V(S[0])})
}

hàm lõiCos(x: số_thực, y: số_thực): số_thực {
  nếu (giá_trị_tuyệt_đối(x) < ${V(2 ** -27)}) { trả_về 1.0 }
  biến z = x * x
  biến w = z * z
  biến r = z * (${đaThức("z", C.slice(0, 3))}) + w * w * (${đaThức("z", C.slice(3))})
  biến nửa = 0.5 * z
  w = 1.0 - nửa
  trả_về w + (((1.0 - w) - nửa) + (z * r - x * y))
}

// sin(x), x tính bằng radian
hàm sin(x: số_thực): số_thực {
  nếu (giá_trị_tuyệt_đối(x) <= ${V(PI / 4)}) { trả_về lõiSin(x, 0.0) }
${ĐẦU_LƯỢNG_GIÁC}
${RÚT_GỌN}
  nếu (m == 0.0) { trả_về lõiSin(y0, y1) }
  nếu (m == 1.0) { trả_về lõiCos(y0, y1) }
  nếu (m == 2.0) { trả_về -lõiSin(y0, y1) }
  trả_về -lõiCos(y0, y1)
}

// cos(x), x tính bằng radian
hàm cos(x: số_thực): số_thực {
  nếu (giá_trị_tuyệt_đối(x) <= ${V(PI / 4)}) { trả_về lõiCos(x, 0.0) }
${ĐẦU_LƯỢNG_GIÁC}
${RÚT_GỌN}
  nếu (m == 0.0) { trả_về lõiCos(y0, y1) }
  nếu (m == 1.0) { trả_về -lõiSin(y0, y1) }
  nếu (m == 2.0) { trả_về -lõiCos(y0, y1) }
  trả_về lõiSin(y0, y1)
}

// tan(x) = sin(x) / cos(x), x tính bằng radian
hàm tan(x: số_thực): số_thực {
  nếu (giá_trị_tuyệt_đối(x) <= ${V(PI / 4)}) {
    nếu (giá_trị_tuyệt_đối(x) < ${V(2 ** -27)}) { trả_về x }
    trả_về lõiSin(x, 0.0) / lõiCos(x, 0.0)
  }
${ĐẦU_LƯỢNG_GIÁC}
${RÚT_GỌN}
  nếu (m == 0.0 hoặc m == 2.0) { trả_về lõiSin(y0, y1) / lõiCos(y0, y1) }
  trả_về -lõiCos(y0, y1) / lõiSin(y0, y1)
}

// 2 mũ k (k số nguyên), không tràn giữa chừng: k quá 1023 thì vô cùng, dưới -1074 thì 0
hàm lũyThừaHai(k): số_thực {
  nếu (k > 1023) { trả_về lũy_thừa(2.0, 1023) * lũy_thừa(2.0, k - 1023) }
  nếu (k >= 0) { trả_về lũy_thừa(2.0, k) }
  nếu (k < -1074) { trả_về 0.0 }
  trả_về lũy_thừa(0.5, -k)
}

// e mũ x (fdlibm __ieee754_exp)
hàm eMũ(x: số_thực): số_thực {
  nếu (x != x) { trả_về x }
  nếu (x > ${V(709.782712893383973096)}) { trả_về 1.0 / 0.0 }
  nếu (x < ${V(-745.13321910194110842)}) { trả_về 0.0 }
  nếu (giá_trị_tuyệt_đối(x) < ${V(2 ** -28)}) { trả_về 1.0 + x }
  biến kt = làm_tròn(x * ${V(Math.LOG2E)})
  biến cao = x - kt * ${V(LN2_CAO)}
  biến thấp = kt * ${V(LN2_THẤP)}
  biến r = cao - thấp
  biến t = r * r
  biến c = r - t * (${đaThức("t", P)})
  biến y = 1.0 - ((thấp - (r * c) / (2.0 - c)) - cao)
  biến k = phần_nguyên(kt)
  nếu (k > 1023) { trả_về y * 2.0 * lũyThừaHai(k - 1) }
  nếu (k < -1021) { trả_về y * lũyThừaHai(k + 1000) * lũyThừaHai(-1000) }
  trả_về y * lũyThừaHai(k)
}

// Logarit tự nhiên ln(x) (fdlibm __ieee754_log): x âm ra nan, 0 ra âm vô cùng
hàm ln(x: số_thực): số_thực {
  nếu (x != x) { trả_về x }
  nếu (x < 0.0) { trả_về 0.0 / 0.0 }
  nếu (x == 0.0) { trả_về -1.0 / 0.0 }
  nếu (x == 1.0 / 0.0) { trả_về x }
  biến k = 0
  nếu (x < ${V(2 ** -1022)}) { x = x * ${V(2 ** 54)}; k = -54 }
${[512, 256, 128, 64, 32, 16, 8, 4, 2, 1].map(s => `  nếu (x >= ${V(2 ** s)}) { x = x * ${V(2 ** -s)}; k = k + ${s} }`).join("\n")}
${[512, 256, 128, 64, 32, 16, 8, 4, 2, 1].map(s => `  nếu (x < ${V(2 ** -s)}) { x = x * ${V(2 ** s)}; k = k - ${s} }`).join("\n")}
  nếu (x > ${V(Math.SQRT2)}) { x = x * 0.5; k = k + 1 }
  nếu (x < ${V(Math.SQRT1_2)}) { x = x * 2.0; k = k - 1 }
  biến f = x - 1.0
  biến s = f / (2.0 + f)
  biến z = s * s
  biến w = z * z
  biến t1 = w * (${đaThức("w", [LG[1], LG[3], LG[5]])})
  biến t2 = z * (${đaThức("w", [LG[0], LG[2], LG[4], LG[6]])})
  biến nửaBP = 0.5 * f * f
  biến dk = k * 1.0
  trả_về dk * ${V(LN2_CAO)} - ((nửaBP - (s * (nửaBP + t2 + t1) + dk * ${V(LN2_THẤP)})) - f)
}

// Logarit cơ số 10 (lg trong sách giáo khoa); lũy thừa đúng của 10 (từ 10 mũ -22 tới 10 mũ 22) ra số nguyên đúng
hàm lg(x: số_thực): số_thực {
  biến z = ln(x) * ${V(Math.LOG10E)}
  biến n = làm_tròn(z)
  nếu (giá_trị_tuyệt_đối(z - n) < 0.000000001 và giá_trị_tuyệt_đối(n) <= 22.0) {
    biến p = lũy_thừa(10.0, phần_nguyên(giá_trị_tuyệt_đối(n)))
    nếu (n >= 0.0 và x == p) { trả_về n }
    nếu (n < 0.0 và x == 1.0 / p) { trả_về n }
  }
  trả_về z
}

// Logarit cơ số 2; lũy thừa đúng của 2 ra số nguyên đúng
hàm log2(x: số_thực): số_thực {
  biến z = ln(x) * ${V(Math.LOG2E)}
  biến n = làm_tròn(z)
  nếu (giá_trị_tuyệt_đối(z - n) < 0.000000001 và giá_trị_tuyệt_đối(n) <= 1074.0) {
    nếu (x == lũyThừaHai(phần_nguyên(n))) { trả_về n }
  }
  trả_về z
}

// Logarit cơ số a của x
hàm logCơSố(a: số_thực, x: số_thực): số_thực {
  trả_về ln(x) / ln(a)
}

// a mũ x với x thực. a âm chỉ nhận x nguyên. Kết quả rất lớn hay rất nhỏ thì sai số tương đối lớn dần, tới khoảng 3e-14
hàm lũyThừaThực(a: số_thực, x: số_thực): số_thực {
  nếu (x == 0.0) { trả_về 1.0 }
  nếu (a != a hoặc x != x) { trả_về a + x }
  biến nguyên = x - x == 0.0 và x == làm_tròn_xuống(x)
  nếu (x == 0.5 và a > 0.0 và a - a == 0.0) { trả_về căn_bậc_hai(a) }
  nếu (nguyên và giá_trị_tuyệt_đối(x) <= 64.0) { trả_về lũy_thừa(a, phần_nguyên(x)) }
  nếu (a < 0.0) {
    nếu (không nguyên) { trả_về 0.0 / 0.0 }
    biến kq = lũyThừaThực(-a, x)
    nếu (x - 2.0 * làm_tròn_xuống(x / 2.0) != 0.0) { trả_về -kq }
    trả_về kq
  }
  nếu (a == 0.0) {
    nếu (x > 0.0) { trả_về 0.0 }
    trả_về 1.0 / 0.0
  }
  trả_về eMũ(x * ln(a))
}

// Căn bậc ba, nhận cả số âm: cănBậcBa(-8.0) = -2.0
hàm cănBậcBa(x: số_thực): số_thực {
  nếu (x == 0.0 hoặc x - x != 0.0) { trả_về x + x }
  biến a = giá_trị_tuyệt_đối(x)
  biến r = lũyThừaThực(a, ${V(1 / 3)})
  r = r - (r * r * r - a) / (3.0 * r * r)
  nếu (x < 0.0) { trả_về -r }
  trả_về r
}

// arctan(x), ra trong [-pi/2, pi/2] (fdlibm atan)
hàm arctan(x: số_thực): số_thực {
  nếu (x != x) { trả_về x }
  biến a = giá_trị_tuyệt_đối(x)
  nếu (a >= ${V(2 ** 66)}) {
    nếu (x > 0.0) { trả_về ${V(ATAN_CAO[3])} + ${V(ATAN_THẤP[3])} }
    trả_về -${V(ATAN_CAO[3])} - ${V(ATAN_THẤP[3])}
  }
  nếu (a < ${V(2 ** -27)}) { trả_về x }
  biến cao = 0.0
  biến thấp = 0.0
  biến khúc = 1
  nếu (a < 0.4375) { khúc = 0 }
  không_thì nếu (a < 0.6875) { cao = ${V(ATAN_CAO[0])}; thấp = ${V(ATAN_THẤP[0])}; a = (2.0 * a - 1.0) / (2.0 + a) }
  không_thì nếu (a < 1.1875) { cao = ${V(ATAN_CAO[1])}; thấp = ${V(ATAN_THẤP[1])}; a = (a - 1.0) / (a + 1.0) }
  không_thì nếu (a < 2.4375) { cao = ${V(ATAN_CAO[2])}; thấp = ${V(ATAN_THẤP[2])}; a = (a - 1.5) / (1.0 + 1.5 * a) }
  không_thì { cao = ${V(ATAN_CAO[3])}; thấp = ${V(ATAN_THẤP[3])}; a = -1.0 / a }
  biến z = a * a
  biến w = z * z
  biến s1 = z * (${đaThức("w", AT.filter((_, i) => i % 2 == 0))})
  biến s2 = w * (${đaThức("w", AT.filter((_, i) => i % 2 == 1))})
  nếu (khúc == 0) { trả_về x - x * (s1 + s2) }
  biến kq = cao - ((a * (s1 + s2) - thấp) - a)
  nếu (x < 0.0) { trả_về -kq }
  trả_về kq
}

// Góc của điểm (x, y) so với trục hoành, ra trong [-pi, pi] (chú ý: tung độ y viết trước, như atan2 của C)
hàm arctan2(y: số_thực, x: số_thực): số_thực {
  nếu (x != x hoặc y != y) { trả_về x + y }
  biến vc = 1.0 / 0.0
  nếu (y == 0.0) {
    nếu (x > 0.0 hoặc (x == 0.0 và 1.0 / x > 0.0)) { trả_về y }
    nếu (1.0 / y > 0.0) { trả_về ${V(PI)} }
    trả_về -${V(PI)}
  }
  nếu (x == 0.0) {
    nếu (y > 0.0) { trả_về ${V(NỬA_PI)} }
    trả_về -${V(NỬA_PI)}
  }
  nếu (giá_trị_tuyệt_đối(x) == vc) {
    biến g = 0.0
    nếu (giá_trị_tuyệt_đối(y) == vc) {
      g = ${V(PI / 4)}
      nếu (x < 0.0) { g = ${V(3 * PI / 4)} }
    } không_thì nếu (x < 0.0) { g = ${V(PI)} }
    nếu (y < 0.0) { trả_về -g }
    trả_về g
  }
  nếu (giá_trị_tuyệt_đối(y) == vc) {
    nếu (y > 0.0) { trả_về ${V(NỬA_PI)} }
    trả_về -${V(NỬA_PI)}
  }
  biến z = arctan(giá_trị_tuyệt_đối(y / x))
  nếu (x > 0.0) {
    nếu (y < 0.0) { trả_về -z }
    trả_về z
  }
  nếu (y > 0.0) { trả_về ${V(PI)} - (z - ${V(PI_THẤP)}) }
  trả_về (z - ${V(PI_THẤP)}) - ${V(PI)}
}

// arcsin(x), ra trong [-pi/2, pi/2]; |x| > 1 ra nan
hàm arcsin(x: số_thực): số_thực {
  trả_về arctan2(x, căn_bậc_hai((1.0 - x) * (1.0 + x)))
}

// arccos(x), ra trong [0, pi]; |x| > 1 ra nan
hàm arccos(x: số_thực): số_thực {
  trả_về arctan2(căn_bậc_hai((1.0 - x) * (1.0 + x)), x)
}
`;
}

// Tên một chữ cái dễ trùng tên mảng của bài (mảng a, b, x...), mà biến, tham số không được trùng tên mảng.
// Nên khuôn viết tên ngắn cho dễ đọc, rồi đổi sang tên tiếng Việt dài ở đây, riêng từng hàm.
const TÊN_CHUNG = { n: "bội", r: "dư", t: "tạm", w: "bù", z: "bìnhPhương", v: "lậpPhương", m: "phầnTư", y0: "đầu", y1: "đuôi",
  c: "hiệuChỉnh", s: "tỉSố", f: "lệch", k: "mũHai", kt: "mũHaiThực", dk: "mũHaiThực", p: "lũyThừaMười", g: "gócKq",
  s1: "tổngChẵn", s2: "tổngLẻ", t1: "tổngChẵn", t2: "tổngLẻ", kq: "kếtQuả", vc: "vôCùng", x: "giáTrị" };
const TÊN_RIÊNG = { sin: { x: "góc" }, cos: { x: "góc" }, tan: { x: "góc" }, lõiSin: { x: "gócNhỏ", y: "phầnLẻ" },
  lõiCos: { x: "gócNhỏ", y: "phầnLẻ" }, eMũ: { x: "sốMũ", y: "kếtQuả" }, logCơSố: { a: "cơSố" }, lũyThừaThực: { a: "cơSố", x: "sốMũ" },
  lũyThừaHai: { k: "sốMũ" }, arctan2: { y: "tung", x: "hoành" }, arctan: { a: "trịTuyệtĐối" }, cănBậcBa: { a: "trịTuyệtĐối", r: "nghiệm" } };
function đổiTên(mã) {
  let bảng = TÊN_CHUNG;
  return mã.split("\n").map(dòng => {
    const h = /^hàm (\S+?)\(/.exec(dòng);
    if (h) bảng = { ...TÊN_CHUNG, ...TÊN_RIÊNG[h[1]] };
    if (dòng.startsWith("//") || dòng.startsWith("hằng")) return dòng;
    return dòng.replace(/(?<![\p{L}\p{N}_.])[\p{L}][\p{L}\p{N}_]*(?![\p{L}\p{N}_])/gu, t => bảng[t] ?? t);
  }).join("\n");
}

module.exports = { tạo: () => đổiTên(tạo()), thập };
if (require.main === module) require("fs").writeFileSync(require("path").join(__dirname, "toan-ly.vi.cau"), module.exports.tạo());
