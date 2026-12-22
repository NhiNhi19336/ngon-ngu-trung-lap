// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Rà soát mã máy bằng phép thử ngẫu nhiên (cùng một hạt giống nên lần nào cũng ra như nhau).
// So kết quả của mã máy với một bản tính lại bằng JavaScript theo đúng phép tính số nguyên 32 bit.
// Chạy:  node thu-ngau-nhien.js        (in số phép thử và số hỏng; có hỏng thì thoát với mã 1)
const fs = require("fs"), path = require("path");
const G = require("./ghep.js"), C = require("./cau.js");

let hỏng = 0, đếm = 0, bẫyKhớp = 0;
const báo = (...a) => { hỏng++; if (hỏng <= 10) console.log("HỎNG:", ...a); };
let hạt = 12345;                                         // bộ sinh số giả ngẫu nhiên có hạt giống cố định
const r = () => (hạt = (Math.imul(hạt, 1103515245) + 12345) >>> 0) / 4294967296;
const ri = (a, b) => a + Math.floor(r() * (b - a + 1));
const vi = G.nạpGói("vi");
const gói = Object.fromEntries(G.góiCóSẵn().map(g => [g, G.nạpGói(g)]));

// 1. LEB128: so với một cách tính độc lập bằng BigInt, rồi để chính WebAssembly đọc lại
const ulebMẫu = v => { let x = BigInt(v), o = []; do { let b = Number(x & 0x7fn); x >>= 7n; if (x) b |= 0x80; o.push(b); } while (x); return o; };
const slebMẫu = v => { let x = BigInt(v), o = []; for (;;) { let b = Number(x & 0x7fn); x >>= 7n;
  const xong = (x === 0n && !(b & 0x40)) || (x === -1n && (b & 0x40)); if (!xong) b |= 0x80; o.push(b); if (xong) return o; } };
const biên = [0, 1, -1, 63, 64, -64, -65, 127, 128, -128, -129, 8191, 8192, -8192, -8193, 1048575, 1048576,
  268435455, 268435456, -268435456, -268435457, 2147483647, -2147483648];
const sốThử = [...biên, ...Array.from({ length: 5000 }, () => (r() * 2 ** 32) | 0)];
for (const v of sốThử) {
  đếm++;
  const a = [...G.sleb(v)];
  if (a.join() !== slebMẫu(v).join()) báo("sleb", v);
  if (G.đọcSleb(a, 0)[0] !== v) báo("đọcSleb", v);
  if (v >= 0 && [...G.uleb(v)].join() !== ulebMẫu(v).join()) báo("uleb", v);
}
for (const v of [4294967295, 2147483648]) if ([...G.uleb(v)].join() !== ulebMẫu(v).join()) báo("uleb", v);
for (const v of sốThử.slice(0, 1000)) { đếm++; const kq = G.chạy(G.ghép(`hàm f 0\n  nạp ${v}\n  hết`, vi)).f(); if (kq !== v) báo("nạp", v, kq); }

