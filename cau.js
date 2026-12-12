// Tầng 1 -> tầng 3: đọc câu (kiểu "hàm tăng(a, b) { trả_về a + b }") và sinh lệnh chữ.
// Từ khóa câu lấy từ gói, nên cùng một bộ đọc hiểu được mọi tiếng:
//   khai báo hàm = mục [0,1]   biến = [0,2]   nếu = [1,[4,127]]   không_thì = [1,5]
//   trả_về = [1,15]            khi = [2,1]                    in = [3,1] (hàm có sẵn: in một số nguyên)
//   mảng = [2,2] (khai báo mảng số nguyên, chỉ dùng trong câu)    nhập = [3,5] (hàm có sẵn: nhập một số nguyên)
//   phần_nguyên = [2,3] (số nguyên lớn nhất không vượt quá x, chỉ dùng trong câu)
// Dấu phép tính là chung cho mọi tiếng: + - * / %  == != < > <= >=  =  [ ]
//
// Ngữ pháp:
//   bài       := ( hàm | khai_mảng )*
//   khai_mảng := MẢNG tên [ số ]   mảng số nguyên 32 bit, đủ số phần tử, ban đầu toàn 0; khai ở ngoài hàm,
//                                  mọi hàm dùng chung; chỉ số từ 0 đến số phần tử - 1, ngoài khoảng đó thì dừng và báo lỗi
//   hàm       := HÀM tên ( tham_số, ... ) { lệnh* }
//   lệnh      := BIẾN tên = bt | tên = bt | tên [ bt ] = bt | TRẢ_VỀ bt   (gán phần tử: tính chỉ số trước, giá trị sau)
//              | NẾU ( bt ) { lệnh* } [ KHÔNG_THÌ { lệnh* } | KHÔNG_THÌ NẾU ... ]
//              | KHI ( bt ) { lệnh* } | IN ( phần, ... )   (dấu ; giữa các lệnh là tùy chọn)
//   phần      := "chuỗi" | bt      in ghi các phần nối liền nhau trên một dòng (không tự thêm dấu cách) rồi xuống dòng
//   chuỗi     := "..." với \" \\ \n \t; bản này chuỗi chỉ dùng trong in(...)
//   bt        := cộng [ so_sánh cộng ]
//   cộng      := nhân ( (+|-) nhân )*
//   nhân      := đơn ( (*|/|%) đơn )*
//   đơn       := số | tên | tên ( bt, ... ) | tên [ bt ] | ( bt ) | - đơn | NHẬP ( )
//                NHẬP() lấy số nguyên kế tiếp trong dữ liệu nhập; hết số hay gặp chữ không phải số thì dừng và báo lỗi
//              | PHẦN_NGUYÊN ( bt )   số nguyên lớn nhất không vượt quá bt (phần_nguyên(-2.5) = -3)
//   số        := chữ số, hoặc số thực có chữ số hai bên dấu chấm: 3.5, 0.25, 2.0 (dấu phẩy là dấu ngăn đối, không dùng trong số)
// Hai kiểu số: số nguyên (i32) và số thực (f64). Biến mang kiểu của giá trị khai báo đầu tiên (biến x = 0.0 là số thực).
// Phép tính có một vế số thực thì vế kia đổi sang số thực (đổi chính xác, không mất gì) và kết quả là số thực;
// 7 / 2 = 3 (chia số nguyên), 7.0 / 2 = 3.5. % chỉ dùng cho số nguyên. So sánh luôn ra số nguyên 1 hoặc 0.
// Số thực không tự đổi sang số nguyên (sẽ mất phần lẻ): muốn đổi thì viết phần_nguyên(x). Bản này: đối và kết quả của hàm,
// phần tử mảng, chỉ số, điều kiện của nếu / khi đều là số nguyên.
//              | NẾU ( bt ) { bt } KHÔNG_THÌ { bt }  (nếu dùng như một giá trị)
const { ghép, từCủa, chuẩn, tra: traTừ, viếtChuỗi, viếtSốThực, TRANG, TRANG_TỐI_ĐA } = require("./ghep.js");

