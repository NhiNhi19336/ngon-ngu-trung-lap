// Tầng 3 <-> tầng 4: ghép lệnh chữ thành byte WebAssembly, và đọc ngược byte ra chữ.
// Gói ngôn ngữ = { từ: [loại, mã, số toán hạng] }
//   loại 0 = chỉ thị     (mã 1 = khai báo hàm: tên + số tham số; mã 2 = số biến cục bộ)
//   loại 1 = lệnh máy    (mã là byte thật, hoặc một dãy byte như [4, 127])
//   loại 2 = từ khóa câu (chỉ dùng ở tầng 1, không sinh byte; mã 1 = vòng "khi")
//   loại 3 = hàm có sẵn của máy chủ (mã 1 = in một số nguyên ra màn hình). Mô-đun nhập nó từ ngoài
//            dưới tên trung lập: mô-đun "@", tên "3:1". Không dùng thì mô-đun không có đoạn nhập.
// Số đi kèm ghi bằng LEB128: có dấu cho "nạp" (i32.const), không dấu cho mọi chỗ khác.
//
// Lõi không thuộc tiếng nào: nó là danh sách nghĩa LÕI bên dưới, mỗi nghĩa là một con số của mã máy.
// Gói tiếng nào (kể cả tiếng Anh) cũng chỉ đặt tên hiển thị cho các nghĩa đó, ngang hàng nhau.
// Gói thiếu tên cho nghĩa nào thì nghĩa đó hiện bằng tên trung lập: @ + số lệnh.
//   @33 = lệnh 33 (gán)   @4.127 = dãy [4, 127] (nếu ra giá trị)   @0:1 = khai báo hàm   @0:2 = số biến   @2:1 = vòng khi
//   @3:1 = in một số nguyên
const fs = require("fs");

// [loại, mã, số toán hạng] của mọi nghĩa ngôn ngữ biết
const LÕI = [
  [0, 1, 0], [0, 2, 0],
  [1, 32, 1], [1, 33, 1], [1, 34, 1], [1, 65, 1],
  [1, 106, 0], [1, 107, 0], [1, 108, 0], [1, 109, 0], [1, 111, 0],
  [1, 74, 0], [1, 72, 0], [1, 70, 0], [1, 71, 0], [1, 78, 0], [1, 76, 0], [1, 69, 0],
  [1, [4, 127], 0], [1, [4, 64], 0], [1, 5, 0], [1, [2, 64], 0], [1, [3, 64], 0],
  [1, 12, 1], [1, 13, 1], [1, 15, 0], [1, 16, 1], [1, 26, 0], [1, 11, 0],
  [2, 1, 0],
  [3, 1, 0],
];
// Hàm có sẵn (loại 3): số tham số i32 nhận vào, có trả giá trị hay không
const HÀM_SẴN = { 1: { thamSố: 1, trả: false } };   // 1 = in số nguyên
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

// ---- Ghép: chữ tầng 3 -> byte. Một bài có thể có nhiều hàm, hàm nào cũng được xuất ra ----
function ghép(vănBản, gói) {
  const dsHàm = []; let hàm = null;
  chuẩn(vănBản).split("\n").forEach((dòng, k) => {
    const từ = dòng.split("#")[0].trim().split(/\s+/).filter(Boolean);
    if (từ.length === 0) return;
    const chỗ = `Dòng ${k + 1}`, mục = tra(gói, từ[0]);
    if (!mục) throw new Error(`${chỗ}: không biết từ "${từ[0]}" trong gói này`);
    const [loại, mã, nHạng] = mục, đối = từ.slice(1);
    if (loại === 0 && mã === 1) {
      if (đối.length !== 2) throw new Error(`${chỗ}: "${từ[0]}" cần tên hàm và số tham số`);
      hàm = { tên: đối[0], thamSố: sốNguyên(đối[1], chỗ), biến: 0, thân: [] };
      dsHàm.push(hàm); return;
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
    if (mã === MÃ_GỌI) hàm.thân.push({ gọi: đối[0], chỗ });   // tên hàm, ghép xong mới đổi ra số
    else for (const x of đối) hàm.thân.push(...(mã === MÃ_NẠP ? sleb(sốNguyên(x, chỗ, true)) : uleb(sốNguyên(x, chỗ))));
  });
  if (dsHàm.length === 0) throw new Error("Chưa có hàm nào (thiếu từ khai báo hàm)");

  // Hàm có sẵn nào được dùng thì nhập vào, xếp theo mã; hàm nhập đứng trước hàm của bài trong bảng chỉ số
  const sẵn = [...new Set(dsHàm.flatMap(h => h.thân.filter(x => x && x.sẵn !== undefined).map(x => x.sẵn)))].sort((a, b) => a - b);
  const sốNhập = sẵn.length;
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
    ...đoạn(7, vec(dsHàm.map((h, i) => [...tên(h.tên), 0, ...uleb(sốNhập + i)]))),  // xuất theo tên
    ...đoạn(10, vec(dsHàm.map(thân))),                                              // thân
  ]);
}

