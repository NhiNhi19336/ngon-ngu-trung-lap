// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Kiểm chéo bản thuần Việt (kho này) với kho 13 tiếng (NhiNhi19336/neutral-language). Chỉ đọc kho 13 tiếng, không ghi gì vào đó.
//   git clone --depth 1 https://github.com/NhiNhi19336/neutral-language /tmp/neutral-language
//   node cong-cu/kiem-cheo-13-tieng.js /tmp/neutral-language
// Kiểm:
//   1. Lõi: mọi nghĩa của kho 13 tiếng có trong lõi thuần Việt, cùng số toán hạng.
//   2. Mã máy: mỗi lệnh máy chung, viết bằng tên trung lập (@106...), hai bên ghép ra cùng byte.
//   3. Gói tiếng: mỗi từ của 13 gói bên kia có ở gói cùng tên bên này, cùng nghĩa.
//   4. Bài mẫu: bài trong vi-du/ có ở hai bên, mỗi bên dịch bằng trình dịch và gói của mình, ra cùng byte; trình
//      dịch 13 tiếng đọc ngược được byte của bên này.
// Thứ bên này có mà bên kia không có (nghĩa, từ, bài mới) là MỞ RỘNG, không phải lỗi. Có LỖI thì thoát với mã 1.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const bênKia = process.argv[2];
if (!bênKia || !fs.existsSync(path.join(bênKia, "ghep.js"))) {
  console.log("Cần đường dẫn tới kho 13 tiếng, ví dụ:\n  git clone --depth 1 https://github.com/NhiNhi19336/neutral-language /tmp/neutral-language\n  node cong-cu/kiem-cheo-13-tieng.js /tmp/neutral-language");
  process.exit(2);
}
const A = { tên: "13 tiếng", thư: path.resolve(bênKia) }, B = { tên: "thuần Việt", thư: path.resolve(__dirname, "..") };
for (const X of [A, B]) { X.G = require(path.join(X.thư, "ghep.js")); X.C = require(path.join(X.thư, "cau.js")); }
const lỗi = [], mởRộng = [], đạt = [];
const khóa = m => `${m[0]}:${[].concat(m[1]).join(".")}`, băm = b => crypto.createHash("sha1").update(b).digest("hex").slice(0, 12);
const thử = f => { try { return { b: f() }; } catch (e) { return { lỗi: e.message.split("\n")[0] }; } };