const VAI = { hàm: [0, 1], biến: [0, 2], nếu: [1, [4, 127]], không_thì: [1, 5], trả_về: [1, 15], khi: [2, 1], in: [3, 1], mảng: [2, 2], nhập: [3, 5], phần_nguyên: [2, 3] };
const giốngMã = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Cây tiền tố cho từ khóa câu của gói (đọc từng ký tự như trie.js)
function câyTừKhóa(gói) {
  const gốc = {};
  for (const [w, m] of Object.entries(gói))
    for (const [vai, [loại, mã]] of Object.entries(VAI))
      if (m[0] === loại && giốngMã(m[1], mã)) { let n = gốc; for (const ch of Array.from(w)) n = n[ch] ??= {}; n.$ = vai; }
  const vaiTL = w => { const m = w[0] === "@" && traTừ({}, w); if (!m) return null;
    for (const [vai, [loại, mã]] of Object.entries(VAI)) if (m[0] === loại && giốngMã(m[1], mã)) return vai; return null; };
  return w => { if (w[0] === "@") return vaiTL(w); let n = gốc; for (const ch of Array.from(w)) { n = n[ch]; if (!n) return null; } return n.$ ?? null; };
}

const THOÁT = { '"': '"', "\\": "\\", n: "\n", t: "\t" };

// ---- Bộ tách chữ ----
// Văn bản không chuẩn hóa NFC cả khối: tên và từ khóa chuẩn hóa từng chữ, chuỗi chuẩn hóa từng đoạn chữ thường giữa các
// dấu thoát. Nhờ vậy dấu tổ hợp đứng sau \n hay \t không dính vào chữ n, t (n + dấu ngã sẽ thành ñ nếu chuẩn hóa cả khối).
function tách(mã, gói) {
  const tra = câyTừKhóa(gói), ra = [];
  const tênTL = Object.values(VAI).map(([l, m]) => l === 1 ? "@" + [].concat(m).join(".") : `@${l}:${m}`).join(", ");
  const mẫu = /(\s+)|(\/\/[^\n]*)|([\p{L}_][\p{L}\p{M}\p{N}_]*|@\d+(?:[.:]\d+)*)|(\d+(?:\.\d+)?)|(==|!=|<=|>=|[(){}\[\],;=+\-*\/%<>])|("(?:[^"\\\n]|\\.)*")/uy;
  let i = 0, dòng = 1;
  while (i < mã.length) {
    mẫu.lastIndex = i;
    const m = mẫu.exec(mã);
    if (!m && mã[i] === '"') throw new Error(`Dòng ${dòng}: chuỗi chưa đóng (thiếu dấu " trên cùng dòng)`);
    if (!m && mã[i] === ".") throw new Error(`Dòng ${dòng}: số thực viết đủ chữ số hai bên dấu chấm, ví dụ 3.0 hay 0.5`);
    if (!m) throw new Error(`Dòng ${dòng}: ký tự lạ "${mã[i]}"`);
    if (m[3]) m[3] = chuẩn(m[3]);
    if (m[3] && m[3][0] === "@" && !tra(m[3])) throw new Error(`Dòng ${dòng}: "${m[3]}" không phải từ khóa câu (tên trung lập trong câu chỉ dùng cho ${tênTL})`);
    if (m[3]) { const vai = tra(m[3]); ra.push(vai ? { k: "khóa", vai, v: m[3], dòng } : { k: "tên", v: m[3], dòng }); }
    else if (m[4]) ra.push({ k: "số", v: Number(m[4]), thực: m[4].includes("."), thô: m[4], dòng });
    else if (m[5]) ra.push({ k: "dấu", v: m[5], dòng });
    else if (m[6]) {
      const v = m[6].slice(1, -1).split(/(\\.)/u).map((đ, k) => {
        if (k % 2 === 0) return chuẩn(đ);              // đoạn chữ thường
        if (đ[1] in THOÁT) return THOÁT[đ[1]];
        throw new Error(`Dòng ${dòng}: "${đ}" không dùng được trong chuỗi (dùng \\" \\\\ \\n \\t)`);
      }).join("");
      ra.push({ k: "chuỗi", v, dòng });
    }
    dòng += (m[0].match(/\n/g) || []).length; i += m[0].length;
  }
  return ra;
}