// 2. Biểu thức ngẫu nhiên: thứ tự ưu tiên, dấu trừ, so sánh, nếu dùng như giá trị, bẫy chia 0 và tràn
const I = x => x | 0, BẪY = Symbol("bẫy");
const tính = {
  "+": (a, b) => I(a + b), "-": (a, b) => I(a - b), "*": (a, b) => Math.imul(a, b),
  "/": (a, b) => b === 0 || (a === -2147483648 && b === -1) ? BẪY : I(a / b),
  "%": (a, b) => b === 0 ? BẪY : a === -2147483648 && b === -1 ? 0 : I(a % b),
  "==": (a, b) => +(a === b), "!=": (a, b) => +(a !== b), "<": (a, b) => +(a < b), ">": (a, b) => +(a > b),
  "<=": (a, b) => +(a <= b), ">=": (a, b) => +(a >= b),
};
const sốNN = () => [0, 1, -1, 2, 7, -3, 2147483647, -2147483648, ri(-1000, 1000), ri(-2147483648, 2147483647)][ri(0, 9)];
function cây(sâu, logic = false, toán = false) {      // logic: có cả và, hoặc, không (mục 5); toán: có cả hàm toán (mục 6)
  const k = sâu <= 0 ? ri(0, 1) : ri(0, toán ? 11 : logic ? 8 : 5);
  if (k === 0) { const n = sốNN(); return { t: n < 0 ? `(${n})` : `${n}`, f: () => n }; }
  if (k === 1) { const v = "abc"[ri(0, 2)]; return { t: v, f: e => e[v] }; }
  if (k === 2) { const x = cây(sâu - 1, logic, toán); return { t: `-(${x.t})`, f: e => { const a = x.f(e); return a === BẪY ? BẪY : I(-a); } }; }
  if (k === 3) { const c = cây(sâu - 1, logic, toán), x = cây(sâu - 1, logic, toán), y = cây(sâu - 1, logic, toán);
    return { t: `nếu (${c.t}) { ${x.t} } không_thì { ${y.t} }`, f: e => { const q = c.f(e); return q === BẪY ? BẪY : q ? x.f(e) : y.f(e); } }; }
  if (k === 6 || k === 7) {                               // vế sau chỉ tính khi cần: bẫy ở vế bị bỏ thì không bẫy
    const và = k === 6, x = cây(sâu - 1, logic, toán), y = cây(sâu - 1, logic, toán);
    return { t: `(${x.t} ${và ? "và" : "hoặc"} ${y.t})`, f: e => { const a = x.f(e); if (a === BẪY) return BẪY;
      if (và ? !a : a) return và ? 0 : 1; const b = y.f(e); return b === BẪY ? BẪY : +!!b; } };
  }
  if (k === 8) { const x = cây(sâu - 1, logic, toán); return { t: `(không ${x.t})`, f: e => { const a = x.f(e); return a === BẪY ? BẪY : +!a; } }; }
  if (k === 9) { const x = cây(sâu - 1, logic, toán); return { t: `giá_trị_tuyệt_đối(${x.t})`, f: e => { const a = x.f(e); return a === BẪY ? BẪY : I(Math.abs(a)); } }; }
  if (k === 10 || k === 11) {                             // mọi đối đều được tính, từ trái sang phải
    const ds = Array.from({ length: ri(2, 3) }, () => cây(sâu - 1, logic, toán)), hàm = k === 10 ? Math.min : Math.max;
    return { t: `${k === 10 ? "nhỏ_nhất" : "lớn_nhất"}(${ds.map(x => x.t).join(", ")})`,
      f: e => { const v = []; for (const x of ds) { const a = x.f(e); if (a === BẪY) return BẪY; v.push(a); } return hàm(...v); } };
  }
  const ds = Object.keys(tính), op = ds[ri(0, ds.length - 1)], x = cây(sâu - 1, logic, toán), y = cây(sâu - 1, logic, toán);
  return { t: `(${x.t} ${op} ${y.t})`, f: e => { const a = x.f(e); if (a === BẪY) return BẪY; const b = y.f(e); return b === BẪY ? BẪY : tính[op](a, b); } };
}
function phẳng() {                                       // không ngoặc: * / % phải làm trước + -
  const n = ri(2, 6), bến = [], dấu = [];
  for (let k = 0; k < n; k++) bến.push("abc"[ri(0, 2)]);
  for (let k = 1; k < n; k++) dấu.push("+-*/%"[ri(0, 4)]);
  const t = bến.map((v, k) => (k ? ` ${dấu[k - 1]} ` : "") + v).join("");
  const f = e => { const ds = [e[bến[0]]], cộngTrừ = [];
    for (let k = 1; k < n; k++) { const o = dấu[k - 1], v = e[bến[k]];
      if ("*/%".includes(o)) { const q = tính[o](ds.pop(), v); if (q === BẪY) return BẪY; ds.push(q); } else { cộngTrừ.push(o); ds.push(v); } }
    let kq = ds[0]; cộngTrừ.forEach((o, k) => { kq = tính[o](kq, ds[k + 1]); }); return kq; };
  return { t, f };
}
const đổiCâu = (câu, g) => { let s = câu;
  for (const [l, m] of [[0, 1], [0, 2], [1, [4, 127]], [1, 5], [1, 15], [2, 1], [2, 6], [2, 7], [2, 8], [1, 159], [2, 9], [2, 10], [2, 11], [2, 5], [2, 2], [2, 4], [2, 12], [2, 13], [1, 12], [1, 155], [1, 156], [2, 14], [2, 15], [1, [4, 124]], [2, 16]])  // từ dài trước: làm_tròn_lên trước làm_tròn
    s = s.split(G.từCủa(vi, l, m)).join(G.từCủa(gói[g], l, m));
  return s; };
function kiểm(câu, mẫu, sinhĐối, lần, tên = "f") {
  let byte;
  try { byte = C.biênDịch(câu, vi).byte; } catch (e) { return báo("không biên dịch được", câu, e.message); }
  if (!WebAssembly.validate(byte)) return báo("mã máy không hợp lệ", câu);
  if (r() < 0.1) for (const g of [...Object.keys(gói), "@"]) {   // một phần mười số bài: thử đủ 13 tiếng và @
    const gg = g === "@" ? {} : gói[g];
    if (g !== "@" && !G.giống(C.biênDịch(đổiCâu(câu, g), gg).byte, byte)) báo("khác byte ở gói", g, câu);
    if (!G.giống(G.ghép(G.đọcNgược(byte, gg), gg), byte)) báo("đọc ngược rồi ghép lại không khớp ở", g, câu);
  }
  const f = G.chạy(byte)[tên];
  for (let q = 0; q < lần; q++) {
    đếm++;
    const đối = sinhĐối(), mong = mẫu(...đối);
    let được; try { được = f(...đối); } catch { được = BẪY; }
    if (mong === BẪY && được === BẪY) bẫyKhớp++;
    else if (được !== mong) báo(câu.replace(/\s+/g, " "), JSON.stringify(đối), "mong", String(mong), "được", String(được));
  }
}
for (let k = 0; k < 600; k++) {
  const x = k % 3 === 0 ? phẳng() : cây(ri(1, 4));
  kiểm(`hàm f(a, b, c) {\n  trả_về ${x.t}\n}`, (a, b, c) => x.f({ a, b, c }), () => [sốNN(), sốNN(), sốNN()], 6);
}

