// Tầng 3 <-> tầng 4: ghép lệnh chữ thành byte WebAssembly, và đọc ngược byte ra chữ.
// Gói ngôn ngữ = { từ: [loại, mã, số toán hạng] }
//   loại 0 = chỉ thị     (mã 1 = khai báo hàm: tên + số tham số; mã 2 = số biến cục bộ;
//                          mã 3 = một đoạn dữ liệu: chuỗi trong ngoặc kép, đặt nối tiếp vào bộ nhớ từ vị trí 0;
//                          mã 4 = cỡ bộ nhớ tính bằng trang 64 KiB, 0..256; không ghi thì vừa đủ cho dữ liệu, ít nhất 1 trang)
//   lệnh đọc ô / lưu ô (i32.load 40 / i32.store 54) đọc, ghi 4 byte; số đi kèm là độ lệch cộng vào địa chỉ;
//            canh lề luôn là 4 byte (byte canh = 2), nên tầng 3 không cần ghi
//   loại 1 = lệnh máy    (mã là byte thật, hoặc một dãy byte như [4, 127])
//   loại 2 = từ khóa câu (chỉ dùng ở tầng 1, không sinh byte; mã 1 = vòng "khi")
//   loại 3 = hàm có sẵn của máy chủ. Mô-đun nhập nó từ ngoài dưới tên trung lập: mô-đun "@", tên "3:<mã>".
//            mã 1 = in một số nguyên rồi xuống dòng          (lấy 1 số trên ngăn xếp)
//            mã 2 = ghi một chuỗi trong bộ nhớ, không xuống dòng (lấy vị trí, độ dài tính bằng byte UTF-8)
//            mã 3 = ghi một số nguyên, không xuống dòng       (lấy 1 số)
//            mã 4 = báo chỉ số nằm ngoài mảng rồi dừng bài     (lấy chỉ số, số phần tử)
//            mã 5 = nhập một số nguyên từ dữ liệu nhập       (không lấy gì, để lại 1 số trên ngăn xếp)
//            Không dùng hàm nào thì mô-đun không có đoạn nhập. Có dữ liệu, dùng mã 2, đọc/lưu ô hay ghi cỡ bộ nhớ thì mô-đun có
//            bộ nhớ, xuất ra dưới tên trung lập "@" (tên hàm không được bắt đầu bằng @ nên không trùng).
// Số đi kèm ghi bằng LEB128: có dấu cho "nạp" (i32.const), không dấu cho mọi chỗ khác.
//
// Lõi không thuộc tiếng nào: nó là danh sách nghĩa LÕI bên dưới, mỗi nghĩa là một con số của mã máy.
// Gói tiếng nào (kể cả tiếng Anh) cũng chỉ đặt tên hiển thị cho các nghĩa đó, ngang hàng nhau.
// Gói thiếu tên cho nghĩa nào thì nghĩa đó hiện bằng tên trung lập: @ + số lệnh.
//   @33 = lệnh 33 (gán)   @4.127 = dãy [4, 127] (nếu ra giá trị)   @0:1 = khai báo hàm   @0:2 = số biến   @2:1 = vòng khi
//   @3:1 = in một số nguyên   @3:2 = ghi chuỗi   @3:3 = ghi số   @0:3 = đoạn dữ liệu
//   @0:4 = cỡ bộ nhớ   @40 = đọc ô   @54 = lưu ô   @79 = lớn hơn hoặc bằng (không dấu)   @0 = dừng
//   @2:2 = khai báo mảng (chỉ trong câu)   @3:4 = báo ngoài mảng   @3:5 = nhập một số nguyên
const fs = require("fs");

// [loại, mã, số toán hạng] của mọi nghĩa ngôn ngữ biết
const LÕI = [
  [0, 1, 0], [0, 2, 0], [0, 3, 0], [0, 4, 0],
  [1, 32, 1], [1, 33, 1], [1, 34, 1], [1, 65, 1],
  [1, 106, 0], [1, 107, 0], [1, 108, 0], [1, 109, 0], [1, 111, 0],
  [1, 74, 0], [1, 72, 0], [1, 70, 0], [1, 71, 0], [1, 78, 0], [1, 76, 0], [1, 69, 0],
  [1, [4, 127], 0], [1, [4, 64], 0], [1, 5, 0], [1, [2, 64], 0], [1, [3, 64], 0],
  [1, 12, 1], [1, 13, 1], [1, 15, 0], [1, 16, 1], [1, 26, 0], [1, 11, 0],
  [1, 40, 1], [1, 54, 1], [1, 79, 0], [1, 0, 0],
  [2, 1, 0], [2, 2, 0],
  [3, 1, 0], [3, 2, 0], [3, 3, 0], [3, 4, 0], [3, 5, 0],
];
// Hàm có sẵn (loại 3): số tham số i32 nhận vào, có trả giá trị hay không
const HÀM_SẴN = { 1: { thamSố: 1, trả: false }, 2: { thamSố: 2, trả: false }, 3: { thamSố: 1, trả: false }, 4: { thamSố: 2, trả: false },
  5: { thamSố: 0, trả: true } };