// ---- Bộ phân tích: ra cây AST ----
function phânTích(tk) {
  let i = 0;
  const xem = () => tk[i], lấy = () => tk[i++];
  const chỗ = () => `Dòng ${(tk[i] ?? tk[tk.length - 1] ?? { dòng: 1 }).dòng}`;
  const là = (v, t = xem()) => t && t.k === "dấu" && t.v === v;
  const làKhóa = (vai, t = xem()) => t && t.k === "khóa" && t.vai === vai;
  const cần = v => { if (!là(v)) throw new Error(`${chỗ()}: cần "${v}"${xem() ? `, gặp "${xem().v}"` : ""}`); lấy(); };
  const cầnTên = () => { const t = lấy(); if (!t || t.k !== "tên") throw new Error(`${chỗ()}: cần một tên${t ? `, gặp "${t.v}"` : ""}`); return t.v; };

  const đơn = () => {
    const t = xem();
    if (!t) throw new Error(`${chỗ()}: câu kết thúc giữa chừng`);
    if (t.k === "số") { lấy(); return { số: t.v, thực: t.thực, dòng: t.dòng }; }
    if (là("-")) {                                    // -5 là một số; -(x) đổi dấu (số nguyên: 0 - x, tràn thì quay vòng như i32)
      lấy(); if (xem() && xem().k === "số") { const s = lấy(); return { số: -s.v, thực: s.thực, dòng: s.dòng }; }
      return { âm: đơn(), dòng: t.dòng };
    }
    if (là("(")) { lấy(); const x = biểuThức(); cần(")"); return x; }
    if (làKhóa("nếu")) {
      lấy(); cần("("); const đk = biểuThức(); cần(")");
      cần("{"); const có = biểuThức(); cần("}");
      if (!làKhóa("không_thì")) throw new Error(`${chỗ()}: "nếu" dùng như giá trị thì cần cả nhánh không_thì`);
      lấy(); cần("{"); const không = biểuThức(); cần("}");
      return { chọn: đk, có, không, dòng: t.dòng };
    }
    if (t.k === "tên") {
      lấy();
      if (là("[")) { lấy(); const chỉSố = biểuThức(); cần("]"); return { phầnTử: t.v, chỉSố, dòng: t.dòng }; }
      if (!là("(")) return { tên: t.v, dòng: t.dòng };
      lấy(); const đối = [];
      while (!là(")")) { đối.push(biểuThức()); if (là(",")) lấy(); else break; }
      cần(")"); return { gọi: t.v, đối, dòng: t.dòng };
    }
    if (làKhóa("in")) throw new Error(`${chỗ()}: "${t.v}" là lệnh in ra màn hình, không cho ra giá trị để tính tiếp`);
    if (làKhóa("mảng")) throw new Error(`${chỗ()}: "${t.v}" khai báo mảng ở ngoài hàm, không dùng làm giá trị được`);
    if (làKhóa("nhập")) {
      lấy(); cần("(");
      if (!là(")")) throw new Error(`${chỗ()}: "${t.v}" không nhận đối, viết ${t.v}()`);
      lấy(); return { nhập: true };
    }
    if (làKhóa("phần_nguyên")) {
      lấy(); cần("("); const x = biểuThức();
      if (là(",")) throw new Error(`${chỗ()}: "${t.v}" nhận đúng một đối`);
      cần(")"); return { phầnNguyên: x, dòng: t.dòng };
    }
    if (t.k === "chuỗi") throw new Error(`${chỗ()}: chuỗi chữ bản này chỉ dùng được trong in(...)`);
    throw new Error(`${chỗ()}: cần số, tên hoặc "(", gặp "${t.v}"`);
  };
  const tầng = (các, dưới) => () => {
    let tr = dưới();
    while (xem() && xem().k === "dấu" && các.includes(xem().v)) { const d = xem().dòng, op = lấy().v; tr = { op, trái: tr, phải: dưới(), dòng: d }; }
    return tr;
  };
  const nhân = tầng(["*", "/", "%"], đơn);
  const cộng = tầng(["+", "-"], nhân);
  const biểuThức = () => {
    const tr = cộng();
    if (xem() && xem().k === "dấu" && ["==", "!=", "<", ">", "<=", ">="].includes(xem().v)) { const d = xem().dòng, op = lấy().v; return { op, trái: tr, phải: cộng(), dòng: d }; }
    return tr;
  };

  const khốiLệnh = () => { cần("{"); const ds = []; while (!là("}")) { if (!xem()) throw new Error(`${chỗ()}: thiếu "}"`); ds.push(lệnh()); } lấy(); return ds; };
  const lệnh = () => {
    const t = xem(), d = t.dòng;
    let kq;
    if (làKhóa("biến")) { lấy(); const tên = cầnTên(); cần("="); kq = { khaiBáo: tên, giáTrị: biểuThức(), dòng: d }; }
    else if (làKhóa("trả_về")) { lấy(); kq = { trảVề: biểuThức(), dòng: d }; }
    else if (làKhóa("nếu")) {
      lấy(); cần("("); const đk = biểuThức(); cần(")");
      const có = khốiLệnh(); let không = [];
      if (làKhóa("không_thì")) { lấy(); không = làKhóa("nếu") ? [lệnh()] : khốiLệnh(); }
      kq = { nếu: đk, có, không, dòng: d };
    }
    else if (làKhóa("khi")) { lấy(); cần("("); const đk = biểuThức(); cần(")"); kq = { khi: đk, thân: khốiLệnh(), dòng: d }; }
    else if (làKhóa("in")) {
      lấy(); cần("("); const phần = [];
      do { const t = xem(); phần.push(t && t.k === "chuỗi" ? { chuỗi: lấy().v } : biểuThức()); } while (là(",") && lấy());
      cần(")"); kq = { in: phần };
    }
    else if (t.k === "tên" && là("[", tk[i + 1])) {
      lấy(); lấy(); const chỉSố = biểuThức(); cần("]"); cần("=");
      kq = { gánPhầnTử: t.v, chỉSố, giáTrị: biểuThức(), dòng: d };
    }
    else if (làKhóa("mảng")) throw new Error(`Dòng ${d}: mảng khai báo ở ngoài hàm (mọi hàm dùng chung), không khai trong hàm`);
    else if (làKhóa("nhập")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số, cần cất vào đâu đó, ví dụ: biến n = ${t.v}()`);
    else if (làKhóa("phần_nguyên")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số, cần cất vào đâu đó, ví dụ: biến n = ${t.v}(x)`);
    else if (t.k === "tên" && là("=", tk[i + 1])) { lấy(); lấy(); kq = { gán: t.v, giáTrị: biểuThức(), dòng: d }; }
    else throw new Error(`Dòng ${d}: không hiểu lệnh bắt đầu bằng "${t.v}"`);
    if (là(",") && tk[i - 1].k === "số" && tk[i + 1] && tk[i + 1].k === "số")
      throw new Error(`Dòng ${xem().dòng}: số thực viết bằng dấu chấm, không dùng dấu phẩy: viết ${tk[i - 1].thô}.${tk[i + 1].thô}, không phải ${tk[i - 1].thô},${tk[i + 1].thô}`);
    if (là(";")) lấy();
    return kq;
  };

  const dsHàm = [], dsMảng = [];
  while (xem()) {
    if (làKhóa("mảng")) {
      const d = lấy().dòng, tên = cầnTên(); cần("[");
      const t = lấy();
      if (!t || t.k !== "số") throw new Error(`Dòng ${d}: mảng "${tên}" cần số phần tử là một số viết sẵn, ví dụ ${tên}[10]`);
      cần("]"); if (là(";")) lấy();
      dsMảng.push({ tên, dài: t.v, dòng: d }); continue;
    }
    if (!làKhóa("hàm")) throw new Error(`${chỗ()}: phải bắt đầu bằng từ khai báo hàm (hoặc mảng), gặp "${xem().v}"`);
    lấy(); const tên = cầnTên(), thamSố = []; cần("(");
    while (!là(")")) { thamSố.push(cầnTên()); if (là(",")) lấy(); else break; }
    cần(")");
    dsHàm.push({ tên, thamSố, thân: khốiLệnh() });
  }
  if (dsHàm.length === 0) throw new Error("Câu rỗng: chưa có hàm nào");
  dsHàm.mảng = dsMảng;                               // mảng của cả bài đi kèm danh sách hàm
  return dsHàm;
}