// 3. Câu lệnh ngẫu nhiên: biến trong khối, nếu / không_thì, vòng khi, gán
function lệnhNN(sâu) {
  const k = sâu <= 0 ? ri(0, 1) : ri(0, 3);
  const bt = () => { const x = cây(1); return x.t.includes("/") || x.t.includes("%") ? { t: "a", f: e => e.a } : x; };
  if (k === 0) { const x = bt(), op = "+-*"[ri(0, 2)]; return { t: `s = s ${op} ${x.t}`, f: e => { e.s = tính[op](e.s, x.f(e)); } }; }
  if (k === 1) { const x = bt(); return { t: `b = ${x.t}`, f: e => { e.b = x.f(e); } }; }
  if (k === 2) {                                          // cùng tên t ở cả hai nhánh: mỗi nhánh một khối riêng
    const c = bt(), x = bt(), y = bt(), trong = lệnhNN(sâu - 1);
    return { t: `nếu (${c.t}) { biến t = ${x.t}; s = s + t; ${trong.t} } không_thì { biến t = ${y.t}; s = s - t }`,
      f: e => { if (c.f(e)) { e.s = tính["+"](e.s, x.f(e)); trong.f(e); } else e.s = tính["-"](e.s, y.f(e)); } };
  }
  const n = ri(0, 4), trong = lệnhNN(sâu - 1);
  return { t: `nếu (1) { biến j = 0; khi (j < ${n}) { ${trong.t}; j = j + 1 } }`, f: e => { for (let j = 0; j < n; j++) trong.f(e); } };
}
for (let k = 0; k < 300; k++) {
  const ds = Array.from({ length: ri(1, 4) }, () => lệnhNN(ri(0, 3)));
  const thân = ds.map(l => l.t).join("\n  ");
  kiểm(`hàm f(a, b, c) {\n  biến s = c\n  ${thân}\n  trả_về s + b\n}`,
    (a, b, c) => { const e = { a, b, c, s: c }; ds.forEach(l => l.f(e)); return I(e.s + e.b); }, () => [sốNN(), sốNN(), sốNN()], 4);
}

// 4. Bài mẫu của mọi tiếng: so với bản tính tay trên nhiều đầu vào (cả khi tràn số 32 bit)
const giaiThừa = n => { let kq = 1; while (n > 1) { kq = Math.imul(kq, n); n--; } return kq; };
const fib = n => { let a = 0, b = 1; for (let i = 0; i < n; i++) [a, b] = [b, I(a + b)]; return a; };
const thưMục = path.join(__dirname, "vi-du");
for (const tệp of fs.readdirSync(thưMục).filter(t => t.startsWith("giai-thua-fib.") && t.endsWith(".cau"))) {
  const g = tệp.split(".")[1], câu = fs.readFileSync(path.join(thưMục, tệp), "utf8");
  const xuất = G.chạy(C.biênDịch(câu, gói[g]).byte), tên = Object.keys(xuất);
  if (tên.length !== 3) { báo(tệp, "cần 3 hàm, có", tên.length); continue; }
  const [gt, fb, ln] = tên.map(t => xuất[t]);
  for (let n = -3; n <= 40; n++) { đếm += 2; if (gt(n) !== giaiThừa(n)) báo(tệp, "giai thừa", n); if (fb(n) !== fib(n)) báo(tệp, "fib", n); }
  for (let q = 0; q < 50; q++) { đếm++; const x = sốNN(), y = sốNN(); if (ln(x, y) !== Math.max(x, y)) báo(tệp, "lớn nhất", x, y); }
}

// 5. Logic ngẫu nhiên: và, hoặc, không lồng với phép tính, so sánh, nếu dùng như giá trị; vế bị bỏ có chia 0 cũng không bẫy
for (let k = 0; k < 400; k++) {
  const x = cây(ri(1, 4), true);
  kiểm(`hàm f(a, b, c) {\n  trả_về ${x.t}\n}`, (a, b, c) => x.f({ a, b, c }), () => [sốNN(), sốNN(), sốNN()], 6);
}

// 6. Hàm toán số nguyên: giá_trị_tuyệt_đối, nhỏ_nhất, lớn_nhất lồng nhau, lồng với logic và phép tính
for (let k = 0; k < 400; k++) {
  const x = cây(ri(1, 4), true, true);
  kiểm(`hàm f(a, b, c) {\n  trả_về ${x.t}\n}`, (a, b, c) => x.f({ a, b, c }), () => [sốNN(), sốNN(), sốNN()], 6);
}

// 7. Hàm toán số thực: căn_bậc_hai, giá_trị_tuyệt_đối, nhỏ_nhất, lớn_nhất trộn số nguyên viết sẵn; so từng bit với Math
//    (Object.is: -0.0 khác 0.0, nan bằng nan). Hai số nguyên với nhau thì tính như số nguyên (7 / 2 = 3).
const sốThựcNN = () => [0.0, -0.0, 1.5, -2.25, 4.0, 0.1, 1000000.5, -3.0][ri(0, 7)];
function câyThực(sâu) {
  const k = sâu <= 0 ? ri(0, 2) : ri(0, 7);
  if (k === 0) { const v = sốThựcNN(), t = (Object.is(v, -0) ? "-0" : String(v)) + (Number.isInteger(v) ? ".0" : ""); return { t: v < 0 || Object.is(v, -0) ? `(${t})` : t, f: () => v, thực: true }; }
  if (k === 1) { const n = [0, 1, 2, 3, -4, 7][ri(0, 5)]; return { t: n < 0 ? `(${n})` : `${n}`, f: () => n, thực: false }; }
  if (k === 2) { const v = "abc"[ri(0, 2)]; return { t: v, f: e => e[v], thực: true }; }
  if (k === 3) { const x = câyThực(sâu - 1); return { t: `-(${x.t})`, f: e => { const a = x.f(e); return a === BẪY ? BẪY : x.thực ? -a : I(-a); }, thực: x.thực }; }
  if (k === 4) { const x = câyThực(sâu - 1); return { t: `căn_bậc_hai(${x.t})`, f: e => { const a = x.f(e); return a === BẪY ? BẪY : Math.sqrt(a); }, thực: true }; }
  if (k === 5) { const x = câyThực(sâu - 1); return { t: `giá_trị_tuyệt_đối(${x.t})`, f: e => { const a = x.f(e); return a === BẪY ? BẪY : x.thực ? Math.abs(a) : I(Math.abs(a)); }, thực: x.thực }; }
  if (k === 6) {
    const ds = Array.from({ length: ri(2, 3) }, () => câyThực(sâu - 1)), nhỏ = r() < 0.5;
    return { t: `${nhỏ ? "nhỏ_nhất" : "lớn_nhất"}(${ds.map(x => x.t).join(", ")})`, thực: ds.some(x => x.thực),
      f: e => { const v = []; for (const x of ds) { const a = x.f(e); if (a === BẪY) return BẪY; v.push(a); } return nhỏ ? Math.min(...v) : Math.max(...v); } };
  }
  const op = "+-*/"[ri(0, 3)], x = câyThực(sâu - 1), y = câyThực(sâu - 1), thực = x.thực || y.thực;
  const phép = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => a / b }[op];
  return { t: `(${x.t} ${op} ${y.t})`, thực, f: e => { const a = x.f(e); if (a === BẪY) return BẪY; const b = y.f(e); return b === BẪY ? BẪY : thực ? phép(a, b) : tính[op](a, b); } };
}
for (let k = 0; k < 400; k++) {
  const x = câyThực(ri(1, 4)), câu = `hàm f(a: số_thực, b: số_thực, c: số_thực): số_thực {\n  trả_về ${x.t}\n}`;
  let byte; try { byte = C.biênDịch(câu, vi).byte; } catch (e) { báo("không biên dịch được", câu, e.message); continue; }
  if (r() < 0.1) for (const g of Object.keys(gói)) if (!G.giống(C.biênDịch(đổiCâu(câu, g), gói[g]).byte, byte)) báo("khác byte ở gói", g, câu);
  const f = G.chạy(byte).f;
  for (let q = 0; q < 6; q++) {
    đếm++;
    const đối = [sốThựcNN(), sốThựcNN(), (r() - 0.5) * 2 ** ri(0, 40)], mong = x.f({ a: đối[0], b: đối[1], c: đối[2] });
    let được; try { được = f(...đối); } catch { được = BẪY; }
    if (mong === BẪY && được === BẪY) bẫyKhớp++;
    else if (!Object.is(được, mong)) báo(câu.replace(/\s+/g, " "), JSON.stringify(đối), "mong", String(mong), "được", String(được));
  }
}