// 1. Lõi
{
  const lõiB = new Map(B.G.LÕI.map(m => [khóa(m), m])); let chung = 0;
  for (const m of A.G.LÕI) {
    const n = lõiB.get(khóa(m));
    if (!n) lỗi.push(`lõi: nghĩa ${A.G.tênTrungLập(m[0], m[1])} có ở ${A.tên}, không có ở ${B.tên}`);
    else if (n[2] !== m[2]) lỗi.push(`lõi: nghĩa ${A.G.tênTrungLập(m[0], m[1])} khác số toán hạng (${m[2]} và ${n[2]})`);
    else chung++;
  }
  đạt.push(`lõi: ${chung}/${A.G.LÕI.length} nghĩa của ${A.tên} có y ở ${B.tên}`);
  mởRộng.push(`lõi: ${B.G.LÕI.length - chung} nghĩa mới ở ${B.tên}`);
}
// 2. Mã máy của từng lệnh chung, viết bằng tên trung lập trong một hàm nhỏ (toán hạng 0)
{
  const viA = A.G.nạpGói("vi"), viB = B.G.nạpGói("vi"), lõiB = new Set(B.G.LÕI.map(khóa)); let chung = 0;
  for (const m of A.G.LÕI.filter(m => m[0] === 1 && lõiB.has(khóa(m)))) {
    const t = `hàm f 0\n  ${A.G.tênTrungLập(1, m[1])}${m[2] ? " 0" : ""}\n  hết`;
    const a = thử(() => A.G.ghép(t, viA)), b = thử(() => B.G.ghép(t, viB));
    if (a.lỗi || b.lỗi ? !(a.lỗi && b.lỗi) : !A.G.giống(a.b, b.b)) lỗi.push(`mã máy: ${A.G.tênTrungLập(1, m[1])} ra khác nhau (${a.lỗi ?? băm(a.b)} / ${b.lỗi ?? băm(b.b)})`);
    else chung++;
  }
  đạt.push(`mã máy: ${chung} lệnh máy chung ghép ra cùng byte`);
}
// 3. Gói tiếng
for (const g of A.G.góiCóSẵn()) {
  const pa = A.G.nạpGói(g), fb = path.join(B.thư, "goi", g + ".json");
  if (!fs.existsSync(fb)) { lỗi.push(`gói ${g}: có ở ${A.tên}, không có ở ${B.tên}`); continue; }
  const pb = B.G.nạpGói(g); let giống = 0, thêm = 0;
  for (const [từ, m] of Object.entries(pa)) {
    if (!(từ in pb)) { const khác = Object.entries(pb).find(([w, n]) => !(w in pa) && khóa(n) === khóa(m));
      lỗi.push(khác ? `gói ${g}: nghĩa ${A.G.tênTrungLập(m[0], m[1])} là "${từ}" ở ${A.tên}, "${khác[0]}" ở ${B.tên} (hai bên đặt từ khác nhau)` : `gói ${g}: từ "${từ}" (${A.G.tênTrungLập(m[0], m[1])}) không có ở ${B.tên}`); }
    else if (khóa(pb[từ]) !== khóa(m) || pb[từ][2] !== m[2]) lỗi.push(`gói ${g}: từ "${từ}" mang nghĩa ${A.G.tênTrungLập(m[0], m[1])} ở ${A.tên}, ${B.G.tênTrungLập(pb[từ][0], pb[từ][1])} ở ${B.tên}`);
    else giống++;
  }
  const nghĩaA = new Set(Object.values(pa).map(khóa));
  for (const [từ, n] of Object.entries(pb)) if (!(từ in pa) && !nghĩaA.has(khóa(n))) thêm++;
  đạt.push(`gói ${g}: ${giống}/${Object.keys(pa).length} từ y nhau`); if (thêm) mởRộng.push(`gói ${g}: ${thêm} từ mới`);
}
// 4. Bài mẫu: cùng một bài, hai trình dịch, mỗi bên dùng gói của mình, phải ra cùng byte. Bài của bên kia: cả hai bên dịch.
//    Bài của bên này: bên kia dịch được (bài chỉ dùng phần chung) thì phải ra cùng byte; không dịch được là bài dùng phần mở rộng.
{
  const dịch = (X, vb, tệp) => {
    const m = tệp.match(/\.(\w+)\.(cau|lenh)$/), gói = m[1] === "so" ? {} : X.G.nạpGói(m[1]);
    return m[2] === "cau" ? X.C.biênDịch(vb, gói).byte : X.G.ghép(vb, gói);
  };
  const bài = X => fs.readdirSync(path.join(X.thư, "vi-du")).filter(t => /\.(\w+)\.(cau|lenh)$/.test(t)).sort().map(t => [t, fs.readFileSync(path.join(X.thư, "vi-du", t), "utf8")]);
  const bàiA = bài(A), bàiB = bài(B), tênA = new Map(bàiA);
  let chungA = 0, chungB = 0, riêngB = 0, khácChữ = 0;
  for (const [t, vb] of bàiA) {
    const a = thử(() => dịch(A, vb, t)), b = thử(() => dịch(B, vb, t));
    if (a.lỗi) { lỗi.push(`bài ${t} của ${A.tên}: chính ${A.tên} báo "${a.lỗi}"`); continue; }
    if (b.lỗi) { lỗi.push(`bài ${t} của ${A.tên}: ${B.tên} báo "${b.lỗi}"`); continue; }
    if (!A.G.giống(a.b, b.b)) { lỗi.push(`bài ${t} của ${A.tên}: hai trình dịch ra byte khác nhau (${băm(a.b)} / ${băm(b.b)})`); continue; }
    const đọc = thử(() => A.G.tháo(b.b));
    if (đọc.lỗi) { lỗi.push(`bài ${t}: ${A.tên} không đọc ngược được byte của ${B.tên} (${đọc.lỗi})`); continue; }
    chungA++;
  }
  for (const [t, vb] of bàiB) {
    if (tênA.has(t) && tênA.get(t) !== vb) khácChữ++;
    const a = thử(() => dịch(A, vb, t)); if (a.lỗi) { riêngB++; continue; }
    const b = thử(() => dịch(B, vb, t));
    if (b.lỗi) { lỗi.push(`bài ${t} của ${B.tên}: chính ${B.tên} báo "${b.lỗi}"`); continue; }
    if (!A.G.giống(a.b, b.b)) { lỗi.push(`bài ${t} của ${B.tên}: hai trình dịch ra byte khác nhau (${băm(a.b)} / ${băm(b.b)})`); continue; }
    chungB++;
  }
  đạt.push(`bài mẫu của ${A.tên}: ${chungA}/${bàiA.length} bài, hai trình dịch ra cùng byte, ${A.tên} đọc ngược được`);
  đạt.push(`bài mẫu của ${B.tên}: ${chungB} bài chỉ dùng phần chung, hai trình dịch ra cùng byte`);
  if (riêngB) mởRộng.push(`bài mẫu: ${riêngB} bài của ${B.tên} dùng phần mở rộng (${A.tên} chưa dịch được)`);
  if (khácChữ) mởRộng.push(`bài mẫu: ${khácChữ} tệp cùng tên nhưng hai bên viết khác chữ (tên hàm, tên biến); mỗi bản đều được dịch bằng cả hai bên ở trên`);
}

console.log(`Kiểm chéo ${B.tên} (${B.thư}) với ${A.tên} (${A.thư})\n`);
for (const d of đạt) console.log("  đạt     ", d);
for (const d of mởRộng) console.log("  mở rộng ", d);
for (const d of lỗi) console.log("  LỖI     ", d);
console.log(lỗi.length ? `\n${lỗi.length} lỗi (chỗ hai bên mâu thuẫn ở phần chung).` : "\nKhông có lỗi: hai bên khớp nhau ở mọi phần chung.");
process.exit(lỗi.length ? 1 : 0);