const MÔ_ĐUN_SẴN = "@", tênNhập = mã => `3:${mã}`;
const tênTrungLập = (loại, mã) => loại === 1 ? "@" + [].concat(mã).join(".") : `@${loại}:${mã}`;
const THEO_TÊN_TL = new Map(LÕI.map(m => [tênTrungLập(m[0], m[1]), m]));
// Tra một từ: tên trong gói, hoặc tên trung lập (@...) có trong LÕI
const tra = (gói, w) => gói[w] ?? THEO_TÊN_TL.get(w) ?? null;

const chuẩn = s => s.normalize("NFC");               // gõ kiểu tổ hợp hay dựng sẵn đều ra cùng một chữ

function nạpGói(tên) {
  const thô = JSON.parse(fs.readFileSync(`${__dirname}/goi/${tên}.json`, "utf8"));
  const gói = {};
  for (const [từ, mục] of Object.entries(thô)) gói[chuẩn(từ)] = mục;
  return gói;
}
const góiCóSẵn = () => fs.readdirSync(`${__dirname}/goi`).filter(f => f.endsWith(".json")).map(f => f.slice(0, -5)).sort();

// ---- LEB128: mỗi byte giữ 7 bit, bit cao = "còn nữa" ----
function uleb(n) {                                   // không dấu
  const ra = [];
  do { let b = n % 128; n = Math.floor(n / 128); if (n) b |= 0x80; ra.push(b); } while (n);
  return ra;
}
function sleb(n) {                                   // có dấu (i32)
  const ra = []; n |= 0;
  for (;;) {
    const b = n & 0x7F; n >>= 7;
    if ((n === 0 && !(b & 0x40)) || (n === -1 && (b & 0x40))) { ra.push(b); return ra; }
    ra.push(b | 0x80);
  }
}
function đọcUleb(b, i) { let n = 0, bậc = 1, x; do { x = b[i++]; n += (x & 0x7F) * bậc; bậc *= 128; } while (x & 0x80); return [n, i]; }
function đọcSleb(b, i) {
  let n = 0, dời = 0, x;
  do { x = b[i++]; n |= (x & 0x7F) << dời; dời += 7; } while (x & 0x80);
  if (dời < 32 && (x & 0x40)) n |= -1 << dời;
  return [n | 0, i];
}

const MÃ_NẠP = 0x41, MÃ_GỌI = 0x10;                 // i32.const, call
const MÃ_ĐỌC_Ô = 0x28, MÃ_LƯU_Ô = 0x36, CANH = 2;    // i32.load, i32.store; canh lề 2^2 = 4 byte
const TRANG = 65536, TRANG_TỐI_ĐA = 256;            // một trang bộ nhớ 64 KiB; tối đa 16 MiB
const khóa = mã => JSON.stringify(mã);              // 65 -> "65", [4,127] -> "[4,127]"

// Tìm chữ của một mục trong gói (dùng khi sinh chữ hoặc đọc ngược)
function từCủa(gói, loại, mã) {
  for (const [w, m] of Object.entries(gói)) if (m[0] === loại && khóa(m[1]) === khóa(mã)) return w;
  return tênTrungLập(loại, mã);                     // gói không đặt tên: hiện số lệnh
}

function sốNguyên(chữ, chỗ, cóDấu) {
  const n = Number(chữ);
  const nhỏ = cóDấu ? -2147483648 : 0, lớn = cóDấu ? 2147483647 : 4294967295;
  if (!/^-?\d+$/.test(chữ) || n < nhỏ || n > lớn) throw new Error(`${chỗ}: "${chữ}" không phải số nguyên hợp lệ (${nhỏ}..${lớn})`);
  return n;
}