// ---- Sinh lệnh tầng 3 bằng từ của chính gói đó ----
const PHÉP = { "+": 106, "-": 107, "*": 108, "/": 109, "%": 111, "==": 70, "!=": 71, "<": 72, ">": 74, "<=": 76, ">=": 78 };
const PHÉP_THỰC = { "+": 160, "-": 161, "*": 162, "/": 163, "==": 97, "!=": 98, "<": 99, ">": 100, "<=": 101, ">=": 102 };
const SO_SÁNH = new Set(["==", "!=", "<", ">", "<=", ">="]);
const NGUYÊN = "nguyên", THỰC = "thực";

function sinh(dsHàm, gói) {
  const từ = (loại, mã) => từCủa(gói, loại, mã);
  const W = {
    hàm: từ(0, 1), biến: từ(0, 2), lấy: từ(1, 32), gán: từ(1, 33), nạp: từ(1, 65), nếu: từ(1, [4, 127]),
    nếuLàm: từ(1, [4, 64]), khôngThì: từ(1, 5), khối: từ(1, [2, 64]), lặp: từ(1, [3, 64]), thoát: từ(1, 12),
    thoátNếu: từ(1, 13), bằngKhông: từ(1, 69), trảVề: từ(1, 15), gọi: từ(1, 16), hết: từ(1, 11), in: từ(3, 1),
    ghiChuỗi: từ(3, 2), ghiSố: từ(3, 3), dữLiệu: từ(0, 3),
    bộNhớ: từ(0, 4), gánGiữ: từ(1, 34), nhân: từ(1, 108), đọcÔ: từ(1, 40), lưuÔ: từ(1, 54),
    lớnHơnBằngKD: từ(1, 79), dừng: từ(1, 0), báoNgoàiMảng: từ(3, 4), nhập: từ(3, 5),
    biếnThực: từ(0, 5), nạpThực: từ(1, 68), đổiDấuThực: từ(1, 154), làmTrònXuống: từ(1, 156), đổiThực: từ(1, 183),
    đổiNguyên: từ(1, 170), ghiSốThực: từ(3, 6),
  };
  const sốThamSố = new Map(dsHàm.map(h => [h.tên, h.thamSố.length]));
  // Mảng: mỗi phần tử 4 byte; nền (vị trí đầu) chỉ biết được sau khi xếp xong chuỗi, nên lệnh đọc/lưu ô ghi trễ
  const mảng = new Map();
  for (const m of dsHàm.mảng ?? []) {
    if (mảng.has(m.tên)) throw new Error(`Dòng ${m.dòng}: mảng "${m.tên}" đã khai báo rồi`);
    if (sốThamSố.has(m.tên)) throw new Error(`Dòng ${m.dòng}: "${m.tên}" vừa là tên hàm vừa là tên mảng`);
    if (!Number.isInteger(m.dài) || m.dài < 1) throw new Error(`Dòng ${m.dòng}: mảng "${m.tên}" cần ít nhất 1 phần tử`);
    if (m.dài > TRANG * TRANG_TỐI_ĐA / 4) throw new Error(`Dòng ${m.dòng}: mảng "${m.tên}" có ${m.dài} phần tử, quá bộ nhớ tối đa 16 MiB`);
    mảng.set(m.tên, { dài: m.dài, nền: null });
  }
  const nền = tên => mảng.get(tên).nền;
  // Chuỗi của cả bài xếp nối tiếp vào bộ nhớ từ vị trí 0, chuỗi giống nhau dùng chung một chỗ
  const chỗChuỗi = new Map(), dsChuỗi = []; let đỉnh = 0;
  const đặtChuỗi = s => {
    if (!chỗChuỗi.has(s)) { const b = new TextEncoder().encode(s); chỗChuỗi.set(s, [đỉnh, b.length]); dsChuỗi.push(s); đỉnh += b.length; }
    return chỗChuỗi.get(s);
  };
  const ra = [];
  for (const h of dsHàm) {
    // Phạm vi theo khối: biến khai báo trong { } chỉ sống trong khối đó, khối khác dùng lại tên được
    const phạmVi = [new Map()]; let sốChỗ = 0, tạm = null;   // tạm: biến giữ chỉ số mảng đang kiểm
    const kiểuChỗ = [], cấpChỗ = k => { kiểuChỗ[sốChỗ] = k; return sốChỗ++; };   // mỗi chỗ (tham số, biến) một kiểu số
    h.thamSố.forEach(t => {
      if (phạmVi[0].has(t)) throw new Error(`Hàm "${h.tên}": tham số "${t}" bị lặp`);
      if (mảng.has(t)) throw new Error(`Hàm "${h.tên}": tham số "${t}" trùng tên một mảng`);
      phạmVi[0].set(t, cấpChỗ(NGUYÊN));
    });
    const dòng = []; let thụt = 1;
    const viết = s => { const lề = "  ".repeat(thụt); dòng.push(typeof s === "function" ? () => lề + s() : lề + s); };
    const mở = s => { viết(s); thụt++; }, đóng = () => { thụt--; viết(W.hết); };
    const tìm = (tên, d) => {
      for (let k = phạmVi.length - 1; k >= 0; k--) if (phạmVi[k].has(tên)) return phạmVi[k].get(tên);
      if (mảng.has(tên)) throw new Error(`Dòng ${d ?? "?"}: "${tên}" là mảng, viết kèm chỉ số: ${tên}[...]`);
      throw new Error(`Dòng ${d ?? "?"}: hàm "${h.tên}" chưa có biến "${tên}"`);
    };
    // Tính địa chỉ phần tử tên[chỉ số] (chưa cộng nền): kiểm 0 <= chỉ số < số phần tử (so không dấu nên số âm cũng bị bắt),
    // sai thì báo rồi dừng; đúng thì để chỉ số * 4 trên ngăn xếp. Nền là độ lệch của lệnh đọc/lưu ô.
    const địaChỉ = (tên, chỉSố, d) => {
      if (!mảng.has(tên)) throw new Error(`Dòng ${d ?? "?"}: không có mảng "${tên}"`);
      const { dài } = mảng.get(tên); tạm ??= cấpChỗ(NGUYÊN);
      cầnNguyên(chỉSố, `Dòng ${d ?? "?"}: chỉ số của mảng "${tên}" là số thực; chỉ số phải là số nguyên (dùng phần_nguyên(...))`);
      bt(chỉSố); viết(`${W.gánGiữ} ${tạm}`); viết(`${W.nạp} ${dài}`); viết(W.lớnHơnBằngKD);
      mở(W.nếuLàm); viết(`${W.lấy} ${tạm}`); viết(`${W.nạp} ${dài}`); viết(W.báoNgoàiMảng); viết(W.dừng); đóng();
      viết(`${W.lấy} ${tạm}`); viết(`${W.nạp} 4`); viết(W.nhân);
    };
    const trongKhối = ds => { phạmVi.push(new Map()); ds.forEach(lệnh); phạmVi.pop(); };

    // Kiểu của một biểu thức, biết trước khi sinh lệnh (để đổi số nguyên sang số thực đúng chỗ)
    const kiểu = n => {
      if ("số" in n) return n.thực ? THỰC : NGUYÊN;
      if ("tên" in n) return kiểuChỗ[tìm(n.tên, n.dòng)];
      if ("âm" in n) return kiểu(n.âm);
      if ("op" in n) return !SO_SÁNH.has(n.op) && (kiểu(n.trái) === THỰC || kiểu(n.phải) === THỰC) ? THỰC : NGUYÊN;
      return NGUYÊN;                                   // nhập, phần tử mảng, gọi hàm, nếu dùng như giá trị, phần_nguyên
    };
    const cầnNguyên = (n, lời) => { if (kiểu(n) === THỰC) throw new Error(lời); };
    const sốNguyênViết = n => {
      if (!Number.isInteger(n.số) || n.số < -2147483648 || n.số > 2147483647) throw new Error(`Số ${n.số} vượt quá i32`);
      return n.số + 0;                                 // + 0: số nguyên -0 là 0 (số nguyên không có -0), đổi sang số thực ra 0.0
    };
    // Sinh n rồi đổi sang số thực nếu cần; số nguyên viết sẵn thì nạp thẳng thành số thực (2 -> 2.0, đúng y như đổi)
    const btThực = n => {
      if ("số" in n && !n.thực) { viết(`${W.nạpThực} ${viếtSốThực(sốNguyênViết(n))}`); return; }
      bt(n); if (kiểu(n) === NGUYÊN) viết(W.đổiThực);
    };
    const bt = n => {
      if ("số" in n) {
        if (n.thực) {
          if (!Number.isFinite(n.số)) throw new Error(`Dòng ${n.dòng ?? "?"}: số thực quá lớn, vượt f64`);
          viết(`${W.nạpThực} ${viếtSốThực(n.số)}`);
        }
        else viết(`${W.nạp} ${sốNguyênViết(n)}`);
      }
      else if ("tên" in n) viết(`${W.lấy} ${tìm(n.tên, n.dòng)}`);
      else if ("nhập" in n) viết(W.nhập);
      else if ("âm" in n) {
        if (kiểu(n.âm) === THỰC) { bt(n.âm); viết(W.đổiDấuThực); }
        else { viết(`${W.nạp} 0`); bt(n.âm); viết(từ(1, PHÉP["-"])); }
      }
      else if ("phầnNguyên" in n) {                    // số nguyên thì giữ nguyên; số thực: làm tròn xuống rồi đổi sang số nguyên
        bt(n.phầnNguyên);
        if (kiểu(n.phầnNguyên) === THỰC) { viết(W.làmTrònXuống); viết(W.đổiNguyên); }
      }
      else if ("phầnTử" in n) { địaChỉ(n.phầnTử, n.chỉSố, n.dòng); viết(() => `${W.đọcÔ} ${nền(n.phầnTử)}`); }
      else if ("gọi" in n) {
        if (!sốThamSố.has(n.gọi)) throw new Error(`Dòng ${n.dòng}: không có hàm "${n.gọi}"`);
        if (sốThamSố.get(n.gọi) !== n.đối.length) throw new Error(`Dòng ${n.dòng}: hàm "${n.gọi}" cần ${sốThamSố.get(n.gọi)} đối, đưa ${n.đối.length}`);
        n.đối.forEach((x, k) => cầnNguyên(x, `Dòng ${n.dòng}: đối ${k + 1} của hàm "${n.gọi}" là số thực; hàm bản này chỉ nhận số nguyên (dùng phần_nguyên(...))`));
        n.đối.forEach(bt); viết(`${W.gọi} ${n.gọi}`);
      }
      else if ("chọn" in n) {
        cầnNguyên(n.chọn, `Dòng ${n.dòng}: điều kiện là số thực; điều kiện phải là phép so sánh hay số nguyên, ví dụ x > 0.0`);
        if (kiểu(n.có) === THỰC || kiểu(n.không) === THỰC) throw new Error(`Dòng ${n.dòng}: "nếu" dùng như giá trị bản này chỉ cho ra số nguyên`);
        bt(n.chọn); mở(W.nếu); bt(n.có); thụt--; mở(W.khôngThì); bt(n.không); đóng();
      }
      else if (kiểu(n.trái) === THỰC || kiểu(n.phải) === THỰC) {   // một vế số thực: cả hai vế tính bằng số thực
        if (n.op === "%") throw new Error(`Dòng ${n.dòng}: phép % (chia lấy dư) chỉ dùng cho số nguyên`);
        btThực(n.trái); btThực(n.phải); viết(từ(1, PHÉP_THỰC[n.op]));
      }
      else { bt(n.trái); bt(n.phải); viết(từ(1, PHÉP[n.op])); }
    };
    const cầnĐiềuKiện = (n, d) => cầnNguyên(n, `Dòng ${d}: điều kiện là số thực; điều kiện phải là phép so sánh hay số nguyên, ví dụ x > 0.0`);
    const lệnh = l => {
      if ("khaiBáo" in l) {
        const đây = phạmVi[phạmVi.length - 1];
        if (đây.has(l.khaiBáo)) throw new Error(`Dòng ${l.dòng}: biến "${l.khaiBáo}" đã có trong khối này rồi`);
        if (mảng.has(l.khaiBáo)) throw new Error(`Dòng ${l.dòng}: biến "${l.khaiBáo}" trùng tên một mảng`);
        const k = kiểu(l.giáTrị); bt(l.giáTrị); đây.set(l.khaiBáo, cấpChỗ(k)); viết(`${W.gán} ${đây.get(l.khaiBáo)}`);
      }
      else if ("gán" in l) {
        const k = tìm(l.gán, l.dòng);
        if (kiểuChỗ[k] === THỰC) btThực(l.giáTrị);
        else { cầnNguyên(l.giáTrị, `Dòng ${l.dòng}: biến "${l.gán}" là số nguyên, không gán số thực được (dùng phần_nguyên(...), hoặc khai báo bằng số thực: biến ${l.gán} = 0.0)`); bt(l.giáTrị); }
        viết(`${W.gán} ${k}`);
      }
      else if ("gánPhầnTử" in l) {
        địaChỉ(l.gánPhầnTử, l.chỉSố, l.dòng);
        cầnNguyên(l.giáTrị, `Dòng ${l.dòng}: mảng "${l.gánPhầnTử}" chứa số nguyên, không gán số thực được (dùng phần_nguyên(...))`);
        bt(l.giáTrị); viết(() => `${W.lưuÔ} ${nền(l.gánPhầnTử)}`);
      }
      else if ("trảVề" in l) {
        cầnNguyên(l.trảVề, `Dòng ${l.dòng}: hàm bản này chỉ trả về số nguyên; giá trị này là số thực (dùng phần_nguyên(...))`);
        bt(l.trảVề); viết(W.trảVề);
      }
      else if ("in" in l) {                            // các phần ghi liền nhau; phần cuối kèm xuống dòng
        const phần = [];
        for (const p of l.in) {                        // gộp các chuỗi đứng cạnh nhau
          if ("chuỗi" in p && phần.length && "chuỗi" in phần[phần.length - 1]) phần[phần.length - 1] = { chuỗi: phần[phần.length - 1].chuỗi + p.chuỗi };
          else phần.push(p);
        }
        phần.forEach((p, k) => {
          const cuối = k === phần.length - 1;
          if ("chuỗi" in p) { const [vt, dài] = đặtChuỗi(p.chuỗi + (cuối ? "\n" : "")); viết(`${W.nạp} ${vt}`); viết(`${W.nạp} ${dài}`); viết(W.ghiChuỗi); }
          else if (kiểu(p) === THỰC) {                 // số thực: ghi số, phần cuối thì ghi thêm chuỗi xuống dòng
            bt(p); viết(W.ghiSốThực);
            if (cuối) { const [vt, dài] = đặtChuỗi("\n"); viết(`${W.nạp} ${vt}`); viết(`${W.nạp} ${dài}`); viết(W.ghiChuỗi); }
          }
          else { bt(p); viết(cuối ? W.in : W.ghiSố); }
        });
      }
      else if ("nếu" in l) {
        cầnĐiềuKiện(l.nếu, l.dòng); bt(l.nếu); mở(W.nếuLàm); trongKhối(l.có);
        if (l.không.length) { thụt--; mở(W.khôngThì); trongKhối(l.không); }
        đóng();
      }
      else if ("khi" in l) {                           // khối { lặp { nếu sai thì thoát; thân; quay lại } }
        mở(W.khối); mở(W.lặp);
        cầnĐiềuKiện(l.khi, l.dòng); bt(l.khi); viết(W.bằngKhông); viết(`${W.thoátNếu} 1`);
        trongKhối(l.thân); viết(`${W.thoát} 0`);
        đóng(); đóng();
      }
    };
    h.thân.forEach(lệnh);
    const cuối = h.thân[h.thân.length - 1];
    if (!cuối || !("trảVề" in cuối)) viết(`${W.nạp} 0`);  // chưa trả về gì thì trả 0
    dòng.push(W.hết);
    // Biến cục bộ: các nhóm liền nhau cùng kiểu, theo thứ tự cấp chỗ (toàn số nguyên thì chỉ một dòng "biến n" như trước)
    const nhóm = [];
    for (const k of kiểuChỗ.slice(h.thamSố.length)) { const c = nhóm[nhóm.length - 1]; if (c && c[0] === k) c[1]++; else nhóm.push([k, 1]); }
    ra.push(`${W.hàm} ${h.tên} ${h.thamSố.length}`, ...nhóm.map(([k, n]) => `  ${k === THỰC ? W.biếnThực : W.biến} ${n}`), ...dòng);
  }
  // Mảng xếp sau chuỗi, nền chia hết cho 4; bộ nhớ chưa đủ chỗ thì ghi cỡ bộ nhớ (bài không có mảng: không đổi gì)
  let cuối = Math.ceil(đỉnh / 4) * 4;
  for (const m of mảng.values()) { m.nền = cuối; cuối += 4 * m.dài; }
  if (cuối > TRANG * TRANG_TỐI_ĐA) throw new Error(`Chuỗi và mảng cần ${cuối} byte, quá bộ nhớ tối đa 16 MiB`);
  const cầnTrang = Math.ceil(cuối / TRANG), tựTrang = Math.max(1, Math.ceil(đỉnh / TRANG));
  return [...(mảng.size && cầnTrang > tựTrang ? [`${W.bộNhớ} ${cầnTrang}`] : []),
    ...dsChuỗi.map(s => `${W.dữLiệu} ${viếtChuỗi([...new TextEncoder().encode(s)])}`),
    ...ra.map(x => typeof x === "function" ? x() : x)].join("\n");
}

// Đi trọn: câu -> từ khóa -> AST -> lệnh chữ -> byte
function biênDịch(câu, gói) {
  const tk = tách(câu, gói), ast = phânTích(tk), hợpNgữ = sinh(ast, gói), byte = ghép(hợpNgữ, gói);
  return { tk, ast, hợpNgữ, byte };
}

module.exports = { tách, phânTích, sinh, biênDịch };