// 8. Mảng số thực ngẫu nhiên: mảng số nguyên và số thực khai xen kẽ, gán phần tử, đưa mảng vào hàm (cả hai tham số là
//    cùng một mảng), đối chiếu với bản tính lại bằng Float64Array / Int32Array. Đưa nhầm số thứ tự thì sai mảng, lệch kết quả.
const chữThực = v => { const t = (Object.is(v, -0) ? "-0" : String(v)) + (Number.isInteger(v) ? ".0" : ""); return v < 0 || Object.is(v, -0) ? `(${t})` : t; };
const HÀM_MẢNG = "hàm nhân(d[]: số_thực, k: số_thực) { biến i = 0\n  khi (i < độ_dài(d)) { d[i] = d[i] * k; i = i + 1 } }\n" +
  "hàm cộngVào(a[]: số_thực, b[]: số_thực) { biến i = 0\n  khi (i < độ_dài(a) và i < độ_dài(b)) { a[i] = a[i] + b[i]; i = i + 1 } }\n" +
  "hàm tổng(d[]: số_thực): số_thực { biến t = 0.0\n  biến i = 0\n  khi (i < độ_dài(d)) { t = t + d[i]; i = i + 1 }\n  trả_về t }\n" +
  "hàm đếm(d[]) { trả_về độ_dài(d) + d[0] }\n";
for (let k = 0; k < 300; k++) {
  const thực = Array.from({ length: ri(1, 3) }, (_, j) => ({ tên: `r${j}`, ô: new Float64Array(ri(1, 5)) }));
  const nguyên = Array.from({ length: ri(0, 2) }, (_, j) => ({ tên: `n${j}`, ô: new Int32Array(ri(1, 4)) }));
  const tất = [...thực, ...nguyên].sort(() => r() - 0.5);
  const khai = tất.map(m => `mảng ${m.tên}[${m.ô.length}]${m.ô instanceof Float64Array ? ": số_thực" : ""}`).join("\n");
  const chọnT = () => thực[ri(0, thực.length - 1)], chs = m => ri(0, m.ô.length - 1);
  const lệnh = []; let s = 0, mong;
  for (let q = ri(6, 14); q > 0 && mong === undefined; q--) {
    const loại = ri(0, 9);
    if (loại <= 2) {
      const X = chọnT(), i = r() < 0.03 ? X.ô.length : chs(X);
      const Y = chọnT(), j = chs(Y), op = "+-*/"[ri(0, 3)], v = r() < 0.5 ? sốThựcNN() : ri(-3, 5);
      const phép = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b, "/": (a, b) => a / b }[op];
      const vế = r() < 0.5 ? `${Y.tên}[${j}] ${op} ${Number.isInteger(v) && !Object.is(v, -0) && r() < 0.5 ? (v < 0 ? `(${v})` : v) : chữThực(v)}` : chữThực(v);
      lệnh.push(`  ${X.tên}[${i}] = ${vế}`);
      if (i >= X.ô.length) { mong = BẪY; break; }
      X.ô[i] = vế.includes("[") ? phép(Y.ô[j], v) : v;
    } else if (loại === 3) { const X = chọnT(), v = sốThựcNN(); lệnh.push(`  nhân(${X.tên}, ${chữThực(v)})`); for (let t = 0; t < X.ô.length; t++) X.ô[t] *= v; }
    else if (loại === 4) { const X = chọnT(), Y = chọnT(); lệnh.push(`  cộngVào(${X.tên}, ${Y.tên})`); for (let t = 0; t < Math.min(X.ô.length, Y.ô.length); t++) X.ô[t] += Y.ô[t]; }
    else if (loại <= 6) { const X = chọnT(); lệnh.push(`  s = s + tổng(${X.tên})`); let t = 0; for (const x of X.ô) t += x; s += t; }
    else if (nguyên.length) {
      const N = nguyên[ri(0, nguyên.length - 1)];
      if (loại === 7) { const i = chs(N), j = chs(N), v = ri(-5, 9); lệnh.push(`  ${N.tên}[${i}] = ${N.tên}[${j}] + ${v}`); N.ô[i] = I(N.ô[j] + v); }
      else { lệnh.push(`  s = s + đếm(${N.tên})`); s += I(N.ô.length + N.ô[0]); }
    }
  }
  if (mong === undefined) mong = s;
  const câu = `${khai}\n${HÀM_MẢNG}hàm f(): số_thực {\n  biến s = 0.0\n${lệnh.join("\n")}\n  trả_về s\n}`;
  let byte; try { byte = C.biênDịch(câu, vi).byte; } catch (e) { báo("không biên dịch được", câu, e.message); continue; }
  if (r() < 0.1) for (const g of Object.keys(gói)) if (!G.giống(C.biênDịch(đổiCâu(câu, g), gói[g]).byte, byte)) báo("khác byte ở gói", g, câu);
  đếm++;
  let được; try { được = G.chạy(byte).f(); } catch { được = BẪY; }
  if (mong === BẪY && được === BẪY) bẫyKhớp++;
  else if (!Object.is(được, mong)) báo(câu, "mong", String(mong), "được", String(được));
}