// ---- Chuỗi ở tầng 3: "..." với \" \\ \n \t \u{mã chữ} \x{một byte} ----
// Đọc chuỗi bắt đầu ở vị trí i của dòng; trả [byte UTF-8, vị trí sau dấu " đóng]
// Chữ thường giữa các dấu thoát được chuẩn hóa NFC theo từng đoạn; dấu thoát giữ đúng byte đã ghi.
function đọcChuỗi(dòng, i, chỗ) {
  if (dòng[i] !== '"') throw new Error(`${chỗ}: cần một chuỗi trong ngoặc kép "..."`);
  const ra = [], mã = new TextEncoder(); let đoạn = ""; i++;
  const xả = () => { ra.push(...mã.encode(chuẩn(đoạn))); đoạn = ""; };
  for (;;) {
    if (i >= dòng.length) throw new Error(`${chỗ}: chuỗi chưa đóng (thiếu dấu ")`);
    const c = dòng.codePointAt(i), ch = String.fromCodePoint(c);
    if (ch === '"') { xả(); return [ra, i + 1]; }
    if (ch !== "\\") { đoạn += ch; i += ch.length; continue; }
    xả();
    const k = dòng[i + 1];
    if (k === "n") { ra.push(10); i += 2; }
    else if (k === "t") { ra.push(9); i += 2; }
    else if (k === '"' || k === "\\") { ra.push(k.charCodeAt(0)); i += 2; }
    else if ((k === "u" || k === "x") && dòng[i + 2] === "{") {
      const đóng = dòng.indexOf("}", i + 3), h = dòng.slice(i + 3, đóng), n = parseInt(h, 16);
      if (đóng < 0 || !/^[0-9a-fA-F]{1,6}$/.test(h)) throw new Error(`${chỗ}: \\${k}{...} cần số hex`);
      if (k === "x") { if (n > 255) throw new Error(`${chỗ}: \\x{${h}} quá một byte`); ra.push(n); }
      else { if (n > 0x10FFFF || (n >= 0xD800 && n <= 0xDFFF)) throw new Error(`${chỗ}: \\u{${h}} không phải mã chữ hợp lệ`); ra.push(...mã.encode(String.fromCodePoint(n))); }
      i = đóng + 1;
    }
    else throw new Error(`${chỗ}: "\\${k ?? ""}" không dùng được trong chuỗi (dùng \\" \\\\ \\n \\t \\u{..} \\x{..})`);
  }
}
// Viết byte ra chuỗi tầng 3, sao cho đọc lại ra đúng các byte đó (chữ nào chuẩn hóa NFC sẽ đổi thì viết bằng \u{..})
function viếtChuỗi(byte) {
  const giải = new TextDecoder("utf-8", { fatal: true }); let ra = '"', i = 0;
  while (i < byte.length) {
    const b = byte[i], dài = b < 0x80 ? 1 : b >= 0xF0 && b <= 0xF4 ? 4 : b >= 0xE0 ? 3 : b >= 0xC2 && b < 0xE0 ? 2 : 0;
    let ch = null;
    if (dài) try { ch = giải.decode(new Uint8Array(byte.slice(i, i + dài))); } catch { ch = null; }
    if (ch === null || [...ch].length !== 1) { ra += `\\x{${b.toString(16).toUpperCase().padStart(2, "0")}}`; i++; continue; }
    i += dài;
    if (ch === "\n") ra += "\\n"; else if (ch === "\t") ra += "\\t"; else if (ch === '"') ra += '\\"'; else if (ch === "\\") ra += "\\\\";
    else if (/[\p{C}\p{M}]/u.test(ch) || ch.normalize("NFC") !== ch) ra += `\\u{${ch.codePointAt(0).toString(16).toUpperCase()}}`;
    else ra += ch;
  }
  return ra + '"';
}