// ---- Tháo: byte -> { nhập: [mã hàm có sẵn...], hàm: [{ tên, thamSố, biến, lệnh }] } ----
// Đọc loại mô-đun mà ghép() tạo ra. Trong lệnh "gọi", chỉ số nhỏ hơn số hàm nhập là hàm có sẵn.
function tháoĐủ(byte) {
  const b = [...byte]; let i = 8;
  const kiểu = [], kiểuHàm = [], tênHàm = {}, các = [], nhập = [];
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
  return { nhập, hàm: các.map((h, k) => ({ tên: tênHàm[sốNhập + k] ?? `hàm${k}`, thamSố: kiểu[kiểuHàm[k]], ...h })) };
}
const tháo = byte => tháoĐủ(byte).hàm;

// ---- Đọc ngược: byte -> chữ tầng 3, bằng từ của gói bất kỳ ----
function đọcNgược(byte, gói) {
  const theoMã = {};
  for (const m of LÕI) if (m[0] === 1) theoMã[khóa(m[1])] = [tênTrungLập(1, m[1]), m[2]];
  for (const [w, m] of Object.entries(gói)) if (m[0] === 1) theoMã[khóa(m[1])] = [w, m[2]];
  const { nhập, hàm: dsHàm } = tháoĐủ(byte), dòng = [];
  for (const h of dsHàm) {
    dòng.push(`${từCủa(gói, 0, 1)} ${h.tên} ${h.thamSố}`);
    if (h.biến) dòng.push(`  ${từCủa(gói, 0, 2)} ${h.biến}`);
    const b = h.lệnh; let i = 0, thụt = 1;
    while (i < b.length) {
      let op = b[i++];
      if (op >= 2 && op <= 4) op = [op, b[i++]];       // khối / lặp / nếu mang theo kiểu khối
      const m = theoMã[khóa(op)];
      if (!m) throw new Error(`Mã ${khóa(op)} không có trong lõi`);
      const [w, nHạng] = m, đối = [];
      for (let k = 0; k < nHạng; k++) {
        let x;
        if (op === MÃ_NẠP) [x, i] = đọcSleb(b, i);
        else { [x, i] = đọcUleb(b, i); if (op === MÃ_GỌI) x = x < nhập.length ? { sẵn: nhập[x] } : dsHàm[x - nhập.length].tên; }
        đối.push(x);
      }
      if (đối[0] && đối[0].sẵn !== undefined) { dòng.push("  ".repeat(thụt) + từCủa(gói, 3, đối[0].sẵn)); continue; }
      if (op === 11 || op === 5) thụt--;              // hết, không_thì lùi vào
      dòng.push("  ".repeat(Math.max(thụt, 0)) + [w, ...đối].join(" "));
      if (Array.isArray(op) || op === 5) thụt++;
    }
  }
  return dòng.join("\n");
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
  return m;
}

const bit = byte => [...byte].map(x => x.toString(2).padStart(8, "0")).join(" ");
const hex = byte => [...byte].map(x => x.toString(16).toUpperCase().padStart(2, "0")).join(" ");
// Chạy: hàm có sẵn "in" gửi từng số cho ghiRa (mặc định in ra màn hình, mỗi số một dòng)
const chạy = (byte, ghiRa = x => console.log(x)) =>
  new WebAssembly.Instance(new WebAssembly.Module(byte), { [MÔ_ĐUN_SẴN]: { [tênNhập(1)]: x => { ghiRa(x); } } }).exports;
const giống = (a, b) => a.length === b.length && [...a].every((x, i) => x === b[i]);

module.exports = { đốiSố, lỗiChạy, LÕI, HÀM_SẴN, tháoĐủ, tra, tênTrungLập, ghép, nạpGói, góiCóSẵn, tháo, đọcNgược, đổiVỏ, đọcMãMáy, bit, từCủa, uleb, sleb, đọcUleb, đọcSleb, hex, chạy, giống, chuẩn };