// 9. Vòng lặp ngẫu nhiên: cho ... đến lồng với khi, thoát từ trong nếu / không_thì ở mọi tầng, biến đếm cùng tên ở hai vòng
//    kề nhau, số cuối đọc biến bị thân vòng đổi (chỉ tính một lần). Bản tính lại bằng JavaScript: thoát là giá trị THOÁT trả ngược lên.
const THOÁT = Symbol("thoát");
function vòngNN(sâu, đếmVòng, trongVòng) {                // đếmVòng: tên biến đếm đang sống; trongVòng: có vòng bao ngoài không
  const sốVòng = () => { if (r() < 0.3) { const v = ri(-3, 6); return { t: v < 0 ? `(${v})` : String(v), f: () => v }; }
    const ds = ["a", "b", ...đếmVòng], n = ds[ri(0, ds.length - 1)]; return { t: n, f: e => e[n] }; };
  const bt = () => { const x = sốVòng(), y = sốVòng(), op = "+-*"[ri(0, 2)]; return { t: `${x.t} ${op} ${y.t}`, f: e => tính[op](x.f(e), y.f(e)) }; };
  const đk = () => { const x = bt(), y = sốVòng(), op = ["<", ">", "==", "!=", "<=", ">="][ri(0, 5)]; return { t: `${x.t} ${op} ${y.t}`, f: e => tính[op](x.f(e), y.f(e)) }; };
  const khối = (sâu2, ds2, tv) => { const l = Array.from({ length: ri(1, 3) }, () => vòngNN(sâu2, ds2, tv));
    return { t: l.map(x => x.t).join("; "), f: e => { for (const x of l) if (x.f(e) === THOÁT) return THOÁT; } }; };
  const k = ri(0, sâu <= 0 ? (trongVòng ? 1 : 0) : 4);
  if (k === 0) { const x = bt(), op = "+-*"[ri(0, 1)]; return { t: `s = s ${op} (${x.t})`, f: e => { e.s = tính[op](e.s, x.f(e)); } }; }
  if (k === 1 && trongVòng) { const c = đk(); return { t: `nếu (${c.t}) { thoát }`, f: e => c.f(e) ? THOÁT : undefined }; }
  if (k <= 2) {
    const c = đk(), A = khối(sâu - 1, đếmVòng, trongVòng), B = khối(sâu - 1, đếmVòng, trongVòng);
    return { t: `nếu (${c.t}) { ${A.t} } không_thì { ${B.t} }`, f: e => c.f(e) ? A.f(e) : B.f(e) };
  }
  if (k === 3) {                                          // vòng đếm: số đầu, số cuối nhỏ, có khi đọc biến s (thân đổi s, số cuối vẫn giữ)
    const tên = `i${đếmVòng.length}`, đầu = ri(-2, 3), dùngS = r() < 0.3, cuối = ri(-1, 5);
    const tCuối = dùngS ? `s % 5 + ${cuối}` : String(cuối);
    const thân = khối(sâu - 1, [...đếmVòng, tên], true);
    return { t: `cho ${tên} = ${đầu < 0 ? `(${đầu})` : đầu} đến ${tCuối} { ${thân.t} }`, f: e => {
      const hết = dùngS ? I(tính["%"](e.s, 5) + cuối) : cuối, cũ = e[tên];
      for (let i = đầu; i <= hết; i++) { e[tên] = i; if (thân.f(e) === THOÁT) break; }
      e[tên] = cũ; } };
  }
  const n = ri(0, 4), tên = `j${sâu}${ri(0, 9)}`, thân = khối(sâu - 1, đếmVòng, true);
  return { t: `nếu (1) { biến ${tên} = 0; khi (${tên} < ${n}) { ${tên} = ${tên} + 1; ${thân.t} } }`,
    f: e => { for (let j = 0; j < n; j++) if (thân.f(e) === THOÁT) break; } };
}
for (let k = 0; k < 300; k++) {
  const ds = Array.from({ length: ri(1, 3) }, () => vòngNN(ri(1, 4), [], false));
  kiểm(`hàm f(a, b, c) {\n  biến s = c\n  ${ds.map(l => l.t).join("\n  ")}\n  trả_về s\n}`,
    (a, b, c) => { const e = { a, b, s: c }; ds.forEach(l => l.f(e)); return e.s; }, () => [ri(-5, 5), ri(-5, 5), ri(-20, 20)], 4);
}

