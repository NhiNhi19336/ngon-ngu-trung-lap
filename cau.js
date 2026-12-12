// Tầng 1 -> tầng 3: đọc câu (kiểu "hàm tăng(a, b) { trả_về a + b }") và sinh lệnh chữ.
// Từ khóa câu lấy từ gói, nên cùng một bộ đọc hiểu được mọi tiếng:
//   khai báo hàm = mục [0,1]   biến = [0,2]   nếu = [1,[4,127]]   không_thì = [1,5]
//   trả_về = [1,15]            khi = [2,1]                    in = [3,1] (hàm có sẵn: in một số nguyên)
//   mảng = [2,2] (khai báo mảng số nguyên, chỉ dùng trong câu)    nhập = [3,5] (hàm có sẵn: nhập một số nguyên)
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
//              | NẾU ( bt ) { bt } KHÔNG_THÌ { bt }  (nếu dùng như một giá trị)
const { ghép, từCủa, chuẩn, tra: traTừ, viếtChuỗi, TRANG, TRANG_TỐI_ĐA } = require("./ghep.js");

const VAI = { hàm: [0, 1], biến: [0, 2], nếu: [1, [4, 127]], không_thì: [1, 5], trả_về: [1, 15], khi: [2, 1], in: [3, 1], mảng: [2, 2], nhập: [3, 5] };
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
  const mẫu = /(\s+)|(\/\/[^\n]*)|([\p{L}_][\p{L}\p{M}\p{N}_]*|@\d+(?:[.:]\d+)*)|(\d+)|(==|!=|<=|>=|[(){}\[\],;=+\-*\/%<>])|("(?:[^"\\\n]|\\.)*")/uy;
  let i = 0, dòng = 1;
  while (i < mã.length) {
    mẫu.lastIndex = i;
    const m = mẫu.exec(mã);
    if (!m && mã[i] === '"') throw new Error(`Dòng ${dòng}: chuỗi chưa đóng (thiếu dấu " trên cùng dòng)`);
    if (!m) throw new Error(`Dòng ${dòng}: ký tự lạ "${mã[i]}"`);
    if (m[3]) m[3] = chuẩn(m[3]);
    if (m[3] && m[3][0] === "@" && !tra(m[3])) throw new Error(`Dòng ${dòng}: "${m[3]}" không phải từ khóa câu (tên trung lập trong câu chỉ dùng cho ${tênTL})`);
    if (m[3]) { const vai = tra(m[3]); ra.push(vai ? { k: "khóa", vai, v: m[3], dòng } : { k: "tên", v: m[3], dòng }); }
    else if (m[4]) ra.push({ k: "số", v: Number(m[4]), dòng });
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
    if (t.k === "số") { lấy(); return { số: t.v }; }
    if (là("-")) {                                    // -5 là một số; -(x) là 0 - x (tràn thì quay vòng như i32)
      lấy(); if (xem() && xem().k === "số") return { số: -lấy().v };
      return { op: "-", trái: { số: 0 }, phải: đơn() };
    }
    if (là("(")) { lấy(); const x = biểuThức(); cần(")"); return x; }
    if (làKhóa("nếu")) {
      lấy(); cần("("); const đk = biểuThức(); cần(")");
      cần("{"); const có = biểuThức(); cần("}");
      if (!làKhóa("không_thì")) throw new Error(`${chỗ()}: "nếu" dùng như giá trị thì cần cả nhánh không_thì`);
      lấy(); cần("{"); const không = biểuThức(); cần("}");
      return { chọn: đk, có, không };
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
    if (t.k === "chuỗi") throw new Error(`${chỗ()}: chuỗi chữ bản này chỉ dùng được trong in(...)`);
    throw new Error(`${chỗ()}: cần số, tên hoặc "(", gặp "${t.v}"`);
  };
  const tầng = (các, dưới) => () => {
    let tr = dưới();
    while (xem() && xem().k === "dấu" && các.includes(xem().v)) { const op = lấy().v; tr = { op, trái: tr, phải: dưới() }; }
    return tr;
  };
  const nhân = tầng(["*", "/", "%"], đơn);
  const cộng = tầng(["+", "-"], nhân);
  const biểuThức = () => {
    const tr = cộng();
    if (xem() && xem().k === "dấu" && ["==", "!=", "<", ">", "<=", ">="].includes(xem().v)) { const op = lấy().v; return { op, trái: tr, phải: cộng() }; }
    return tr;
  };

  const khốiLệnh = () => { cần("{"); const ds = []; while (!là("}")) { if (!xem()) throw new Error(`${chỗ()}: thiếu "}"`); ds.push(lệnh()); } lấy(); return ds; };
  const lệnh = () => {
    const t = xem(), d = t.dòng;
    let kq;
    if (làKhóa("biến")) { lấy(); const tên = cầnTên(); cần("="); kq = { khaiBáo: tên, giáTrị: biểuThức(), dòng: d }; }
    else if (làKhóa("trả_về")) { lấy(); kq = { trảVề: biểuThức() }; }
    else if (làKhóa("nếu")) {
      lấy(); cần("("); const đk = biểuThức(); cần(")");
      const có = khốiLệnh(); let không = [];
      if (làKhóa("không_thì")) { lấy(); không = làKhóa("nếu") ? [lệnh()] : khốiLệnh(); }
      kq = { nếu: đk, có, không };
    }
    else if (làKhóa("khi")) { lấy(); cần("("); const đk = biểuThức(); cần(")"); kq = { khi: đk, thân: khốiLệnh() }; }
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
    else if (t.k === "tên" && là("=", tk[i + 1])) { lấy(); lấy(); kq = { gán: t.v, giáTrị: biểuThức(), dòng: d }; }
    else throw new Error(`Dòng ${d}: không hiểu lệnh bắt đầu bằng "${t.v}"`);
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

function sinh(dsHàm, gói) {
  const từ = (loại, mã) => từCủa(gói, loại, mã);
  const W = {
    hàm: từ(0, 1), biến: từ(0, 2), lấy: từ(1, 32), gán: từ(1, 33), nạp: từ(1, 65), nếu: từ(1, [4, 127]),
    nếuLàm: từ(1, [4, 64]), khôngThì: từ(1, 5), khối: từ(1, [2, 64]), lặp: từ(1, [3, 64]), thoát: từ(1, 12),
    thoátNếu: từ(1, 13), bằngKhông: từ(1, 69), trảVề: từ(1, 15), gọi: từ(1, 16), hết: từ(1, 11), in: từ(3, 1),
    ghiChuỗi: từ(3, 2), ghiSố: từ(3, 3), dữLiệu: từ(0, 3),
    bộNhớ: từ(0, 4), gánGiữ: từ(1, 34), nhân: từ(1, 108), đọcÔ: từ(1, 40), lưuÔ: từ(1, 54),
    lớnHơnBằngKD: từ(1, 79), dừng: từ(1, 0), báoNgoàiMảng: từ(3, 4), nhập: từ(3, 5),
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
    h.thamSố.forEach(t => {
      if (phạmVi[0].has(t)) throw new Error(`Hàm "${h.tên}": tham số "${t}" bị lặp`);
      if (mảng.has(t)) throw new Error(`Hàm "${h.tên}": tham số "${t}" trùng tên một mảng`);
      phạmVi[0].set(t, sốChỗ++);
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
      const { dài } = mảng.get(tên); tạm ??= sốChỗ++;
      bt(chỉSố); viết(`${W.gánGiữ} ${tạm}`); viết(`${W.nạp} ${dài}`); viết(W.lớnHơnBằngKD);
      mở(W.nếuLàm); viết(`${W.lấy} ${tạm}`); viết(`${W.nạp} ${dài}`); viết(W.báoNgoàiMảng); viết(W.dừng); đóng();
      viết(`${W.lấy} ${tạm}`); viết(`${W.nạp} 4`); viết(W.nhân);
    };
    const trongKhối = ds => { phạmVi.push(new Map()); ds.forEach(lệnh); phạmVi.pop(); };

    const bt = n => {
      if ("số" in n) {
        if (!Number.isInteger(n.số) || n.số < -2147483648 || n.số > 2147483647) throw new Error(`Số ${n.số} vượt quá i32`);
        viết(`${W.nạp} ${n.số}`);
      }
      else if ("tên" in n) viết(`${W.lấy} ${tìm(n.tên, n.dòng)}`);
      else if ("nhập" in n) viết(W.nhập);
      else if ("phầnTử" in n) { địaChỉ(n.phầnTử, n.chỉSố, n.dòng); viết(() => `${W.đọcÔ} ${nền(n.phầnTử)}`); }
      else if ("gọi" in n) {
        if (!sốThamSố.has(n.gọi)) throw new Error(`Dòng ${n.dòng}: không có hàm "${n.gọi}"`);
        if (sốThamSố.get(n.gọi) !== n.đối.length) throw new Error(`Dòng ${n.dòng}: hàm "${n.gọi}" cần ${sốThamSố.get(n.gọi)} đối, đưa ${n.đối.length}`);
        n.đối.forEach(bt); viết(`${W.gọi} ${n.gọi}`);
      }
      else if ("chọn" in n) { bt(n.chọn); mở(W.nếu); bt(n.có); thụt--; mở(W.khôngThì); bt(n.không); đóng(); }
      else { bt(n.trái); bt(n.phải); viết(từ(1, PHÉP[n.op])); }
    };
    const lệnh = l => {
      if ("khaiBáo" in l) {
        const đây = phạmVi[phạmVi.length - 1];
        if (đây.has(l.khaiBáo)) throw new Error(`Dòng ${l.dòng}: biến "${l.khaiBáo}" đã có trong khối này rồi`);
        if (mảng.has(l.khaiBáo)) throw new Error(`Dòng ${l.dòng}: biến "${l.khaiBáo}" trùng tên một mảng`);
        bt(l.giáTrị); đây.set(l.khaiBáo, sốChỗ++); viết(`${W.gán} ${đây.get(l.khaiBáo)}`);
      }
      else if ("gán" in l) { const k = tìm(l.gán, l.dòng); bt(l.giáTrị); viết(`${W.gán} ${k}`); }
      else if ("gánPhầnTử" in l) { địaChỉ(l.gánPhầnTử, l.chỉSố, l.dòng); bt(l.giáTrị); viết(() => `${W.lưuÔ} ${nền(l.gánPhầnTử)}`); }
      else if ("trảVề" in l) { bt(l.trảVề); viết(W.trảVề); }
      else if ("in" in l) {                            // các phần ghi liền nhau; phần cuối kèm xuống dòng
        const phần = [];
        for (const p of l.in) {                        // gộp các chuỗi đứng cạnh nhau
          if ("chuỗi" in p && phần.length && "chuỗi" in phần[phần.length - 1]) phần[phần.length - 1] = { chuỗi: phần[phần.length - 1].chuỗi + p.chuỗi };
          else phần.push(p);
        }
        phần.forEach((p, k) => {
          const cuối = k === phần.length - 1;
          if ("chuỗi" in p) { const [vt, dài] = đặtChuỗi(p.chuỗi + (cuối ? "\n" : "")); viết(`${W.nạp} ${vt}`); viết(`${W.nạp} ${dài}`); viết(W.ghiChuỗi); }
          else { bt(p); viết(cuối ? W.in : W.ghiSố); }
        });
      }
      else if ("nếu" in l) {
        bt(l.nếu); mở(W.nếuLàm); trongKhối(l.có);
        if (l.không.length) { thụt--; mở(W.khôngThì); trongKhối(l.không); }
        đóng();
      }
      else if ("khi" in l) {                           // khối { lặp { nếu sai thì thoát; thân; quay lại } }
        mở(W.khối); mở(W.lặp);
        bt(l.khi); viết(W.bằngKhông); viết(`${W.thoátNếu} 1`);
        trongKhối(l.thân); viết(`${W.thoát} 0`);
        đóng(); đóng();
      }
    };
    h.thân.forEach(lệnh);
    const cuối = h.thân[h.thân.length - 1];
    if (!cuối || !("trảVề" in cuối)) viết(`${W.nạp} 0`);  // chưa trả về gì thì trả 0
    dòng.push(W.hết);
    const sốBiến = sốChỗ - h.thamSố.length;
    ra.push(`${W.hàm} ${h.tên} ${h.thamSố.length}`, ...(sốBiến ? [`  ${W.biến} ${sốBiến}`] : []), ...dòng);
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