// ---- Ghép: chữ tầng 3 -> byte. Một bài có thể có nhiều hàm, hàm nào cũng được xuất ra ----
function ghép(vănBản, gói) {
  const dsHàm = [], dữLiệu = []; let hàm = null, cỡNhớ = null, dùngÔ = false;
  vănBản.split("\n").forEach((dòngThô, k) => {
    const chỗ = `Dòng ${k + 1}`, đầu = dòngThô.match(/^\s*([^\s#]+)/);
    if (đầu) { const m = tra(gói, chuẩn(đầu[1])); if (m && m[0] === 0 && m[1] === 3) {   // đoạn dữ liệu: chuỗi có thể chứa # và dấu cách
      let i = đầu[0].length; while (/\s/.test(dòngThô[i] ?? "")) i++;
      const [b, sau] = đọcChuỗi(dòngThô, i, chỗ);                // đọc trên chữ gốc, chưa chuẩn hóa cả dòng
      if (!/^\s*(#.*)?$/.test(dòngThô.slice(sau))) throw new Error(`${chỗ}: sau chuỗi chỉ được có chú thích #`);
      dữLiệu.push(...b); return;
    } }
    const dòng = chuẩn(dòngThô);
    const từ = dòng.split("#")[0].trim().split(/\s+/).filter(Boolean);
    if (từ.length === 0) return;
    const mục = tra(gói, từ[0]);
    if (!mục) throw new Error(`${chỗ}: không biết từ "${từ[0]}" trong gói này`);
    const [loại, mã, nHạng] = mục, đối = từ.slice(1);
    if (loại === 0 && mã === 1) {
      if (đối.length !== 2) throw new Error(`${chỗ}: "${từ[0]}" cần tên hàm và số tham số`);
      if (đối[0][0] === "@") throw new Error(`${chỗ}: tên hàm không được bắt đầu bằng @ (dành cho tên trung lập)`);
      hàm = { tên: đối[0], thamSố: sốNguyên(đối[1], chỗ), biến: 0, thân: [] };
      dsHàm.push(hàm); return;
    }
    if (loại === 0 && mã === 4) {                   // cỡ bộ nhớ, ghi một lần, ở đâu cũng được
      if (cỡNhớ !== null) throw new Error(`${chỗ}: "${từ[0]}" chỉ ghi một lần`);
      if (đối.length !== 1) throw new Error(`${chỗ}: "${từ[0]}" cần 1 số (số trang 64 KiB)`);
      cỡNhớ = sốNguyên(đối[0], chỗ);
      if (cỡNhớ > TRANG_TỐI_ĐA) throw new Error(`${chỗ}: bộ nhớ tối đa ${TRANG_TỐI_ĐA} trang (16 MiB)`);
      return;
    }
    if (!hàm) throw new Error(`${chỗ}: phải khai báo hàm trước "${từ[0]}"`);
    if (loại === 0 && mã === 2) {
      if (đối.length !== 1) throw new Error(`${chỗ}: "${từ[0]}" cần 1 số (số biến cục bộ)`);
      hàm.biến = sốNguyên(đối[0], chỗ); return;
    }
    if (loại === 3) {
      if (đối.length) throw new Error(`${chỗ}: "${từ[0]}" không cần số đi kèm (nó lấy giá trị trên đỉnh ngăn xếp)`);
      hàm.thân.push(MÃ_GỌI, { sẵn: mã }); return;
    }
    if (loại !== 1) throw new Error(`${chỗ}: "${từ[0]}" chỉ dùng trong câu (tầng 1), không phải lệnh tầng 3`);
    if (đối.length !== nHạng) throw new Error(`${chỗ}: "${từ[0]}" cần ${nHạng} số đi kèm`);
    hàm.thân.push(...[].concat(mã));                 // mã có thể là một dãy byte
    if (mã === MÃ_ĐỌC_Ô || mã === MÃ_LƯU_Ô) { hàm.thân.push(CANH, ...uleb(sốNguyên(đối[0], chỗ))); dùngÔ = true; }
    else if (mã === MÃ_GỌI) hàm.thân.push({ gọi: đối[0], chỗ });   // tên hàm, ghép xong mới đổi ra số
    else for (const x of đối) hàm.thân.push(...(mã === MÃ_NẠP ? sleb(sốNguyên(x, chỗ, true)) : uleb(sốNguyên(x, chỗ))));
  });
  if (dsHàm.length === 0) throw new Error("Chưa có hàm nào (thiếu từ khai báo hàm)");

  // Hàm có sẵn nào được dùng thì nhập vào, xếp theo mã; hàm nhập đứng trước hàm của bài trong bảng chỉ số
  const sẵn = [...new Set(dsHàm.flatMap(h => h.thân.filter(x => x && x.sẵn !== undefined).map(x => x.sẵn)))].sort((a, b) => a - b);
  const sốNhập = sẵn.length, cầnTrang = Math.ceil(dữLiệu.length / TRANG);
  const cóBộNhớ = cỡNhớ !== null || dữLiệu.length > 0 || sẵn.includes(2) || dùngÔ;
  if (cầnTrang > TRANG_TỐI_ĐA) throw new Error(`Dữ liệu ${dữLiệu.length} byte, quá 16 MiB`);
  if (cỡNhớ !== null && cỡNhớ < cầnTrang) throw new Error(`Bộ nhớ ${cỡNhớ} trang không đủ chứa ${dữLiệu.length} byte dữ liệu (cần ${cầnTrang} trang)`);
  const trang = cỡNhớ ?? Math.max(1, cầnTrang);
  const chỉSố = new Map();
  dsHàm.forEach((h, i) => { if (chỉSố.has(h.tên)) throw new Error(`Hàm "${h.tên}" khai báo hai lần`); chỉSố.set(h.tên, sốNhập + i); });
  const vec = các => [...uleb(các.length), ...các.flat()];
  const đoạn = (id, nd) => [id, ...uleb(nd.length), ...nd];
  const tên = s => { const b = [...new TextEncoder().encode(s)]; return [...uleb(b.length), ...b]; };
  const thân = h => {
    const lệnh = h.thân.flatMap(x => {
      if (typeof x === "number") return [x];
      if (x.sẵn !== undefined) return uleb(sẵn.indexOf(x.sẵn));
      if (!chỉSố.has(x.gọi)) throw new Error(`${x.chỗ}: không có hàm "${x.gọi}" để gọi`);
      return uleb(chỉSố.get(x.gọi));
    });
    const nd = [...(h.biến ? [1, ...uleb(h.biến), 0x7F] : [0]), ...lệnh];
    return [...uleb(nd.length), ...nd];
  };
  return new Uint8Array([
    0x00,0x61,0x73,0x6D, 0x01,0x00,0x00,0x00,                                       // mở đầu + phiên bản
    ...đoạn(1, vec([                                                                // kiểu: hàm của bài, rồi hàm nhập
      ...dsHàm.map(h => [0x60, ...uleb(h.thamSố), ...Array(h.thamSố).fill(0x7F), 1, 0x7F]),
      ...sẵn.map(m => [0x60, ...uleb(HÀM_SẴN[m].thamSố), ...Array(HÀM_SẴN[m].thamSố).fill(0x7F), ...(HÀM_SẴN[m].trả ? [1, 0x7F] : [0])]),
    ])),
    ...(sốNhập ? đoạn(2, vec(sẵn.map((m, k) => [...tên(MÔ_ĐUN_SẴN), ...tên(tênNhập(m)), 0, ...uleb(dsHàm.length + k)]))) : []), // nhập
    ...đoạn(3, vec(dsHàm.map((_, i) => uleb(i)))),                                  // hàm i dùng kiểu i
    ...(cóBộNhớ ? đoạn(5, vec([[0, ...uleb(trang)]])) : []),                         // bộ nhớ (trang 64 KiB)
    ...đoạn(7, vec([...dsHàm.map((h, i) => [...tên(h.tên), 0, ...uleb(sốNhập + i)]),  // xuất theo tên
      ...(cóBộNhớ ? [[...tên("@"), 2, 0]] : [])])),                                // và bộ nhớ, tên "@"
    ...đoạn(10, vec(dsHàm.map(thân))),                                              // thân
    ...(dữLiệu.length ? đoạn(11, vec([[0, 0x41, 0, 0x0B, ...uleb(dữLiệu.length), ...dữLiệu]])) : []), // dữ liệu từ vị trí 0
  ]);
}

// ---- Tháo: byte -> { nhập: [mã hàm có sẵn...], hàm: [{ tên, thamSố, biến, lệnh }] } ----
// Đọc loại mô-đun mà ghép() tạo ra. Trong lệnh "gọi", chỉ số nhỏ hơn số hàm nhập là hàm có sẵn.
function tháoĐủ(byte) {
  const b = [...byte]; let i = 8;
  const kiểu = [], kiểuHàm = [], tênHàm = {}, các = [], nhập = [], dữLiệu = []; let trang = null;
  const đọcChữ = () => { let d; [d, i] = đọcUleb(b, i); const s = new TextDecoder().decode(new Uint8Array(b.slice(i, i + d))); i += d; return s; };
  while (i < b.length) {
    const id = b[i++]; let cỡ; [cỡ, i] = đọcUleb(b, i); const cuốiĐoạn = i + cỡ;
    let n; [n, i] = đọcUleb(b, i);
    for (let k = 0; k < n; k++) {
      if (id === 2) {
        const mđ = đọcChữ(), t = đọcChữ(), loại = b[i++];
        const mã = mđ === MÔ_ĐUN_SẴN && /^3:\d+$/.test(t) ? Number(t.slice(2)) : NaN;
        if (loại !== 0 || !HÀM_SẴN[mã]) throw new Error(`Mô-đun này nhập hàm từ ngoài không có trong lõi: "${mđ}" "${t}"`);
        let x; [x, i] = đọcUleb(b, i); nhập.push(mã);
      }
      else if (id === 5) {
        const cờ = b[i++]; if (cờ !== 0 || k > 0) throw new Error("Bản này chỉ đọc một bộ nhớ, không có giới hạn trên");
        [trang, i] = đọcUleb(b, i);
      }
      else if (id === 11) {
        let cờ, vt, d; [cờ, i] = đọcUleb(b, i);
        if (cờ !== 0 || b[i] !== 0x41) throw new Error("Đoạn dữ liệu loại này bản này chưa đọc");
        [vt, i] = đọcSleb(b, i + 1);
        if (b[i++] !== 0x0B || vt !== dữLiệu.length) throw new Error("Bản này chỉ đọc dữ liệu đặt liền nhau từ vị trí 0");
        [d, i] = đọcUleb(b, i); dữLiệu.push(...b.slice(i, i + d)); i += d;
      }
      else if (id === 1) { i++; let p, r; [p, i] = đọcUleb(b, i); i += p; [r, i] = đọcUleb(b, i); i += r; kiểu.push(p); }
      else if (id === 3) { let t; [t, i] = đọcUleb(b, i); kiểuHàm.push(t); }
      else if (id === 7) {
        let d, x; [d, i] = đọcUleb(b, i);
        const s = new TextDecoder().decode(new Uint8Array(b.slice(i, i + d))); i += d;
        const loại = b[i++]; [x, i] = đọcUleb(b, i); if (loại === 0) tênHàm[x] = s;
      }
      else if (id === 10) {
        let c, g, biến = 0; [c, i] = đọcUleb(b, i); const cuối = i + c;
        [g, i] = đọcUleb(b, i);
        for (let q = 0; q < g; q++) { let m; [m, i] = đọcUleb(b, i); biến += m; i++; }
        các.push({ biến, lệnh: b.slice(i, cuối) }); i = cuối;
      }
    }
    i = cuốiĐoạn;
  }
  const sốNhập = nhập.length;
  return { nhập, dữLiệu, trang, hàm: các.map((h, k) => ({ tên: tênHàm[sốNhập + k] ?? `hàm${k}`, thamSố: kiểu[kiểuHàm[k]], ...h })) };
}
const tháo = byte => tháoĐủ(byte).hàm;

// ---- Đọc ngược: byte -> chữ tầng 3, bằng từ của gói bất kỳ ----
function đọcNgược(byte, gói) {
  const theoMã = {};
  for (const m of LÕI) if (m[0] === 1) theoMã[khóa(m[1])] = [tênTrungLập(1, m[1]), m[2]];
  for (const [w, m] of Object.entries(gói)) if (m[0] === 1) theoMã[khóa(m[1])] = [w, m[2]];
  const { nhập, dữLiệu, trang, hàm: dsHàm } = tháoĐủ(byte), dòng = [], sauDữLiệu = []; let dùngÔ = false;
  const cắt = new Set([0, dữLiệu.length]);           // chỗ cắt dữ liệu: đầu/cuối mỗi chuỗi mà mã dùng (nạp vị trí, nạp độ dài, ghi chuỗi)
  for (const h of dsHàm) {
    sauDữLiệu.push(`${từCủa(gói, 0, 1)} ${h.tên} ${h.thamSố}`);
    if (h.biến) sauDữLiệu.push(`  ${từCủa(gói, 0, 2)} ${h.biến}`);
    const b = h.lệnh, vừaNạp = []; let i = 0, thụt = 1;
    while (i < b.length) {
      let op = b[i++];
      if (op >= 2 && op <= 4) op = [op, b[i++]];       // khối / lặp / nếu mang theo kiểu khối
      const m = theoMã[khóa(op)];
      if (!m) throw new Error(`Mã ${khóa(op)} không có trong lõi`);
      const [w, nHạng] = m, đối = [];
      if (op === MÃ_ĐỌC_Ô || op === MÃ_LƯU_Ô) {        // byte canh lề (phải là 4 byte) rồi độ lệch
        let canh, lệch; [canh, i] = đọcUleb(b, i);
        if (canh !== CANH) throw new Error(`Lệnh ${w} canh lề 2^${canh} byte, bản này chỉ đọc canh lề 4 byte`);
        [lệch, i] = đọcUleb(b, i); đối.push(lệch); dùngÔ = true;
      }
      else for (let k = 0; k < nHạng; k++) {
        let x;
        if (op === MÃ_NẠP) [x, i] = đọcSleb(b, i);
        else { [x, i] = đọcUleb(b, i); if (op === MÃ_GỌI) x = x < nhập.length ? { sẵn: nhập[x] } : dsHàm[x - nhập.length].tên; }
        đối.push(x);
      }
      if (đối[0] && đối[0].sẵn !== undefined) {
        const [a, c] = vừaNạp.slice(-2);
        if (đối[0].sẵn === 2 && vừaNạp.length >= 2 && a >= 0 && c >= 0 && a + c <= dữLiệu.length) { cắt.add(a); cắt.add(a + c); }
        sauDữLiệu.push("  ".repeat(thụt) + từCủa(gói, 3, đối[0].sẵn)); vừaNạp.length = 0; continue;
      }
      if (op === MÃ_NẠP) vừaNạp.push(đối[0]); else vừaNạp.length = 0;
      if (op === 11 || op === 5) thụt--;              // hết, không_thì lùi vào
      sauDữLiệu.push("  ".repeat(Math.max(thụt, 0)) + [w, ...đối].join(" "));
      if (Array.isArray(op) || op === 5) thụt++;
    }
  }
  // cỡ bộ nhớ chỉ ghi ra khi khác với cỡ ghép() tự chọn
  const tựCó = dữLiệu.length > 0 || nhập.includes(2) || dùngÔ, tựTrang = Math.max(1, Math.ceil(dữLiệu.length / TRANG));
  if (trang !== null && (!tựCó || trang !== tựTrang)) dòng.push(`${từCủa(gói, 0, 4)} ${trang}`);
  const mốc = [...cắt].sort((a, b) => a - b);
  for (let k = 0; k + 1 < mốc.length; k++) dòng.push(`${từCủa(gói, 0, 3)} ${viếtChuỗi(dữLiệu.slice(mốc[k], mốc[k + 1]))}`);
  return [...dòng, ...sauDữLiệu].join("\n");
}

// Đổi vỏ: cùng một bài tầng 3, viết lại bằng từ của gói khác (đi qua byte)
const đổiVỏ = (vănBản, góiNguồn, góiĐích) => đọcNgược(ghép(vănBản, góiNguồn), góiĐích);

// Mã máy dạng chữ: đọc dãy hex ("00 61 73 6D ...") hoặc dãy bit ("00000000 01100001 ...") thành byte
function đọcMãMáy(chữ) {
  const gọn = chữ.replace(/0x/gi, "").replace(/[\s,]/g, "");
  if (/^[01]+$/.test(gọn) && gọn.length >= 8) {            // chỉ có 0 và 1: coi là dãy bit
    if (gọn.length % 8 === 0) return new Uint8Array(gọn.match(/.{8}/g).map(x => parseInt(x, 2)));
    throw new Error(`${gọn.length} bit, không chia hết cho 8 (thừa ${gọn.length % 8} bit)`);
  }
  if (!/^[0-9a-f]+$/i.test(gọn)) throw new Error("Mã máy chỉ được có chữ số hex (0-9, A-F) hoặc bit (0, 1)");
  if (gọn.length % 2) throw new Error(`${gọn.length} chữ số hex, phải là số chẵn (mỗi byte 2 chữ số)`);
  return new Uint8Array(gọn.match(/../g).map(x => parseInt(x, 16)));
}

// Đối số khi chạy: phải là số nguyên i32, đủ số lượng
function đốiSố(dsChữ, cần, tênHàm) {
  if (dsChữ.length !== cần) throw new Error(`Hàm "${tênHàm}" cần ${cần} đối, đưa ${dsChữ.length}`);
  return dsChữ.map((x, k) => {
    const c = String(x).trim();
    if (!/^-?\d+$/.test(c) || Number(c) < -2147483648 || Number(c) > 2147483647)
      throw new Error(`Đối ${k + 1} của "${tênHàm}" là "${c}", cần số nguyên từ -2147483648 đến 2147483647`);
    return Number(c);
  });
}

// Lỗi lúc chạy (bẫy của WebAssembly) nói bằng lời thường
function lỗiChạy(e) {
  const m = String(e && e.message || e);
  if (/divide by zero|remainder by zero/i.test(m)) return "chia cho 0";
  if (/unrepresentable|integer overflow/i.test(m)) return "tràn số: -2147483648 chia -1 không ra số i32";
  if (/call stack|too much recursion/i.test(m)) return "gọi hàm lồng nhau quá sâu (đệ quy không dừng?)";
  if (/unreachable/i.test(m)) return "chạy tới chỗ không được tới";
  if (/out of bounds/i.test(m)) return "đọc hay ghi ra ngoài bộ nhớ";
  return m;
}

const bit = byte => [...byte].map(x => x.toString(2).padStart(8, "0")).join(" ");
const hex = byte => [...byte].map(x => x.toString(16).toUpperCase().padStart(2, "0")).join(" ");
// Chạy: các hàm có sẵn gửi chữ cho ghiRa (mặc định ghi thẳng ra màn hình; "in" tự thêm xuống dòng).
// Trả về các hàm của bài (bộ nhớ "@" không nằm trong đó).
// Dữ liệu nhập: các số nguyên cách nhau bởi khoảng trắng (dấu cách, tab, xuống dòng). nguồn là cả chuỗi, hoặc một hàm
// trả từng khúc chữ (null là hết; dùng cho bàn phím, đọc tới đâu lấy tới đó). Mỗi lần gọi lấy ra số kế tiếp.
const lờiHếtNhập = "hết dữ liệu nhập: bài cần thêm một số";
const lờiSốNhậpSai = t => `"${t}" không phải số nguyên (nhập số từ -2147483648 đến 2147483647)`;
function tạoNhập(nguồn = "") {
  let đệm = typeof nguồn === "string" ? nguồn : "", còn = typeof nguồn === "function";
  const thêm = () => { const k = còn ? nguồn() : null; if (k == null) { còn = false; return false; } đệm += k; return true; };
  return () => {
    for (;;) { đệm = đệm.replace(/^\s+/u, ""); if (đệm || !thêm()) break; }
    if (!đệm) throw new Error(lờiHếtNhập);
    let m; while ((m = đệm.match(/^\S+/u))[0].length === đệm.length && thêm()) {}   // số có thể bị cắt giữa hai khúc
    const t = (m = đệm.match(/^\S+/u))[0]; đệm = đệm.slice(t.length);
    if (!/^[+-]?\d+$/.test(t) || Number(t) < -2147483648 || Number(t) > 2147483647) throw new Error(lờiSốNhậpSai(t));
    return Number(t) | 0;
  };
}
const lờiNgoàiMảng = (cs, n) => `chỉ số ${cs} nằm ngoài mảng (mảng có ${n} phần tử, chỉ số từ 0 đến ${n - 1})`;
const ghiMặcĐịnh = typeof process !== "undefined" && process.stdout ? s => process.stdout.write(s) : s => console.log(s);
function chạy(byte, ghiRa = ghiMặcĐịnh, nguồnNhập = "") {
  let bộNhớ = null; const nhập = tạoNhập(nguồnNhập);
  const chuỗi = (vt, dài) => {
    vt >>>= 0; dài >>>= 0;
    if (!bộNhớ) throw new Error("mô-đun không có bộ nhớ để đọc chuỗi");
    if (vt + dài > bộNhớ.buffer.byteLength) throw new Error(`chuỗi nằm ngoài bộ nhớ (vị trí ${vt}, dài ${dài}, bộ nhớ có ${bộNhớ.buffer.byteLength} byte)`);
    return new TextDecoder().decode(new Uint8Array(bộNhớ.buffer, vt, dài));
  };
  const xuất = new WebAssembly.Instance(new WebAssembly.Module(byte), { [MÔ_ĐUN_SẴN]: {
    [tênNhập(1)]: x => { ghiRa(x + "\n"); }, [tênNhập(2)]: (vt, dài) => { ghiRa(chuỗi(vt, dài)); }, [tênNhập(3)]: x => { ghiRa(String(x)); },
    [tênNhập(4)]: (cs, n) => { throw new Error(lờiNgoàiMảng(cs, n)); }, [tênNhập(5)]: () => nhập(),
  } }).exports;
  bộNhớ = xuất["@"] instanceof WebAssembly.Memory ? xuất["@"] : null;
  const ra = {};
  for (const [k, v] of Object.entries(xuất)) if (typeof v === "function") ra[k] = v;
  return ra;
}
const giống = (a, b) => a.length === b.length && [...a].every((x, i) => x === b[i]);

module.exports = { tạoNhập, lờiHếtNhập, lờiSốNhậpSai, lờiNgoàiMảng, TRANG, TRANG_TỐI_ĐA, đốiSố, lỗiChạy, LÕI, HÀM_SẴN, tháoĐủ, đọcChuỗi, viếtChuỗi, tra, tênTrungLập, ghép, nạpGói, góiCóSẵn, tháo, đọcNgược, đổiVỏ, đọcMãMáy, bit, từCủa, uleb, sleb, đọcUleb, đọcSleb, hex, chạy, giống, chuẩn };