// 10. Làm tròn ngẫu nhiên: làm_tròn, làm_tròn_lên, làm_tròn_xuống lồng nhau và lồng với hàm toán, phép tính (cây của mục 7);
//     đối có nhiều số đúng nửa (2.5, -0.5) và số sát nửa. Làm tròn kiểu sách đối chiếu với dấu * Math.round(|x|).
const sách = v => (v < 0 || Object.is(v, -0) ? -1 : 1) * Math.round(Math.abs(v));
const LÀM_TRÒN = { làm_tròn: sách, làm_tròn_lên: Math.ceil, làm_tròn_xuống: Math.floor };
function câyTròn(sâu) {
  if (sâu <= 0 || r() < 0.3) return câyThực(ri(0, 2));
  const k = ri(0, 3);
  if (k === 3) { const op = "+-*"[ri(0, 2)], x = câyTròn(sâu - 1), y = câyTròn(sâu - 1), thực = x.thực || y.thực;
    const phép = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b }[op];
    return { t: `(${x.t} ${op} ${y.t})`, thực, f: e => { const a = x.f(e); if (a === BẪY) return BẪY; const b = y.f(e); return b === BẪY ? BẪY : thực ? phép(a, b) : tính[op](a, b); } }; }
  const tên = Object.keys(LÀM_TRÒN)[k], x = câyTròn(sâu - 1);
  return { t: `${tên}(${x.t})`, thực: x.thực, f: e => { const a = x.f(e); return a === BẪY ? BẪY : x.thực ? LÀM_TRÒN[tên](a) : a; } };
}
const nửa = () => [2.5, -2.5, 0.5, -0.5, 1.5, 0.49999999999999994, -0.49999999999999994, 4503599627370495.5, -0.0, 7.0][ri(0, 9)];
for (let k = 0; k < 400; k++) {
  const x = câyTròn(ri(1, 4)), câu = `hàm f(a: số_thực, b: số_thực, c: số_thực): số_thực {\n  trả_về ${x.t}\n}`;
  let byte; try { byte = C.biênDịch(câu, vi).byte; } catch (e) { báo("không biên dịch được", câu, e.message); continue; }
  if (r() < 0.1) for (const g of Object.keys(gói)) if (!G.giống(C.biênDịch(đổiCâu(câu, g), gói[g]).byte, byte)) báo("khác byte ở gói", g, câu);
  const f = G.chạy(byte).f;
  for (let q = 0; q < 6; q++) {
    đếm++;
    const đối = [nửa(), r() < 0.5 ? nửa() : sốThựcNN(), Math.round((r() - 0.5) * 2 ** ri(1, 12)) / 2 + (r() < 0.3 ? (r() - 0.5) * 1e-9 : 0)];
    const mong = x.f({ a: đối[0], b: đối[1], c: đối[2] });
    let được; try { được = f(...đối); } catch { được = BẪY; }
    if (mong === BẪY && được === BẪY) bẫyKhớp++;
    else if (!Object.is(được, mong)) báo(câu.replace(/\s+/g, " "), JSON.stringify(đối), "mong", String(mong), "được", String(được));
  }
}

// 11. Lũy thừa ngẫu nhiên: lũy_thừa(x, n) với cơ số là cây của mục 7 (số nguyên hoặc số thực), số mũ là số viết sẵn hoặc
//     biến k (cả số âm), lồng nhau, lồng với nếu dùng như giá trị có nhánh số thực. Bản tính lại: số nguyên quay vòng 32 bit
//     bằng BigInt, số thực theo đúng thứ tự bình phương liên tiếp; nếu chỉ tính nhánh được chọn.
const mũMod = (a, n) => { let b = BigInt(a), e = BigInt(n), kq = 1n; while (e > 0n) { if (e & 1n) kq = kq * b % 2n ** 32n; b = b * b % 2n ** 32n; e >>= 1n; } return kq; };
const mũNguyên = (a, n) => n >= 0 ? Number(BigInt.asIntN(32, mũMod(a, n))) : a === 0 ? BẪY : a === 1 ? 1 : a === -1 ? (n % 2 ? -1 : 1) : 0;
const mũThực = (b, n) => { let kq = 1, e = Math.abs(n); while (e) { if (e % 2) kq *= b; b *= b; e = Math.trunc(e / 2); } return n < 0 ? 1 / kq : kq; };
function câyMũ(sâu) {
  if (sâu <= 0 || r() < 0.25) return câyThực(ri(0, 2));
  const k = ri(0, 3);
  if (k <= 1) {
    const x = câyMũ(sâu - 1), sốMũ = r() < 0.4 ? { t: "k", f: e => e.k } : (n => ({ t: n < 0 ? `(${n})` : `${n}`, f: () => n }))(ri(-3, 6));
    return { t: `lũy_thừa(${x.t}, ${sốMũ.t})`, thực: x.thực,
      f: e => { const a = x.f(e); if (a === BẪY) return BẪY; const n = sốMũ.f(e); return x.thực ? mũThực(a, n) : mũNguyên(a, n); } };
  }
  if (k === 2) {
    const x = câyMũ(sâu - 1), y = câyMũ(sâu - 1), mốc = ri(-3, 3), thực = x.thực || y.thực;
    return { t: `nếu (k > ${mốc < 0 ? `(${mốc})` : mốc}) { ${x.t} } không_thì { ${y.t} }`, thực,
      f: e => (e.k > mốc ? x : y).f(e) };
  }
  const op = "+-*"[ri(0, 2)], x = câyMũ(sâu - 1), y = câyMũ(sâu - 1), thực = x.thực || y.thực;
  const phép = { "+": (a, b) => a + b, "-": (a, b) => a - b, "*": (a, b) => a * b }[op];
  return { t: `(${x.t} ${op} ${y.t})`, thực, f: e => { const a = x.f(e); if (a === BẪY) return BẪY; const b = y.f(e); return b === BẪY ? BẪY : thực ? phép(a, b) : tính[op](a, b); } };
}
for (let k = 0; k < 400; k++) {
  const x = câyMũ(ri(1, 4)), câu = `hàm f(a: số_thực, b: số_thực, c: số_thực, k): số_thực {\n  trả_về ${x.t}\n}`;
  let byte; try { byte = C.biênDịch(câu, vi).byte; } catch (e) { báo("không biên dịch được", câu, e.message); continue; }
  if (r() < 0.1) for (const g of Object.keys(gói)) if (!G.giống(C.biênDịch(đổiCâu(câu, g), gói[g]).byte, byte)) báo("khác byte ở gói", g, câu);
  const f = G.chạy(byte).f;
  for (let q = 0; q < 6; q++) {
    đếm++;
    const đối = [sốThựcNN(), sốThựcNN(), (r() - 0.5) * 2 ** ri(0, 6), ri(-4, 8)], mong = x.f({ a: đối[0], b: đối[1], c: đối[2], k: đối[3] });
    let được; try { được = f(...đối); } catch { được = BẪY; }
    if (mong === BẪY && được === BẪY) bẫyKhớp++;
    else if (!Object.is(được, mong)) báo(câu.replace(/\s+/g, " "), JSON.stringify(đối), "mong", String(mong), "được", String(được));
  }
}

// 12. Hằng ngẫu nhiên: cây của mục 11 với a, b (số thực) và k (số nguyên) là hằng thay vì tham số. Mã máy phải y như bài
//     thay tên hằng bằng số viết thẳng (số âm trong ngoặc), và kết quả khớp bản tính lại với cùng giá trị.
for (let k = 0; k < 300; k++) {
  const x = câyMũ(ri(1, 4)), va = sốThựcNN(), vb = sốThựcNN(), vk = ri(-4, 8);
  const đổi = (s, ds) => ds.reduce((t, [a, b]) => t.replace(new RegExp(`(?<![\\p{L}\\p{N}_])${a}(?![\\p{L}\\p{N}_])`, "gu"), b), s);
  const thân = đổi(x.t, [["a", "HẰNG_A"], ["b", "HẰNG_B"], ["k", "HẰNG_K"]]);
  const bỏNgoặc = s => s.replace(/^\((.*)\)$/, "$1"), khai = [["HẰNG_A", bỏNgoặc(chữThực(va))], ["HẰNG_B", bỏNgoặc(chữThực(vb))], ["HẰNG_K", String(vk)]];
  const thứTự = r() < 0.5 ? khai : [...khai].reverse(), trước = r() < 0.5;
  const dòngHằng = thứTự.map(([t, v]) => `hằng ${t} = ${v}`).join("\n"), hàm = `hàm f(c: số_thực): số_thực {\n  trả_về ${thân}\n}`;
  const câu = trước ? `${dòngHằng}\n${hàm}` : `${hàm}\n${dòngHằng}`;
  const thẳng = `hàm f(c: số_thực): số_thực {\n  trả_về ${đổi(thân, khai.map(([t, v]) => [t, v.startsWith("-") ? `(${v})` : v]))}\n}`;
  let byte; try { byte = C.biênDịch(câu, vi).byte; } catch (e) { báo("không biên dịch được", câu, e.message); continue; }
  if (!G.giống(byte, C.biênDịch(thẳng, vi).byte)) { báo("khác byte với bài viết số thẳng", câu); continue; }
  if (r() < 0.1) for (const g of Object.keys(gói)) if (!G.giống(C.biênDịch(đổiCâu(câu, g), gói[g]).byte, byte)) báo("khác byte ở gói", g, câu);
  const f = G.chạy(byte).f;
  for (let q = 0; q < 4; q++) {
    đếm++;
    const c = (r() - 0.5) * 2 ** ri(0, 6), mong = x.f({ a: va, b: vb, c, k: vk });
    let được; try { được = f(c); } catch { được = BẪY; }
    if (mong === BẪY && được === BẪY) bẫyKhớp++;
    else if (!Object.is(được, mong)) báo(câu.replace(/\s+/g, " "), String(c), "mong", String(mong), "được", String(được));
  }
}

// 13. Mảng khai trong hàm ngẫu nhiên: hàm g(k) gọi đệ quy, khai vài mảng số nguyên / số thực (có mảng khai trong thân vòng
//     cho), gán phần tử, ghi vào mảng khai ngoài hàm, gọi g(k - 1) giữa chừng rồi đọc lại mảng của mình. Bản tính lại bằng
//     JavaScript tạo mảng mới (toàn 0) mỗi lần gọi, mỗi vòng lặp. Mảng dùng chung chỗ, không trả lại chỗ hay chồng lên mảng
//     ngoài hàm thì lệch kết quả; chỉ số ngoài mảng thì phải bẫy.
for (let k = 0; k < 300; k++) {
  const mảngG = Array.from({ length: ri(1, 3) }, (_, j) => ({ tên: `Gm${j}`, dài: ri(1, 4) }));
  const trong = Array.from({ length: ri(1, 3) }, (_, j) => ({ tên: `A${j}`, dài: ri(1, 5), thực: r() < 0.5 }));
  const lệnh = [], làm = [];                         // lệnh: câu; làm: bản tính lại (môi trường e: mảng của lần gọi này)
  const phầnTử = X => ri(0, X.dài - 1) + (r() < 0.02 ? X.dài : 0);
  const kiểmCS = (i, n) => { if (i >= n) throw BẪY; };
  const gán = () => {
    const X = trong[ri(0, trong.length - 1)], cùng = trong.filter(Y => Y.thực === X.thực), Y = cùng[ri(0, cùng.length - 1)];
    const i = phầnTử(X), j = phầnTử(Y), op = "+-*"[ri(0, 2)];
    const v = X.thực ? sốThựcNN() : ri(-6, 9), vc = X.thực ? chữThực(v) : (v < 0 ? `(${v})` : String(v)), dùngK = r() < 0.3;
    lệnh.push(`  ${X.tên}[${i}] = ${Y.tên}[${j}] ${op} ${dùngK ? "k" : vc}`);
    làm.push(e => { kiểmCS(i, X.dài); kiểmCS(j, Y.dài); const a = e[Y.tên][j], b = dùngK ? e.k : v;
      e[X.tên][i] = X.thực ? (op === "+" ? a + b : op === "-" ? a - b : a * b) : (op === "+" ? I(a + b) : op === "-" ? I(a - b) : Math.imul(a, b)); });
  };
  for (const X of trong) lệnh.push(`  mảng ${X.tên}[${X.dài}]${X.thực ? ": số_thực" : ""}`);
  for (let q = ri(1, 4); q > 0; q--) gán();
  if (r() < 0.8) {                                   // gọi đệ quy giữa chừng, cộng kết quả vào một phần tử của mảng số thực / số nguyên
    const X = trong[ri(0, trong.length - 1)], i = phầnTử(X);
    lệnh.push(`  nếu (k > 0) { ${X.tên}[${i}] = ${X.tên}[${i}] + ${X.thực ? "g(k - 1)" : "phần_nguyên(g(k - 1))"} }`);
    làm.push((e, g) => { if (e.k > 0) { kiểmCS(i, X.dài); const v = g(e.k - 1); if (X.thực) e[X.tên][i] = e[X.tên][i] + v;
      else { const n = Math.floor(v); if (!(n >= -2147483648 && n < 2147483648)) throw BẪY; e[X.tên][i] = I(e[X.tên][i] + n); } } });
  }
  for (let q = ri(1, 3); q > 0; q--) gán();
  if (r() < 0.6) {                                   // mảng khai trong thân vòng: mới toàn 0 mỗi vòng
    const m = ri(1, 4), s = ri(1, 3), cs = ri(0, s - 1);
    lệnh.push(`  cho q = 1 đến ${m} { mảng B[${s}]\n    B[${cs}] = B[${cs}] + q * k\n    t = t + B[${cs}] }`);
    làm.push(e => { for (let q = 1; q <= m; q++) e.t += I(0 + q * e.k); });
  }
  const G0 = mảngG[ri(0, mảngG.length - 1)], X0 = trong.filter(X => !X.thực)[0], gi = ri(0, G0.dài - 1);
  if (X0) {                                          // ghi vào mảng khai ngoài hàm (cộng dồn qua mọi lần gọi)
    lệnh.push(`  ${G0.tên}[${gi}] = ${G0.tên}[${gi}] + ${X0.tên}[0] + 1`);
    làm.push(e => { e.G[G0.tên][gi] = I(e.G[G0.tên][gi] + e[X0.tên][0] + 1); });
  }
  const cộngHết = trong.flatMap(X => Array.from({ length: X.dài }, (_, i) => `${X.tên}[${i}]`)).join(" + ");
  const sâu = ri(0, 4), hai = r() < 0.5;
  const câu = `${mảngG.map(X => `mảng ${X.tên}[${X.dài}]`).join("\n")}\n` +
    `hàm g(k): số_thực {\n  biến t = 0.0\n${lệnh.join("\n")}\n  trả_về t + ${cộngHết}\n}\n` +
    `hàm f(): số_thực {\n  biến s = g(${sâu})\n${hai ? `  s = s + g(${sâu})\n` : ""}  trả_về s + ${mảngG.map(X => `${X.tên}[0]`).join(" + ")}\n}`;
  // Bản tính lại
  const Gmô = Object.fromEntries(mảngG.map(X => [X.tên, new Int32Array(X.dài)]));
  const g = kk => {
    const e = { k: kk, t: 0, G: Gmô };
    for (const X of trong) e[X.tên] = X.thực ? new Float64Array(X.dài) : new Int32Array(X.dài);
    for (const f of làm) f(e, g);
    let kq = e.t; for (const X of trong) for (const v of e[X.tên]) kq += v;
    return kq;
  };
  let mong; try { let s = g(sâu); if (hai) s += g(sâu); for (const X of mảngG) s += Gmô[X.tên][0]; mong = s; } catch (x) { if (x !== BẪY) throw x; mong = BẪY; }
  let byte; try { byte = C.biênDịch(câu, vi).byte; } catch (e) { báo("không biên dịch được", câu, e.message); continue; }
  if (r() < 0.1) for (const gg of Object.keys(gói)) if (!G.giống(C.biênDịch(đổiCâu(câu, gg).split("phần_nguyên").join(G.từCủa(gói[gg], 2, 3)), gói[gg]).byte, byte)) báo("khác byte ở gói", gg, câu);
  đếm++;
  let được; try { được = G.chạy(byte).f(); } catch { được = BẪY; }
  if (mong === BẪY && được === BẪY) bẫyKhớp++;
  else if (!Object.is(được, mong)) báo(câu, "mong", String(mong), "được", String(được));
}

console.log(`${đếm} phép thử, ${bẫyKhớp} lần bẫy (chia 0, tràn) báo đúng, ${hỏng} hỏng`);
if (hỏng) process.exit(1);
