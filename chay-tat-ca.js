// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Chạy toàn bộ bài thử:  node chay-tat-ca.js
// In "đạt" / "hỏng" cho từng bài; có bài hỏng thì thoát với mã 1.
const fs = require("fs"), path = require("path");
const { execFileSync } = require("child_process");
const { ghép, nạpGói, góiCóSẵn, tháo, đọcNgược, đổiVỏ, đọcMãMáy, hex, bit, giống, chạy } = require("./ghep.js");
const { biênDịch } = require("./cau.js");
const { dịch } = require("./dich.js");

const thư = __dirname;
const vi = nạpGói("vi");
let đạt = 0; const hỏng = [];
function thử(tên, việc) {
  try { const kq = việc(); if (kq !== true) throw new Error(`ra ${JSON.stringify(kq)}`); đạt++; console.log("  đạt ", tên); }
  catch (e) { hỏng.push(tên); console.log("  HỎNG", tên, "—", e.message.split("\n")[0]); }
}
const chữJSON = x => JSON.stringify(x, (k, v) => typeof v === "bigint" ? v + "n" : v);   // số dài (BigInt) viết kèm n
const bằng = (a, b) => { if (chữJSON(a) !== chữJSON(b)) throw new Error(`mong ${chữJSON(b)}, ra ${chữJSON(a)}`); return true; };
const phảiLỗi = (việc, mẩu) => { try { việc(); } catch (e) { if (e.message.includes(mẩu)) return true; throw new Error(`lỗi khác: ${e.message}`); } throw new Error("không báo lỗi"); };
// Trang chạy thử: chạy đúng mã nhúng trong trang, rồi lấy các đoạn của trang (đổi tiếng, mã Worker) chạy với mã đó,
// để bài thử luôn thử đúng thứ trang dùng, không chép tay
const trangThử = html => {
  const hộp = { TextEncoder, TextDecoder, WebAssembly };
  require("vm").runInNewContext(html.split("<script>")[1].split("</script>")[0] + "\nthis.mod = mod; this.NGUỒN = NGUỒN_MÔ_ĐUN;", hộp);
  const G = hộp.mod["./ghep.js"], C = hộp.mod["./cau.js"], đoạn = (đầu, cuối) => html.slice(html.indexOf(đầu), html.indexOf(cuối));
  const { đổiTiếng } = new Function("G", "C", đoạn("const TIẾNG = ", "\nconst MẪU") + "\nreturn { đổiTiếng };")(G, C);
  const mãWorker = new Function("NGUỒN_MÔ_ĐUN", đoạn("const GIỮ_CHỮ = ", "\nconst dòngIn") + "\nreturn mãWorker;")(hộp.NGUỒN);
  return { G, C, đổiTiếng, mãWorker };
};
const mãWorkerTrang = html => trangThử(html).mãWorker;
// Một Worker giả: chạy mã Worker trong hộp riêng, gửi một lời nhắn, trả lời nhắn Worker gửi lại
const hộpWorker = mãW => { const hộp = { TextEncoder, TextDecoder, WebAssembly }; require("vm").runInNewContext(mãW, hộp); return hộp; };
const node = (...đối) => execFileSync(process.execPath, đối, { cwd: thư, encoding: "utf8" });

console.log("1. Các bài mỗi ngày chạy không lỗi");
const bài = { "tang4.js": "cộng(2, 3) = 5", "tang3.js": "giống 44 byte viết tay: true", "trie.js": "=> số hiệu: 1",
  "thu.js": "hàm này trả_về 5", "nhieu-tang.js": "tăng(2,3) = 15", "ngay1.js": "lớnNhất(7,3) = 7",
  "ngay2.js": "giaiThừa(12) = 479001600", "ngay3.js": "fib(30) = 832040", "ngay4.js": "zh  giống bản vi: true | giaiThừa(6) = 720" };
for (const [tệp, mẩu] of Object.entries(bài)) thử(tệp, () => node(tệp).includes(mẩu) || `thiếu "${mẩu}"`);
thử("ngay4.js: mọi gói đều ra cùng byte với bản vi", () => { const ra = node("ngay4.js"); return !ra.includes("giống bản vi: false") && bằng((ra.match(/giống bản vi: true/g) || []).length, góiCóSẵn().length); });

console.log("2. Tầng 3 -> tầng 4");
thử("bản vi trùng 44 byte viết tay", () => giống(ghép("hàm cộng 2\nlấy 0\nlấy 1\ncộng\nhết", vi),
  [0,97,115,109,1,0,0,0, 1,7,1,96,2,127,127,1,127, 3,2,1,0, 7,10,1,6,99,225,187,153,110,103,0,0, 10,9,1,7,0,32,0,32,1,106,11]));
for (const n of [0, 63, 64, 100, -1, -64, -65, 624485, 2147483647, -2147483648])
  thử(`nạp ${n} (LEB128 có dấu)`, () => bằng(chạy(ghép(`hàm s 0\nnạp ${n}\nhết`, vi)).s(), n));
thử("thân hàm dài hơn 127 byte", () => {
  const dòng = ["hàm tổng 0", "nạp 0", ...Array(200).fill("nạp 1\ncộng"), "hết"];
  return bằng(chạy(ghép(dòng.join("\n"), vi))["tổng"](), 200);
});
thử("nhiều hàm, gọi nhau", () => bằng(chạy(ghép("hàm hai 0\nnạp 2\nhết\nhàm bốn 0\ngọi hai\ngọi hai\ncộng\nhết", vi))["bốn"](), 4));
thử("gõ kiểu tổ hợp (NFD) vẫn ghép được", () => bằng(chạy(ghép("hàm cộng 2\nlấy 0\nlấy 1\ncộng\nhết".normalize("NFD"), vi))["cộng"](2, 3), 5));
thử("báo lỗi từ lạ", () => phảiLỗi(() => ghép("hàm x 0\nbay", vi), 'không biết từ "bay"'));
thử("báo lỗi thiếu số đi kèm", () => phảiLỗi(() => ghép("hàm x 0\nnạp\nhết", vi), "cần 1 số"));
thử("báo lỗi số quá lớn", () => phảiLỗi(() => ghép("hàm x 0\nnạp 99999999999\nhết", vi), "không phải số nguyên hợp lệ"));
thử("báo lỗi gọi hàm không có", () => phảiLỗi(() => ghép("hàm x 0\ngọi y\nhết", vi), 'không có hàm "y"'));
thử("báo lỗi từ câu dùng ở tầng 3", () => phảiLỗi(() => ghép("hàm x 0\nkhi\nhết", vi), "chỉ dùng trong câu"));

console.log("3. Các gói ngôn ngữ");
// Kho này lấy tiếng Việt làm mẫu chính: gói vi đặt tên cho mọi nghĩa trong LÕI.
// Gói khác có thể chưa có tên cho nghĩa mới; nghĩa đó hiện bằng tên trung lập @số cho tới khi có người đặt tên.
const nghĩa = g => Object.values(nạpGói(g)).map(m => JSON.stringify(m)).sort();
thử("gói vi đặt tên cho mọi nghĩa trong LÕI", () => bằng(nghĩa("vi"), require("./ghep.js").LÕI.map(m => JSON.stringify(m)).sort()));
for (const g of góiCóSẵn()) {
  thử(`gói ${g}: mọi từ đều là nghĩa gói vi cũng có`, () => nghĩa(g).every(m => nghĩa("vi").includes(m)) || nghĩa(g).filter(m => !nghĩa("vi").includes(m)).join(" "));
  thử(`gói ${g} không có hai từ cùng nghĩa`, () => bằng(new Set(nghĩa(g)).size, nghĩa(g).length));
  thử(`gói ${g}: mỗi từ là một chữ liền (gõ được trong câu và trong lệnh)`, () =>
    Object.keys(nạpGói(g)).every(w => /^[\p{L}_][\p{L}\p{M}\p{N}_]*$/u.test(w)) || Object.keys(nạpGói(g)).filter(w => !/^[\p{L}_][\p{L}\p{M}\p{N}_]*$/u.test(w)).join(" "));
}

console.log("4. Tầng 1 (câu) -> byte");
const câu = fs.readFileSync(path.join(thư, "vi-du/giai-thua-fib.vi.cau"), "utf8");
const f = chạy(biênDịch(câu, vi).byte);
thử("fib bằng vòng lặp", () => bằng([0, 1, 2, 10, 30].map(n => f.fib(n)), [0, 1, 1, 55, 832040]));
thử("giai thừa bằng vòng lặp", () => bằng([0, 1, 5, 10].map(n => f["giaiThừa"](n)), [1, 1, 120, 3628800]));
thử("nếu ... không_thì dùng như giá trị", () => bằng([f["lớnNhất"](3, 8), f["lớnNhất"](8, 3)], [8, 8]));
const g = chạy(biênDịch(`hàm d(x) { nếu (x < 0) { trả_về -1 } không_thì nếu (x == 0) { trả_về 0 } không_thì { trả_về 1 } }
  hàm ss(a, b) { trả_về (a < b) + (a <= b) * 2 + (a == b) * 4 + (a != b) * 8 + (a >= b) * 16 + (a > b) * 32 }
  hàm tính(a, b) { trả_về (a + b) * (a - b) / 3 % 5 - -a }
  hàm fibĐệQuy(n) { nếu (n < 2) { trả_về n } trả_về fibĐệQuy(n - 1) + fibĐệQuy(n - 2) }`, vi).byte);
thử("nếu / không_thì nếu / không_thì", () => bằng([-9, 0, 4].map(x => g.d(x)), [-1, 0, 1]));
thử("đủ sáu phép so sánh", () => bằng([g.ss(1, 2), g.ss(2, 2), g.ss(3, 2)], [1 + 2 + 8, 2 + 4 + 16, 8 + 16 + 32]));
thử("thứ tự phép tính, số âm", () => bằng(g["tính"](7, 2), ((7 + 2) * (7 - 2) / 3 | 0) % 5 + 7));
thử("hàm gọi lại chính nó", () => bằng(g["fibĐệQuy"](20), 6765));
thử("câu gõ kiểu tổ hợp (NFD)", () => bằng(chạy(biênDịch("hàm tăng(a) { trả_về a + 1 }".normalize("NFD"), vi).byte)["tăng"](1), 2));
thử("báo lỗi biến chưa khai báo", () => phảiLỗi(() => biênDịch("hàm x(a) { trả_về b }", vi), 'chưa có biến "b"'));
thử("báo lỗi khai báo biến hai lần", () => phảiLỗi(() => biênDịch("hàm x(a) { biến a = 1 }", vi), "đã có trong khối này rồi"));
thử("báo lỗi gọi sai số đối", () => phảiLỗi(() => biênDịch("hàm x(a) { trả_về x(1, 2) }", vi), "cần 1 đối"));
thử("báo lỗi ký tự lạ", () => phảiLỗi(() => biênDịch("hàm x(a) { trả_về a @ 1 }", vi), 'ký tự lạ "@"'));
thử("báo lỗi thiếu ngoặc", () => phảiLỗi(() => biênDịch("hàm x(a) { trả_về a", vi), 'thiếu "}"'));

console.log("5. Một chương trình, mọi vỏ");
const theoGói = {};
for (const g of góiCóSẵn()) theoGói[g] = biênDịch(fs.readFileSync(path.join(thư, `vi-du/giai-thua-fib.${g}.cau`), "utf8"), nạpGói(g)).byte;
for (const g of góiCóSẵn()) {
  thử(`vi-du ${g}: phần lệnh giống hệt bản vi`, () => bằng(tháo(theoGói[g]).map(h => h.lệnh), tháo(theoGói.vi).map(h => h.lệnh)));
  thử(`vi-du ${g}: fib(25) = 75025`, () => bằng(chạy(theoGói[g]).fib(25), 75025));
  thử(`đọc ngược ra chữ ${g} rồi ghép lại đúng byte cũ`, () => giống(ghép(đọcNgược(theoGói.vi, nạpGói(g)), nạpGói(g)), theoGói.vi));
}
thử("đổi vỏ tầng 3: vi -> ja -> en -> vi", () => {
  const gốc = "hàm cộng 2\nlấy 0\nlấy 1\ncộng\nhết";
  const ja = đổiVỏ(gốc, vi, nạpGói("ja")), en = đổiVỏ(ja, nạpGói("ja"), nạpGói("en")), về = đổiVỏ(en, nạpGói("en"), vi);
  return giống(ghép(về, vi), ghép(gốc, vi));
});

console.log("6. Bộ dịch sang JavaScript (giàn giáo)");
thử("dịch được chữ gõ kiểu tổ hợp", () => bằng(dịch("hàm f() { trả_về 1 }".normalize("NFD")), "function f() { return 1 }"));
thử("nếu / không_thì", () => bằng(new Function(dịch("nếu (sai) { trả_về 1 } không_thì { trả_về 2 }"))(), 2));
thử("${...} trong chuỗi ` được dịch, chữ thường thì không", () =>
  bằng(new Function(dịch("trả_về `hàm ${(hàm(x){ trả_về x + 1 })(1)} ${`trong ${đúng}`}`"))(), "hàm 2 trong true"));
thử("chuỗi thường giữ nguyên", () => bằng(dịch('hằng s = "nếu hàm"'), 'const s = "nếu hàm"'));

console.log("7. Công cụ dòng lệnh");
thử("chay.js chạy tệp câu tiếng Hàn", () => node("chay.js", "vi-du/giai-thua-fib.ko.cau", "계승", "6").includes("계승(6) = 720"));
thử("chay.js chạy tệp lệnh tầng 3", () => node("chay.js", "vi-du/cong.vi.lenh", "cộng", "40", "2").includes("= 42"));

thử("chay.js --may in hex và bit của lớnNhất", () => {
  const ra = node("chay.js", "vi-du/lon-nhat.vi.lenh", "--may");
  return ra.includes("57 byte") && ra.includes("hex: 00 61 73 6D") && ra.includes("bit: 00000000 01100001") || ra;
});

console.log("8. Mã máy viết bằng chữ số");
const lớn = ghép(fs.readFileSync(path.join(thư, "vi-du/lon-nhat.vi.lenh"), "utf8"), vi);
thử("hex -> byte -> chạy", () => bằng(chạy(đọcMãMáy(hex(lớn)))["lớnNhất"](2, 9), 9));
thử("bit -> byte -> chạy", () => bằng(chạy(đọcMãMáy(bit(lớn)))["lớnNhất"](7, 3), 7));
thử("hex liền, có 0x, có dấu phẩy", () => giống(đọcMãMáy("0x00,0x61 736d" + hex(lớn).replace(/ /g, "").slice(8)), lớn));
thử("bit lẻ thì báo thừa bao nhiêu bit", () => phảiLỗi(() => đọcMãMáy(bit(lớn).replace(/ /g, "") + "0"), "thừa 1 bit"));
thử("hex lẻ thì báo lỗi", () => phảiLỗi(() => đọcMãMáy("0061736"), "số chẵn"));
thử("đọc ngược mã máy ra chữ đúng bài gốc", () => giống(ghép(đọcNgược(đọcMãMáy(bit(lớn)), vi), vi), lớn));

console.log("9. Trang chạy thử");
thử("tao-trang.js tạo choi-thu.html", () => node("tao-trang.js").includes("Đã tạo choi-thu.html"));
thử("tao-trang.js không nhúng mã có </script, <script hay <!-- (trình duyệt sẽ cắt ngang thẻ script)", () => {
  const os = require("os"), tạm = fs.mkdtempSync(path.join(os.tmpdir(), "trang-"));
  try {
    for (const f of ["tao-trang.js", "trang-mau.html", "cau.js"]) fs.copyFileSync(path.join(thư, f), path.join(tạm, f));
    fs.cpSync(path.join(thư, "goi"), path.join(tạm, "goi"), { recursive: true });
    return ["</script>", "<script>", "<!--"].every(xấu => {
      fs.writeFileSync(path.join(tạm, "ghep.js"), fs.readFileSync(path.join(thư, "ghep.js"), "utf8") + `\n// ${xấu}\n`);
      try { execFileSync(process.execPath, ["tao-trang.js"], { cwd: tạm, stdio: "pipe" }); return false; }
      catch (e) { return String(e.stderr).includes("mã nhúng có " + xấu.replace(">", "")) && !fs.existsSync(path.join(tạm, "choi-thu.html")); }
    }) || "vẫn tạo trang";
  } finally { fs.rmSync(tạm, { recursive: true, force: true }); }
});
thử("mã nhúng trong trang chạy được: fib bằng tiếng Hàn", () => {
  const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
  const khúc = html.split("<script>")[1].split("</script>")[0];
  const hộp = { TextEncoder, TextDecoder, WebAssembly };
  require("vm").runInNewContext(khúc + "\nthis.mod = mod;", hộp);
  const C = hộp.mod["./cau.js"], G = hộp.mod["./ghep.js"];
  const bài = fs.readFileSync(path.join(thư, "vi-du/giai-thua-fib.ko.cau"), "utf8");
  return bằng(G.chạy(C.biênDịch(bài, G.nạpGói("ko")).byte)["계승"](5), 120);
});

console.log("10. Tên trung lập (@số lệnh)");
{
  const { LÕI, tra, tênTrungLập, từCủa } = require("./ghep.js");
  const khóaLõi = new Set(LÕI.map(m => JSON.stringify(m)));
  for (const g of góiCóSẵn())
    thử(`gói ${g}: mọi từ trỏ tới một nghĩa có trong LÕI`, () => Object.values(nạpGói(g)).every(m => khóaLõi.has(JSON.stringify(m))) || g);
  thử("LÕI có đủ 435 nghĩa, không trùng", () => bằng(khóaLõi.size, 435) && bằng(LÕI.length, 435));
  thử("gói rỗng: từCủa trả về @33, không báo lỗi", () => bằng(từCủa({}, 1, 33), "@33") && bằng(từCủa({}, 1, [4, 127]), "@4.127") && bằng(từCủa({}, 0, 1), "@0:1"));
  thử("tra @33 ra đúng nghĩa của gán", () => bằng(tra({}, "@33"), vi["gán"]));
  thử("@ lạ (không có trong LÕI) thì báo không biết từ", () => phảiLỗi(() => ghép("@0:1 f 0\n@47\n@11", {}), "không biết từ"));
  const lớnB = ghép(fs.readFileSync(path.join(thư, "vi-du/lon-nhat.vi.lenh"), "utf8"), vi);
  thử("đọc ngược bằng @ rồi ghép lại ra đúng byte", () => giống(ghép(đọcNgược(lớnB, {}), {}), lớnB));
  thử("trộn @ với từ tiếng Việt trong một bài", () => bằng(chạy(ghép("hàm f 2\n@32 0\nlấy 1\n@108\nhết", vi)).f(6, 7), 42));
  const sáu = { "bắt_đầu": [0, 1, 0], "có": [0, 2, 0], "nếu_mà": [1, [4, 127], 0], "còn_không": [1, 5, 0], "đưa": [1, 15, 0], "trong_khi": [2, 1, 0] };
  thử("gói chỉ 6 từ vẫn viết câu được, phần còn lại hiện @số", () => {
    const r = biênDịch("bắt_đầu g(n) { có s = 0\n trong_khi (n > 0) { s = s + n; n = n - 1 }\n đưa s }", sáu);
    return bằng(chạy(r.byte).g(10), 55) && r.hợpNgữ.includes("@106");
  });
  thử("câu viết hoàn toàn bằng @, không gói nào", () => bằng(chạy(biênDịch("@0:1 h(x) { @0:2 y = x * 2\n @15 @4.127 (y > 10) { y } @5 { 0 } }", {}).byte).h(21), 42));
  thử("chay.js chạy tệp vi-du/cong.so.lenh viết bằng @", () => node("chay.js", "vi-du/cong.so.lenh", "cộng", "40", "2").includes("= 42"));
  thử("chay.js --doc @ in chỉ bằng số lệnh", () => { const ra = node("chay.js", "vi-du/lon-nhat.vi.lenh", "--doc", "@"); return ra.includes("@0:1 lớnNhất 2") && ra.includes("@4.127") || ra; });
}

console.log("11. Rà soát mã máy và lỗi lúc chạy");
{
  const { đốiSố, lỗiChạy } = require("./ghep.js");
  const tầng1 = (câu, h, ...đ) => chạy(biênDịch(câu, vi).byte)[h](...đ);
  thử("thu-ngau-nhien.js: mã máy khớp bản tính lại bằng JavaScript", () => { const ra = node("thu-ngau-nhien.js"); return / 0 hỏng/.test(ra) || ra; });
  thử("cùng tên biến ở hai nhánh nếu / không_thì", () => bằng([1, -1].map(n => tầng1("hàm f(a) { biến s = 0\n nếu (a > 0) { biến y = 10; s = y } không_thì { biến y = 20; s = y }\n trả_về s }", "f", n)), [10, 20]));
  thử("biến trong khối không dùng được ngoài khối", () => phảiLỗi(() => biênDịch("hàm g(a) { nếu (a > 0) { biến y = 1 }\n trả_về y }", vi), 'chưa có biến "y"'));
  thử("khối trong che biến ngoài, ra khỏi khối thì biến ngoài còn nguyên", () => bằng(tầng1("hàm f(a) { biến x = 1\n nếu (a) { biến x = 5; a = x }\n trả_về x * 100 + a }", "f", 1), 105));
  thử("-(-2147483648) quay vòng như i32, không báo lỗi", () => bằng(tầng1("hàm f() { trả_về -(-2147483648) }", "f"), -2147483648));
  thử("số -2147483648 viết thẳng vẫn đúng", () => bằng(tầng1("hàm f() { trả_về -2147483648 }", "f"), -2147483648));
  thử("chia lấy phần nguyên theo dấu (-7 / 2 = -3, -7 % 2 = -1)", () => bằng(tầng1("hàm f(a, b) { trả_về a / b * 10 + a % b }", "f", -7, 2), -31));
  thử("đối số: báo thiếu đối", () => phảiLỗi(() => đốiSố(["7"], 2, "chia"), "cần 2 đối, đưa 1"));
  thử("đối số: báo chữ không phải số", () => phảiLỗi(() => đốiSố(["7", "abc"], 2, "chia"), 'Đối 2 của "chia": "abc" không phải số nguyên'));
  thử("đối số: báo số ngoài i32", () => phảiLỗi(() => đốiSố(["2147483648"], 1, "f"), '"2147483648" không phải số nguyên (nhập số từ -2147483648 đến 2147483647)'));
  thử("đối số: đọc đúng số âm và số biên", () => bằng(đốiSố([" -2147483648", "2147483647 "], 2, "f"), [-2147483648, 2147483647]));
  const bẫy = (câu, h, ...đ) => { try { tầng1(câu, h, ...đ); } catch (e) { return lỗiChạy(e); } return "không bẫy"; };
  thử("lỗi chạy: chia cho 0", () => bằng(bẫy("hàm f(a) { trả_về 1 / a }", "f", 0), "chia cho 0"));
  thử("lỗi chạy: chia lấy dư cho 0", () => bằng(bẫy("hàm f(a) { trả_về 1 % a }", "f", 0), "chia cho 0"));
  thử("lỗi chạy: -2147483648 / -1", () => bằng(bẫy("hàm f(a, b) { trả_về a / b }", "f", -2147483648, -1), "tràn số: số nhỏ nhất chia -1 vượt giới hạn (số nguyên: -2147483648, số dài: -9223372036854775808)"));
  thử("lỗi chạy: đệ quy không dừng", () => bằng(bẫy("hàm f(a) { trả_về f(a + 1) }", "f", 0), "gọi hàm lồng nhau quá sâu (đệ quy không dừng?)"));
  thử("chay.js báo đối sai bằng tiếng Việt", () => phảiLỗi(() => execFileSync(process.execPath, ["chay.js", "vi-du/lon-nhat.vi.lenh", "lớnNhất", "7"], { cwd: thư, encoding: "utf8", stdio: "pipe" }), 'Hàm "lớnNhất" cần 2 đối, đưa 1'));
  thử("đọc mã máy có nhập hàm từ ngoài: báo rõ, không đọc sai", () => phảiLỗi(() => tháo(đọcMãMáy("00 61 73 6D 01 00 00 00 01 04 01 60 00 00 02 07 01 01 6D 01 66 00 00")), "nhập hàm từ ngoài"));
}

console.log("12. In ra màn hình (in = @3:1, hàm có sẵn của máy chủ)");
{
  const { tháoĐủ } = require("./ghep.js");
  // ra = các dòng đã in; dòng chỉ có một số nguyên thì đổi thành số để so cho gọn
  const ghi = (byte, tên, ...đ) => { let chữ = ""; const kq = chạy(byte, c => { chữ += c; })[tên](...đ);
    const ra = chữ === "" ? [] : chữ.replace(/\n$/, "").split("\n").map(d => /^-?\d+$/.test(d) ? Number(d) : d); return { ra, kq }; };
  const bài = fs.readFileSync(path.join(thư, "vi-du/in-ra.vi.cau"), "utf8"), byteBài = biênDịch(bài, vi).byte;
  thử("vi-du/in-ra: in các số nguyên tố nhỏ hơn 30, trả 10", () => bằng(ghi(byteBài, "sốNguyênTố", 30), { ra: [2, 3, 5, 7, 11, 13, 17, 19, 23, 29], kq: 10 }));
  thử("vi-du/in-ra: in 8 số Fibonacci, trả số cuối đã in", () => bằng(ghi(byteBài, "dãyFibonacci", 8), { ra: [0, 1, 1, 2, 3, 5, 8, 13], kq: 13 }));
  thử("vi-du/in-ra: n = 0 thì không in gì, trả 0", () => bằng(ghi(byteBài, "dãyFibonacci", 0), { ra: [], kq: 0 }));
  thử("in số âm và hai số biên của i32", () => bằng(ghi(biênDịch("hàm f() { in(-1); in(-2147483648); in(2147483647); in(0) }", vi).byte, "f"), { ra: [-1, -2147483648, 2147483647, 0], kq: 0 }));
  thử("in một biểu thức: tính xong rồi mới in, tràn thì quay vòng", () => bằng(ghi(biênDịch("hàm f(a) { in(a * 2 + 1); in(a + 2147483647) }", vi).byte, "f", 1), { ra: [3, -2147483648], kq: 0 }));
  thử("thứ tự in đúng khi hàm gọi nhau và gọi lại chính nó", () =>
    bằng(ghi(biênDịch("hàm ngược(n) { nếu (n > 0) { in(n); biến kq = ngược(n - 1); in(-n) } trả_về n }\nhàm chính() { in(100); trả_về ngược(2) }", vi).byte, "chính"), { ra: [100, 2, 1, -1, -2], kq: 2 }));
  thử("tầng 3: in lấy số trên đỉnh ngăn xếp", () => bằng(ghi(ghép("hàm f 0\nnạp 7\nin\nnạp 5\nhết", vi), "f"), { ra: [7], kq: 5 }));
  thử("dùng in thì mô-đun nhập đúng một hàm: \"@\" \"3:1\", nhận i32, không trả gì", () => {
    const m = new WebAssembly.Module(byteBài);
    return bằng(WebAssembly.Module.imports(m), [{ module: "@", name: "3:1", kind: "function" }]) && bằng(tháoĐủ(byteBài).nhập, [1]);
  });
  thử("không dùng in thì mô-đun không có đoạn nhập (byte như cũ)", () => bằng(WebAssembly.Module.imports(new WebAssembly.Module(ghép("hàm f 0\nnạp 1\nhết", vi))), []));
  thử("có in, chỉ số hàm của bài dời đúng: xuất đúng tên, gọi đúng hàm", () => {
    const b = biênDịch("hàm a() { in(1); trả_về b() + 10 }\nhàm b() { in(2); trả_về c() + 20 }\nhàm c() { trả_về 30 }", vi).byte;
    return bằng(tháo(b).map(h => h.tên), ["a", "b", "c"]) && bằng(ghi(b, "a"), { ra: [1, 2], kq: 60 }) && bằng(ghi(b, "c"), { ra: [], kq: 30 });
  });
  for (const g of ["vi", "en", "ja"])
    thử(`đọc ngược bài có in ra chữ ${g} rồi ghép lại đúng byte cũ`, () => giống(ghép(đọcNgược(byteBài, nạpGói(g)), nạpGói(g)), byteBài));
  thử("gói chưa đặt tên cho in thì hiện @3:1", () => đọcNgược(byteBài, nạpGói("en")).includes("\n      @3:1") || đọcNgược(byteBài, nạpGói("en")));
  thử("đọc ngược bằng @ rồi ghép lại ra đúng byte", () => giống(ghép(đọcNgược(byteBài, {}), {}), byteBài));
  thử("câu tiếng Anh dùng @3:1 ra cùng byte với câu tiếng Việt dùng in", () =>
    giống(biênDịch("fn f(a) { @3:1(a + 1) return a }", nạpGói("en")).byte, biênDịch("hàm f(a) { in(a + 1) trả_về a }", vi).byte));
  thử("chay.js in từng số rồi mới in kết quả hàm", () => bằng(node("chay.js", "vi-du/in-ra.vi.cau", "sốNguyênTố", "12").trim().split("\n"), ["2", "3", "5", "7", "11", "sốNguyênTố(12) = 5"]));
  // 500 số i32 (hạt giống cố định, có cả số biên): nạp rồi in, phải in ra đúng số đó
  { let h = 20261211 >>> 0; const ngẫu = () => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) | 0;
    const số = [0, 1, -1, 63, 64, -64, -65, 2147483647, -2147483648, ...Array.from({ length: 491 }, ngẫu)];
    thử("500 số i32 nạp rồi in ra đúng số đó", () => bằng(ghi(ghép(["hàm f 0", ...số.flatMap(x => [`nạp ${x}`, "in"]), "nạp 0", "hết"].join("\n"), vi), "f").ra, số)); }
  thử("trang chạy thử: Worker gom chữ in ra, giữ 4000 ký tự đầu, có lỗi vẫn giữ chữ đã in", () => {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    const GIỮ_CHỮ = Number(html.match(/const GIỮ_CHỮ = (\d+);/)[1]);
    const mãW = mãWorkerTrang(html);
    const w = (câu, h, a) => { const hộp = hộpWorker(mãW); let kq; hộp.postMessage = d => kq = d; hộp.onmessage({ data: { b: biênDịch(câu, vi).byte, h, a } }); return kq; };
    const nhiều = w("hàm f(n) { biến i = 0; khi (i < n) { in(\"dòng \", i); i = i + 1 } }", "f", [1000]);
    return bằng(GIỮ_CHỮ, 4000) && bằng(w(bài, "sốNguyênTố", [12]), { ok: 5, chữ: "2\n3\n5\n7\n11\n", đếm: 11 })
      && bằng([nhiều.chữ.startsWith("dòng 0\ndòng 1\n"), nhiều.chữ.length >= 4000, nhiều.chữ.length < 4020, nhiều.đếm], [true, true, true, 8890])
      && bằng(w("hàm f(n) { in(\"chia \", 5); trả_về 1 / n }", "f", [0]), { lỗi: "divide by zero", chữ: "chia 5\n", đếm: 7 });
  });
  thử("báo lỗi: in dùng như một giá trị", () => phảiLỗi(() => biênDịch("hàm f() { trả_về in(1) }", vi), "không cho ra giá trị"));
  thử("in(1, 2): hai phần ghi liền nhau trên một dòng", () => bằng(ghi(biênDịch("hàm f() { in(1, 2) }", vi).byte, "f"), { ra: [12], kq: 0 }));
  thử("báo lỗi: in thiếu ngoặc", () => phảiLỗi(() => biênDịch("hàm f() { in 1 }", vi), 'cần "("'));
  thử("báo lỗi: in rỗng", () => phảiLỗi(() => biênDịch("hàm f() { in() }", vi), "cần số, tên"));
  thử("báo lỗi: in không làm tên biến được", () => phảiLỗi(() => biênDịch("hàm f() { biến in = 1 }", vi), "cần một tên"));
  thử("báo lỗi: tầng 3 viết số sau in", () => phảiLỗi(() => ghép("hàm f 0\nnạp 1\nin 5\nnạp 0\nhết", vi), "không cần số đi kèm"));
  thử("báo lỗi: mã máy nhập hàm có sẵn chưa có trong lõi (@ 3:0)", () => {
    const b = [...byteBài], k = b.findIndex((x, i) => x === 0x33 && b[i + 1] === 0x3A && b[i + 2] === 0x31);   // "3:1"
    b[k + 2] = 0x30; return phảiLỗi(() => tháo(new Uint8Array(b)), "không có trong lõi");
  });
}

console.log("13. Chuỗi chữ (dữ_liệu = @0:3, ghi_chuỗi = @3:2, ghi_số = @3:3)");
{
  const { tháoĐủ, đọcChuỗi, viếtChuỗi, chuẩn } = require("./ghep.js");
  const ghiChữ = (byte, tên, ...đ) => { let chữ = ""; const kq = chạy(byte, c => { chữ += c; })[tên](...đ); return { chữ, kq }; };
  const câuChữ = (câu, tên, ...đ) => ghiChữ(biênDịch(câu, vi).byte, tên, ...đ);
  const chào = fs.readFileSync(path.join(thư, "vi-du/chao.vi.cau"), "utf8"), byteChào = biênDịch(chào, vi).byte;
  thử("vi-du/chao: bảng nhân 7", () => bằng(ghiChữ(byteChào, "bảngNhân", 7), { chữ: "Bảng nhân 7:\n" + Array.from({ length: 10 }, (_, k) => `7 x ${k + 1} = ${7 * (k + 1)}\n`).join(""), kq: 70 }));
  thử("vi-du/chao: lời chào hai nhánh, chuỗi có xuống dòng và ngoặc kép", () =>
    bằng(ghiChữ(byteChào, "lờiChào", 15).chữ, 'Xin chào! Mình viết code bằng tiếng Việt.\nBạn 15 tuổi, còn đi học.\nDòng một\nDòng hai, có "ngoặc kép"\n')
    && bằng(ghiChữ(byteChào, "lờiChào", 30).chữ.split("\n")[1], "Bạn 30 tuổi."));
  thử("thoát trong chuỗi: \\\" \\\\ \\n \\t", () => bằng(câuChữ(String.raw`hàm f() { in("a\"b\\c\nd\te") }`, "f").chữ, 'a"b\\c\nd\te\n'));
  thử("// trong chuỗi không phải chú thích", () => bằng(câuChữ('hàm f() { in("http://a.b") // chú thích thật\n }', "f").chữ, "http://a.b\n"));
  thử("chữ nhiều thứ tiếng trong chuỗi in ra đúng", () => bằng(câuChữ('hàm f() { in("Tiếng Việt, 中文, العربية, हिन्दी, Русский, 日本語, 한국어, 😀") }', "f").chữ, "Tiếng Việt, 中文, العربية, हिन्दी, Русский, 日本語, 한국어, 😀\n"));
  thử("chuỗi gõ kiểu tổ hợp (NFD) được chuẩn hóa NFC", () => bằng(câuChữ('hàm f() { in("Việt") }'.normalize("NFD"), "f").chữ, "Việt\n".normalize("NFC")));
  thử("in(\"\") in một dòng trống; số âm và phép tính giữa các chuỗi", () => bằng(câuChữ('hàm f(a) { in(""); in("[", -a, "|", a * a - 1, "]") }', "f", 4).chữ, "\n[-4|15]\n"));
  thử("in nhiều số liền nhau: không tự thêm dấu cách", () => bằng(câuChữ("hàm f() { in(1, -2, 3) }", "f").chữ, "1-23\n"));
  thử("thứ tự đúng khi hàm gọi nhau, gọi lại chính nó", () =>
    bằng(câuChữ('hàm đ(n) { nếu (n > 0) { in("vào ", n); biến k = đ(n - 1); in("ra ", n) } trả_về n }\nhàm g() { in("bắt đầu"); trả_về đ(2) }', "g"),
      { chữ: "bắt đầu\nvào 2\nvào 1\nra 1\nra 2\n", kq: 2 }));
  thử("chuỗi giống nhau chỉ lưu một lần; chuỗi cạnh nhau được gộp", () => {
    const b = biênDịch('hàm f() { in("ab"); in("a", "b"); in("x ", 1); in("x ", 2) }', vi).byte;
    return bằng(new TextDecoder().decode(new Uint8Array(tháoĐủ(b).dữLiệu)), "ab\nx ") && bằng(ghiChữ(b, "f").chữ, "ab\nab\nx 1\nx 2\n");
  });
  thử("bài không có chuỗi: không có bộ nhớ, không có đoạn dữ liệu", () => {
    const b = biênDịch("hàm f(a) { in(a) trả_về a }", vi).byte, m = new WebAssembly.Module(b);
    return bằng(WebAssembly.Module.exports(m), [{ name: "f", kind: "function" }]) && bằng(tháoĐủ(b).dữLiệu, []);
  });
  thử("bài có chuỗi: bộ nhớ xuất tên \"@\", chạy() chỉ trả các hàm", () => {
    const m = new WebAssembly.Module(byteChào);
    return bằng(WebAssembly.Module.exports(m).map(x => x.name + ":" + x.kind), ["bảngNhân:function", "lờiChào:function", "@:memory"])
      && bằng(Object.keys(chạy(byteChào, () => {})), ["bảngNhân", "lờiChào"]);
  });
  for (const g of ["vi", "en", "ja", "ar"])
    thử(`đọc ngược vi-du/chao ra chữ ${g} rồi ghép lại đúng byte cũ`, () => giống(ghép(đọcNgược(byteChào, nạpGói(g)), nạpGói(g)), byteChào));
  thử("đọc ngược bằng @ rồi ghép lại đúng byte; dữ liệu cắt theo từng chuỗi", () => {
    const d = đọcNgược(byteChào, {});
    return giống(ghép(d, {}), byteChào) && d.includes('@0:3 "Bảng nhân "') && d.includes('@0:3 ":\\n"');
  });
  thử("tầng 3: dữ_liệu có # trong chuỗi, chú thích sau chuỗi, \\u{..} \\x{..}", () => {
    const b = ghép('dữ_liệu "a#b \\u{1F600}\\x{21}"  # chú thích\nhàm f 0\nnạp 0\nnạp 9\nghi_chuỗi\nnạp 5\nghi_số\nnạp 0\nhết', vi);
    return bằng(ghiChữ(b, "f").chữ, "a#b 😀!5");
  });
  thử("tầng 3: ghi_chuỗi khi không có dữ liệu vẫn có bộ nhớ, ghi chuỗi rỗng", () => bằng(ghiChữ(ghép("hàm f 0\nnạp 0\nnạp 0\nghi_chuỗi\nnạp 1\nhết", vi), "f"), { chữ: "", kq: 1 }));
  thử("dữ liệu hơn 64 KiB: bộ nhớ đủ trang, đọc đúng byte cuối", () => {
    const b = ghép(`dữ_liệu "${"a".repeat(70000)}Z"\nhàm f 0\nnạp 70000\nnạp 1\nghi_chuỗi\nnạp 0\nhết`, vi);
    return bằng(ghiChữ(b, "f").chữ, "Z");
  });
  const bẫyChữ = (b, h) => { try { chạy(b, () => {})[h](); } catch (e) { return e.message; } return "không lỗi"; };
  thử("lỗi chạy: chuỗi nằm ngoài bộ nhớ", () => bẫyChữ(ghép('dữ_liệu "ab"\nhàm f 0\nnạp 65535\nnạp 2\nghi_chuỗi\nnạp 0\nhết', vi), "f").includes("chuỗi nằm ngoài bộ nhớ") || "không báo");
  thử("lỗi chạy: độ dài âm (đọc như số không dấu, quá lớn)", () => bẫyChữ(ghép('dữ_liệu "ab"\nhàm f 0\nnạp 0\nnạp -1\nghi_chuỗi\nnạp 0\nhết', vi), "f").includes("chuỗi nằm ngoài bộ nhớ") || "không báo");
  thử("chay.js: bài ghi dở một dòng thì kết quả hàm vẫn ở dòng riêng", () => {
    const tệp = path.join(require("os").tmpdir(), "ghi-do.vi.lenh");
    fs.writeFileSync(tệp, 'dữ_liệu "chưa xuống dòng"\nhàm f 0\nnạp 0\nnạp 19\nghi_chuỗi\nnạp 3\nhết');
    return bằng(node("chay.js", tệp, "f"), "chưa xuống dòng\nf() = 3\n");
  });
  thử("chay.js chạy vi-du/chao.vi.cau", () => node("chay.js", "vi-du/chao.vi.cau", "bảngNhân", "3").startsWith("Bảng nhân 3:\n3 x 1 = 3\n") || "sai");
  // Viết chuỗi tầng 3 rồi đọc lại phải ra đúng byte, kể cả byte không phải UTF-8, dấu tổ hợp, chữ đổi khi chuẩn hóa NFC
  { let h = 777 >>> 0; const ng = n => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) % n;
    const mẫuChữ = ["a", " ", '"', "\\", "\n", "\t", "#", "ệ", "e\u0302", "\u0302", "Å", "\u212B", "\u0344", "中", "😀", "\u0000", "\u007F", "\u200B"];
    let hỏngCặp = null;
    for (let k = 0; k < 2000 && !hỏngCặp; k++) {
      const b = [];
      for (let j = ng(12); j > 0; j--) ng(3) === 0 ? b.push(ng(256)) : b.push(...new TextEncoder().encode(mẫuChữ[ng(mẫuChữ.length)]));
      const lại = đọcChuỗi(chuẩn(viếtChuỗi(b)), 0, "thử")[0];
      if (JSON.stringify(lại) !== JSON.stringify(b)) hỏngCặp = b;
    }
    thử("2000 dãy byte ngẫu nhiên: viết thành chuỗi tầng 3 rồi đọc lại đúng từng byte", () => hỏngCặp === null || JSON.stringify(hỏngCặp));
    let hỏngCâu = null;
    for (let k = 0; k < 300 && !hỏngCâu; k++) {
      const chữ = Array.from({ length: ng(10) }, () => mẫuChữ[ng(mẫuChữ.length)]).join("");
      const nguồn = chữ.replace(/[\\"]/g, c => "\\" + c).replace(/\n/g, "\\n").replace(/\t/g, "\\t");
      const ra = câuChữ(`hàm f() { in("${nguồn}", ${k}) }`, "f").chữ;
      if (ra !== chuẩn(chữ) + k + "\n") hỏngCâu = chữ;
    }
    thử("300 chuỗi ngẫu nhiên trong câu: in ra đúng chữ (sau chuẩn hóa NFC)", () => hỏngCâu === null || JSON.stringify(hỏngCâu));
  }
  thử("báo lỗi: chuỗi chưa đóng", () => phảiLỗi(() => biênDịch('hàm f() { in("abc) }', vi), "chuỗi chưa đóng"));
  thử("báo lỗi: chuỗi không được xuống dòng thật", () => phảiLỗi(() => biênDịch('hàm f() { in("ab\ncd") }', vi), "chuỗi chưa đóng"));
  thử("báo lỗi: thoát lạ \\q", () => phảiLỗi(() => biênDịch('hàm f() { in("a\\qb") }', vi), "không dùng được trong chuỗi"));
  thử("báo lỗi: chuỗi trong phép tính", () => phảiLỗi(() => biênDịch('hàm f() { biến x = "a" - 1 }', vi), "chuỗi chỉ nối bằng + và so sánh bằng == hay != (không có - cho chuỗi)"));
  thử("báo lỗi: nối chuỗi với số", () => phảiLỗi(() => biênDịch('hàm f() { in("a" + 1) }', vi), "Dòng 1: nối chuỗi với số; đổi số ra chuỗi bằng chuỗi_số(n) trước"));
  thử("báo lỗi: hai chuỗi thiếu dấu phẩy", () => phảiLỗi(() => biênDịch('hàm f() { in("a" "b") }', vi), 'cần ")"'));
  thử("báo lỗi tầng 3: dữ_liệu thiếu ngoặc kép", () => phảiLỗi(() => ghép("dữ_liệu abc\nhàm f 0\nnạp 0\nhết", vi), "ngoặc kép"));
  thử("báo lỗi tầng 3: chữ thừa sau chuỗi", () => phảiLỗi(() => ghép('dữ_liệu "a" b\nhàm f 0\nnạp 0\nhết', vi), "chỉ được có chú thích"));
  thử("báo lỗi tầng 3: \\x{100} quá một byte, \\u{D800} không hợp lệ", () =>
    phảiLỗi(() => ghép('dữ_liệu "\\x{100}"\nhàm f 0\nnạp 0\nhết', vi), "quá một byte") && phảiLỗi(() => ghép('dữ_liệu "\\u{D800}"\nhàm f 0\nnạp 0\nhết', vi), "không phải mã chữ"));
  thử("báo lỗi tầng 3: tên hàm bắt đầu bằng @", () => phảiLỗi(() => ghép("hàm @ 0\nnạp 0\nhết", vi), "không được bắt đầu bằng @"));
  // Trang chạy thử: đổi tiếng không đụng chữ trong chuỗi
  thử("trang chạy thử: đổi bài mẫu có chuỗi qua 13 tiếng rồi về vi, chữ trong chuỗi giữ nguyên, chạy ra cùng chữ", () => {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    const hàmTrang = trangThử(html), { G, C } = hàmTrang;
    const mẫu = html.match(/tên: "In chữ ra màn hình"[^`]*`([^`]*)`/)[1];
    const viết = { tên: "trong \"in\" có hàm khi nếu", mã: `hàm f() { in("hàm biến nếu không_thì trả_về khi in \\"in\\"") }` };
    let ra = true;
    for (const [m] of [["en"], ["zh"], ["ar"], ["hi"], ["ru"], ["ja"], ["ko"], ["id"], ["pt"], ["fr"], ["de"], ["es"], ["@"]]) {
      for (const [mã, h, đ] of [[mẫu, "bảngNhân", [4]], [viết.mã, "f", []]]) {
        const sang = hàmTrang.đổiTiếng(mã, "vi", m), về = hàmTrang.đổiTiếng(sang, m, "vi");
        const gói = m === "@" ? {} : G.nạpGói(m);
        let a = "", b = ""; G.chạy(C.biênDịch(sang, gói).byte, c => a += c)[h](...đ); G.chạy(C.biênDịch(mã, vi).byte, c => b += c)[h](...đ);
        if (về !== mã || a !== b) ra = `${m}: ${JSON.stringify(sang)}`;
      }
    }
    return ra;
  });
}

console.log("14. Mảng (mảng = @2:2, đọc_ô = @40, lưu_ô = @54, bộ_nhớ = @0:4, báo_ngoài_mảng = @3:4)");
{
  const { tháoĐủ, lờiNgoàiMảng } = require("./ghep.js");
  const crypto = require("crypto");
  const chạyChữ = (byte, tên, ...đ) => { let chữ = ""; try { const kq = chạy(byte, c => { chữ += c; })[tên](...đ); return { chữ, kq }; } catch (e) { return { chữ, lỗi: e.message }; } };
  const câu = (mã, tên, ...đ) => chạyChữ(biênDịch(mã, vi).byte, tên, ...đ);
  const mẫuMảng = fs.readFileSync(path.join(thư, "vi-du/mang.vi.cau"), "utf8"), byteMảng = biênDịch(mẫuMảng, vi).byte;
  thử("vi-du/mang: sàng 30 in 10 số nguyên tố", () => bằng(chạyChữ(byteMảng, "sàng", 30), { chữ: "2\n3\n5\n7\n11\n13\n17\n19\n23\n29\n", kq: 10 }));
  thử("vi-du/mang: sàng 1000 đếm đúng 168 số nguyên tố", () => bằng(chạyChữ(byteMảng, "sàng", 1000).kq, 168));
  thử("vi-du/mang: sắp xếp nổi bọt", () => bằng(chạyChữ(byteMảng, "sắpXếp", 7), { chữ: "Trước: 70 1 48 87 30 21 88 67 90 41\nSau:   1 21 30 41 48 67 70 87 88 90\n", kq: 90 }));
  thử("chỉ số bằng số phần tử: dừng, báo lỗi, chữ in trước đó vẫn giữ (sàng 1001: gạch bội của 7 tới ô 1001)", () =>
    bằng(chạyChữ(byteMảng, "sàng", 1001), { chữ: "2\n3\n5\n7\n", lỗi: lờiNgoàiMảng(1001, 1001) }));
  thử("chỉ số âm bị bắt (so không dấu), đọc và ghi đều kiểm", () =>
    bằng(câu("mảng a[3]\nhàm f(i) { trả_về a[i] }", "f", -1).lỗi, "chỉ số -1 nằm ngoài mảng (mảng có 3 phần tử, chỉ số từ 0 đến 2)")
    && bằng(câu("mảng a[3]\nhàm f(i) { a[i] = 1 }", "f", -2147483648).lỗi, lờiNgoàiMảng(-2147483648, 3))
    && bằng(câu("mảng a[3]\nhàm f(i) { a[i] = 1 }", "f", 3).lỗi, lờiNgoàiMảng(3, 3)));
  thử("lời báo trong máy chạy đúng chữ", () => bằng(lờiNgoàiMảng(5, 5), "chỉ số 5 nằm ngoài mảng (mảng có 5 phần tử, chỉ số từ 0 đến 4)"));
  thử("phần tử ban đầu bằng 0, mảng 1 phần tử dùng được", () => bằng(câu("mảng a[4]\nmảng b[1]\nhàm f() { b[0] = 9; trả_về a[0] + a[1] + a[2] + a[3] + b[0] }", "f").kq, 9));
  thử("hai mảng không đè lên nhau; mọi hàm dùng chung mảng", () =>
    bằng(câu("mảng a[3]\nmảng b[3]\nhàm đầy() { biến i = 0; khi (i < 3) { a[i] = -1; i = i + 1 } }\nhàm f() { b[0] = 5; b[2] = 6; biến k = đầy(); trả_về b[0] * 10 + b[2] + a[2] }", "f").kq, 55));
  thử("mảng giữ giá trị giữa các lần gọi trong cùng một lần chạy", () => {
    const h = chạy(biênDịch("mảng đếm[1]\nhàm tăng() { đếm[0] = đếm[0] + 1; trả_về đếm[0] }", vi).byte, () => {});
    return bằng([h.tăng(), h.tăng(), h.tăng()], [1, 2, 3]);
  });
  thử("chỉ số lồng nhau a[a[i]], số âm, phép tính trong chỉ số", () =>
    bằng(câu("mảng a[5]\nhàm f() { a[0] = 3; a[3] = 4; a[4] = -7; a[a[a[0]]] = a[4] * 2; trả_về a[4] + a[2 + 2 - 1] }", "f").kq, -14 + 4));
  thử("gán phần tử: tính chỉ số trước, giá trị sau", () =>
    bằng(câu('mảng a[3]\nhàm đặt(x) { in("tính ", x); trả_về x }\nhàm f() { a[đặt(1)] = đặt(2); trả_về a[1] }', "f"), { chữ: "tính 1\ntính 2\n", kq: 2 }));
  thử("chỉ số sai ở vế trái thì không tính vế phải", () =>
    bằng(câu('mảng a[3]\nhàm đặt(x) { in("tính ", x); trả_về x }\nhàm f() { a[đặt(5)] = đặt(2) }', "f"), { chữ: "tính 5\n", lỗi: lờiNgoàiMảng(5, 3) }));
  thử("mảng xếp sau chuỗi, vị trí chia hết cho 4; chuỗi vẫn in đúng", () => {
    const k = biênDịch('mảng a[2]\nhàm f() { in("abcde"); a[1] = 8; trả_về a[1] }', vi);
    return bằng(k.hợpNgữ.match(/lưu_ô (\d+)/)[1], "8") && bằng(chạyChữ(k.byte, "f"), { chữ: "abcde\n", kq: 8 });
  });
  thử("bài không có mảng: byte y như bước 2 (giai thừa, in ra, chào)", () => {
    const băm = f => crypto.createHash("sha1").update(biênDịch(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"), vi).byte).digest("hex");
    return bằng([băm("giai-thua-fib.vi.cau"), băm("in-ra.vi.cau"), băm("chao.vi.cau")],
      ["740806774719ca0c348df181ed32a1803ef0d64f", "e9e7a20a19e8b0197245b19c02c7ba7da3da5437", "46f0662000a396d9938ecf1e7e54ccfe5b7ef6f5"]);
  });
  thử("khai mảng mà không dùng thì không có bộ nhớ", () => bằng(tháoĐủ(biênDịch("mảng a[10]\nhàm f() { trả_về 1 }", vi).byte).trang, null));
  thử("mảng hơn 64 KiB: ghi cỡ bộ nhớ, đọc ghi được phần tử cuối", () => {
    const k = biênDịch('mảng a[40000]\nhàm f(i) { in("x"); a[39999] = i; trả_về a[39999] + a[0] }', vi);
    return bằng(k.hợpNgữ.split("\n")[0], "bộ_nhớ 3") && bằng(tháoĐủ(k.byte).trang, 3) && bằng(chạyChữ(k.byte, "f", 77), { chữ: "x\n", kq: 77 });
  });
  thử("mảng vừa đúng 64 KiB thì 1 trang là đủ, không ghi cỡ", () => {
    const k = biênDịch("mảng a[16384]\nhàm f() { a[16383] = 2; trả_về a[16383] }", vi);
    return bằng(k.hợpNgữ.includes("bộ_nhớ"), false) && bằng(tháoĐủ(k.byte).trang, 1) && bằng(chạyChữ(k.byte, "f").kq, 2);
  });
  for (const [tên, mã, mẩu] of [
    ["mảng 0 phần tử", "mảng a[0]\nhàm f() { trả_về 1 }", "cần ít nhất 1 phần tử"],
    ["số phần tử không viết sẵn", "mảng a[n]\nhàm f() { trả_về 1 }", "số nguyên viết sẵn"],
    ["số phần tử âm", "mảng a[-3]\nhàm f() { trả_về 1 }", "số nguyên viết sẵn"],
    ["số phần tử là số thực", "mảng a[2.5]\nhàm f() { trả_về 1 }", `mảng "a" cần số phần tử là một số nguyên viết sẵn hay một hằng, ví dụ a[10]`],
    ["thiếu ]", "mảng a[3\nhàm f() { trả_về 1 }", 'cần "]"'],
    ["mảng khai hai lần", "mảng a[3]\nmảng a[4]\nhàm f() { trả_về 1 }", "đã khai báo rồi"],
    ["mảng trùng tên hàm", "mảng f[3]\nhàm f() { trả_về 1 }", "vừa là tên hàm vừa là tên mảng"],
    ["biến trùng tên mảng", "mảng a[3]\nhàm f() { biến a = 1; trả_về a }", "trùng tên một mảng"],
    ["tham số trùng tên mảng", "mảng a[3]\nhàm f(a) { trả_về 1 }", "trùng tên một mảng"],
    ["dùng mảng không có chỉ số", "mảng a[3]\nhàm f() { trả_về a }", "là mảng, viết kèm chỉ số"],
    ["gán cả mảng", "mảng a[3]\nhàm f() { a = 1 }", "là mảng, viết kèm chỉ số"],
    ["mảng chưa khai", "hàm f() { trả_về b[0] }", 'không có mảng "b"'],
    ["gán vào mảng chưa khai", "hàm f() { b[0] = 1 }", 'không có mảng "b"'],
    ["đưa nhầm loại mảng khai trong hàm vào hàm khác", "hàm g(d[]) { trả_về 0 }\nhàm f() { mảng a[3]: số_thực\n g(a) }", '(tham số "d") là mảng số nguyên, còn "a" là mảng số thực'],
    ["mảng dùng làm giá trị", "hàm f() { trả_về mảng }", "không dùng làm giá trị"],
    ["mảng quá 16 MiB", "mảng a[4194305]\nhàm f() { trả_về 1 }", "quá bộ nhớ tối đa 16 MiB"],
    ["chuỗi và mảng cộng lại quá 16 MiB", 'mảng a[4194304]\nhàm f() { in("x") }', "quá bộ nhớ tối đa 16 MiB"],
  ]) thử(`báo lỗi: ${tên}`, () => phảiLỗi(() => biênDịch(mã, vi), mẩu));
  thử("mảng 4194304 phần tử (đúng 16 MiB) vẫn ghép được", () => bằng(tháoĐủ(biênDịch("mảng a[4194304]\nhàm f() { a[4194303] = 1; trả_về a[4194303] }", vi).byte).trang, 256));
  // Tầng 3
  thử("tầng 3: lưu_ô / đọc_ô viết tay, độ lệch cộng vào địa chỉ", () =>
    bằng(chạy(ghép("hàm f 1\nnạp 4\nlấy 0\nlưu_ô 8\nnạp 0\nđọc_ô 12\nhết", vi)).f(31), 31));
  thử("tầng 3: bộ_nhớ 0 thì đọc ô nào cũng là ra ngoài bộ nhớ", () => {
    try { chạy(ghép("bộ_nhớ 0\nhàm f 0\nnạp 0\nđọc_ô 0\nhết", vi)).f(); } catch (e) { return bằng(require("./ghep.js").lỗiChạy(e), "đọc hay ghi ra ngoài bộ nhớ"); } return "không lỗi";
  });
  thử("tầng 3: bộ_nhớ ghi trước hay sau hàm đều được", () => giống(ghép("hàm f 0\nnạp 0\nhết\nbộ_nhớ 2", vi), ghép("bộ_nhớ 2\nhàm f 0\nnạp 0\nhết", vi)));
  for (const [tên, mã, mẩu] of [
    ["bộ_nhớ hai lần", "bộ_nhớ 1\nbộ_nhớ 2\nhàm f 0\nnạp 0\nhết", "chỉ ghi một lần"],
    ["bộ_nhớ quá 256 trang", "bộ_nhớ 257\nhàm f 0\nnạp 0\nhết", "tối đa 256 trang"],
    ["bộ_nhớ không đủ chứa dữ liệu", `bộ_nhớ 1\ndữ_liệu "${"a".repeat(70000)}"\nhàm f 0\nnạp 0\nhết`, "không đủ chứa 70000 byte"],
    ["bộ_nhớ thiếu số", "bộ_nhớ\nhàm f 0\nnạp 0\nhết", "cần 1 số"],
    ["đọc_ô thiếu độ lệch", "hàm f 0\nnạp 0\nđọc_ô\nhết", "cần 1 số đi kèm"],
    ["độ lệch âm", "hàm f 0\nnạp 0\nđọc_ô -4\nhết", "không phải số nguyên hợp lệ"],
  ]) thử(`báo lỗi tầng 3: ${tên}`, () => phảiLỗi(() => ghép(mã, vi), mẩu));
  // Đọc ngược
  const tầng3Mẫu = ["bộ_nhớ 3\nhàm f 0\nnạp 0\nhết", "bộ_nhớ 1\nhàm f 0\nnạp 0\nhết", "bộ_nhớ 0\nhàm f 0\nnạp 0\nđọc_ô 0\nhết",
    'bộ_nhớ 5\ndữ_liệu "ab"\nhàm f 0\nnạp 0\nnạp 2\nghi_chuỗi\nnạp 9\nlưu_ô 4294967295\nnạp 0\nhết', "hàm f 0\nnạp 0\nđọc_ô 100\nhết"];
  thử("tầng 3 có bộ nhớ: đọc ngược bằng vi và @ rồi ghép lại đúng byte (cỡ bộ nhớ chỉ ghi khi cần)", () => {
    for (const t of tầng3Mẫu) { const b = ghép(t, vi);
      if (!giống(ghép(đọcNgược(b, vi), vi), b) || !giống(ghép(đọcNgược(b, {}), {}), b)) return t; }
    return bằng(đọcNgược(ghép(tầng3Mẫu[4], vi), vi).includes("bộ_nhớ"), false);
  });
  thử("đọc ngược bài mảng bằng cả 13 gói và @, ghép lại ra đúng byte", () => {
    for (const g of [...góiCóSẵn(), "@"]) { const p = g === "@" ? {} : nạpGói(g); if (!giống(ghép(đọcNgược(byteMảng, p), p), byteMảng)) return g; }
    return true;
  });
  thử("gói chưa đặt tên thì hiện @40, @54, @79, @0, @3:4", () => { const t = đọcNgược(byteMảng, nạpGói("en")); return ["@40 ", "@54 ", "@79", "@0\n", "@3:4"].every(w => t.includes(w)) || t; });
  thử("đọc ngược: canh lề khác 4 byte thì báo, không đoán", () => {
    const b = [...ghép("hàm f 0\nnạp 0\nđọc_ô 0\nhết", vi)], k = b.findIndex((x, i) => x === 0x28 && b[i + 1] === 2);
    b[k + 1] = 0; return phảiLỗi(() => đọcNgược(new Uint8Array(b), vi), "chỉ đọc canh lề 4 byte");
  });
  thử("đọc ngược: bộ nhớ có giới hạn trên thì báo", () => {
    const b = [...ghép("bộ_nhớ 1\nhàm f 0\nnạp 0\nhết", vi)], k = b.findIndex((x, i) => x === 5 && b[i + 1] === 3 && b[i + 2] === 1 && b[i + 3] === 0);
    return bằng(b.slice(k, k + 5), [5, 3, 1, 0, 1]) && phảiLỗi(() => đọcNgược(new Uint8Array([...b.slice(0, k), 5, 4, 1, 1, 1, 1, ...b.slice(k + 5)]), vi), "không có giới hạn trên");
  });
  thử("câu tiếng Anh viết @2:2 cho mảng ra cùng byte với câu tiếng Việt", () =>
    giống(biênDịch("@2:2 a[3]\nfn f(i) { a[i] = 2 return a[i] }", nạpGói("en")).byte, biênDịch("mảng a[3]\nhàm f(i) { a[i] = 2 trả_về a[i] }", vi).byte));
  thử("chay.js chạy được bài mở đầu bằng mảng, và bài tầng 3 mở đầu bằng bộ_nhớ", () => {
    const tệp = path.join(require("os").tmpdir(), "bo-nho.vi.lenh");
    fs.writeFileSync(tệp, "bộ_nhớ 1\nhàm f 0\nnạp 0\nnạp 42\nlưu_ô 0\nnạp 0\nđọc_ô 0\nhết");
    return bằng(node("chay.js", "vi-du/mang.vi.cau", "sàng", "10"), "2\n3\n5\n7\nsàng(10) = 4\n") && bằng(node("chay.js", tệp, "f"), "f() = 42\n");
  });
  thử("chay.js báo lỗi ngoài mảng bằng lời thường", () => {
    try { execFileSync(process.execPath, ["chay.js", "vi-du/mang.vi.cau", "sàng", "1001"], { cwd: thư, encoding: "utf8", stdio: "pipe" }); } catch (e) { return bằng(e.stderr.trim(), "Lỗi: khi chạy: " + lờiNgoàiMảng(1001, 1001)); }
    return "không lỗi";
  });
  // Trang chạy thử
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    thử("trang chạy thử: Worker báo ngoài mảng đúng lời như máy chạy", () => {
      const mãW = mãWorkerTrang(html);
      const hộp = hộpWorker(mãW); let kq; hộp.postMessage = d => kq = d;
      hộp.onmessage({ data: { b: byteMảng, h: "sàng", a: [1001] } });
      return bằng([kq.lỗi, kq.đếm], [lờiNgoàiMảng(1001, 1001), chạyChữ(byteMảng, "sàng", 1001).chữ.length]);
    });
    thử("trang chạy thử: bài mẫu mảng đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ", () => {
      const { G, C, đổiTiếng } = trangThử(html);
      const mẫu = html.match(/tên: "Mảng: sàng số nguyên tố"[^`]*`([^`]*)`/)[1];
      let b = ""; G.chạy(C.biênDịch(mẫu, vi).byte, c => b += c).sàng(50);
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫu, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : G.nạpGói(m);
        let a = ""; G.chạy(C.biênDịch(sang, gói).byte, c => a += c).sàng(50);
        if (về !== mẫu || a !== b) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
      }
      return b.startsWith("2\n3\n5\n") || b;
    });
  }
  // Ngẫu nhiên: bài có mảng, so với bản tính lại bằng JavaScript (kể cả chỉ số sai)
  { let h = 20261212 >>> 0; const r = n => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) % n;
    let sai = null;
    for (let lần = 0; lần < 300 && !sai; lần++) {
      const dsM = Array.from({ length: 1 + r(3) }, (_, k) => ({ tên: ["a", "bé", "mảngC"][k], dài: 1 + r(6) }));
      const mảng = Object.fromEntries(dsM.map(m => [m.tên, new Int32Array(m.dài)]));
      const chỉ = (m) => r(10) === 0 ? [-1, m.dài, m.dài + 3, -100][r(4)] : r(m.dài);   // đôi khi cố ý sai
      const lệnh = [], vết = []; let v = 0, x = r(200) - 100, lỗi = null;
      const n = 3 + r(12);
      for (let k = 0; k < n; k++) {
        const m = dsM[r(dsM.length)], i = chỉ(m);
        if (r(2)) { const val = r(2000) - 1000; lệnh.push(`${m.tên}[${i}] = ${val} + x`); if (!lỗi) { if (i < 0 || i >= m.dài) lỗi = lờiNgoàiMảng(i, m.dài); else mảng[m.tên][i] = (val + x) | 0; } }
        else { lệnh.push(`v = v * 3 + ${m.tên}[${i}]`); if (!lỗi) { if (i < 0 || i >= m.dài) lỗi = lờiNgoàiMảng(i, m.dài); else v = (Math.imul(v, 3) + mảng[m.tên][i]) | 0; } }
      }
      const mã = dsM.map(m => `mảng ${m.tên}[${m.dài}]`).join("\n") + `\nhàm f(x) {\n  biến v = 0\n  ${lệnh.join("\n  ")}\n  trả_về v\n}`;
      const kq = chạyChữ(biênDịch(mã, vi).byte, "f", x), mong = lỗi ? { chữ: "", lỗi } : { chữ: "", kq: v };
      if (JSON.stringify(kq) !== JSON.stringify(mong)) sai = `${mã}\n→ ${JSON.stringify(kq)} mong ${JSON.stringify(mong)}`;
      else { const b = biênDịch(mã, vi).byte; if (!giống(ghép(đọcNgược(b, {}), {}), b)) sai = "đọc ngược: " + mã; }
    }
    thử("300 bài mảng ngẫu nhiên (có chỉ số cố ý sai): kết quả, lỗi và đọc ngược đều đúng", () => sai === null || sai);
  }
}

console.log("15. Nhập số (nhập = @3:5)");
{
  const { tạoNhập, lờiHếtNhập, lờiSốNhậpSai, lờiNgoàiMảng } = require("./ghep.js");
  const crypto = require("crypto");
  const chạyN = (byte, tên, nhập, ...đ) => { let chữ = ""; try { const kq = chạy(byte, c => { chữ += c; }, nhập)[tên](...đ); return { chữ, kq }; } catch (e) { return { chữ, lỗi: e.message }; } };
  const câuN = (mã, nhập, tên = "f", ...đ) => chạyN(biênDịch(mã, vi).byte, tên, nhập, ...đ);
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/nhap.vi.cau"), "utf8"), byteN = biênDịch(mẫu, vi).byte;
  const sai = t => lờiSốNhậpSai(t);
  thử("vi-du/nhap: tổng, lớn nhất, đảo ngược", () =>
    bằng(chạyN(byteN, "xửLý", "5\n3 8 -2 7 4"), { chữ: "Tổng: 20\nLớn nhất: 8\nNgược lại:\n4\n7\n-2\n8\n3\n", kq: 20 }));
  thử("vi-du/nhap: n = 0 thì báo cần ít nhất một số", () => bằng(chạyN(byteN, "xửLý", "0"), { chữ: "Cần ít nhất một số\n", kq: 0 }));
  thử("vi-du/nhap: thiếu số thì dừng, báo hết dữ liệu", () => bằng(chạyN(byteN, "xửLý", "3 1 2"), { chữ: "", lỗi: lờiHếtNhập }));
  thử("lời báo đúng chữ", () => bằng([lờiHếtNhập, sai("x")],
    ["hết dữ liệu nhập: bài cần thêm một số", '"x" không phải số nguyên (nhập số từ -2147483648 đến 2147483647)']));
  const đọcHết = (nguồn, n) => { const l = tạoNhập(nguồn), ra = []; try { for (let i = 0; i < n; i++) ra.push(l()); } catch (e) { ra.push(e.message); } return ra; };
  thử("số âm, dấu +, số 0 đứng đầu, -0, hai biên i32", () =>
    bằng(đọcHết("-5 +7 007 -0 2147483647 -2147483648", 6), [-5, 7, 7, 0, 2147483647, -2147483648]));
  thử("cách nhau bởi tab, xuống dòng kiểu Windows, nhiều khoảng trắng", () => bằng(đọcHết("\t1\r\n\r\n  2\t\t3 \n", 4), [1, 2, 3, lờiHếtNhập]));
  thử("số ngoài i32 thì báo, không cắt bớt", () => bằng([đọcHết("2147483648", 1), đọcHết("-2147483649", 1), đọcHết("99999999999999999999", 1)],
    [[sai("2147483648")], [sai("-2147483649")], [sai("99999999999999999999")]]));
  thử("chữ, số thực, dấu lẻ loi thì báo, không cho ra 0", () =>
    bằng(["abc", "3.5", "1e3", "+", "-", "--1", "1-2", "0x10", "١٢"].map(t => đọcHết(t, 1)[0]), ["abc", "3.5", "1e3", "+", "-", "--1", "1-2", "0x10", "١٢"].map(sai)));
  thử("dữ liệu rỗng hay chỉ có khoảng trắng: hết dữ liệu ngay", () => bằng([đọcHết("", 1), đọcHết(" \n\t ", 1), đọcHết(undefined, 1)], [[lờiHếtNhập], [lờiHếtNhập], [lờiHếtNhập]]));
  thử("nguồn từng khúc: số bị cắt giữa hai khúc vẫn đọc đúng, khúc rỗng không làm dừng", () => {
    const khúc = ks => { let i = 0; return () => i < ks.length ? ks[i++] : null; };
    return bằng(đọcHết(khúc(["1", "2 -", "", "5", " 7\n", "  ", "21474", "83647"]), 5), [12, -5, 7, 2147483647, lờiHếtNhập])
      && bằng(đọcHết(khúc(["4", "x"]), 1), [sai("4x")]);
  });
  thử("nguồn từng khúc: chỉ đọc khúc mới khi cần", () => {
    let gọi = 0; const l = tạoNhập(() => { gọi++; return gọi === 1 ? "5 6 " : gọi === 2 ? "7" : null; });
    const a = l(); const g1 = gọi; const b = l(); const g2 = gọi;
    return bằng([a, g1, b, g2], [5, 1, 6, 1]);
  });
  thử("bài không nhập thì không đọc nguồn lần nào", () => {
    let gọi = 0; chạy(biênDịch("hàm f() { trả_về 1 }", vi).byte, () => {}, () => { gọi++; return null; }).f(); return bằng(gọi, 0);
  });
  thử("tính từ trái sang phải: nhập() - nhập()", () => bằng(câuN("hàm f() { trả_về nhập() - nhập() }", "10 3").kq, 7));
  thử("nhập trong đối của hàm khác và trong chỉ số mảng", () =>
    bằng(câuN("mảng a[5]\nhàm hiệu(x, y) { trả_về x - y }\nhàm f() { a[nhập()] = nhập(); trả_về hiệu(nhập(), a[nhập()]) }", "2 40 100 2").kq, 60));
  thử("nhập chỉ số sai: báo ngoài mảng, chưa đọc số sau", () => {
    const r = câuN("mảng a[3]\nhàm f() { a[nhập()] = nhập() }", "9 1");
    return bằng(r, { chữ: "", lỗi: lờiNgoàiMảng(9, 3) });
  });
  thử("mỗi lần chạy (mỗi lần gọi chạy) đọc lại từ đầu", () => {
    const b = biênDịch("hàm f() { trả_về nhập() }", vi).byte;
    return bằng([chạyN(b, "f", "4 5").kq, chạyN(b, "f", "4 5").kq], [4, 4]);
  });
  thử("trong một lần chạy, gọi hàm nhiều lần thì đọc tiếp", () => {
    const h = chạy(biênDịch("hàm f() { trả_về nhập() }", vi).byte, () => {}, "4 5 6"); return bằng([h.f(), h.f(), h.f()], [4, 5, 6]);
  });
  thử("tầng 3: nhập không cần số đi kèm, để lại một số", () => bằng(chạyN(ghép("hàm f 0\nnhập\nnhập\nnhân\nhết", vi), "f", "6 7").kq, 42));
  thử("tầng 3 viết số sau nhập thì báo", () => phảiLỗi(() => ghép("hàm f 0\nnhập 3\nhết", vi), "không cần số đi kèm"));
  thử("báo lỗi: nhập có đối", () => phảiLỗi(() => biênDịch("hàm f() { trả_về nhập(1) }", vi), "không nhận đối, viết nhập()"));
  thử("báo lỗi: nhập thiếu ngoặc", () => phảiLỗi(() => biênDịch("hàm f() { trả_về nhập }", vi), 'cần "("'));
  thử("báo lỗi: nhập đứng một mình thành lệnh thì gợi ý cất vào biến", () => phảiLỗi(() => biênDịch("hàm f() { nhập() }", vi), "ví dụ: biến n = nhập()"));
  thử("báo lỗi: nhập không làm tên biến, tên hàm được", () =>
    phảiLỗi(() => biênDịch("hàm f() { biến nhập = 1 }", vi), "cần một tên") && phảiLỗi(() => biênDịch("hàm nhập() { trả_về 1 }", vi), "cần một tên"));
  thử("tầng 3 đúng như câu: nhập rồi gán", () => bằng(biênDịch("hàm f() { biến n = nhập()\n trả_về n }", vi).hợpNgữ.split("\n").slice(1, 4), ["  biến 1", "  nhập", "  gán 0"]));
  thử("câu tiếng Anh viết @3:5() ra cùng byte với câu tiếng Việt", () =>
    giống(biênDịch("fn f() {\n local n = @3:5()\n return n - @3:5()\n}", nạpGói("en")).byte, biênDịch("hàm f() {\n biến n = nhập()\n trả_về n - nhập()\n}", vi).byte));
  thử("đọc ngược qua 13 gói và @ rồi ghép lại: cùng byte; gói chưa đặt tên thì hiện @3:5", () => {
    for (const g of góiCóSẵn()) if (!giống(ghép(đọcNgược(byteN, nạpGói(g)), nạpGói(g)), byteN)) return g;
    return giống(ghép(đọcNgược(byteN, {}), {}), byteN) && đọcNgược(byteN, nạpGói("en")).includes("\n  @3:5\n") && đọcNgược(byteN, vi).includes("\n  nhập\n");
  });
  thử("mô-đun nhập hàm @ \"3:5\" kiểu () -> i32", () => {
    const m = new WebAssembly.Module(byteN); const x = WebAssembly.Module.imports(m).find(i => i.name === "3:5");
    return bằng([x && x.module, x && x.kind], ["@", "function"]);
  });
  thử("bài không nhập: byte y như trước (giai thừa, in ra, chào, mảng)", () => {
    const băm = f => crypto.createHash("sha1").update(biênDịch(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"), vi).byte).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "in-ra.vi.cau", "chao.vi.cau", "mang.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "e9e7a20a19e8b0197245b19c02c7ba7da3da5437", "46f0662000a396d9938ecf1e7e54ccfe5b7ef6f5", "b48807438efcd558b954b8abe0f469d78f693e0e"]);
  });
  // chay.js: số lấy từ đầu vào chuẩn
  const chạyTệp = (đầuVào, ...đ) => { try { return execFileSync(process.execPath, ["chay.js", ...đ], { cwd: thư, encoding: "utf8", input: đầuVào, stdio: ["pipe", "pipe", "pipe"] }); } catch (e) { return "LỖI " + e.stderr; } };
  thử("chay.js đọc số từ đầu vào chuẩn", () => bằng(chạyTệp("5  3 8 -2 7 4\n", "vi-du/nhap.vi.cau", "xửLý"), "Tổng: 20\nLớn nhất: 8\nNgược lại:\n4\n7\n-2\n8\n3\nxửLý() = 20\n"));
  thử("chay.js: hết số hay số sai thì báo lỗi bằng lời thường", () =>
    bằng(chạyTệp("2 1", "vi-du/nhap.vi.cau", "xửLý"), "LỖI Lỗi: khi chạy: " + lờiHếtNhập + "\n")
    && bằng(chạyTệp("2 1 bảy", "vi-du/nhap.vi.cau", "xửLý"), "LỖI Lỗi: khi chạy: " + sai("bảy") + "\n"));
  thử("chay.js: bài không nhập thì không đợi đầu vào", () => bằng(chạyTệp("", "vi-du/mang.vi.cau", "sàng", "10"), "2\n3\n5\n7\nsàng(10) = 4\n"));
  thử("chay.js: đầu vào nhiều (20000 số) vẫn đọc đủ, số tiếng Việt có dấu trong chữ báo lỗi không vỡ", () => {
    const n = 20000, mã = "hàm f() { biến n = nhập()\n biến t = 0\n khi (n > 0) { t = t + nhập(); n = n - 1 }\n trả_về t }";
    fs.writeFileSync(path.join(require("os").tmpdir(), "ntl-nhap.cau"), mã);
    const t = path.join(require("os").tmpdir(), "ntl-nhap.cau");
    return bằng(chạyTệp(n + "\n" + Array.from({ length: n }, (_, i) => i % 7 - 3).join(" "), t, "f"), "f() = " + Array.from({ length: n }, (_, i) => i % 7 - 3).reduce((a, b) => a + b) + "\n")
      && bằng(chạyTệp("1 mười", t, "f"), "LỖI Lỗi: khi chạy: " + sai("mười") + "\n");
  });
  // Trang chạy thử
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    const mãW = mãWorkerTrang(html);
    const w = (byte, h, a, v) => { const hộp = hộpWorker(mãW); let kq; hộp.postMessage = d => kq = d; hộp.onmessage({ data: { b: byte, h, a, v } }); return kq; };
    thử("trang chạy thử: Worker lấy số từ ô dữ liệu nhập, lời báo giống máy chạy", () =>
      bằng(w(byteN, "xửLý", [], "5\n3 8 -2 7 4"), { ok: 20, chữ: "Tổng: 20\nLớn nhất: 8\nNgược lại:\n4\n7\n-2\n8\n3\n", đếm: 43 })
      && bằng(w(byteN, "xửLý", [], "2 1").lỗi, lờiHếtNhập) && bằng(w(byteN, "xửLý", [], "2 1 x").lỗi, sai("x")));
    thử("trang chạy thử: bài mẫu nhập số đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ", () => {
      const { G, C, đổiTiếng } = trangThử(html);
      const [, vào, mẫuT] = html.match(/tên: "Nhập số: tổng, lớn nhất, đảo ngược"[^`]*?nhập: "([^"]*)", mã:\s*`([^`]*)`/);
      const dữ = JSON.parse(`"${vào}"`);
      let b = ""; const kq = G.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c, dữ).xửLý();
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : G.nạpGói(m);
        let a = ""; G.chạy(C.biênDịch(sang, gói).byte, c => a += c, dữ).xửLý();
        if (về !== mẫuT || a !== b) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
      }
      return bằng([kq, b], [20, "Tổng: 20\nLớn nhất: 8\n4\n7\n-2\n8\n3\n"]);
    });
  }
  // Ngẫu nhiên: bài đọc vài số rồi tính, dữ liệu có khoảng trắng lộn xộn, đôi khi thiếu số hay có chữ sai
  { let h = 20261213 >>> 0; const r = n => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) % n;
    let lỗiĐầu = null;
    for (let lần = 0; lần < 200 && !lỗiĐầu; lần++) {
      const k = 1 + r(6), phép = Array.from({ length: k }, () => ["+", "-", "*"][r(3)]);
      const sốVào = Array.from({ length: k }, () => r(5) === 0 ? [2147483647, -2147483648, 0, -1][r(4)] : r(2001) - 1000);
      let tok = sốVào.map(String);
      const kiểu = r(8);                                       // 0: thiếu số, 1: có chữ sai, 2: số quá biên, còn lại: đúng
      if (kiểu === 0) tok = tok.slice(0, r(k));
      if (kiểu === 1) tok[r(k)] = ["x", "1.5", "+-3", "١"][r(4)];
      if (kiểu === 2) tok[r(k)] = ["2147483648", "-2147483649"][r(2)];
      const cách = () => [" ", "\n", "\t", "  ", "\r\n", " \n "][r(6)];
      const vào = (r(2) ? cách() : "") + tok.map(t => t + cách()).join("");
      let mong = 0, lỗi = null;
      for (let i = 0; i < k; i++) {
        const t = tok[i];
        if (t === undefined) { lỗi = lờiHếtNhập; break; }
        if (!/^[+-]?\d+$/.test(t) || Number(t) > 2147483647 || Number(t) < -2147483648) { lỗi = sai(t); break; }
        const x = Number(t) | 0; mong = phép[i] === "+" ? (mong + x) | 0 : phép[i] === "-" ? (mong - x) | 0 : Math.imul(mong, x);
      }
      const mã = `hàm f() {\n  biến v = 0\n${phép.map(p => `  v = v ${p} nhập()`).join("\n")}\n  trả_về v\n}`;
      const kq = câuN(mã, vào), đúng = lỗi ? { chữ: "", lỗi } : { chữ: "", kq: mong };
      if (JSON.stringify(kq) !== JSON.stringify(đúng)) lỗiĐầu = `${mã}\nvào ${JSON.stringify(vào)} → ${JSON.stringify(kq)} mong ${JSON.stringify(đúng)}`;
    }
    thử("200 bài nhập ngẫu nhiên (khoảng trắng lộn xộn, thiếu số, chữ sai, quá biên) so với JavaScript", () => lỗiĐầu === null || lỗiĐầu);
  }
}

console.log("16. Số thực (biến_thực = @0:5, nạp_thực = @68, phép số thực @160..163, so sánh @97..102, phần_nguyên = @2:3, ghi_số_thực = @3:6)");
{
  const G = require("./ghep.js");
  const { viếtSốThực, byteSốThực, chữSốThực, lỗiChạy, tháoĐủ } = G;
  const crypto = require("crypto");
  const chạyT = (byte, tên, nhập, ...đ) => { let chữ = ""; try { const kq = chạy(byte, c => { chữ += c; }, nhập)[tên](...đ); return { chữ, kq }; } catch (e) { return { chữ, lỗi: lỗiChạy(e) }; } };
  const câu = (thân, ...đ) => chạyT(biênDịch(`hàm f(a, b) {\n${thân}\ntrả_về 0\n}`, vi).byte, "f", "", ...(đ.length ? đ : [0, 0])).chữ || chạyT(biênDịch(`hàm f(a, b) {\n${thân}\ntrả_về 0\n}`, vi).byte, "f", "", ...(đ.length ? đ : [0, 0])).lỗi;
  const hợp = mã => biênDịch(mã, vi).hợpNgữ;
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/so-thuc.vi.cau"), "utf8"), byteT = biênDịch(mẫu, vi).byte;
  const lờiTràn = "số thực quá lớn, hay là inf, nan: không đổi sang số nguyên được";

  thử("vi-du/so-thuc: căn bậc hai của 10 theo Newton, 6 lần", () => bằng(chạyT(byteT, "cănBậcHai", "", 10), { chữ:
    "lần 1: 5.5\nlần 2: 3.659090909090909\nlần 3: 3.196005081874647\nlần 4: 3.16245562280389\nlần 5: 3.162277665175675\nlần 6: 3.162277660168379\n", kq: 3 }));
  thử("vi-du/so-thuc: lần 6 trùng Math.sqrt tới chữ số thứ 15", () => { const x = Number(chạyT(byteT, "cănBậcHai", "", 2).chữ.split("\n")[5].split(": ")[1]); return Math.abs(x - Math.SQRT2) < 1e-15; });
  thử("vi-du/so-thuc: điểm trung bình đọc từ nhập", () => bằng(chạyT(byteT, "trungBình", "4  7 8 10 6"), { chữ: "Tổng: 31, trung bình: 7.75\n", kq: 7 })
    && bằng(chạyT(byteT, "trungBình", "3 7 8 8"), { chữ: "Tổng: 23, trung bình: 7.666666666666667\n", kq: 7 }));

  thử("cách in số thực: ngắn nhất mà đọc lại đúng, số tròn có .0, -0.0, inf, -inf, nan, mũ", () => bằng(
    [3, -2, 0, -0, 0.1 + 0.2, 1 / 3, 5e-324, 1e21, 1e-7, 123456789012, Infinity, -Infinity, NaN, 1.7976931348623157e308].map(viếtSốThực),
    ["3.0", "-2.0", "0.0", "-0.0", "0.30000000000000004", "0.3333333333333333", "5e-324", "1e+21", "1e-7", "123456789012.0", "inf", "-inf", "nan", "1.7976931348623157e+308"]));
  thử("7 / 2 = 3 (chia số nguyên), 7.0 / 2 = 3.5, 1 / 3.0, 7 % 2", () => bằng(câu("in(7 / 2)\nin(7.0 / 2)\nin(1 / 3.0)\nin(-7 / 2)\nin(7 % 2)"), "3\n3.5\n0.3333333333333333\n-3\n1\n"));
  thử("trộn: vế số nguyên đổi sang số thực, biến lấy kiểu của giá trị đầu", () =>
    bằng(câu("biến x = a * 1.0\nbiến y = x + b\nbiến n = a + b\nin(y, \" \", n)\nx = 3\nin(x)", 2147483647, 1), "2147483648.0 -2147483648\n3.0\n"));
  thử("số nguyên viết sẵn trong phép số thực nạp thẳng (nạp_thực 2.0), không thêm đổi_thực", () => {
    const h = hợp("hàm f() { biến x = 1.5\nx = x * 2 + 1\ntrả_về 0 }");
    return h.includes("nạp_thực 2.0") && h.includes("nạp_thực 1.0") && !h.includes("đổi_thực") || h;
  });
  thử("biến số nguyên trong phép số thực: thêm đổi_thực", () => { const h = hợp("hàm f(n) { biến x = n + 0.5\ntrả_về 0 }"); return /lấy 0\n\s*đổi_thực\n\s*nạp_thực 0.5\n\s*cộng_thực/.test(h) || h; });
  thử("đổi dấu: số thực dùng đổi_dấu_thực (giữ -0.0), số nguyên vẫn là 0 - x", () =>
    bằng(câu("biến z = 0.0\nin(-z)\nin(-(z + 1))\nin(-a)\nin(-0 * 1.0)", -2147483648, 0), "-0.0\n-1.0\n-2147483648\n0.0\n")
    && hợp("hàm f(n) { biến x = 1.5\nin(-x)\nin(-n)\ntrả_về 0 }").includes("đổi_dấu_thực"));
  thử("phần_nguyên: số nguyên lớn nhất không vượt quá x (số âm làm tròn xuống)", () =>
    bằng(câu("in(phần_nguyên(3.9))\nin(phần_nguyên(-2.5))\nin(phần_nguyên(-0.5))\nin(phần_nguyên(2147483647.9))\nin(phần_nguyên(-2147483648.0))\nin(phần_nguyên(a))", 7, 0), "3\n-3\n-1\n2147483647\n-2147483648\n7\n"));
  thử("phần_nguyên của số nguyên: không sinh thêm lệnh", () => !hợp("hàm f(n) { trả_về phần_nguyên(n) }").includes("làm_tròn"));
  thử("phần_nguyên vượt số nguyên, của inf hay nan: dừng, báo bằng lời thường", () =>
    bằng([câu("in(phần_nguyên(2147483648.0))"), câu("in(phần_nguyên(1.0 / 0.0))"), câu("in(phần_nguyên(0.0 / 0.0))"), câu("in(phần_nguyên(-2147483649.0))")], [lờiTràn, lờiTràn, lờiTràn, lờiTràn]));
  thử("theo IEEE 754: 1.0/0.0 = inf, 0.0/0.0 = nan (không dừng bài)", () => bằng(câu("in(1.0 / 0.0)\nin(-1.0 / 0.0)\nin(0.0 / 0.0)\nin(1.0 / -0.0)"), "inf\n-inf\nnan\n-inf\n"));
  thử("so sánh số thực ra số nguyên 0 hay 1; nan không bằng chính nó; 0.1 + 0.2 khác 0.3", () =>
    bằng(câu("biến x = 0.0 / 0.0\nin(x == x)\nin(x != x)\nin(3 < 3.5)\nin(0.1 + 0.2 == 0.3)\nin(-0.0 == 0.0)\nin(2 >= 2.0)\nin((1.5 > 1) + 1)"), "0\n1\n1\n0\n1\n1\n2\n"));
  thử("số thực dùng trong nếu, khi qua so sánh", () => bằng(câu("biến x = 0.0\nkhi (x < 1.0) { x = x + 0.25 }\nnếu (x >= 1.0) { in(x) }"), "1.0\n"));
  thử("in nhiều phần: số thực, chữ, số nguyên; số thực đứng cuối vẫn xuống dòng", () => bằng(câu("in(\"x = \", 2.5, \", n = \", a)\nin(a, \" và \", 0.5)", 3, 0), "x = 2.5, n = 3\n3 và 0.5\n"));
  thử("số thực viết lớn hơn f64 thì báo lúc dịch", () => phảiLỗi(() => hợp(`hàm f() { biến x = ${"9".repeat(400)}.0\ntrả_về 0 }`), "số thực quá lớn"));

  const lỗiCâu = (thân, mẩu) => phảiLỗi(() => hợp(`hàm g(x: số_nguyên): số_nguyên { trả_về x }\nmảng m[3]\nhàm f(a: số_nguyên): số_nguyên {\n${thân}\ntrả_về 0\n}`), mẩu);
  thử("lỗi: viết dấu phẩy thay dấu chấm", () => lỗiCâu("biến x = 3,05", "Dòng 4: số thực viết bằng dấu chấm, không dùng dấu phẩy: viết 3.05, không phải 3,05"));
  thử("lỗi: thiếu chữ số một bên dấu chấm (3. hay .5)", () => lỗiCâu("biến x = 3.", "Dòng 4: số thực viết đủ chữ số hai bên dấu chấm, ví dụ 3.0 hay 0.5") && lỗiCâu("biến x = .5", "Dòng 4: số thực viết đủ chữ số hai bên dấu chấm"));
  thử("đối của hàm vẫn tách bằng dấu phẩy: g(3, 5) không bị nhầm là số thực", () => bằng(chạyT(biênDịch("hàm h(x, y) { trả_về x * 10 + y }\nhàm f() { trả_về h(3, 5) }", vi).byte, "f", "").kq, 35));
  thử("lỗi: % với số thực", () => lỗiCâu("biến x = 2.5 % 2", "Dòng 4: phép % (chia lấy dư) chỉ dùng cho số nguyên"));
  thử("lỗi: số thực làm đối số nguyên của hàm", () => lỗiCâu("biến n = g(1.5)", `Dòng 4: đối 1 của hàm "g" (tham số "x") là số nguyên, còn giá trị đưa vào là số thực (dùng phần_nguyên(...), hay khai x: số_thực)`));
  thử("lỗi: hàm trả số nguyên mà trả_về số thực", () => lỗiCâu("trả_về 0.5", `Dòng 4: hàm "f" trả về số nguyên, còn giá trị này là số thực (dùng phần_nguyên(...), hay khai hàm trả số thực: hàm f(...): số_thực)`));
  thử("lỗi: gán số thực vào phần tử mảng, chỉ số là số thực", () => lỗiCâu("m[0] = 1.5", `Dòng 4: mảng "m" chứa số nguyên, không gán số thực được (dùng phần_nguyên(...), hay khai mảng số thực: mảng m[...]: số_thực)`)
    && lỗiCâu("biến n = m[1.0]", `chỉ số của mảng "m" là số thực; chỉ số phải là số nguyên (dùng phần_nguyên(...))`));
  thử("lỗi: điều kiện là số thực (nếu, khi)", () => lỗiCâu("nếu (0.5) { a = 1 }", "Dòng 4: điều kiện là số thực; điều kiện phải là phép so sánh hay số nguyên, ví dụ x > 0.0")
    && lỗiCâu("khi (a * 0.5) { a = 1 }", "Dòng 4: điều kiện là số thực"));
  thử("nếu dùng như giá trị có nhánh số thực thì cho ra số thực (từ bước 15), gán vào biến số nguyên thì báo", () => lỗiCâu("biến k = 0\nk = nếu (a > 0) { 1.5 } không_thì { 2 }", `Dòng 5: biến "k" là số nguyên, không gán số thực được`));
  thử("lỗi: gán số thực vào biến số nguyên", () => lỗiCâu("biến n = 1\nn = n / 2.0", `Dòng 5: biến "n" là số nguyên, không gán số thực được (dùng phần_nguyên(...), hoặc khai báo bằng số thực: biến n = 0.0)`));
  thử("lỗi: phần_nguyên đứng một mình, hay hai đối", () => lỗiCâu("phần_nguyên(2.5)", `Dòng 4: "phần_nguyên" cho ra một số, cần cất vào đâu đó, ví dụ: biến n = phần_nguyên(x)`)
    && lỗiCâu("biến n = phần_nguyên(2.5, 1)", `"phần_nguyên" nhận đúng một đối`));

  // Tầng 3
  const t3 = "hàm f 1\nbiến 1\nbiến_thực 2\nbiến 0\nbiến_thực 1\nnạp_thực 2.5\ngán 2\nlấy 0\nđổi_thực\nlấy 2\nnhân_thực\ngán 3\nlấy 3\nlàm_tròn_xuống\nđổi_nguyên\nhết";
  const b3 = ghép(t3, vi);
  thử("tầng 3: nhóm biến số nguyên / số thực giữ đúng thứ tự, kể cả nhóm 0 biến", () => {
    const d = đọcNgược(b3, vi); return d.includes("biến 1\n  biến_thực 2\n  biến 0\n  biến_thực 1") || d; });
  thử("tầng 3: chạy ra đúng (lấy 0 * 2.5 rồi phần nguyên)", () => bằng(chạy(b3).f(3), 7) && bằng(chạy(b3).f(-3), -8));
  thử("tầng 3: nạp_thực nhận inf, -inf, nan, -nan, -0.0, 1e+21, 5e-324 và đọc ngược ra đúng", () => {
    const v = ["inf", "-inf", "nan", "-nan", "-0.0", "1e+21", "5e-324", "0.1", "1.7976931348623157e+308"];
    return bằng(v.map(s => chữSốThực(byteSốThực(s, "x"))), v); });
  thử("tầng 3: nạp_thực sai chữ hay quá lớn thì báo", () => phảiLỗi(() => ghép("hàm f 0\nnạp_thực 3,5\nđổi_nguyên\nhết", vi), "không phải số thực")
    && phảiLỗi(() => ghép("hàm f 0\nnạp_thực 1e400\nđổi_nguyên\nhết", vi), "quá lớn, vượt giới hạn số thực"));
  thử("tầng 3: nạp_thực ghi đúng 8 byte (byte nhỏ trước)", () => bằng(byteSốThực("1.5", "x"), [0, 0, 0, 0, 0, 0, 0xf8, 0x3f]));
  thử("tầng 3: đọc ngược qua 13 tiếng và @ rồi ghép lại ra đúng byte (từ chưa có tên hiện @)", () => {
    const b = biênDịch(mẫu, vi).byte;
    for (const g of [...góiCóSẵn(), "@"]) { const gói = g === "@" ? {} : nạpGói(g), d = đọcNgược(b, gói); if (!giống(ghép(d, gói), b)) return g;
      if (g !== "vi" && !(d.includes("@0:5") && d.includes("@68") && d.includes("@3:6"))) return g + " thiếu @"; }
    return true; });
  thử("rà soát: hàm nhận kiểu khác số nguyên, số thực, số dài, số thực 32 bit (128 bit) thì báo (bản này chưa đọc)", () => {
    const b = [...ghép("hàm f 1\nlấy 0\nhết", vi)]; const i = b.findIndex((x, k) => x === 0x60 && b[k + 1] === 1 && b[k + 2] === 0x7F); b[i + 2] = 0x7B;
    return phảiLỗi(() => tháoĐủ(b), "nhận hay trả kiểu khác số nguyên, số thực, số dài"); });
  thử("rà soát: nan loại riêng thì báo, không đọc sai", () => {
    const b = [...ghép("hàm f 0\nnạp_thực nan\nđổi_nguyên\nhết", vi)]; const i = b.findIndex((x, k) => x === 0x44 && b[k + 7] === 0xf8 && b[k + 8] === 0x7f); b[i + 1] = 1;
    return phảiLỗi(() => đọcNgược(b, vi), "nan loại riêng"); });
  thử("phần_nguyên viết @2:3 (bài tiếng Anh, không có từ riêng) ra cùng byte với bản vi", () => {
    const en = nạpGói("en"), vH = G.từCủa(en, 0, 1), vB = G.từCủa(en, 0, 2), vR = G.từCủa(en, 1, 15);
    return giống(biênDịch(`${vH} f(n) { ${vB} x = n * 0.5\n ${vR} @2:3(x) }`, en).byte, biênDịch("hàm f(n) { biến x = n * 0.5\n trả_về phần_nguyên(x) }", vi).byte); });
  thử("bài không có số thực: byte y như trước (giai thừa, in ra, chào, mảng, nhập)", () => {
    const băm = f => crypto.createHash("sha1").update(biênDịch(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"), vi).byte).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "in-ra.vi.cau", "chao.vi.cau", "mang.vi.cau", "nhap.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "e9e7a20a19e8b0197245b19c02c7ba7da3da5437", "46f0662000a396d9938ecf1e7e54ccfe5b7ef6f5", "b48807438efcd558b954b8abe0f469d78f693e0e", "2f4963ed7bed55a22d14035e83976acb913c2e5e"]); });
  const chạyTệpT = (đầuVào, ...đ) => { try { return execFileSync(process.execPath, ["chay.js", ...đ], { cwd: thư, encoding: "utf8", input: đầuVào, stdio: ["pipe", "pipe", "pipe"] }); } catch (e) { return "LỖI " + e.stderr; } };
  thử("chay.js in số thực", () => bằng(chạyTệpT("2 3 4", "vi-du/so-thuc.vi.cau", "trungBình"), "Tổng: 7, trung bình: 3.5\ntrungBình() = 3\n"));

  // Trang chạy thử
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    const mãW = mãWorkerTrang(html);
    const w = (byte, h, a, v) => { const hộp = hộpWorker(mãW); let kq; hộp.postMessage = d => kq = d; hộp.onmessage({ data: { b: byte, h, a, v } }); return kq; };
    thử("trang chạy thử: Worker in số thực giống hệt máy chạy", () => {
      const b = biênDịch("hàm f() { in(1.0 / 0.0, \" \", -0.0, \" \", 3 * 1.0, \" \", 0.1 + 0.2)\n trả_về phần_nguyên(2.5) }", vi).byte;
      return bằng(w(b, "f", [], ""), { ok: 2, chữ: "inf -0.0 3.0 0.30000000000000004\n", đếm: 33 }) && bằng(w(b, "f", [], ""), (() => { const r = chạyT(b, "f", ""); return { ok: r.kq, chữ: r.chữ, đếm: r.chữ.length }; })()); });
    thử("trang chạy thử: bài mẫu số thực đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ", () => {
      const { G: GT, C, đổiTiếng } = trangThử(html);
      const [, mẫuT] = html.match(/tên: "Số thực: căn bậc hai"[^`]*?mã:\s*`([^`]*)`/);
      let b = ""; const kq = GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).cănBậcHai(10);
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
        let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).cănBậcHai(10);
        if (về !== mẫuT || a !== b || (m !== "vi" && !sang.includes("@2:3("))) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
      }
      return bằng([kq, b.split("\n")[5]], [3, "lần 6: 3.162277660168379"]);
    });
  }

  // Ngẫu nhiên: biểu thức trộn số nguyên / số thực, so từng chữ in ra với số thực của JavaScript (cũng là IEEE 754 f64)
  { let h = 20261212 >>> 0; const r = n => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) % n;
    const THỰC_VIẾT = ["0.5", "2.25", "0.1", "3.0", "1000000.125", "0.0", "1.5", "7.75", "0.3"];
    class Tràn extends Error {}
    const sinh = sâu => {                            // trả về [chữ, kiểu "n"|"t", giá trị]
      const k = sâu <= 0 ? r(4) : r(11);
      if (k === 0) return r(2) ? ["a", "n", A] : ["b", "n", B];
      if (k === 1) { const n = r(41) - 20; return [String(n), "n", n + 0]; }
      if (k === 2) { const s = THỰC_VIẾT[r(THỰC_VIẾT.length)], neg = r(4) === 0; return [(neg ? "-" : "") + s, "t", (neg ? -1 : 1) * Number(s)]; }
      if (k === 3) return ["x", "t", X];
      if (k === 4) { const [c, t, v] = sinh(sâu - 1); return [`-(${c})`, t, t === "n" ? (0 - v) | 0 : -v]; }
      if (k === 5) { const [c, t, v] = sinh(sâu - 1);
        if (t === "n") return [`phần_nguyên(${c})`, "n", v];
        const f = Math.floor(v); return [`phần_nguyên(${c})`, "n", Number.isNaN(f) || f > 2147483647 || f < -2147483648 ? (() => { throw new Tràn(); }) : f]; }
      if (k === 6) { const [c1, t1, v1] = sinh(sâu - 1), [c2, t2, v2] = sinh(sâu - 1), op = ["==", "!=", "<", ">", "<=", ">="][r(6)];
        const x = typeof v1 === "function" ? v1 : typeof v2 === "function" ? v2 : null; if (x) return [`(${c1} ${op} ${c2})`, "n", x];
        const kq = { "==": v1 === v2, "!=": v1 !== v2, "<": v1 < v2, ">": v1 > v2, "<=": v1 <= v2, ">=": v1 >= v2 }[op]; return [`(${c1} ${op} ${c2})`, "n", kq ? 1 : 0]; }
      const op = ["+", "-", "*", "/", "%"][r(5)], [c1, t1, v1] = sinh(sâu - 1);
      let [c2, t2, v2] = sinh(sâu - 1);
      if ((op === "/" || op === "%") && t1 === "n" && t2 === "n" || op === "%") { const d = 1 + r(9); [c2, t2, v2] = [String(d), "n", d]; }   // chia số nguyên: số chia là số viết sẵn 1..9
      if (op === "%" && t1 === "t") return sinh(sâu);
      const x = typeof v1 === "function" ? v1 : typeof v2 === "function" ? v2 : null; if (x) return [`(${c1} ${op} ${c2})`, t1 === "t" || t2 === "t" ? "t" : "n", x];
      if (t1 === "n" && t2 === "n") return [`(${c1} ${op} ${c2})`, "n", op === "+" ? (v1 + v2) | 0 : op === "-" ? (v1 - v2) | 0 : op === "*" ? Math.imul(v1, v2) : op === "/" ? Math.trunc(v1 / v2) | 0 : (v1 % v2) | 0];
      return [`(${c1} ${op} ${c2})`, "t", op === "+" ? v1 + v2 : op === "-" ? v1 - v2 : op === "*" ? v1 * v2 : v1 / v2];
    };
    let A, B, X, XV, lỗiĐầu = null, sốLần = 0; const đếmKiểu = { thực: 0, nguyên: 0, tràn: 0, lạ: 0 };
    for (let lần = 0; lần < 400 && !lỗiĐầu; lần++) {
      A = [0, 1, -1, 2147483647, -2147483648, 7, -13, 100000][r(8)]; B = r(2001) - 1000; [XV, X] = [["0.1", 0.1], ["-2.5", -2.5], ["1" + "0".repeat(300) + ".0", 1e300], ["-0.0", -0], ["3.75", 3.75]][r(5)];
      const [c, t, v] = sinh(1 + r(4));
      const mong = typeof v === "function" ? { lỗi: lờiTràn } : { chữ: (t === "t" ? viếtSốThực(v) : String(v)) + "\n" };
      const mã = `hàm f(a, b) {\n  biến x = ${XV}\n  in(${c})\n  trả_về 0\n}`;
      let kq; try { const r2 = chạyT(biênDịch(mã, vi).byte, "f", "", A, B); kq = r2.lỗi ? { lỗi: r2.lỗi } : { chữ: r2.chữ }; } catch (e) { kq = { dịch: e.message }; }
      sốLần++; if (mong.lỗi) đếmKiểu.tràn++; else if (t === "t") { đếmKiểu.thực++; if (/inf|nan/.test(mong.chữ)) đếmKiểu.lạ++; } else đếmKiểu.nguyên++;
      if (JSON.stringify(kq) !== JSON.stringify(mong)) lỗiĐầu = `a=${A} b=${B}\n${mã}\n→ ${JSON.stringify(kq)} mong ${JSON.stringify(mong)}`;
    }
    thử(`${sốLần} biểu thức trộn số nguyên / số thực ngẫu nhiên (${đếmKiểu.thực} ra số thực, trong đó ${đếmKiểu.lạ} inf/nan; ${đếmKiểu.nguyên} ra số nguyên; ${đếmKiểu.tràn} dừng vì phần_nguyên tràn), in ra trùng từng chữ với JavaScript`,
      () => lỗiĐầu === null ? (đếmKiểu.thực > 50 && đếmKiểu.nguyên > 50 && đếmKiểu.tràn > 3 && đếmKiểu.lạ > 3 || JSON.stringify(đếmKiểu)) : lỗiĐầu);
  }
}

console.log("17. Truyền mảng vào hàm (tham số dãy[], độ_dài = @2:4, báo_không_có_mảng = @3:7)");
{
  const G = require("./ghep.js");
  const { lờiNgoàiMảng, lờiKhôngCóMảng, lỗiChạy } = G;
  const crypto = require("crypto");
  const hợp6 = mã => biênDịch(mã, vi).hợpNgữ;
  const chạyM = (byte, tên, ...đ) => { let chữ = ""; try { const kq = chạy(byte, c => { chữ += c; })[tên](...đ); return { chữ, kq }; } catch (e) { return { chữ, lỗi: lỗiChạy(e) }; } };
  const câuM = (mã, tên = "f", ...đ) => chạyM(biênDịch(mã, vi).byte, tên, ...đ);
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/truyen-mang.vi.cau"), "utf8"), byteM = biênDịch(mẫu, vi).byte;
  const hai = "mảng a[5]\nmảng b[3]\nhàm tổng(d[]) { biến t = 0\n biến i = 0\n khi (i < độ_dài(d)) { t = t + d[i]; i = i + 1 }\n trả_về t }\n";

  thử("vi-du/truyen-mang: tổng, lớn nhất, sắp xếp chọn trên hai mảng dài khác nhau", () => bằng(chạyM(byteM, "chính"), { chữ:
    "Điểm: 5 số, tổng 36, lớn nhất 10\nTuổi: 3 số, tổng 41, lớn nhất 15\nĐiểm sau khi sắp xếp:\n  [0] = 4\n  [1] = 6\n  [2] = 7\n  [3] = 9\n  [4] = 10\nTuổi sau khi sắp xếp:\n  [0] = 12\n  [1] = 14\n  [2] = 15\n", kq: 77 }));
  thử("một hàm dùng cho hai mảng: mỗi lần đúng mảng đó, đúng độ dài đó", () =>
    bằng(câuM(hai + "hàm f() { a[0] = 1; a[4] = 2; b[0] = 10; b[2] = 20\n in(tổng(a), \" \", tổng(b), \" \", độ_dài(a), \" \", độ_dài(b)) }").chữ, "3 30 5 3\n"));
  thử("hàm ghi vào tham số mảng thì mảng gốc đổi theo (không chép)", () =>
    bằng(câuM("mảng a[3]\nhàm đặt(d[], i, v) { d[i] = v }\nhàm f() { đặt(a, 1, 42)\n trả_về a[1] }").kq, 42));
  thử("chuyển tham số mảng sang hàm khác, gọi lại chính nó, hai tham số mảng", () =>
    bằng(câuM(hai + "hàm chuyển(d[]) { trả_về tổng(d) }\nhàm đq(d[], i) { nếu (i >= độ_dài(d)) { trả_về 0 }\n trả_về d[i] + đq(d, i + 1) }\n" +
      "hàm chép(đích[], nguồn[]) { biến i = 0\n khi (i < độ_dài(nguồn)) { đích[i] = nguồn[i]; i = i + 1 } }\n" +
      "hàm f() { b[0] = 4; b[1] = 5; b[2] = 6\n chép(a, b)\n in(chuyển(a), \" \", đq(a, 0), \" \", a[2], \" \", a[3]) }").chữ, "15 15 6 0\n"));
  thử("gọi hàm làm một lệnh: số trả về bị bỏ, việc in vẫn chạy", () =>
    bằng(câuM("hàm g(x) { in(x)\n trả_về x * 2 }\nhàm f() { g(3)\n g(g(1))\n trả_về 7 }"), { chữ: "3\n1\n2\n", kq: 7 })
    && hợp6("hàm g(x) { trả_về x }\nhàm f() { g(3) }").includes("bỏ"));
  thử("chỉ số ngoài mảng trong hàm nhận mảng: báo theo độ dài của chính mảng được đưa", () =>
    bằng(câuM(hai + "hàm lấy3(d[]) { trả_về d[3] }\nhàm f() { trả_về lấy3(a) + lấy3(b) }"), { chữ: "", lỗi: lờiNgoàiMảng(3, 3) })
    && bằng(câuM(hai + "hàm ghi(d[], i) { d[i] = 1 }\nhàm f() { ghi(b, -1) }").lỗi, lờiNgoàiMảng(-1, 3)));
  thử("gọi từ ngoài: đưa số thứ tự mảng (0 là mảng khai đầu tiên); số sai thì dừng và báo", () =>
    bằng([câuM(hai, "tổng", 0), câuM(hai, "tổng", 1), câuM(hai, "tổng", 2), câuM(hai, "tổng", -1), câuM("hàm g(d[]) { trả_về độ_dài(d) }", "g", 0)],
      [{ chữ: "", kq: 0 }, { chữ: "", kq: 0 }, { chữ: "", lỗi: lờiKhôngCóMảng(2, 2) }, { chữ: "", lỗi: lờiKhôngCóMảng(-1, 2) }, { chữ: "", lỗi: lờiKhôngCóMảng(0, 0) }]));
  thử("lời báo đúng chữ", () => bằng([lờiKhôngCóMảng(5, 2), lờiKhôngCóMảng(0, 0)],
    ["không có mảng số nguyên số thứ tự 5 (bài có 2 mảng số nguyên, số thứ tự từ 0 đến 1, theo thứ tự khai)", "không có mảng số nguyên số thứ tự 0 (bài chưa khai mảng số nguyên nào)"]));
  thử("bảng mảng ở đầu bộ nhớ, chuỗi sau bảng, mảng sau chuỗi: ghi kín mảng không làm hỏng chuỗi", () => {
    const mã = "mảng a[3]\nmảng b[2]\nhàm điền(d[], v) { biến i = 0\n khi (i < độ_dài(d)) { d[i] = v; i = i + 1 } }\n" +
      "hàm f() { điền(a, -1)\n điền(b, -1)\n in(\"chào bạn\", a[2])\n in(\"còn nguyên\")\n trả_về b[1] }";
    const h = hợp6(mã).split("\n");
    return bằng(câuM(mã), { chữ: "chào bạn-1\ncòn nguyên\n", kq: -1 }) && h[0].startsWith(G.từCủa(vi, 0, 3)) && bằng(h.filter(x => x.startsWith(G.từCủa(vi, 0, 3))).length, 3);
  });
  thử("bài có mảng nhưng không có hàm nhận mảng: không có bảng, byte y như trước", () => !hợp6("mảng a[3]\nhàm f() { a[0] = 1\n trả_về độ_dài(a) }").includes(G.từCủa(vi, 0, 3)));
  thử("độ_dài của mảng khai ngoài hàm là số viết sẵn (nạp 7)", () => hợp6("mảng a[7]\nhàm f() { trả_về độ_dài(a) }").includes(`${G.từCủa(vi, 1, 65)} 7`));

  const lỗi6 = (mã, mẩu) => phảiLỗi(() => hợp6("mảng a[3]\n" + mã), mẩu);
  thử("lỗi: đưa số cho tham số mảng", () => lỗi6("hàm g(x[]) { trả_về 1 }\nhàm f() { trả_về g(5) + g(a[0]) }", `Dòng 3: đối 1 của hàm "g" phải là một mảng (viết tên mảng, ví dụ g(dãy))`));
  thử("lỗi: đưa mảng cho tham số số", () => lỗi6("hàm g(x) { trả_về 1 }\nhàm f() { trả_về g(a) }", `Dòng 3: đối 1 của hàm "g" là số, còn "a" là mảng (muốn đưa một phần tử thì viết a[...])`));
  thử("lỗi: dùng tham số mảng như một số", () => lỗi6("hàm g(x[]) { trả_về x }", `Dòng 2: "x" là mảng, viết kèm chỉ số: x[...]`) && lỗi6("hàm g(x[]) { x = 1 }", `"x" là mảng, viết kèm chỉ số`));
  thử("lỗi: ghi số phần tử trong tham số mảng", () => lỗi6("hàm g(x[3]) { trả_về 1 }", "tham số mảng viết x[], không ghi số phần tử (hàm nhận mảng dài bao nhiêu cũng được; biết số phần tử bằng độ_dài(x))"));
  thử("lỗi: tham số mảng trùng tên mảng, trùng tham số khác, biến trùng tên tham số mảng", () => lỗi6("hàm g(a[]) { trả_về 1 }", `tham số "a" trùng tên một mảng`)
    && lỗi6("hàm g(x[], x) { trả_về 1 }", `tham số "x" bị lặp`) && lỗi6("hàm g(x[]) { biến x = 1 }", `Dòng 2: biến "x" trùng tên một mảng`));
  thử("lỗi: độ_dài của thứ không phải mảng, không phải một tên, đứng một mình", () => lỗi6("hàm f(n) { trả_về độ_dài(n) }", `Dòng 2: "n" là số, không phải mảng hay chuỗi (độ_dài chỉ dùng cho mảng hay chuỗi)`)
    && lỗi6("hàm f(k) { trả_về độ_dài(k + 1) }", `"độ_dài" nhận tên một mảng hay một chuỗi`) && lỗi6("hàm f() { độ_dài(a) }", `Dòng 2: "độ_dài" cho ra một số, cần cất vào đâu đó, ví dụ: biến n = độ_dài(dãy)`));
  thử("lỗi: gọi làm lệnh một hàm không có, sai số đối", () => lỗi6("hàm f() { g(1) }", `Dòng 2: không có hàm "g"`) && lỗi6("hàm g(x[], y[]) { trả_về 1 }\nhàm f() { g(a) }", `hàm "g" cần 2 đối, đưa 1`));

  thử("tầng 3: đọc ngược qua 13 tiếng và @ rồi ghép lại ra đúng byte (báo_không_có_mảng hiện @3:7)", () => {
    for (const g of [...góiCóSẵn(), "@"]) { const gói = g === "@" ? {} : nạpGói(g), d = đọcNgược(byteM, gói); if (!giống(ghép(d, gói), byteM)) return g;
      if (g !== "vi" && !d.includes("@3:7")) return g + " thiếu @3:7"; }
    return true; });
  thử("bài tiếng Anh viết @2:4(d) cho độ_dài(d), tham số d[]: ra cùng byte với bản vi", () => {
    const en = nạpGói("en"), w = (l, m) => G.từCủa(en, l, m);
    const mãEn = `${w(2, 2)} a[4]\n${w(0, 1)} n(d[]) { ${w(1, 15)} @2:4(d) }\n${w(0, 1)} f() { ${w(1, 15)} n(a) }`;
    return giống(biênDịch(mãEn, en).byte, biênDịch("mảng a[4]\nhàm n(d[]) { trả_về độ_dài(d) }\nhàm f() { trả_về n(a) }", vi).byte) && bằng(chạy(biênDịch(mãEn, en).byte).f(), 4); });
  thử("bài cũ: byte y như trước (giai thừa, in ra, chào, mảng, nhập, số thực)", () => {
    const băm = f => crypto.createHash("sha1").update(biênDịch(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"), vi).byte).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "in-ra.vi.cau", "chao.vi.cau", "mang.vi.cau", "nhap.vi.cau", "so-thuc.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "e9e7a20a19e8b0197245b19c02c7ba7da3da5437", "46f0662000a396d9938ecf1e7e54ccfe5b7ef6f5", "b48807438efcd558b954b8abe0f469d78f693e0e", "2f4963ed7bed55a22d14035e83976acb913c2e5e", "1908ca3352d5a7d5d05367c36cd6167021e215b5"]); });
  thử("chay.js: chạy bài mẫu, gọi từ ngoài với số thứ tự sai thì báo", () => {
    const ra = execFileSync(process.execPath, ["chay.js", "vi-du/truyen-mang.vi.cau", "chính"], { cwd: thư, encoding: "utf8" });
    let lỗi = ""; try { execFileSync(process.execPath, ["chay.js", "vi-du/truyen-mang.vi.cau", "tổng", "9"], { cwd: thư, encoding: "utf8", stdio: "pipe" }); } catch (e) { lỗi = e.stderr.trim(); }
    return ra.endsWith("chính() = 77\n") && bằng(lỗi, "Lỗi: khi chạy: " + lờiKhôngCóMảng(9, 2)); });

  // Trang chạy thử
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    const mãW = mãWorkerTrang(html);
    const w = (byte, h, a) => { const hộp = hộpWorker(mãW); let kq; hộp.postMessage = d => kq = d; hộp.onmessage({ data: { b: byte, h, a, v: "" } }); return kq; };
    thử("trang chạy thử: Worker báo không có mảng cùng lời với máy chạy, chạy bài mẫu ra cùng chữ", () =>
      bằng(w(byteM, "tổng", [7]).lỗi, lờiKhôngCóMảng(7, 2)) && bằng(w(byteM, "chính", []).chữ, chạyM(byteM, "chính").chữ));
    thử("trang chạy thử: bài mẫu truyền mảng đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ", () => {
      const { G: GT, C, đổiTiếng } = trangThử(html);
      const [, mẫuT] = html.match(/tên: "Truyền mảng vào hàm"[^`]*?mã:\s*`([^`]*)`/);
      let b = ""; const kq = GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
        let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
        if (về !== mẫuT || a !== b || !sang.includes("@2:4(")) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
      }
      return bằng([kq, b], [8, "Tổng điểm: 36, tổng tuổi: 41\nĐiểm: 4 6 7 9 10\nTuổi: 12 14 15\n"]);
    });
  }

  // Ngẫu nhiên: vài mảng dài khác nhau, đọc ghi trực tiếp hay qua hàm nhận mảng (cả hàm chuyển tiếp), chỉ số đôi khi ra ngoài
  { let h = 20261206 >>> 0; const r = n => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) % n;
    const HÀM = "hàm ghi(d[], i, v) { d[i] = v }\nhàm đọc(d[], i) { trả_về d[i] }\nhàm dài(d[]) { trả_về độ_dài(d) }\n" +
      "hàm đọcQua(d[], i) { trả_về đọc(d, i) }\nhàm cộngHết(d[]) { biến t = 0\n biến i = 0\n khi (i < độ_dài(d)) { t = t + d[i]; i = i + 1 }\n trả_về t }\n";
    let lỗiĐầu = null, đếmLỗi = 0;
    for (let lần = 0; lần < 200 && !lỗiĐầu; lần++) {
      const ds = Array.from({ length: 1 + r(4) }, (_, k) => ({ tên: "m" + k, dài: 1 + r(6) }));
      const giá = Object.fromEntries(ds.map(m => [m.tên, Array(m.dài).fill(0)]));
      const lệnh = []; let v = 0, lỗi = null;
      for (let k = 0; k < 12; k++) {
        const m = ds[r(ds.length)], i = r(10) === 0 ? [-1, m.dài, 99][r(3)] : r(m.dài), x = r(201) - 100, cách = r(6);
        const ngoài = i < 0 || i >= m.dài, đặt = () => { if (!lỗi) { if (ngoài) lỗi = lờiNgoàiMảng(i, m.dài); else giá[m.tên][i] = x; } };
        const lấyRa = () => { if (!lỗi) { if (ngoài) lỗi = lờiNgoàiMảng(i, m.dài); else v = (Math.imul(v, 3) + giá[m.tên][i]) | 0; } };
        if (cách === 0) { lệnh.push(`${m.tên}[${i}] = ${x}`); đặt(); }
        else if (cách === 1) { lệnh.push(`ghi(${m.tên}, ${i}, ${x})`); đặt(); }
        else if (cách === 2) { lệnh.push(`v = v * 3 + đọc(${m.tên}, ${i})`); lấyRa(); }
        else if (cách === 3) { lệnh.push(`v = v * 3 + đọcQua(${m.tên}, ${i})`); lấyRa(); }
        else if (cách === 4) { lệnh.push(`v = v * 3 + ${m.tên}[${i}]`); lấyRa(); }
        else { lệnh.push(`v = v + dài(${m.tên}) * 1000 + cộngHết(${m.tên})`); if (!lỗi) v = (v + m.dài * 1000 + giá[m.tên].reduce((a, b) => a + b, 0)) | 0; }
      }
      const mã = ds.map(m => `mảng ${m.tên}[${m.dài}]`).join("\n") + "\n" + HÀM + `hàm f() {\n  biến v = 0\n${lệnh.map(l => "  " + l).join("\n")}\n  trả_về v\n}`;
      const mong = lỗi ? { chữ: "", lỗi } : { chữ: "", kq: v }; if (lỗi) đếmLỗi++;
      let kq; try { kq = câuM(mã); } catch (e) { kq = { dịch: e.message }; }
      if (JSON.stringify(kq) !== JSON.stringify(mong)) lỗiĐầu = `${mã}\n→ ${JSON.stringify(kq)} mong ${JSON.stringify(mong)}`;
    }
    thử(`200 bài mảng ngẫu nhiên (${đếmLỗi} bài dừng vì chỉ số ngoài mảng) qua hàm nhận mảng, so với JavaScript`, () => lỗiĐầu === null ? (đếmLỗi > 10 && đếmLỗi < 190 || đếmLỗi) : lỗiĐầu);
  }
}

console.log("18. Hàm dùng số thực (x: số_thực, hàm f(...): số_thực; tham_số_thực = @0:6, kết_quả_thực = @0:7, số_thực = @2:5)");
{
  const G = require("./ghep.js");
  const { viếtGiáTrị, đốiSố, SỐ_THỰC, lỗiChạy, tháoĐủ } = G;
  const crypto = require("crypto");
  const hợp7 = mã => biênDịch(mã, vi).hợpNgữ, byte7 = mã => biênDịch(mã, vi).byte;
  // chạy: chữ in ra và kết quả viết như chay.js (số thực có .0, -0.0, nan)
  const chạy7 = (mã, tên = "f", ...đ) => { let chữ = ""; const b = byte7(mã), h = tháoĐủ(b).hàm.find(x => x.tên === tên);
    try { const kq = chạy(b, c => { chữ += c; })[tên](...đ); return { chữ, kq: viếtGiáTrị(kq, h.trảThực ? SỐ_THỰC : 0) }; } catch (e) { return { chữ, lỗi: lỗiChạy(e) }; } };
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/ham-so-thuc.vi.cau"), "utf8");

  thử("vi-du/ham-so-thuc: căn bậc hai, khoảng cách, lũy thừa, đổi độ", () => bằng(chạy7(mẫu, "chính"), { chữ:
    "Căn bậc hai của 2: 1.414213562373095\nCăn bậc hai của 144: 12.0\nKhoảng cách từ (0, 0) tới (3, 4): 5.0\n1.5 mũ 3: 3.375, 2 mũ 10: 1024.0\n98.6 độ F là 37.0 độ C; 212 độ F là 100.0 độ C\n", kq: "5" }));
  thử("căn bậc hai trong bài mẫu đúng tới chữ số cuối, cả số rất lớn, rất nhỏ", () => {
    const f = chạy(byte7(mẫu)).cănBậcHai;
    return [2, 3, 0.5, 1e-10, 1e12, 1e300, 1e-300, 5e-324, 1.7976931348623157e308].every(x => Math.abs(f(x) - Math.sqrt(x)) <= 2 * Number.EPSILON * Math.sqrt(x))
      && bằng([f(0), f(-4)], [0, 0]); });
  thử("gọi bằng số nguyên thì đổi sang số thực; trả_về số nguyên trong hàm số thực cũng vậy", () =>
    bằng(chạy7("hàm g(x: số_thực): số_thực { trả_về x / 2 }\nhàm h(): số_thực { trả_về 7 }\nhàm f(): số_thực { in(g(7), \" \", h(), \" \", g(-0)) trả_về g(3) + g(0.25) }"),
      { chữ: "3.5 7.0 0.0\n", kq: "1.625" }));
  thử("số thực -0.0 qua hàm vẫn là -0.0; số nguyên -0 đổi ra 0.0", () => bằng([chạy7("hàm g(x: số_thực): số_thực { trả_về x }\nhàm f(): số_thực { trả_về g(-0.0) }").kq,
    chạy7("hàm g(x: số_thực): số_thực { trả_về x }\nhàm f(): số_thực { trả_về g(-0) }").kq], ["-0.0", "0.0"]));
  thử("hàm số thực chưa trả về gì thì trả 0.0", () => bằng(chạy7("hàm f(): số_thực { biến a = 1 }"), { chữ: "", kq: "0.0" }) && hợp7("hàm f(): số_thực { biến a = 1 }").includes("nạp_thực 0.0"));
  thử("tham số số thực gán lại được, trộn với tham số số nguyên, kết quả số nguyên", () =>
    bằng(chạy7("hàm g(a, b: số_thực, c) { b = b * c + a\n trả_về phần_nguyên(b) }\nhàm f() { trả_về g(1, 0.5, 5) + g(0, -2.5, 1) }").kq, "0"));
  thử("gọi lại chính nó, hai hàm gọi lẫn nhau", () => bằng([
    chạy7("hàm g(n): số_thực { nếu (n == 0) { trả_về 1 } trả_về n * g(n - 1) }\nhàm f(): số_thực { trả_về g(20) }").kq,
    chạy7("hàm chẵn(n): số_thực { nếu (n == 0) { trả_về 1.0 } trả_về lẻ(n - 1) }\nhàm lẻ(n): số_thực { nếu (n == 0) { trả_về 0.0 } trả_về chẵn(n - 1) }\nhàm f(): số_thực { trả_về chẵn(10) + lẻ(9) * 10.0 }").kq],
    ["2432902008176640000.0", "11.0"]));
  thử("kết quả số thực: so sánh được, in được (tính lần lượt từ trái), phần_nguyên được, gọi làm lệnh thì bỏ", () =>
    bằng(chạy7("hàm g(): số_thực { in(\"g\") trả_về 2.5 }\nhàm f() { g()\n in(g() * 2, \" \", g() > 2, \" \", phần_nguyên(g()))\n trả_về 7 }"), { chữ: "g\ng\n5.0 g\n1 g\n2\n", kq: "7" }));
  thử("theo IEEE 754 qua hàm: inf, -inf, nan", () => bằng(chạy7("hàm g(x: số_thực): số_thực { trả_về x / 0.0 }\nhàm f() { in(g(1), \" \", g(-1), \" \", g(0)) }").chữ, "inf -inf nan\n"));
  thử("kiểu hàm trong mã máy: (f64, i32) -> f64, hàm số nguyên vẫn (i32) -> i32", () => {
    const b = [...byte7("hàm g(x: số_thực, n): số_thực { trả_về x }\nhàm f(n) { trả_về n }")], s = b.join(",");
    return s.includes([0x60, 2, 0x7C, 0x7F, 1, 0x7C].join(",")) && s.includes([0x60, 1, 0x7F, 1, 0x7F].join(","))
      && bằng(tháoĐủ(b).hàm.map(h => [h.tên, h.kiểuTham, h.trảThực]), [["g", [0x7C, 0x7F], true], ["f", [0x7F], false]]); });
  thử("tầng 3: tham_số_thực, kết_quả_thực ngay sau dòng khai báo hàm", () =>
    bằng(hợp7("hàm g(a, x: số_thực, y: số_thực): số_thực { biến t = a\n trả_về x * y }").split("\n").slice(0, 6),
      ["hàm g 3", "  tham_số_thực 1", "  tham_số_thực 2", "  kết_quả_thực", "  biến 1", "  lấy 0"]));

  const lỗi7 = (mã, mẩu) => phảiLỗi(() => hợp7(mã), mẩu);
  thử("lỗi: đưa số thực cho tham số số nguyên", () => lỗi7("hàm g(n: số_nguyên) { trả_về n }\nhàm f() { trả_về g(1.5) }", `Dòng 2: đối 1 của hàm "g" (tham số "n") là số nguyên, còn giá trị đưa vào là số thực (dùng phần_nguyên(...), hay khai n: số_thực)`));
  thử("lỗi: hàm số nguyên trả_về số thực, kể cả kết quả của hàm số thực", () => lỗi7("hàm g(): số_thực { trả_về 1 }\nhàm f(): số_nguyên { trả_về g() }", `Dòng 2: hàm "f" trả về số nguyên, còn giá trị này là số thực (dùng phần_nguyên(...), hay khai hàm trả số thực: hàm f(...): số_thực)`));
  thử("lỗi: kết quả số thực làm điều kiện, gán vào biến số nguyên, vào mảng", () => lỗi7("hàm g(): số_thực { trả_về 1 }\nhàm f() { nếu (g()) { trả_về 1 } }", "Dòng 2: điều kiện là số thực")
    && lỗi7("hàm g(): số_thực { trả_về 1 }\nhàm f() { biến n = 0\n n = g() }", `biến "n" là số nguyên, không gán số thực được`)
    && lỗi7("mảng a[2]\nhàm g(): số_thực { trả_về 1 }\nhàm f() { a[0] = g() }", `mảng "a" chứa số nguyên, không gán số thực được`));
  thử("lỗi: sau dấu : chỉ có số_thực", () => lỗi7("hàm f(x: số_nguyên_) { trả_về 1 }", `Dòng 1: sau dấu ":" của tham số "x" chỉ viết số_thực, số_thực_32, số_dài, số_lớn_128, số_lớn_256 hay chuỗi (số nguyên ghi số_nguyên hay không ghi gì), gặp "số_nguyên_"`)
    && lỗi7("hàm f(x:) { trả_về 1 }", `gặp ")"`) && lỗi7("hàm f(): { trả_về 1 }", `Dòng 1: sau dấu ":" của hàm "f" chỉ viết số_thực, số_thực_32, số_dài, số_lớn_128, số_lớn_256 hay chuỗi (số nguyên ghi số_nguyên hay không ghi gì), gặp "{"`));
  thử("lỗi: biến ghi kiểu", () => lỗi7("hàm f() { biến x: số_thực = 1 }", "Dòng 1: biến mang kiểu của giá trị đầu, không ghi kiểu: viết biến x = 0.0 cho số thực, biến x = 0 cho số nguyên"));
  thử("lỗi: số_thực đứng ở chỗ khác", () => lỗi7("hàm f() { số_thực }", `Dòng 1: "số_thực" chỉ dùng để khai tham số hay kết quả của hàm là số thực, ví dụ hàm f(x: số_thực): số_thực { ... }`)
    && lỗi7("hàm f() { biến a = số_thực + 1 }", `"số_thực" chỉ dùng để khai tham số hay kết quả`));
  thử("lỗi tầng 3: tham_số_thực ngoài khoảng, lặp, sau biến; kết_quả_thực ghi hai lần, kèm số", () => {
    const L = (s, m) => phảiLỗi(() => ghép(s, vi), m);
    return L("hàm f 1\ntham_số_thực 1\nlấy 0\nhết", `Dòng 2: hàm "f" có 1 tham số (số thứ tự từ 0 đến 0), không có tham số 1`)
      && L("hàm f 0\ntham_số_thực 0\nnạp 1\nhết", `Dòng 2: hàm "f" có 0 tham số, không có tham số 0`)
      && L("hàm f 1\ntham_số_thực 0\ntham_số_thực 0\nnạp 1\nhết", "Dòng 3: tham số 0 đã ghi là số thực rồi")
      && L("hàm f 1\nbiến 1\ntham_số_thực 0\nnạp 1\nhết", `Dòng 3: "tham_số_thực" ghi ngay sau dòng khai báo hàm, trước biến và lệnh`)
      && L("hàm f 1\nnạp 1\nkết_quả_thực\nhết", `Dòng 3: "kết_quả_thực" ghi ngay sau dòng khai báo hàm`)
      && L("hàm f 1\nkết_quả_thực\nkết_quả_thực\nnạp_thực 1.0\nhết", `Dòng 3: "kết_quả_thực" chỉ ghi một lần cho mỗi hàm`)
      && L("hàm f 1\nkết_quả_thực 1\nhết", `Dòng 2: "kết_quả_thực" không cần số đi kèm`)
      && L("hàm f 1\ntham_số_thực\nhết", `Dòng 2: "tham_số_thực" cần 1 số (số thứ tự tham số, đếm từ 0)`); });
  thử("tầng 3 viết tay: thứ tự hai chỉ thị tùy ý, ra cùng byte, chạy đúng", () =>
    giống(ghép("hàm f 2\nkết_quả_thực\ntham_số_thực 1\nlấy 1\nhết", vi), ghép("hàm f 2\ntham_số_thực 1\nkết_quả_thực\nlấy 1\nhết", vi))
      && bằng(chạy(ghép("hàm f 2\nkết_quả_thực\ntham_số_thực 1\nlấy 1\nhết", vi)).f(1, 2.5), 2.5));

  thử("tầng 3: đọc ngược qua 13 tiếng và @ rồi ghép lại ra đúng byte (gói khác hiện @0:6, @0:7)", () => {
    const b = byte7(mẫu);
    for (const g of [...góiCóSẵn(), "@"]) { const gói = g === "@" ? {} : nạpGói(g), d = đọcNgược(b, gói); if (!giống(ghép(d, gói), b)) return g;
      if (g !== "vi" && !(d.includes("@0:6 0") && /\n  @0:7\n/.test(d))) return g + " thiếu @0:6 / @0:7"; }
    return đọcNgược(b, vi).includes("\n  tham_số_thực 0\n  kết_quả_thực\n"); });
  thử("bài tiếng Anh viết x: @2:5 và ): @2:5 ra cùng byte với bản vi", () => {
    const en = nạpGói("en"), w = (l, m) => G.từCủa(en, l, m);
    const mãEn = `${w(0, 1)} g(x: @2:5, n): @2:5 { ${w(1, 15)} x * n }`;
    return giống(biênDịch(mãEn, en).byte, byte7("hàm g(x: số_thực, n): số_thực { trả_về x * n }")) && bằng(chạy(biênDịch(mãEn, en).byte).g(1.5, 3), 4.5); });
  thử("bài cũ: byte y như trước (giai thừa, in ra, chào, mảng, nhập, số thực, truyền mảng)", () => {
    const băm = f => crypto.createHash("sha1").update(byte7(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"))).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "in-ra.vi.cau", "chao.vi.cau", "mang.vi.cau", "nhap.vi.cau", "so-thuc.vi.cau", "truyen-mang.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "e9e7a20a19e8b0197245b19c02c7ba7da3da5437", "46f0662000a396d9938ecf1e7e54ccfe5b7ef6f5", "b48807438efcd558b954b8abe0f469d78f693e0e", "2f4963ed7bed55a22d14035e83976acb913c2e5e", "1908ca3352d5a7d5d05367c36cd6167021e215b5", "90e333274b4b87c528bd335d4561b87ff55ba014"]); });

  thử("đối từ ngoài: số thực viết bằng dấu chấm, số nguyên cũng được; sai thì báo kèm cách sửa", () =>
    bằng(đốiSố(["1.5", "2", "-0.0", "7"], 4, "g", [SỐ_THỰC, SỐ_THỰC, SỐ_THỰC]).map(x => Object.is(x, -0) ? "-0" : x), [1.5, 2, "-0", 7])
      && phảiLỗi(() => đốiSố(["2,5"], 1, "g", [SỐ_THỰC]), `Đối 1 của "g": "2,5" không phải số thực: số thực viết bằng dấu chấm, viết 2.5`)
      && phảiLỗi(() => đốiSố(["abc"], 1, "g", [SỐ_THỰC]), `Đối 1 của "g": "abc" không phải số thực (viết bằng dấu chấm: 3.5, -0.25, 1e+21, inf, -inf, nan)`)
      && phảiLỗi(() => đốiSố(["1" + "0".repeat(400)], 1, "g", [SỐ_THỰC]), `quá lớn, vượt giới hạn số thực`)
      && phảiLỗi(() => đốiSố(["1.5"], 1, "g"), '"1.5" không phải số nguyên'));
  thử("viết giá trị: số thực có .0, -0.0, inf, nan; số nguyên như thường", () =>
    bằng([viếtGiáTrị(3, SỐ_THỰC), viếtGiáTrị(-0, SỐ_THỰC), viếtGiáTrị(1 / 0, SỐ_THỰC), viếtGiáTrị(NaN, SỐ_THỰC), viếtGiáTrị(3, 0x7F)], ["3.0", "-0.0", "inf", "nan", "3"]));
  thử("chay.js: đối số thực, kết quả số thực, đối viết sai thì báo", () => {
    let lỗi = ""; try { execFileSync(process.execPath, ["chay.js", "vi-du/ham-so-thuc.vi.cau", "khoảngCách", "1,5", "2", "3", "4"], { cwd: thư, encoding: "utf8", stdio: "pipe" }); } catch (e) { lỗi = e.stderr.trim(); }
    return bằng(node("chay.js", "vi-du/ham-so-thuc.vi.cau", "khoảngCách", "1.5", "2", "4.5", "6"), "khoảngCách(1.5, 2.0, 4.5, 6.0) = 5.0\n")
      && bằng(node("chay.js", "vi-du/ham-so-thuc.vi.cau", "lũyThừa", "2", "10"), "lũyThừa(2.0, 10) = 1024.0\n")
      && node("chay.js", "vi-du/ham-so-thuc.vi.cau", "chính").endsWith("chính() = 5\n")
      && bằng(lỗi, `Lỗi: Đối 1 của "khoảngCách": "1,5" không phải số thực: số thực viết bằng dấu chấm, viết 1.5`); });

  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    const mãW = mãWorkerTrang(html);
    const w = (byte, h, a) => { const hộp = hộpWorker(mãW); let kq; hộp.postMessage = d => kq = d; hộp.onmessage({ data: { b: byte, h, a, v: "" } }); return kq; };
    thử("trang chạy thử: Worker nhận đối số thực, trả số thực (giữ -0.0, nan)", () => {
      const b = byte7("hàm g(x: số_thực, y: số_thực): số_thực { trả_về x / y }");
      return Object.is(w(b, "g", [1, -1 / 0]).ok, -0) && Number.isNaN(w(b, "g", [0, 0]).ok) && bằng(w(byte7(mẫu), "khoảngCách", [1.5, 2, 4.5, 6]).ok, 5); });
    thử("trang chạy thử: bài mẫu hàm số thực đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ", () => {
      const { G: GT, C, đổiTiếng } = trangThử(html);
      const [, mẫuT] = html.match(/tên: "Hàm dùng số thực"[^`]*?mã:\s*`([^`]*)`/);
      const kq = GT.chạy(C.biênDịch(mẫuT, vi).byte).khoảngCách(1.5, 2, 4.5, 6);
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
        if (về !== mẫuT || !sang.includes(": @2:5") || GT.chạy(C.biênDịch(sang, gói).byte).khoảngCách(1.5, 2, 4.5, 6) !== kq) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
      }
      return bằng(kq, 5);
    });
  }

  // Ngẫu nhiên: hàm f(x: số_thực, n): số_thực gọi g(a: số_thực, b): số_thực, biểu thức trộn số nguyên, số thực; so từng bit với JavaScript
  { let h = 20261207 >>> 0; const r = k => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) % k;
    const THỰC_VIẾT = ["0.5", "2.0", "-1.25", "0.0", "-0.0", "3.75", "1000000.5"], NGUYÊN_VIẾT = ["0", "1", "-3", "7", "2147483647", "-2147483648", "-0"];
    const g = (a, b) => a * b - 0.5;                 // hàm g(a: số_thực, b): số_thực { trả_về a * b - 0.5 }
    const sinhBT = (sâu, chỉNguyên) => {           // trả [chữ, kiểu, hàm tính(x, n)]
      const k = sâu <= 0 ? r(4) : r(chỉNguyên ? 6 : 9);
      if (k === 0) { const s = NGUYÊN_VIẾT[r(NGUYÊN_VIẾT.length)]; const v = Number(s) | 0; return [s, "n", () => v]; }
      if (k === 1) return ["n", "n", (x, n) => n];
      if (k === 2 && !chỉNguyên) { const s = THỰC_VIẾT[r(THỰC_VIẾT.length)]; const v = Number(s); return [s, "t", () => v]; }
      if (k === 3 && !chỉNguyên) return ["x", "t", x => x];
      if (k <= 3) return ["n", "n", (x, n) => n];
      if (k === 4 || k === 5 || k >= 8) {
        const [a, ka, fa] = sinhBT(sâu - 1, chỉNguyên), [b, kb, fb] = sinhBT(sâu - 1, chỉNguyên);
        const ops = ka === "t" || kb === "t" ? ["+", "-", "*", "/"] : ["+", "-", "*"], op = ops[r(ops.length)];
        if (ka === "t" || kb === "t") return [`(${a} ${op} ${b})`, "t", (x, n) => { const u = fa(x, n), v = fb(x, n); return op === "+" ? u + v : op === "-" ? u - v : op === "*" ? u * v : u / v; }];
        return [`(${a} ${op} ${b})`, "n", (x, n) => { const u = fa(x, n), v = fb(x, n); return op === "+" ? (u + v) | 0 : op === "-" ? (u - v) | 0 : Math.imul(u, v); }];
      }
      if (k === 6) { const [a, ka, fa] = sinhBT(sâu - 1, chỉNguyên); return [`-(${a})`, ka, ka === "t" ? (x, n) => -fa(x, n) : (x, n) => (0 - fa(x, n)) | 0]; }
      const [a, , fa] = sinhBT(sâu - 1, false), [b, , fb] = sinhBT(sâu - 1, true);   // k === 7: gọi g, đối thứ hai là số nguyên
      return [`g(${a}, ${b})`, "t", (x, n) => g(fa(x, n), fb(x, n))];
    };
    let lỗiĐầu = null, đếmThực = 0;
    for (let lần = 0; lần < 300 && !lỗiĐầu; lần++) {
      const [chữ, k, tính] = sinhBT(4, false); if (k === "t") đếmThực++;
      const mã = `hàm g(a: số_thực, b): số_thực { trả_về a * b - 0.5 }\nhàm f(x: số_thực, n): số_thực { trả_về ${chữ} }`;
      let f; try { f = chạy(byte7(mã)).f; } catch (e) { lỗiĐầu = `${mã}\n→ ${e.message}`; break; }
      for (const [x, n] of [[1.5, 3], [-0.0, -7], [1e300, 2147483647], [NaN, 0], [0.1, -2147483648]]) {
        const a = f(x, n), b = tính(x, n);
        if (!Object.is(a, b)) { lỗiĐầu = `${mã}\nf(${x}, ${n}) = ${a}, JavaScript ra ${b}`; break; }
      }
    }
    thử(`300 hàm số thực ngẫu nhiên (${đếmThực} biểu thức ra số thực, còn lại số nguyên đổi khi trả về), so từng bit với JavaScript`, () => lỗiĐầu === null ? (đếmThực > 100 && đếmThực < 300 || đếmThực) : lỗiĐầu);
  }
}

console.log("19. Nhập số thực (nhập_thực = @3:8)");
{
  const G = require("./ghep.js");
  const { tạoNhập, lờiHếtNhập, lờiSốNhậpSai, lờiSốThựcNhậpSai, viếtGiáTrị, SỐ_THỰC, lỗiChạy, tháoĐủ, từCủa } = G;
  const crypto = require("crypto");
  const byte8 = mã => biênDịch(mã, vi).byte, hợp8 = mã => biênDịch(mã, vi).hợpNgữ;
  // chạy với dữ liệu nhập: chữ in ra, kết quả viết như chay.js, hay lời lỗi
  const chạy8 = (b, tên, nhập, ...đ) => { let chữ = ""; const h = tháoĐủ(b).hàm.find(x => x.tên === tên);
    try { const kq = chạy(b, c => { chữ += c; }, nhập)[tên](...đ); return { chữ, kq: viếtGiáTrị(kq, h.trảThực ? SỐ_THỰC : 0) }; } catch (e) { return { chữ, lỗi: lỗiChạy(e) }; } };
  const đọcThực = (nguồn, n) => { const l = tạoNhập(nguồn), ra = []; try { for (let i = 0; i < n; i++) ra.push(viếtGiáTrị(l.thực(), SỐ_THỰC)); } catch (e) { ra.push(e.message); } return ra; };
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/nhap-so-thuc.vi.cau"), "utf8"), byteM = byte8(mẫu);
  const lỗi8 = (mã, mẩu) => phảiLỗi(() => hợp8(mã), mẩu);

  thử("vi-du/nhap-so-thuc: điểm trung bình, cao nhất, thấp nhất, số đạt", () =>
    bằng(chạy8(byteM, "điểmTrungBình", "5\n7.5 8 9.25 4.5 6"), { chữ: "Số học sinh: 5\nĐiểm trung bình: 7.05\nCao nhất: 9.25, thấp nhất: 4.5\nĐạt (từ 5.0 trở lên): 4/5\n", kq: "7.05" })
      && bằng(chạy8(byteM, "điểmTrungBình", "2 10 3"), { chữ: "Số học sinh: 2\nĐiểm trung bình: 6.5\nCao nhất: 10.0, thấp nhất: 3.0\nĐạt (từ 5.0 trở lên): 1/2\n", kq: "6.5" })
      && bằng(chạy8(byteM, "điểmTrungBình", "0"), { chữ: "Chưa có học sinh nào\n", kq: "0.0" }));
  thử("vi-du/nhap-so-thuc: thiếu điểm, điểm viết dấu phẩy, số học sinh viết số thực: dừng và báo", () =>
    bằng(chạy8(byteM, "điểmTrungBình", "3 7.5 8").lỗi, lờiHếtNhập)
      && bằng(chạy8(byteM, "điểmTrungBình", "2 7,5 8").lỗi, `"7,5" không phải số thực: số thực viết bằng dấu chấm, viết 7.5`)
      && bằng(chạy8(byteM, "điểmTrungBình", "2.0 7 8").lỗi, lờiSốNhậpSai("2.0")));

  thử("cách viết số thực nhận được: dấu chấm, dấu +/-, mũ, số nguyên, inf, -inf, nan", () =>
    bằng(đọcThực("3.5 -0.25 +2 7 -0 0.0 1e+21 1E3 2.5e-3 .5 inf +inf -inf nan 0.1 123456789012345678901234567890", 17),
      ["3.5", "-0.25", "2.0", "7.0", "-0.0", "0.0", "1e+21", "1000.0", "0.0025", "0.5", "inf", "inf", "-inf", "nan", "0.1", "1.2345678901234568e+29", lờiHếtNhập])
      && Object.is(tạoNhập("0.1").thực(), 0.1) && Object.is(tạoNhập("-0").thực(), -0) && Object.is(tạoNhập("1e-400").thực(), 0));
  thử("cách viết sai: dấu phẩy (kèm cách sửa), quá lớn, chữ, thiếu chữ số, Inf, NaN, 0x", () =>
    bằng(["3,5", "-1,25", "1e999", "-1e999", "abc", "3.", "1.2.3", "Inf", "NaN", "0x10", "1e", "--1", "5đ"].map(t => đọcThực(t, 1)[0]),
      [`"3,5" không phải số thực: số thực viết bằng dấu chấm, viết 3.5`, `"-1,25" không phải số thực: số thực viết bằng dấu chấm, viết -1.25`,
       `"1e999" quá lớn, vượt giới hạn số thực`, `"-1e999" quá lớn, vượt giới hạn số thực`,
       ...["abc", "3.", "1.2.3", "Inf", "NaN", "0x10", "1e", "--1", "5đ"].map(t => `"${t}" không phải số thực (viết bằng dấu chấm: 3.5, -0.25, 1e+21, inf, -inf, nan)`)])
      && bằng(lờiSốThựcNhậpSai("1,5"), `"1,5" không phải số thực: số thực viết bằng dấu chấm, viết 1.5`));
  thử("nhập() vẫn chỉ nhận số nguyên: 3.5 là lỗi như trước", () => { const l = tạoNhập("3.5"); return phảiLỗi(() => l(), lờiSốNhậpSai("3.5")); });
  thử("nhập() và nhập_thực() lấy chung một dòng dữ liệu, đúng thứ tự gọi", () => {
    const l = tạoNhập("4 2.5\n-1 0.75"); return bằng([l(), l.thực(), l(), l.thực()], [4, 2.5, -1, 0.75]) && phảiLỗi(() => l.thực(), lờiHếtNhập); });
  thử("đọc từ bàn phím từng khúc: số thực bị cắt giữa hai khúc vẫn đọc đúng", () => {
    const khúc = ds => { let k = 0; return () => k < ds.length ? ds[k++] : null; };
    return bằng(đọcThực(khúc(["3.", "75 -", "0.", "5", "e2 i", "nf\n"]), 4), ["3.75", "-50.0", "inf", lờiHếtNhập]); });

  thử("câu: nhập_thực() cho ra số thực; trộn với nhập() theo thứ tự viết", () => {
    const b = byte8("hàm f(): số_thực { biến n = nhập()\nbiến x = nhập_thực()\nbiến k = nhập()\ntrả_về x * n + k }");
    return bằng(chạy8(b, "f", "3 1.5 -2").kq, "2.5") && bằng(chạy8(b, "f", "3 2 1").kq, "7.0"); });
  thử("câu: biến khai bằng nhập_thực() là số thực, so sánh được, phần_nguyên được, in được", () => {
    const b = byte8("hàm f() { biến x = nhập_thực()\nin(\"x = \", x)\nnếu (x >= 2.5) { in(\"lớn\") }\ntrả_về phần_nguyên(x) }");
    return bằng(chạy8(b, "f", "3.75"), { chữ: "x = 3.75\nlớn\n", kq: "3" }) && bằng(chạy8(b, "f", "-0.5"), { chữ: "x = -0.5\n", kq: "-1" }); });
  thử("câu: nhập_thực() làm đối cho tham số số thực, trả về từ hàm số thực", () =>
    bằng(chạy8(byte8("hàm g(a: số_thực): số_thực { trả_về a / 2 }\nhàm f(): số_thực { trả_về g(nhập_thực()) + nhập_thực() }"), "f", "5 0.25").kq, "2.75"));
  thử("tầng 3: sinh ra nhập_thực, không cần số đi kèm, để lại một số thực", () =>
    hợp8("hàm f(): số_thực { trả_về nhập_thực() }").includes("\n  nhập_thực\n")
      && bằng(chạy(ghép("hàm f 0\nkết_quả_thực\nnhập_thực\nnhập_thực\nnhân_thực\nhết", vi), () => {}, "1.5 4").f(), 6));
  thử("mã máy: hàm có sẵn 3:8 có kiểu () -> f64, nhập từ \"@\" tên \"3:8\"", () => {
    const h = hex(byte8("hàm f(): số_thực { trả_về nhập_thực() }"));
    return h.includes("60 00 01 7C") && h.includes("01 40 03 33 3A 38 00") && bằng(tháoĐủ(byte8("hàm f(): số_thực { trả_về nhập_thực() }")).nhập, [8]); });
  thử("đọc mã máy: hàm có sẵn nhập với kiểu khác lõi thì báo, không đọc sai", () => {
    const sửa = (b, cũ, mới) => { const h = hex(b), i = h.indexOf(cũ); if (i < 0) throw new Error("không thấy " + cũ); return Uint8Array.from((h.slice(0, i) + mới + h.slice(i + cũ.length)).split(" ").map(x => parseInt(x, 16))); };
    const b8 = ghép("hàm f 0\nnhập_thực\nbỏ\nnạp 0\nhết", vi), b5 = ghép("hàm f 0\nnhập\nbỏ\nnạp 0\nhết", vi);
    return phảiLỗi(() => tháoĐủ(sửa(b8, "60 00 01 7C", "60 00 01 7F")), `Mô-đun này nhập hàm có sẵn "3:8" với kiểu khác lõi; bản này chưa đọc`)
      && phảiLỗi(() => tháoĐủ(sửa(b5, "60 00 01 7F 60 00 01 7F", "60 00 01 7F 60 00 01 7C")), `Mô-đun này nhập hàm có sẵn "3:5" với kiểu khác lõi`)
      && bằng(tháoĐủ(b8).nhập, [8]) && bằng(tháoĐủ(b5).nhập, [5]); });

  thử("lỗi: nhập_thực() đứng một mình làm lệnh", () => lỗi8("hàm f() { nhập_thực() }", `Dòng 1: "nhập_thực" cho ra một số thực, cần cất vào đâu đó, ví dụ: biến x = nhập_thực()`));
  thử("lỗi: nhập_thực có đối", () => lỗi8("hàm f() { biến x = nhập_thực(1) }", `"nhập_thực" không nhận đối, viết nhập_thực()`));
  thử("lỗi: số thực nhập vào gán cho biến số nguyên, vào mảng, làm điều kiện, trả về từ hàm số nguyên", () =>
    lỗi8("hàm f() { biến n = 0\nn = nhập_thực() }", `biến "n" là số nguyên`)
      && lỗi8("mảng m[3]\nhàm f() { m[0] = nhập_thực() }", `mảng "m" chứa số nguyên, không gán số thực được`)
      && lỗi8("hàm f() { khi (nhập_thực()) { in(1) } }", "Dòng 1:")
      && lỗi8("hàm f(): số_nguyên { trả_về nhập_thực() }", `hàm "f" trả về số nguyên, còn giá trị này là số thực`));

  thử("tầng 3: đọc ngược qua 13 tiếng và @ rồi ghép lại ra đúng byte (gói khác hiện @3:8)", () => {
    for (const g of [...góiCóSẵn(), "@"]) { const gói = g === "@" ? {} : nạpGói(g), d = đọcNgược(byteM, gói); if (!giống(ghép(d, gói), byteM)) return g;
      if (g !== "vi" && !/\n +@3:8\n/.test(d)) return g + " thiếu @3:8"; }
    return /\n +nhập_thực\n/.test(đọcNgược(byteM, vi)); });
  thử("bài tiếng Anh viết @3:8() ra cùng byte với bản vi", () => {
    const en = nạpGói("en"), w = (l, m) => G.từCủa(en, l, m);
    const mãEn = `${w(0, 1)} f(): @2:5 { ${w(1, 15)} @3:8() * @3:5() }`;
    return giống(biênDịch(mãEn, en).byte, byte8("hàm f(): số_thực { trả_về nhập_thực() * nhập() }")) && bằng(chạy8(biênDịch(mãEn, en).byte, "f", "1.5 4").kq, "6.0"); });
  thử("bài cũ: byte y như trước (giai thừa, in ra, chào, mảng, nhập, số thực, truyền mảng, hàm số thực)", () => {
    const băm = f => crypto.createHash("sha1").update(byte8(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"))).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "in-ra.vi.cau", "chao.vi.cau", "mang.vi.cau", "nhap.vi.cau", "so-thuc.vi.cau", "truyen-mang.vi.cau", "ham-so-thuc.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "e9e7a20a19e8b0197245b19c02c7ba7da3da5437", "46f0662000a396d9938ecf1e7e54ccfe5b7ef6f5", "b48807438efcd558b954b8abe0f469d78f693e0e",
       "2f4963ed7bed55a22d14035e83976acb913c2e5e", "1908ca3352d5a7d5d05367c36cd6167021e215b5", "90e333274b4b87c528bd335d4561b87ff55ba014", "6768ee6c4aba0db3153109958c25864785a3e320"]); });

  thử("chay.js: số thực đọc từ đầu vào chuẩn; viết sai thì báo", () => {
    const chạyVào = (vào, ...đ) => { try { return execFileSync(process.execPath, ["chay.js", ...đ], { cwd: thư, encoding: "utf8", input: vào, stdio: "pipe" }); } catch (e) { return "LỖI " + e.stderr; } };
    return bằng(chạyVào("3 4.5 5.5 6", "vi-du/nhap-so-thuc.vi.cau", "điểmTrungBình"), "Số học sinh: 3\nĐiểm trung bình: 5.333333333333333\nCao nhất: 6.0, thấp nhất: 4.5\nĐạt (từ 5.0 trở lên): 2/3\nđiểmTrungBình() = 5.333333333333333\n")
      && bằng(chạyVào("1 4,5", "vi-du/nhap-so-thuc.vi.cau", "điểmTrungBình"), `LỖI Lỗi: khi chạy: "4,5" không phải số thực: số thực viết bằng dấu chấm, viết 4.5\n`); });
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    const mãW = mãWorkerTrang(html);
    const w = (byte, h, a, v) => { const hộp = hộpWorker(mãW); let kq; hộp.postMessage = d => kq = d; hộp.onmessage({ data: { b: byte, h, a, v } }); return kq; };
    thử("trang chạy thử: Worker đọc số thực từ ô Dữ liệu nhập, báo lỗi đúng lời của bộ ghép", () => {
      const ok = w(byteM, "điểmTrungBình", [], "5\n7.5 8 9.25 4.5 6");
      return bằng([ok.ok, ok.chữ.split("\n")[1]], [7.05, "Điểm trung bình: 7.05"])
        && bằng(w(byteM, "điểmTrungBình", [], "2 7,5 1").lỗi, lờiSốThựcNhậpSai("7,5")) && bằng(w(byteM, "điểmTrungBình", [], "2 1").lỗi, lờiHếtNhập)
        && Object.is(w(byte8("hàm f(): số_thực { trả_về nhập_thực() }"), "f", [], "-0").ok, -0); });
    thử("trang chạy thử: hiện ô Dữ liệu nhập khi bài dùng nhập(), nhập_thực(), nhập_dài() hay nhập số lớn", () => html.includes('![5, 8, 12, 18].some(m => n.includes(m))'));
    thử("trang chạy thử: bài mẫu nhập số thực đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ", () => {
      const { G: GT, C, đổiTiếng } = trangThử(html);
      const [, mẫuT] = html.match(/tên: "Nhập số thực: điểm trung bình"[^`]*?mã:\s*`([^`]*)`/);
      const vào = "5\n7.5 8 9.25 4.5 6", kq = GT.chạy(C.biênDịch(mẫuT, vi).byte, () => {}, vào).điểmTrungBình();
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
        if (về !== mẫuT || !sang.includes("@3:8()") || GT.chạy(C.biênDịch(sang, gói).byte, () => {}, vào).điểmTrungBình() !== kq) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
      }
      return bằng(kq, 7.05) && giống(C.biênDịch(mẫuT, vi).byte, byte8(mẫuT));
    });
  }

  // Ngẫu nhiên: 400 dãy số thực viết đủ kiểu (ngắn nhất, mũ, cố định, số nguyên, có dấu +), xen số nguyên; bài cộng dồn và
  // ghi từng số ra; so từng bit với cách JavaScript đọc số. Thêm 200 chữ viết sai, phải báo đúng lời.
  { let h = 20261212 >>> 0; const r = k => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) % k;
    const sốNgẫu = () => { const k = r(6); if (k === 0) return (r(2000001) - 1000000) / 1000;
      if (k === 1) return new DataView(Uint32Array.from([h = (Math.imul(h, 1664525) + 1013904223) >>> 0, r(0x7FF00000)]).buffer).getFloat64(0, true) * (r(2) ? 1 : -1);
      if (k === 2) return r(1000) - 500; if (k === 3) return [0, -0, 0.1, 0.2, 1 / 3, 5e-324, 1.7976931348623157e308, 2 ** 53 + 2][r(8)];
      return (r(100000) + 1) * 10 ** (r(40) - 20); };
    const viết = x => { const k = r(5); if (k === 0) return String(x); if (k === 1) return x.toExponential(); if (k === 2) return Math.abs(x) < 1e15 && Math.abs(x) >= 1e-6 ? x.toFixed(r(8)) : String(x);
      if (k === 3) return (x >= 0 && !Object.is(x, -0) ? "+" : "") + String(x);
      const t = x.toExponential(r(17)).toUpperCase(); return Number.isFinite(Number(t)) ? t : String(x); };   // làm tròn số rất lớn có thể vượt f64
    const b = byte8("hàm f(): số_thực { biến n = nhập()\nbiến tổng = 0.0\nkhi (n > 0) { biến x = nhập_thực()\nin(x)\ntổng = tổng + x\nn = n - 1 }\ntrả_về tổng }");
    let sai = null;
    for (let lần = 0; lần < 400 && !sai; lần++) {
      const ds = Array.from({ length: 1 + r(6) }, () => viết(sốNgẫu())), cách = [" ", "\n", "\t", "  \r\n"];
      const vào = `${ds.length}${cách[r(4)]}${ds.join(cách[r(4)])}`;
      let chữ = "", kq; try { kq = chạy(b, c => { chữ += c; }, vào).f(); } catch (e) { sai = `${JSON.stringify(vào)} → ${e.message}`; break; }
      const sốJS = ds.map(Number), tổngJS = sốJS.reduce((a, x) => a + x, 0);
      if (chữ !== sốJS.map(x => G.viếtSốThực(x) + "\n").join("") || !Object.is(kq, tổngJS)) sai = `${JSON.stringify(vào)}: ra ${JSON.stringify(chữ)} = ${kq}, JavaScript ${tổngJS}`;
    }
    const SAI = ["1,5", "-2,25", "abc", "1.", ".", "e5", "1e", "1e+", "--3", "+-3", "0x1F", "1_000", "Infinity", "NaN", "INF", "１.５", "3.5.1", "1e400", "-1e400", "½"];
    for (let lần = 0; lần < 200 && !sai; lần++) {
      const t = SAI[r(SAI.length)], tốt = viết(sốNgẫu()), vào = `2 ${tốt} ${t}`;
      const ra = chạy8(b, "f", vào), mong = lờiSốThựcNhậpSai(t);
      if (ra.lỗi !== mong || ra.chữ !== G.viếtSốThực(Number(tốt)) + "\n") sai = `${JSON.stringify(vào)}: ${JSON.stringify(ra)}, mong ${mong}`;
    }
    thử("400 dãy số thực ngẫu nhiên (đủ cách viết, xen khoảng trắng) đọc đúng từng bit; 200 chữ sai đều báo đúng lời", () => sai === null || sai);
  }
}

console.log("20. Một cách đọc số người gõ: đối số và dữ liệu nhập");
{
  const { đốiSố, tạoNhập, SỐ_THỰC } = require("./ghep.js");
  const giá = x => Object.is(x, -0) ? "-0" : Number.isNaN(x) ? "nan" : x;
  const đọc = (cách, t) => { try { return { v: giá(cách(t)) }; } catch (e) { return { lỗi: e.message }; } };
  const CHỮ = ["0", "7", "-3", "+5", "-0", "2147483647", "-2147483648", "2147483648", "-2147483649", "1.5", "-0.0", ".5", "1e3",
    "2.5E-3", "1e400", "inf", "+inf", "-inf", "nan", "-nan", "Inf", "NaN", "1,5", "abc", "1.", "0x10", "1_000", "１", "--1", "constructor", "toString"];
  for (const [tên, kiểu, lấy] of [["số nguyên", 0, n => n()], ["số thực", SỐ_THỰC, n => n.thực()]])
    thử(`đối số ${tên} đọc y như nhập: cùng số, cùng chỗ báo sai, cùng lời (${CHỮ.length} cách viết)`, () => {
      for (const t of CHỮ) {
        const qua = đọc(c => đốiSố([c], 1, "f", [kiểu])[0], t), vào = đọc(c => lấy(tạoNhập(c)), t);
        const mong = vào.lỗi ? { lỗi: `Đối 1 của "f": ${vào.lỗi}` } : vào;
        if (JSON.stringify(qua) !== JSON.stringify(mong)) return `${t}: đối ${JSON.stringify(qua)}, nhập ${JSON.stringify(vào)}`;
      }
      return true;
    });
  thử("đối số số thực giờ nhận cả mũ, inf, nan, dấu +; tên sẵn của JavaScript (constructor, toString) vẫn là chữ sai", () =>
    bằng(đốiSố(["1e3", "inf", "-inf", "nan", "+2.5"], 5, "f", Array(5).fill(SỐ_THỰC)).map(giá), [1000, Infinity, -Infinity, "nan", 2.5])
    && ["constructor", "toString", "__proto__", "hasOwnProperty"].every(t => phảiLỗi(() => đốiSố([t], 1, "f", [SỐ_THỰC]), "không phải số thực")
      && phảiLỗi(() => tạoNhập(t).thực(), "không phải số thực")));
}

console.log("21. Logic: và (@2:6), hoặc (@2:7), không (@2:8)");
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b10 = mã => biênDịch(mã, vi).byte, hợp10 = mã => biênDịch(mã, vi).hợpNgữ;
  const ra10 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b10(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  const SỐ = [0, 1, -1, 5, 2147483647, -2147483648];
  const bàiBa = "hàm v(a, b) { trả_về a và b }\nhàm h(a, b) { trả_về a hoặc b }\nhàm k(a) { trả_về không a }";
  thử("và, hoặc, không: bảng đúng sai đủ 36 cặp số, luôn ra 1 hoặc 0", () => {
    const m = G.chạy(b10(bàiBa));
    for (const a of SỐ) { if (m.k(a) !== +!a) return `không ${a}`;
      for (const b of SỐ) if (m.v(a, b) !== +(!!a && !!b) || m.h(a, b) !== +(!!a || !!b)) return `${a}, ${b}`; }
    return true;
  });
  thử("vế sau chỉ tính khi cần: in cho thấy thứ tự, vế bị bỏ không in gì", () => {
    const bài = "hàm p(x) { in(\"p\", x) trả_về x }\nhàm f() { trả_về p(0) và p(1) hoặc p(2) và p(3) hoặc p(4) }\nhàm g() { trả_về p(5) hoặc p(6) }\nhàm n() { trả_về không p(7) và p(8) }";
    return bằng(ra10(bài, "f"), { kq: 1, chữ: "p0\np2\np3\n" }) && bằng(ra10(bài, "g"), { kq: 1, chữ: "p5\n" }) && bằng(ra10(bài, "n"), { kq: 0, chữ: "p7\n" });
  });
  thử("vế sau không tính nên không đọc ngoài mảng, không chia cho 0", () => {
    const bài = "mảng a[3]\nhàm s(i) { trả_về i < 3 và a[i] == 0 }\nhàm t(i) { trả_về i >= 3 hoặc a[i] == 0 }\nhàm c(x, y) { trả_về y != 0 và x / y > 1 }";
    return bằng([ra10(bài, "s", 3).kq, ra10(bài, "s", 2).kq, ra10(bài, "t", 7).kq, ra10(bài, "c", 9, 0).kq, ra10(bài, "c", 9, 2).kq], [0, 1, 1, 0, 1])
      && bằng(ra10("mảng a[3]\nhàm s(i) { trả_về a[i] == 0 và i < 3 }", "s", 3).lỗi, G.lờiNgoàiMảng(3, 3));
  });
  thử("thứ tự: không chặt nhất (sau so sánh), rồi và, rồi hoặc; cùng loại thì từ trái sang phải", () => {
    const bài = "hàm a(x, y) { trả_về không x == y }\nhàm b(x, y, z) { trả_về x hoặc y và z }\nhàm c(x) { trả_về không không x }\nhàm d(x, y, z) { trả_về không x và y hoặc z }";
    const m = G.chạy(b10(bài)); let sai = null;
    for (const x of [0, 1, 2]) for (const y of [0, 1, 2]) for (const z of [0, 1]) {
      const mong = [+!(x === y), +(!!x || (!!y && !!z)), +!!x, +((!x && !!y) || !!z)], có = [m.a(x, y), m.b(x, y, z), m.c(x), m.d(x, y, z)];
      if (JSON.stringify(có) !== JSON.stringify(mong)) sai = `${x} ${y} ${z}: ${có} / ${mong}`;
    }
    return sai === null ? giống(b10("hàm b(x, y, z) { trả_về x hoặc y và z }"), b10("hàm b(x, y, z) { trả_về x hoặc (y và z) }")) : sai;
  });
  thử("mã máy của a và b: nếu ... không_thì nạp 0; vế sau là số thường thì đổi ra 1/0 bằng hai lần bằng_không", () =>
    bằng(hex(b10("hàm f(a, b) { trả_về a và b }")).split(" ").slice(-14).join(" "), "20 00 04 7F 20 01 45 45 05 41 00 0B 0F 0B")
    && bằng(hợp10("hàm f(a, b) { trả_về a hoặc b > 0 }").split("\n").map(s => s.trim()),
      ["hàm f 2", "lấy 0", "nếu", "nạp 1", "không_thì", "lấy 1", "nạp 0", "lớn_hơn", "hết", "trả_về", "hết"])
    && bằng(hợp10("hàm f(a) { trả_về không a }").split("\n").map(s => s.trim()).slice(1, 3), ["lấy 0", "bằng_không"]));
  thử("dùng trong nếu, khi, nếu dùng như giá trị, đối của hàm, in", () => {
    const bài = "hàm f(x) { biến n = 0\nkhi (n < 10 và không (n * n > x)) { n = n + 1 }\nnếu (n == 10 hoặc x < 0) { in(\"ngoài\") }\nin(\"đúng: \", x > 0 và x < 100)\ntrả_về nếu (n > 2 và n < 8) { n } không_thì { g(n > 5 hoặc n < 0) } }\nhàm g(c) { trả_về c * 100 }";
    return bằng(ra10(bài, "f", 20), { kq: 5, chữ: "đúng: 1\n" }) && bằng(ra10(bài, "f", 200), { kq: 100, chữ: "ngoài\nđúng: 0\n" }) && bằng(ra10(bài, "f", 1), { kq: 0, chữ: "đúng: 1\n" });
  });
  thử("số thực phải so sánh trước; không ở giữa phép tính phải có ngoặc; thiếu vế thì báo", () =>
    phảiLỗi(() => hợp10("hàm f(x: số_thực) { trả_về x và 1 }"), `"và" chỉ dùng với điều kiện số nguyên; vế trước là số thực, viết thành phép so sánh, ví dụ x > 0.0`)
    && phảiLỗi(() => hợp10("hàm f(x: số_thực) { trả_về 1 hoặc x * 2.0 }"), `"hoặc" chỉ dùng với điều kiện số nguyên; vế sau là số thực`)
    && phảiLỗi(() => hợp10("hàm f() { trả_về không 0.5 }"), `"không" chỉ dùng với điều kiện số nguyên; giá trị sau nó là số thực`)
    && phảiLỗi(() => hợp10("hàm f(x) { trả_về x + không x }"), `"không" đứng đầu một điều kiện; ở giữa phép tính thì đặt trong ngoặc: (không ...)`)
    && phảiLỗi(() => hợp10("hàm f(x) { trả_về và x }"), `"và" nối hai điều kiện, cần một điều kiện ở trước nó`)
    && phảiLỗi(() => hợp10("hàm f(x) { trả_về x hoặc hoặc x }"), `"hoặc" nối hai điều kiện`)
    && phảiLỗi(() => hợp10("hàm f(x) { trả_về x và }"), `cần số, tên hoặc "("`)
    && bằng(ra10("hàm f(x: số_thực) { trả_về x > 0.0 và x < 1.0 }", "f", 0.5).kq, 1));
  thử("và, hoặc, không chỉ dùng trong câu; ở tầng 3 thì báo", () => ["và", "hoặc", "không"].every(w => phảiLỗi(() => ghép(`hàm f 0\nnạp 1\n${w}\nhết`, vi), `"${w}" chỉ dùng trong câu`)));
  thử("không và không_thì là hai từ khác nhau: nếu (không x) { } không_thì { } chạy đúng", () =>
    bằng([0, 3].map(x => ra10("hàm f(x) { nếu (không x) { trả_về 1 } không_thì { trả_về 2 } }", "f", x).kq), [1, 2]));
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/logic.vi.cau"), "utf8");
  thử("bài mẫu logic: năm nhuận, tìm trong mảng", () => bằng(ra10(mẫu, "chính"), { kq: 49, chữ: "Vị trí của 25: 5\nVị trí của 26: -1\nSố năm nhuận từ 1900 đến 2100: 49\n1900 không nhuận, 2000 nhuận\n" })
    && bằng([1900, 2000, 2024, 2026, 2100, 2400].map(n => ra10(mẫu, "nămNhuận", n).kq), [0, 1, 1, 0, 0, 1])
    && bằng(node("chay.js", "vi-du/logic.vi.cau", "nămNhuận", "2028").trim(), "nămNhuận(2028) = 1"));
  thử("câu tiếng Anh viết @2:6, @2:7, @2:8 ra cùng byte với bản vi", () => {
    const en = nạpGói("en"), w = (l, m) => G.từCủa(en, l, m);
    return giống(biênDịch(`${w(0, 1)} f(a, b) { ${w(1, 15)} @2:8 a @2:6 b @2:7 a == b }`, en).byte, b10("hàm f(a, b) { trả_về không a và b hoặc a == b }"));
  });
  thử("đọc ngược bài mẫu logic qua 13 gói và @ rồi ghép lại ra đúng byte", () => {
    const b = b10(mẫu);
    return [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(b, gg), gg), b) || (() => { throw new Error(g); })(); });
  });
  thử("bài cũ: byte y như trước (mọi bài mẫu trước bước 10)", () => {
    const băm = f => crypto.createHash("sha1").update(b10(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"))).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "in-ra.vi.cau", "chao.vi.cau", "mang.vi.cau", "nhap.vi.cau", "so-thuc.vi.cau", "truyen-mang.vi.cau", "ham-so-thuc.vi.cau", "nhap-so-thuc.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "e9e7a20a19e8b0197245b19c02c7ba7da3da5437", "46f0662000a396d9938ecf1e7e54ccfe5b7ef6f5", "b48807438efcd558b954b8abe0f469d78f693e0e",
       "2f4963ed7bed55a22d14035e83976acb913c2e5e", "1908ca3352d5a7d5d05367c36cd6167021e215b5", "90e333274b4b87c528bd335d4561b87ff55ba014", "6768ee6c4aba0db3153109958c25864785a3e320",
       "3ab6014e3132d94c477264f89a17db2db1caa880"]); });
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    thử("trang chạy thử: bài mẫu logic đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ; lời chú thích // giữ nguyên", () => {
      const { G: GT, C, đổiTiếng } = trangThử(html);
      const mẫuT = html.match(/tên: "Logic: và, hoặc, không"[^`]*`([^`]*)`/)[1];
      if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/logic.vi.cau";
      const chúThích = t => t.split("\n").filter(d => d.trim().startsWith("//"));
      let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
        let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
        if (về !== mẫuT || a !== b) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
        if (JSON.stringify(chúThích(sang)) !== JSON.stringify(chúThích(mẫuT))) return `${m}: chú thích bị đổi`;
        if (!sang.includes("@2:6") || /(^|[^\p{L}_])và([^\p{L}_]|$)/u.test(sang.split("\n").filter(d => !d.trim().startsWith("//")).join("\n"))) return `${m}: chưa đổi "và"`;
      }
      return true;
    });
    thử("trang chạy thử: đổi tiếng không đụng lời chú thích, kể cả chú thích có dấu \" và từ khóa", () => {
      const { đổiTiếng } = trangThử(html);
      const t = "// hàm \"in\" khi nếu và không\nhàm f(x) { trả_về không x // biến \" và\n}";
      const en = đổiTiếng(t, "vi", "en");
      return bằng(en.split("\n")[0], "// hàm \"in\" khi nếu và không") && en.includes("// biến \" và") && bằng(đổiTiếng(en, "en", "vi"), t) && !en.includes("trả_về");
    });
  }
}

console.log("22. Hàm toán: căn_bậc_hai (@159), giá_trị_tuyệt_đối (@2:9), nhỏ_nhất (@2:10), lớn_nhất (@2:11); tầng 3: @153 @164 @165");
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b11 = mã => biênDịch(mã, vi).byte, hợp11 = mã => biênDịch(mã, vi).hợpNgữ.split("\n").map(d => d.trim());
  const ra11 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b11(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  const SỐ = [0, 1, -1, 5, -7, 2147483647, -2147483648];
  const THỰC = [0, -0, 1.5, -2.25, 9, 0.1, -1, Infinity, -Infinity, NaN, 1e-310, 2 ** 53 + 2];
  thử("số nguyên: giá_trị_tuyệt_đối, nhỏ_nhất, lớn_nhất đúng với mọi cặp (kể cả -2147483648 giữ nguyên như i32), ra số nguyên", () => {
    const m = G.chạy(b11("hàm t(a) { trả_về giá_trị_tuyệt_đối(a) }\nhàm n(a, b) { trả_về nhỏ_nhất(a, b) }\nhàm l(a, b) { trả_về lớn_nhất(a, b) }\nhàm n3(a, b, c) { trả_về nhỏ_nhất(a, b, c) }\nhàm l3(a, b, c) { trả_về lớn_nhất(a, b, c) }"));
    for (const a of SỐ) { if (m.t(a) !== (Math.abs(a) | 0)) return `|${a}|`;
      for (const b of SỐ) { if (m.n(a, b) !== Math.min(a, b) || m.l(a, b) !== Math.max(a, b)) return `${a}, ${b}`;
        for (const c of SỐ) if (m.n3(a, b, c) !== Math.min(a, b, c) || m.l3(a, b, c) !== Math.max(a, b, c)) return `${a}, ${b}, ${c}`; } }
    return true;
  });
  thử("số thực: từng bit giống Math.sqrt, Math.abs, Math.min, Math.max (căn số âm ra nan, -0.0 nhỏ hơn 0.0, có nan thì ra nan)", () => {
    const m = G.chạy(b11("hàm c(x: số_thực): số_thực { trả_về căn_bậc_hai(x) }\nhàm t(x: số_thực): số_thực { trả_về giá_trị_tuyệt_đối(x) }\nhàm n(x: số_thực, y: số_thực): số_thực { trả_về nhỏ_nhất(x, y) }\nhàm l(x: số_thực, y: số_thực): số_thực { trả_về lớn_nhất(x, y) }"));
    for (const x of THỰC) { if (!Object.is(m.c(x), Math.sqrt(x)) || !Object.is(m.t(x), Math.abs(x))) return `${x}`;
      for (const y of THỰC) if (!Object.is(m.n(x, y), Math.min(x, y)) || !Object.is(m.l(x, y), Math.max(x, y))) return `${x}, ${y}`; }
    return true;
  });
  thử("kiểu: căn_bậc_hai luôn ra số thực; ba hàm kia có một đối số thực thì ra số thực, toàn số nguyên thì ra số nguyên", () =>
    bằng(ra11("hàm f() { in(căn_bậc_hai(9), \" \", căn_bậc_hai(2), \" \", căn_bậc_hai(-1), \" \", căn_bậc_hai(-0.0))\nin(giá_trị_tuyệt_đối(-5), \" \", giá_trị_tuyệt_đối(-2.5), \" \", nhỏ_nhất(3, 1.5), \" \", lớn_nhất(2, 1), \" \", lớn_nhất(2, 1, 0.5), \" \", nhỏ_nhất(7 / 2, 4))\ntrả_về 0 }", "f").chữ,
      "3.0 1.4142135623730951 nan -0.0\n5 2.5 1.5 2 2.0 3\n")
    && phảiLỗi(() => b11("hàm f() { biến n = 1\nn = căn_bậc_hai(4)\ntrả_về n }"), `Dòng 2: biến "n" là số nguyên, không gán số thực được`)
    && phảiLỗi(() => b11("hàm f(): số_nguyên { trả_về lớn_nhất(1, 2.0) }"), `hàm "f" trả về số nguyên, còn giá trị này là số thực`)
    && bằng(ra11("hàm f() { biến n = 0\nn = lớn_nhất(n, giá_trị_tuyệt_đối(-3))\ntrả_về n }", "f").kq, 3));
  thử("mọi đối đều được tính đúng một lần, từ trái sang phải (cả khi đã biết kết quả)", () => {
    const bài = "hàm p(x) { in(\"p\", x) trả_về x }\nhàm q(x: số_thực): số_thực { in(\"q\", x) trả_về x }\nhàm f() { trả_về nhỏ_nhất(p(3), p(1), p(2)) + lớn_nhất(p(-5), p(4)) + giá_trị_tuyệt_đối(p(-6)) }\nhàm g(): số_thực { trả_về nhỏ_nhất(q(2.5), p(1), q(0.5)) + căn_bậc_hai(p(16)) }";
    return bằng(ra11(bài, "f"), { kq: 11, chữ: "p3\np1\np2\np-5\np4\np-6\n" }) && bằng(ra11(bài, "g"), { kq: 4.5, chữ: "q2.5\np1\nq0.5\np16\n" });
  });
  thử("lồng nhau, trong vòng lặp, đối của hàm, nếu dùng như giá trị: chỗ giữ tạm của mỗi lần gọi không giẫm lên nhau", () => {
    const bài = "hàm g(a, b) { trả_về a * 10 + b }\nhàm f(a, b, c) { biến s = 0\nbiến i = 0\nkhi (i < 3) { s = s + nhỏ_nhất(lớn_nhất(a, i), nhỏ_nhất(b, lớn_nhất(c, i), 9), giá_trị_tuyệt_đối(a - b))\ni = i + 1 }\ntrả_về g(lớn_nhất(s, nhỏ_nhất(a, b)), nếu (a > b) { giá_trị_tuyệt_đối(c) } không_thì { nhỏ_nhất(a, b, c) }) }";
    const mẫu = (a, b, c) => { let s = 0; for (let i = 0; i < 3; i++) s += Math.min(Math.max(a, i), Math.min(b, Math.max(c, i), 9), Math.abs(a - b)); return Math.max(s, Math.min(a, b)) * 10 + (a > b ? Math.abs(c) : Math.min(a, b, c)); };
    const m = G.chạy(b11(bài));
    for (const a of [-3, 0, 2, 5]) for (const b of [-1, 1, 4, 8]) for (const c of [-6, 0, 3]) if (m.f(a, b, c) !== mẫu(a, b, c)) return `${a} ${b} ${c}`;
    return true;
  });
  thử("tầng 3: căn số nguyên thì đổi_thực rồi căn_bậc_hai; số thực dùng thẳng lệnh máy; số nguyên sinh nếu ... không_thì", () =>
    bằng(hợp11("hàm f(n): số_thực { trả_về căn_bậc_hai(n) }").slice(2, 5), ["lấy 0", "đổi_thực", "căn_bậc_hai"])
    && bằng(hợp11("hàm f(x: số_thực): số_thực { trả_về lớn_nhất(giá_trị_tuyệt_đối(x), 2) }").slice(3, 7), ["lấy 0", "giá_trị_tuyệt_đối_thực", "nạp_thực 2.0", "lớn_nhất_thực"])
    && bằng(hợp11("hàm f(a) { trả_về giá_trị_tuyệt_đối(a) }"), ["hàm f 1", "biến 1", "lấy 0", "gán_giữ 1", "nạp 0", "nhỏ_hơn", "nếu", "nạp 0", "lấy 1", "trừ", "không_thì", "lấy 1", "hết", "trả_về", "hết"])
    && bằng(hợp11("hàm f(a, b) { trả_về nhỏ_nhất(a, b) }"), ["hàm f 2", "biến 2", "lấy 0", "gán 2", "lấy 2", "lấy 1", "gán_giữ 3", "nhỏ_hơn_bằng", "nếu", "lấy 2", "không_thì", "lấy 3", "hết", "trả_về", "hết"])
    && bằng(hex(b11("hàm f(x: số_thực): số_thực { trả_về căn_bậc_hai(x) }")).split(" ").slice(-5).join(" "), "20 00 9F 0F 0B")
    && bằng(hex(b11("hàm f(x: số_thực, y: số_thực): số_thực { trả_về nhỏ_nhất(giá_trị_tuyệt_đối(x), y) }")).split(" ").slice(-8).join(" "), "20 00 99 20 01 A4 0F 0B"));
  thử("tầng 3 viết tay: căn_bậc_hai, giá_trị_tuyệt_đối_thực, nhỏ_nhất_thực, lớn_nhất_thực là lệnh máy, đọc ngược ra đúng tên", () => {
    const b = ghép("hàm f 0\n  kết_quả_thực\n  nạp_thực -16.0\n  giá_trị_tuyệt_đối_thực\n  căn_bậc_hai\n  nạp_thực 3.5\n  nhỏ_nhất_thực\n  nạp_thực 1.0\n  lớn_nhất_thực\n  hết", vi);
    const ngược = đọcNgược(b, vi);
    return bằng(G.chạy(b).f(), 3.5) && ["giá_trị_tuyệt_đối_thực", "căn_bậc_hai", "nhỏ_nhất_thực", "lớn_nhất_thực"].every(w => ngược.includes(w)) && giống(ghép(ngược, vi), b);
  });
  thử("giá_trị_tuyệt_đối, nhỏ_nhất, lớn_nhất chỉ dùng trong câu; ở tầng 3 thì báo", () =>
    ["giá_trị_tuyệt_đối", "nhỏ_nhất", "lớn_nhất"].every(w => phảiLỗi(() => ghép(`hàm f 0\nnạp 1\n${w}\nhết`, vi), `"${w}" chỉ dùng trong câu`)));
  thử("lỗi: số đối sai, đứng một mình làm lệnh, đưa cả mảng", () =>
    phảiLỗi(() => b11("hàm f() { trả_về giá_trị_tuyệt_đối(1, 2) }"), `Dòng 1: "giá_trị_tuyệt_đối" nhận đúng một đối`)
    && phảiLỗi(() => b11("hàm f(): số_thực { trả_về căn_bậc_hai(4, 9) }"), `"căn_bậc_hai" nhận đúng một đối`)
    && phảiLỗi(() => b11("hàm f() { trả_về nhỏ_nhất(1) }"), `Dòng 1: "nhỏ_nhất" cần ít nhất 2 đối, ví dụ nhỏ_nhất(a, b)`)
    && phảiLỗi(() => b11("hàm f() { trả_về lớn_nhất() }"), `cần số, tên hoặc "(", gặp ")"`)
    && phảiLỗi(() => b11("hàm f() { trả_về căn_bậc_hai }"), `cần "("`)
    && phảiLỗi(() => b11("hàm f() {\nlớn_nhất(1, 2)\ntrả_về 0 }"), `Dòng 2: "lớn_nhất" cho ra một số, cần cất vào đâu đó, ví dụ: biến y = lớn_nhất(a, b)`)
    && phảiLỗi(() => b11("hàm f() {\ncăn_bậc_hai(2)\ntrả_về 0 }"), `Dòng 2: "căn_bậc_hai" cho ra một số, cần cất vào đâu đó, ví dụ: biến y = căn_bậc_hai(x)`)
    && phảiLỗi(() => b11("mảng d[3]\nhàm f() { trả_về nhỏ_nhất(d, 1) }"), `"d" là mảng, viết kèm chỉ số`)
    && phảiLỗi(() => b11("hàm f() { trả_về phần_nguyên(1, 2) }"), `"phần_nguyên" nhận đúng một đối`));
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/ham-toan.vi.cau"), "utf8");
  thử("bài mẫu hàm toán: giải phương trình bậc hai, cạnh huyền, nhiệt độ thấp nhất, cao nhất", () =>
    bằng(ra11(mẫu, "chính"), { kq: 5, chữ: "x1 = 1.0, x2 = 2.0\nNghiệm kép x = -1.0\nVô nghiệm\nCạnh huyền của tam giác vuông có hai cạnh 3 và 4: 5.0\nNhiệt độ thấp nhất 29, cao nhất 35\n" })
    && bằng(ra11(mẫu, "giảiBậcHai", 2, -7, 3), { kq: 2, chữ: "x1 = 0.5, x2 = 3.0\n" })
    && bằng(node("chay.js", "vi-du/ham-toan.vi.cau", "giảiBậcHai", "1", "0", "-2").trim(), "x1 = -1.4142135623730951, x2 = 1.4142135623730951\ngiảiBậcHai(1.0, 0.0, -2.0) = 2"));
  thử("câu tiếng Anh viết @159, @2:9, @2:10, @2:11 ra cùng byte với bản vi", () => {
    const en = nạpGói("en"), w = (l, m) => G.từCủa(en, l, m);
    return giống(biênDịch(`${w(0, 1)} f(a, x: @2:5): @2:5 { ${w(1, 15)} @2:10(@159(x), @2:9(a), @2:11(a, 2)) }`, en).byte,
      b11("hàm f(a, x: số_thực): số_thực { trả_về nhỏ_nhất(căn_bậc_hai(x), giá_trị_tuyệt_đối(a), lớn_nhất(a, 2)) }"));
  });
  thử("đọc ngược bài mẫu hàm toán qua 13 gói và @ rồi ghép lại ra đúng byte", () => {
    const b = b11(mẫu);
    return [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(b, gg), gg), b) || (() => { throw new Error(g); })(); });
  });
  thử("bài cũ: byte y như trước (mọi bài mẫu trước bước 11)", () => {
    const băm = f => crypto.createHash("sha1").update(b11(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"))).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "mang.vi.cau", "so-thuc.vi.cau", "truyen-mang.vi.cau", "ham-so-thuc.vi.cau", "nhap-so-thuc.vi.cau", "logic.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "b48807438efcd558b954b8abe0f469d78f693e0e", "1908ca3352d5a7d5d05367c36cd6167021e215b5", "90e333274b4b87c528bd335d4561b87ff55ba014",
       "6768ee6c4aba0db3153109958c25864785a3e320", "3ab6014e3132d94c477264f89a17db2db1caa880", "4dbe9c1fe54d1c85657c1b45a2a8a4fb6fccdac5"]); });
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    thử("trang chạy thử: bài mẫu hàm toán đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ", () => {
      const { G: GT, C, đổiTiếng } = trangThử(html);
      const mẫuT = html.match(/tên: "Hàm toán: căn bậc hai, giá trị tuyệt đối, nhỏ nhất, lớn nhất"[^`]*`([^`]*)`/)[1];
      if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/ham-toan.vi.cau";
      let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
        let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
        if (về !== mẫuT || a !== b) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
        const mã = sang.split("\n").filter(d => !d.trim().startsWith("//")).join("\n");
        if (!mã.includes("@159(") || !mã.includes("@2:9(") || /căn_bậc_hai|giá_trị_tuyệt_đối|nhỏ_nhất|lớn_nhất/.test(mã)) return `${m}: chưa đổi hàm toán`;
      }
      return true;
    });
  }
}

console.log("23. Mảng số thực (vectơ): mảng a[n]: số_thực, tham số d[]: số_thực; tầng 3: đọc_ô_thực @43, lưu_ô_thực @57, báo_không_có_mảng_thực @3:9");
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b12 = mã => biênDịch(mã, vi).byte, hợp12 = mã => biênDịch(mã, vi).hợpNgữ.split("\n").map(d => d.trim());
  const ra12 = (mã, tên, đ = [], nhập = "") => { let chữ = ""; try { return { kq: G.chạy(b12(mã), c => { chữ += c; }, nhập)[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  thử("đọc, ghi; gán số nguyên thì đổi ra số thực; ban đầu toàn 0.0; nhập_thực() vào phần tử", () =>
    bằng(ra12("mảng a[5]: số_thực\nhàm f() { a[0] = 3\na[1] = 7 / 2\na[2] = 1.5 * 2\na[3] = nhập_thực()\nin(a[0], \" \", a[1], \" \", a[2], \" \", a[3], \" \", a[4])\ntrả_về phần_nguyên(a[0] + a[3]) }", "f", [], "2.25"),
      { kq: 5, chữ: "3.0 3.0 3.0 2.25 0.0\n" })
    && bằng(ra12("mảng a[2]: số_thực\nhàm f(): số_thực { a[0] = 1.25\na[1] = a[0] * 4 - a[1]\ntrả_về a[1] + độ_dài(a) }", "f").kq, 7));
  thử("giữ đúng từng bit: -0.0, nan, inf, số rất nhỏ, 2^53 + 2 ghi vào rồi đọc ra vẫn y nguyên", () => {
    const m = G.chạy(b12("mảng a[3]: số_thực\nhàm g(i, x: số_thực): số_thực { a[i] = x\ntrả_về a[i] }"));
    return [-0, NaN, Infinity, -Infinity, 1e-310, 5e-324, 2 ** 53 + 2, 0.1].every((x, k) => Object.is(m.g(k % 3, x), x) || x);
  });
  thử("chỉ số kiểm như mảng số nguyên: ngoài khoảng thì dừng và báo; tính chỉ số trước, kiểm, rồi mới tính giá trị", () => {
    const bài = "mảng a[3]: số_thực\nhàm p(x) { in(\"p\", x) trả_về x }\nhàm q(x: số_thực): số_thực { in(\"q\", x) trả_về x }\nhàm ghi(i) { a[p(i)] = q(1.5) }\nhàm đọc(i): số_thực { trả_về a[i] }";
    return bằng(ra12(bài, "ghi", [2]), { kq: 0, chữ: "p2\nq1.5\n" }) && bằng(ra12(bài, "ghi", [3]), { lỗi: G.lờiNgoàiMảng(3, 3), chữ: "p3\n" })
      && bằng(ra12(bài, "đọc", [-1]), { lỗi: G.lờiNgoàiMảng(-1, 3), chữ: "" });
  });
  thử("truyền mảng số thực vào hàm, chuyển tiếp sang hàm khác; hàm ghi thẳng vào mảng đó", () => {
    const bài = "mảng u[3]: số_thực\nmảng n[2]\nmảng v[3]: số_thực\nhàm nhân(d[]: số_thực, k: số_thực) { biến i = 0\nkhi (i < độ_dài(d)) { d[i] = d[i] * k; i = i + 1 } }\n" +
      "hàm tổng(d[]: số_thực): số_thực { biến s = 0.0\nbiến i = 0\nkhi (i < độ_dài(d)) { s = s + d[i]; i = i + 1 }\ntrả_về s }\nhàm qua(d[]: số_thực): số_thực { trả_về tổng(d) }\n" +
      "hàm đếm(d[]) { trả_về độ_dài(d) }\nhàm f(): số_thực { u[0] = 1\nu[1] = 2\nu[2] = 3.5\nv[2] = 10\nn[1] = 4\nnhân(u, 2)\nnhân(v, 0.5)\ntrả_về qua(u) + tổng(v) + đếm(n) + n[1] }";
    return bằng(ra12(bài, "f"), { kq: 24, chữ: "" });
  });
  thử("lỗi khi dịch: đưa nhầm loại mảng (cả khi chuyển tiếp tham số), dùng phần tử số thực như số nguyên, chỉ số là số thực", () =>
    phảiLỗi(() => b12("mảng a[3]: số_thực\nmảng b[3]\nhàm g(d[]) { trả_về 1 }\nhàm f() { trả_về g(a) }"), `Dòng 4: đối 1 của hàm "g" (tham số "d") là mảng số nguyên, còn "a" là mảng số thực`)
    && phảiLỗi(() => b12("mảng a[3]: số_thực\nmảng b[3]\nhàm g(x, d[]: số_thực) { trả_về 1 }\nhàm f() { trả_về g(1, b) }"), `Dòng 4: đối 2 của hàm "g" (tham số "d") là mảng số thực, còn "b" là mảng số nguyên`)
    && phảiLỗi(() => b12("hàm g(d[]) { trả_về 1 }\nhàm h(e[]: số_thực) { trả_về g(e) }"), `Dòng 2: đối 1 của hàm "g" (tham số "d") là mảng số nguyên, còn "e" là mảng số thực`)
    && phảiLỗi(() => b12("hàm f(d[]: số_thực): số_nguyên { trả_về d[0] }"), `Dòng 1: hàm "f" trả về số nguyên, còn giá trị này là số thực`)
    && phảiLỗi(() => b12("mảng a[2]: số_thực\nhàm f() { biến n = 0\nn = a[0] }"), `Dòng 3: biến "n" là số nguyên, không gán số thực được`)
    && phảiLỗi(() => b12("mảng a[3]: số_thực\nhàm f() { biến x = a[1.0] }"), `Dòng 2: chỉ số của mảng "a" là số thực; chỉ số phải là số nguyên`)
    && phảiLỗi(() => b12("mảng a[3]: số_thực\nhàm f() { a = 1.0 }"), `"a" là mảng, viết kèm chỉ số`)
    && phảiLỗi(() => b12("mảng a[3]: số_nguyên_\nhàm f() { trả_về 1 }"), `Dòng 1: sau dấu ":" của mảng "a" chỉ viết số_thực, số_thực_32, số_dài, số_lớn_128, số_lớn_256 hay chuỗi (số nguyên ghi số_nguyên hay không ghi gì), gặp "số_nguyên_"`)
    && phảiLỗi(() => b12("hàm f(d[]:) { trả_về 1 }"), `sau dấu ":" của tham số mảng "d" chỉ viết số_thực`)
    && phảiLỗi(() => b12("mảng a[2097153]: số_thực\nhàm f() { trả_về 1 }"), `mảng "a" có 2097153 phần tử, quá bộ nhớ tối đa 16 MiB`));
  thử("số thứ tự từ ngoài: mảng số nguyên và mảng số thực đánh số riêng, mỗi loại từ 0; số sai thì dừng và báo đúng loại", () => {
    const bài = "mảng a[3]: số_thực\nmảng n[2]\nmảng b[2]: số_thực\nhàm tổng(d[]: số_thực): số_thực { a[0] = 1\nb[1] = 2.5\ntrả_về d[0] + d[1] + độ_dài(d) }\nhàm đếm(d[]) { trả_về độ_dài(d) }";
    return bằng([ra12(bài, "tổng", [0]), ra12(bài, "tổng", [1]), ra12(bài, "tổng", [2]), ra12(bài, "đếm", [0]), ra12(bài, "đếm", [1])],
      [{ kq: 4, chữ: "" }, { kq: 4.5, chữ: "" }, { lỗi: G.lờiKhôngCóMảng(2, 2, true), chữ: "" }, { kq: 2, chữ: "" }, { lỗi: G.lờiKhôngCóMảng(1, 1), chữ: "" }])
      && bằng(G.lờiKhôngCóMảng(4, 2, true), "không có mảng số thực số thứ tự 4 (bài có 2 mảng số thực, số thứ tự từ 0 đến 1, theo thứ tự khai)")
      && bằng(G.lờiKhôngCóMảng(0, 0, true), "không có mảng số thực số thứ tự 0 (bài chưa khai mảng số thực nào)")
      && bằng(node("chay.js", "vi-du/vecto.vi.cau", "độLớn", "1").trim().split("\n").pop(), "độLớn(1) = 0.0");
  });
  thử("bộ nhớ: bảng mảng (số nguyên trước, số thực sau), chuỗi, mảng số nguyên, rồi mảng số thực ở vị trí chia hết cho 8; ghi kín không giẫm lên nhau", () => {
    const bài = "mảng r[2]: số_thực\nmảng n[3]\nmảng s[1]: số_thực\nmảng m[1]\nhàm điền(d[]: số_thực, v: số_thực) { biến i = 0\nkhi (i < độ_dài(d)) { d[i] = v; i = i + 1 } }\n" +
      "hàm điềnN(d[], v) { biến i = 0\nkhi (i < độ_dài(d)) { d[i] = v; i = i + 1 } }\nhàm f(): số_thực { điền(r, -1)\nđiền(s, 0.5)\nđiềnN(n, 7)\nđiềnN(m, 9)\nin(\"abc\")\ntrả_về r[0] + r[1] + s[0] + n[0] + n[2] + m[0] }";
    const ô = new WebAssembly.Instance(new WebAssembly.Module(b12(bài)), { "@": new Proxy({}, { get: () => () => 0 }) }).exports;
    const kq = ô.f(), mem = new DataView(ô["@"].buffer), bảngMảng = [0, 1, 2, 3].map(j => [mem.getInt32(8 * j, true), mem.getInt32(8 * j + 4, true)]);
    return bằng(kq, 21.5) && bằng(bảngMảng.map(x => x[1]), [3, 1, 2, 1]) && bảngMảng[2][0] % 8 === 0 && bảngMảng[3][0] % 8 === 0
      && bảngMảng[0][0] >= 32 + 3 && bảngMảng[1][0] === bảngMảng[0][0] + 12 && bảngMảng[2][0] >= bảngMảng[1][0] + 4 && bảngMảng[3][0] === bảngMảng[2][0] + 16
      && bằng([mem.getFloat64(bảngMảng[2][0], true), mem.getFloat64(bảngMảng[3][0], true), mem.getInt32(bảngMảng[1][0], true)], [-1, 0.5, 9]) || bảngMảng;
  });
  thử("mảng 8192 số thực vừa đúng 64 KiB thì 1 trang là đủ, 8193 thì 2 trang", () =>
    bằng(hợp12("mảng a[8192]: số_thực\nhàm f() { a[8191] = 2; trả_về 1 }").some(d => d.startsWith("bộ_nhớ")), false)
    && bằng(G.tháoĐủ(b12("mảng a[8192]: số_thực\nhàm f() { a[8191] = 2; trả_về 1 }")).trang, 1)
    && bằng(G.tháoĐủ(b12("mảng a[8193]: số_thực\nhàm f() { a[8192] = 2; trả_về 1 }")).trang, 2)
    && bằng(ra12("mảng a[8193]: số_thực\nhàm f(): số_thực { a[8192] = 2.5; trả_về a[8192] }", "f").kq, 2.5));
  thử("tầng 3: chỉ số nhân 8 rồi đọc_ô_thực, lưu_ô_thực; mã máy f64.load / f64.store canh 3 (2B 03, 39 03)", () =>
    bằng(hợp12("mảng a[2]: số_thực\nhàm f(): số_thực { trả_về a[1] }").slice(-6), ["lấy 0", "nạp 8", "nhân", "đọc_ô_thực 0", "trả_về", "hết"])
    && bằng(hợp12("mảng a[2]: số_thực\nhàm f(x: số_thực) { a[1] = x }").slice(-7), ["lấy 1", "nạp 8", "nhân", "lấy 0", "lưu_ô_thực 0", "nạp 0", "hết"])
    && bằng(hex(b12("mảng a[2]: số_thực\nhàm f(): số_thực { trả_về a[1] }")).split(" ").slice(-8).join(" "), "41 08 6C 2B 03 00 0F 0B")
    && bằng(hex(b12("mảng a[2]: số_thực\nhàm f(x: số_thực) { a[1] = x }")).split(" ").slice(-11).join(" "), "41 08 6C 20 00 39 03 00 41 00 0B"));
  thử("tầng 3 viết tay: lưu_ô_thực, đọc_ô_thực kèm vị trí, báo_không_có_mảng_thực; đọc ngược ra đúng tên, ghép lại ra đúng byte", () => {
    const b = ghép("hàm f 0\n  kết_quả_thực\n  nạp 8\n  nạp_thực 2.5\n  lưu_ô_thực 16\n  nạp 0\n  đọc_ô_thực 24\n  hết", vi);
    const c = ghép("hàm f 2\n  lấy 0\n  lấy 1\n  báo_không_có_mảng_thực\n  nạp 0\n  hết", vi);
    const ngược = đọcNgược(b, vi);
    let lỗi = ""; try { G.chạy(c).f(4, 2); } catch (e) { lỗi = G.lỗiChạy(e); }
    return bằng(G.chạy(b).f(), 2.5) && hex(b).includes("39 03 10 41 00 2B 03 18") && ngược.includes("lưu_ô_thực 16") && ngược.includes("đọc_ô_thực 24")
      && giống(ghép(ngược, vi), b) && bằng(lỗi, G.lờiKhôngCóMảng(4, 2, true)) && đọcNgược(c, vi).includes("báo_không_có_mảng_thực") && giống(ghép(đọcNgược(c, vi), vi), c);
  });
  thử("gói chưa có từ thì hiện @43, @57, @3:9; câu viết @2:2 ... @2:5 ra cùng byte với bản vi", () => {
    const en = nạpGói("en"), w = (l, m) => G.từCủa(en, l, m);
    const b = b12("mảng a[3]: số_thực\nhàm f(d[]: số_thực) { d[0] = d[1] + 1\ntrả_về độ_dài(d) }\nhàm g() { trả_về f(a) }"), ngược = đọcNgược(b, en);
    return ["@43", "@57", "@3:9"].every(x => ngược.includes(x))
      && giống(biênDịch(`${w(2, 2)} a[3]: ${w(2, 5)}\n${w(0, 1)} f(d[]: ${w(2, 5)}) { d[0] = d[1] + 1\n${w(1, 15)} ${w(2, 4)}(d) }\n${w(0, 1)} g() { ${w(1, 15)} f(a) }`, en).byte, b);
  });
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/vecto.vi.cau"), "utf8");
  thử("bài mẫu vectơ: độ dài, tích vô hướng, cộng hai vectơ", () =>
    bằng(ra12(mẫu, "chính"), { kq: 5, chữ: "Độ dài của u: 5.0\nTích vô hướng u.v: -2.5\n(3.5, 3.0, 2.25)\n" })
    && bằng(node("chay.js", "vi-du/vecto.vi.cau", "chính").trim().split("\n").pop(), "chính() = 5"));
  thử("đọc ngược bài mẫu vectơ qua 13 gói và @ rồi ghép lại ra đúng byte", () => {
    const b = b12(mẫu);
    return [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(b, gg), gg), b) || (() => { throw new Error(g); })(); });
  });
  thử("bài cũ: byte y như trước (mọi bài mẫu trước bước 12)", () => {
    const băm = f => crypto.createHash("sha1").update(b12(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"))).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "mang.vi.cau", "so-thuc.vi.cau", "truyen-mang.vi.cau", "ham-so-thuc.vi.cau", "nhap-so-thuc.vi.cau", "logic.vi.cau", "ham-toan.vi.cau", "nhap.vi.cau", "chao.vi.cau", "in-ra.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "b48807438efcd558b954b8abe0f469d78f693e0e", "1908ca3352d5a7d5d05367c36cd6167021e215b5", "90e333274b4b87c528bd335d4561b87ff55ba014",
       "6768ee6c4aba0db3153109958c25864785a3e320", "3ab6014e3132d94c477264f89a17db2db1caa880", "4dbe9c1fe54d1c85657c1b45a2a8a4fb6fccdac5", "588c91ed7c275878c05e8d8c185acb06baec4fb9",
       "2f4963ed7bed55a22d14035e83976acb913c2e5e", "46f0662000a396d9938ecf1e7e54ccfe5b7ef6f5", "e9e7a20a19e8b0197245b19c02c7ba7da3da5437"]); });
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    thử("trang chạy thử: bài mẫu vectơ đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ", () => {
      const { G: GT, C, đổiTiếng } = trangThử(html);
      const mẫuT = html.match(/tên: "Vectơ: mảng số thực"[^`]*`([^`]*)`/)[1];
      if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/vecto.vi.cau";
      let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
        let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
        if (về !== mẫuT || a !== b) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
      }
      return true;
    });
  }
}

console.log("24. Vòng đếm: cho i = đầu đến cuối { } (@2:12, @2:13), thoát ra khỏi vòng (@12)");
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b13 = mã => biênDịch(mã, vi).byte, hợp13 = mã => biênDịch(mã, vi).hợpNgữ.split("\n").map(d => d.trim());
  const ra13 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b13(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  thử("đếm từ đầu tới cuối, tính cả số cuối; đầu lớn hơn cuối thì không chạy lần nào; biên số nguyên 32 bit không tràn", () => {
    const m = G.chạy(b13("hàm đếm(a, b) { biến n = 0\ncho i = a đến b { n = n + 1 }\ntrả_về n }\nhàm tổng(a, b) { biến s = 0\ncho i = a đến b { s = s + i }\ntrả_về s }"));
    for (const [a, b] of [[1, 10], [0, 0], [5, 4], [3, -3], [-5, 5], [2147483646, 2147483647], [2147483647, 2147483647], [-2147483648, -2147483647], [-2147483648, -2147483648], [2147483647, -2147483648]]) {
      const n = Math.max(0, b - a + 1); let s = 0; for (let i = a; i <= b; i++) s = (s + i) | 0;
      if (m.đếm(a, b) !== n || m.tổng(a, b) !== s) return `${a} ${b}`;
    }
    return true;
  });
  thử("số đầu tính trước, số cuối tính đúng một lần trước khi vào vòng; thân đổi biến dùng ở số cuối cũng không đổi số lần", () => {
    const bài = "hàm p(x) { in(\"p\", x) trả_về x }\nhàm f() { cho i = p(1) đến p(3) { in(i) }\ntrả_về 0 }\nhàm g() { biến n = 3\nbiến lần = 0\ncho i = 1 đến n { n = n + 1; lần = lần + 1 }\ntrả_về lần * 100 + n }";
    return bằng(ra13(bài, "f"), { kq: 0, chữ: "p1\np3\n1\n2\n3\n" }) && bằng(ra13(bài, "g").kq, 306);
  });
  thử("biến đếm: số nguyên mới, chỉ sống trong thân vòng, không gán được; số đầu đọc biến cùng tên ở ngoài trước khi có biến đếm", () =>
    bằng(ra13("hàm f() { biến i = 5\nbiến s = 0\ncho i = i đến 7 { s = s * 10 + i }\ntrả_về s * 10 + i }", "f").kq, 5675)
    && bằng(ra13("hàm f() { biến s = 0\ncho i = 1 đến 2 { s = s + i }\ncho i = 10 đến 11 { s = s + i }\ntrả_về s }", "f").kq, 24)
    && phảiLỗi(() => b13("hàm f() { cho i = 1 đến 3 { }\ntrả_về i }"), `Dòng 2: hàm "f" chưa có biến "i"`)
    && phảiLỗi(() => b13("hàm f() { cho i = 1 đến 3 { i = 2 } }"), `Dòng 1: "i" là biến đếm của vòng cho, không gán được (mỗi vòng tự tăng thêm 1; muốn dừng sớm thì dùng thoát)`)
    && phảiLỗi(() => b13("hàm f() { cho i = 1 đến 3 { nếu (i > 1) { i = 0 } } }"), `"i" là biến đếm của vòng cho, không gán được`)
    && phảiLỗi(() => b13("hàm f() { cho i = 1 đến 3 { biến i = 2 } }"), `Dòng 1: biến "i" đã có trong khối này rồi`)
    && bằng(ra13("hàm f(): số_thực { biến x = 0.5\ncho i = 1 đến 3 { x = i }\ntrả_về x }", "f").kq, 3) && bằng(ra13("hàm f(): số_thực { biến x = 0.5\ncho i = 1 đến 3 { x = x + i }\ntrả_về x }", "f").kq, 6.5));
  thử("thoát: ra khỏi vòng gần nhất (khi hay cho), từ trong nếu / không_thì; vòng ngoài chạy tiếp", () => {
    const bài = "hàm f() { biến k = 0\nkhi (1) { k = k + 1\nnếu (k < 7) { } không_thì { thoát } }\ntrả_về k }\n" +
      "hàm g() { biến s = 0\ncho i = 1 đến 4 { cho j = 1 đến 4 { nếu (j > i) { thoát }\ns = s * 10 + j }\ns = s * 10 }\ntrả_về s }\n" +
      "hàm h() { biến s = 0\ncho i = 1 đến 3 { biến j = 0\nkhi (1) { j = j + 1\nnếu (j == i) { nếu (1) { thoát } } }\ns = s + j }\ntrả_về s }";
    return bằng(ra13(bài, "f").kq, 7) && bằng(ra13(bài, "g").kq, 1180062964) && bằng(ra13(bài, "h").kq, 6);
  });
  thử("tầng 3: vòng cho sinh khối / lặp, lớn_hơn rồi thoát_nếu 1, bằng rồi thoát_nếu 1, tăng 1; thoát đếm đúng số tầng khối", () =>
    bằng(hợp13("hàm f(n) { biến s = 0\ncho i = 1 đến n { s = s + i }\ntrả_về s }"), ["hàm f 1", "biến 3", "nạp 0", "gán 1", "nạp 1", "gán 2", "lấy 0", "gán 3", "khối", "lặp", "lấy 2", "lấy 3", "lớn_hơn", "thoát_nếu 1",
      "lấy 1", "lấy 2", "cộng", "gán 1", "lấy 2", "lấy 3", "bằng", "thoát_nếu 1", "lấy 2", "nạp 1", "cộng", "gán 2", "thoát 0", "hết", "hết", "lấy 1", "trả_về", "hết"])
    && bằng(hợp13("hàm f() { khi (1) { nếu (1) { thoát } }\ntrả_về 0 }"), ["hàm f 0", "khối", "lặp", "nạp 1", "bằng_không", "thoát_nếu 1", "nạp 1", "nếu_làm", "thoát 2", "hết", "thoát 0", "hết", "hết", "nạp 0", "trả_về", "hết"])
    && bằng(hex(b13("hàm f() { khi (1) { nếu (1) { thoát } }\ntrả_về 0 }")).split(" ").slice(-22).join(" "), "03 40 41 01 45 0D 01 41 01 04 40 0C 02 0B 0C 00 0B 0B 41 00 0F 0B")
    && hợp13("hàm f() { cho i = 1 đến 3 { khi (1) { thoát }\nnếu (i == 2) { thoát } }\ntrả_về 0 }").filter(d => /^thoát \d/.test(d)).join(",") === "thoát 1,thoát 0,thoát 2,thoát 0");
  thử("lỗi: thiếu tên, thiếu =, thiếu đến, số thực, trùng tên mảng, đến đứng riêng, thoát ngoài vòng hay kèm số", () =>
    phảiLỗi(() => b13("hàm f() { cho i = 1.0 đến 3 { } }"), "Dòng 1: vòng cho đếm bằng số nguyên; số đầu là số thực (dùng phần_nguyên(...))")
    && phảiLỗi(() => b13("hàm f() { cho i = 1 đến 3.5 { } }"), "số cuối là số thực")
    && phảiLỗi(() => b13("hàm f() { cho i 1 đến 3 { } }"), `Dòng 1: sau "cho i" cần "=" rồi số đầu, ví dụ: cho i = 1 đến 10 { ... }, gặp "1"`)
    && phảiLỗi(() => b13("hàm f() { cho i = 1 tới 3 { } }"), `Dòng 1: vòng "cho" cần "đến" rồi số cuối, ví dụ: cho i = 1 đến 10 { ... }, gặp "tới"`)
    && phảiLỗi(() => b13("hàm f() { cho = 1 đến 3 { } }"), `Dòng 1: sau "cho" cần tên biến đếm, ví dụ: cho i = 1 đến 10 { ... }, gặp "="`)
    && phảiLỗi(() => b13("hàm f() { cho i = 1 đến 3 }"), `cần "{"`)
    && phảiLỗi(() => b13("mảng a[2]\nhàm f() { cho a = 1 đến 3 { } }"), `Dòng 2: biến đếm "a" trùng tên một mảng`)
    && phảiLỗi(() => b13("hàm f() { đến }"), `Dòng 1: "đến" chỉ dùng trong vòng đếm: cho i = 1 đến 10 { ... }`)
    && phảiLỗi(() => b13("hàm f() { thoát }"), `Dòng 1: "thoát" chỉ dùng trong vòng lặp (khi, cho), để ra khỏi vòng`)
    && phảiLỗi(() => b13("hàm f() { cho i = 1 đến 3 { }\nthoát }"), `Dòng 2: "thoát" chỉ dùng trong vòng lặp`)
    && phảiLỗi(() => b13("hàm f() { cho i = 1 đến 3 { thoát 1 } }"), `Dòng 1: "thoát" trong câu không ghi số đi kèm; nó ra khỏi vòng lặp gần nhất`)
    && phảiLỗi(() => b13("hàm f() { biến cho = 1 }"), `cần một tên, gặp "cho"`)
    && phảiLỗi(() => b13("hàm f() { trả_về thoát }"), `cần số, tên hoặc "(", gặp "thoát"`));
  thử("cho, đến chỉ dùng trong câu; ở tầng 3 thì báo; thoát ở tầng 3 vẫn là lệnh br kèm số", () =>
    ["cho", "đến"].every(w => phảiLỗi(() => ghép(`hàm f 0\n${w}\nnạp 0\nhết`, vi), `"${w}" chỉ dùng trong câu`))
    && bằng(G.chạy(ghép("hàm f 0\nkhối\nthoát 0\nhết\nnạp 7\nhết", vi)).f(), 7));
  thử("câu tiếng Anh viết @2:12, @2:13 (thoát là từ của gói cho @12) ra cùng byte với bản vi; báo lỗi dùng từ của gói", () => {
    const en = nạpGói("en"), w = (l, m) => G.từCủa(en, l, m);
    return giống(biênDịch(`${w(0, 1)} f(n) { ${w(0, 2)} s = 0\n@2:12 i = 1 @2:13 n { ${w(1, [4, 127])} (i > 5) { ${w(1, 12)} }\ns = s + i }\n${w(1, 15)} s }`, en).byte,
      b13("hàm f(n) { biến s = 0\ncho i = 1 đến n { nếu (i > 5) { thoát }\ns = s + i }\ntrả_về s }"))
      && phảiLỗi(() => biênDịch(`${w(0, 1)} f() { @2:12 i = 1 to 3 { } }`, en), `vòng "@2:12" cần "@2:13" rồi số cuối, ví dụ: @2:12 i = 1 @2:13 10 { ... }, gặp "to"`);
  });
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/vong-dem.vi.cau"), "utf8");
  thử("bài mẫu vòng đếm: tổng 1..100, bảng nhân, sắp xếp nổi bọt, số nguyên tố", () =>
    bằng(ra13(mẫu, "chính"), { kq: 2, chữ: "1 + 2 + ... + 100 = 5050\n7 x 1 = 7\n7 x 2 = 14\n7 x 3 = 21\n7 x 4 = 28\n7 x 5 = 35\nSau khi sắp xếp: -7 -2 0 1 3 5 9 9\nSố nguyên tố sau 100: 101\n" })
    && [[0, 2], [1, 2], [2, 3], [13, 17], [89, 97], [7919, 7927]].every(([n, p]) => ra13(mẫu, "nguyênTốSau", n).kq === p || n)
    && bằng(node("chay.js", "vi-du/vong-dem.vi.cau", "nguyênTốSau", "1000").trim().split("\n").pop(), "nguyênTốSau(1000) = 1009"));
  thử("đọc ngược bài mẫu vòng đếm qua 13 gói và @ rồi ghép lại ra đúng byte", () => {
    const b = b13(mẫu);
    return [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(b, gg), gg), b) || (() => { throw new Error(g); })(); });
  });
  thử("bài cũ: byte y như trước (mọi bài mẫu trước bước 13)", () => {
    const băm = f => crypto.createHash("sha1").update(b13(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"))).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "mang.vi.cau", "truyen-mang.vi.cau", "logic.vi.cau", "ham-toan.vi.cau", "nhap.vi.cau", "vecto.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "b48807438efcd558b954b8abe0f469d78f693e0e", "90e333274b4b87c528bd335d4561b87ff55ba014", "4dbe9c1fe54d1c85657c1b45a2a8a4fb6fccdac5",
       "588c91ed7c275878c05e8d8c185acb06baec4fb9", "2f4963ed7bed55a22d14035e83976acb913c2e5e", "29c300734b605eca03906b1dc0f705b926a3dfa7"]); });
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    thử("trang chạy thử: bài mẫu vòng đếm đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ; cho, đến, thoát đều được đổi", () => {
      const { G: GT, C, đổiTiếng } = trangThử(html);
      const mẫuT = html.match(/tên: "Vòng đếm: cho \.\.\. đến, thoát"[^`]*`([^`]*)`/)[1];
      if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/vong-dem.vi.cau";
      let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
        let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
        if (về !== mẫuT || a !== b) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
        const mã = sang.split("\n").filter(d => !d.trim().startsWith("//")).join("\n");
        if (!mã.includes("@2:12 ") || !mã.includes(" @2:13 ") || /\bcho |đến|thoát/.test(mã)) return `${m}: chưa đổi vòng đếm`;
      }
      return true;
    });
  }
}

console.log("25. Làm tròn: làm_tròn (@2:14, kiểu sách), làm_tròn_lên (@155), làm_tròn_xuống (@156); tầng 3: chép_dấu (@166)");
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b14 = mã => biênDịch(mã, vi).byte, hợp14 = mã => biênDịch(mã, vi).hợpNgữ.split("\n").map(d => d.trim());
  const ra14 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b14(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  const sách = v => (v < 0 || Object.is(v, -0) ? -1 : 1) * Math.round(Math.abs(v));   // Math.round(a) với a >= 0 là a + 0.5 rồi bỏ phần lẻ, tính đúng
  const bàiThực = "hàm r(x: số_thực): số_thực { trả_về làm_tròn(x) }\nhàm l(x: số_thực): số_thực { trả_về làm_tròn_lên(x) }\nhàm x(x: số_thực): số_thực { trả_về làm_tròn_xuống(x) }";
  thử("làm_tròn kiểu sách: từ 0.5 trở lên thì ra xa số 0, giữ dấu; làm_tròn_lên, làm_tròn_xuống đúng từng bit như Math.ceil, Math.floor", () => {
    const m = G.chạy(b14(bàiThực));
    const đủ = [0, -0, 0.5, -0.5, 1.5, -1.5, 2.5, -2.5, 2.4, -2.6, 0.49999999999999994, -0.49999999999999994, 2.4999999999999996,
      4503599627370495.5, -4503599627370495.5, 4503599627370496, 9007199254740993, 1e300, -1e-300, 5e-324, Infinity, -Infinity, NaN];
    let h = 7; const ngẫu = () => (h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296;
    for (let k = 0; k < 4000; k++) đủ.push((ngẫu() - 0.5) * 2 ** (ngẫu() * 60), Math.round(ngẫu() * 400 - 200) / 2, Math.round(ngẫu() * 4000 - 2000) / 8);
    for (const v of đủ) if (!Object.is(m.r(v), sách(v)) || !Object.is(m.l(v), Math.ceil(v)) || !Object.is(m.x(v), Math.floor(v))) return `x = ${v}`;
    return bằng([m.r(2.5), m.r(-2.5), m.r(2.4999999999999996), m.r(0.5)], [3, -3, 2, 1]);
  });
  thử("số nguyên đưa vào thì giữ nguyên và vẫn là số nguyên (không sinh lệnh nào); số thực ra số thực, gán vào biến số nguyên thì báo", () =>
    bằng(ra14("hàm f(k) { biến n = làm_tròn(k) + làm_tròn_lên(k) * 10 + làm_tròn_xuống(k) * 100\ntrả_về n }", "f", 7).kq, 777)
    && bằng(ra14("hàm f(k) { trả_về làm_tròn(k) }", "f", -2147483648).kq, -2147483648)
    && bằng(hợp14("hàm f(k) { trả_về làm_tròn_lên(làm_tròn(k)) }"), ["hàm f 1", "lấy 0", "trả_về", "hết"])
    && bằng(ra14("hàm f(): số_thực { biến x = 0.0\nx = làm_tròn(7)\ntrả_về x + làm_tròn(2.5) }", "f").kq, 10)
    && phảiLỗi(() => b14("hàm f() { biến n = 0\nn = làm_tròn(2.5) }"), `Dòng 2: biến "n" là số nguyên, không gán số thực được`)
    && bằng(ra14("hàm f() { trả_về phần_nguyên(làm_tròn(-2.5)) + phần_nguyên(làm_tròn_lên(2.1)) * 10 }", "f").kq, 27));
  thử("đối được tính đúng một lần (làm_tròn cất vào chỗ tạm), lồng nhau, trong phép tính, trong in", () => {
    const bài = "hàm p(x: số_thực): số_thực { in(\"p\")\ntrả_về x }\nhàm f(): số_thực { trả_về làm_tròn(p(2.5)) + làm_tròn(làm_tròn_xuống(-0.5) - 0.5) * 10 }\nhàm g() { in(làm_tròn(3.45 * 10) / 10, \" \", làm_tròn_lên(0.1)) }";
    return bằng(ra14(bài, "f"), { kq: -17, chữ: "p\n" }) && bằng(ra14(bài, "g").chữ, "3.5 1.0\n");
  });
  thử("tầng 3: làm_tròn sinh lệnh có sẵn (giá trị tuyệt đối, làm tròn xuống, so với 0.5, chép dấu); hai lệnh làm tròn dùng thẳng", () =>
    bằng(hợp14("hàm f(x: số_thực): số_thực { trả_về làm_tròn(x) }"), ["hàm f 1", "tham_số_thực 0", "kết_quả_thực", "biến_thực 3", "lấy 0", "gán 1", "lấy 1",
      "giá_trị_tuyệt_đối_thực", "gán_giữ 2", "làm_tròn_xuống", "gán_giữ 3", "lấy 2", "lấy 3", "trừ_thực", "nạp_thực 0.5", "lớn_hơn_bằng_thực", "đổi_thực",
      "cộng_thực", "lấy 1", "chép_dấu", "trả_về", "hết"])
    && bằng(hợp14("hàm f(x: số_thực): số_thực { trả_về làm_tròn_lên(x) + làm_tròn_xuống(x) }").slice(3, 8), ["lấy 0", "làm_tròn_lên", "lấy 0", "làm_tròn_xuống", "cộng_thực"])
    && bằng(hex(b14("hàm f(x: số_thực): số_thực { trả_về làm_tròn_lên(x) }")).split(" ").slice(-5).join(" "), "20 00 9B 0F 0B")
    && Object.is(G.chạy(ghép("hàm f 0\nkết_quả_thực\nnạp_thực 3.5\nnạp_thực -0.0\nchép_dấu\nhết", vi)).f(), -3.5)
    && Object.is(G.chạy(ghép("hàm f 0\nkết_quả_thực\nnạp_thực -3.5\nnạp_thực 1.0\nchép_dấu\nlàm_tròn_lên\nhết", vi)).f(), 4));
  thử("lỗi: số đối, đứng một mình, dùng làm tên, thiếu ngoặc; làm_tròn ở tầng 3 thì báo chỉ dùng trong câu", () =>
    phảiLỗi(() => b14("hàm f() { trả_về làm_tròn(1.5, 2) }"), `Dòng 1: "làm_tròn" nhận đúng một đối`)
    && phảiLỗi(() => b14("hàm f() { trả_về làm_tròn_lên(1.5, 2) }"), `Dòng 1: "làm_tròn_lên" nhận đúng một đối`)
    && phảiLỗi(() => b14("hàm f() { trả_về làm_tròn() }"), `Dòng 1: cần số, tên hoặc "(", gặp ")"`)
    && phảiLỗi(() => b14("hàm f() { làm_tròn_xuống(1.5) }"), `Dòng 1: "làm_tròn_xuống" cho ra một số, cần cất vào đâu đó, ví dụ: biến y = làm_tròn_xuống(x)`)
    && phảiLỗi(() => b14("hàm f() { biến làm_tròn = 1 }"), `cần một tên, gặp "làm_tròn"`)
    && phảiLỗi(() => b14("hàm f() { trả_về làm_tròn_lên }"), `cần "(", gặp "}"`)
    && phảiLỗi(() => b14("hàm f(): số_nguyên { trả_về làm_tròn(2.5) }"), `hàm "f" trả về số nguyên, còn giá trị này là số thực`)
    && phảiLỗi(() => ghép("hàm f 0\nlàm_tròn\nhết", vi), `Dòng 2: "làm_tròn" chỉ dùng trong câu (tầng 1), không phải lệnh tầng 3`));
  thử("câu tiếng Anh viết @2:14, @155, @156 ra cùng byte với bản vi; đọc ngược bằng gói en hiện @166", () => {
    const en = nạpGói("en"), w = (l, m) => G.từCủa(en, l, m);
    const b = b14(bàiThực);
    return giống(biênDịch(bàiThực.replace(/làm_tròn_lên/g, "@155").replace(/làm_tròn_xuống/g, "@156").replace(/làm_tròn/g, "@2:14")
      .replace(/hàm/g, w(0, 1)).replace(/số_thực/g, "@2:5").replace(/trả_về/g, w(1, 15)), en).byte, b)
      && đọcNgược(b, en).includes("@166") && !đọcNgược(b, en).includes("@2:14");
  });
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/lam-tron.vi.cau"), "utf8");
  thử("bài mẫu làm tròn: bảng so sánh ba cách, điểm trung bình đến hàng phần mười, số xe cần", () =>
    bằng(ra14(mẫu, "chính"), { kq: 3, chữ: "2.5: làm tròn 3.0, lên 3.0, xuống 2.0\n-2.5: làm tròn -3.0, lên -2.0, xuống -3.0\n2.4: làm tròn 2.0, lên 3.0, xuống 2.0\n" +
      "-1.5: làm tròn -2.0, lên -1.0, xuống -2.0\n3.7: làm tròn 4.0, lên 4.0, xuống 3.0\n-3.7: làm tròn -4.0, lên -3.0, xuống -4.0\n" +
      "Điểm trung bình (7, 8, 9.5): 8.2\n45 học sinh, xe 16 chỗ: cần 3 xe\n" })
    && [[45, 16, 3], [48, 16, 3], [49, 16, 4], [0, 5, 0], [1, 40, 1]].every(([n, c, k]) => ra14(mẫu, "sốXe", n, c).kq === k)
    && bằng(ra14(mẫu, "làmTrònĐến", 3.14159, 3).kq, 3.142) && bằng(ra14(mẫu, "làmTrònĐến", -2.5, 0).kq, -3)
    && bằng(node("chay.js", "vi-du/lam-tron.vi.cau", "sốXe", "100", "30").trim().split("\n").pop(), "sốXe(100, 30) = 4"));
  thử("đọc ngược bài mẫu làm tròn qua 13 gói và @ rồi ghép lại ra đúng byte", () => {
    const b = b14(mẫu);
    return [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(b, gg), gg), b) || (() => { throw new Error(g); })(); });
  });
  thử("bài cũ: byte y như trước (mọi bài mẫu trước bước 14)", () => {
    const băm = f => crypto.createHash("sha1").update(b14(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"))).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "mang.vi.cau", "truyen-mang.vi.cau", "logic.vi.cau", "ham-toan.vi.cau", "nhap.vi.cau", "vecto.vi.cau", "vong-dem.vi.cau", "so-thuc.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "b48807438efcd558b954b8abe0f469d78f693e0e", "90e333274b4b87c528bd335d4561b87ff55ba014", "4dbe9c1fe54d1c85657c1b45a2a8a4fb6fccdac5",
       "588c91ed7c275878c05e8d8c185acb06baec4fb9", "2f4963ed7bed55a22d14035e83976acb913c2e5e", "29c300734b605eca03906b1dc0f705b926a3dfa7", "480b4725ae2f047fa6995347d5b895e773c2ad1a",
       "1908ca3352d5a7d5d05367c36cd6167021e215b5"]); });
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    thử("trang chạy thử: bài mẫu làm tròn đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ; ba từ làm tròn đều được đổi", () => {
      const { G: GT, C, đổiTiếng } = trangThử(html);
      const mẫuT = html.match(/tên: "Làm tròn: làm_tròn, làm_tròn_lên, làm_tròn_xuống"[^`]*`([^`]*)`/)[1];
      if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/lam-tron.vi.cau";
      let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
        let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
        if (về !== mẫuT || a !== b) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
        const mã = sang.split("\n").filter(d => !d.trim().startsWith("//")).join("\n");
        if (!mã.includes("@2:14(") || !mã.includes("@155(") || !mã.includes("@156(") || /làm_tròn/.test(mã)) return `${m}: chưa đổi từ làm tròn`;
      }
      return true;
    });
  }
}

console.log("26. Lũy thừa: lũy_thừa(a, n) (@2:15); nếu dùng như giá trị cho ra số thực, tầng 3: nếu_thực (@4.124)");
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b15 = mã => biênDịch(mã, vi).byte, hợp15 = mã => biênDịch(mã, vi).hợpNgữ.split("\n").map(d => d.trim());
  const ra15 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b15(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  // Mẫu số nguyên: n >= 0 là a^n quay vòng 32 bit (tính bằng BigInt); n < 0 là (1/a)^|n| bỏ phần lẻ, a = 0 thì chia cho 0
  const mũMod = (a, n) => { let b = BigInt(a), e = BigInt(n), kq = 1n; while (e > 0n) { if (e & 1n) kq = kq * b % 2n ** 32n; b = b * b % 2n ** 32n; e >>= 1n; } return kq; };
  const mũNguyên = (a, n) => n >= 0 ? Number(BigInt.asIntN(32, mũMod(a, n)))
    : a === 0 ? "chia cho 0" : a === 1 ? 1 : a === -1 ? (n % 2 ? -1 : 1) : 0;
  // Mẫu số thực: bình phương liên tiếp đúng thứ tự phép nhân như mã dịch ra; số mũ âm thì 1 / kết quả
  const mũThực = (b, n) => { let kq = 1, e = Math.abs(n); while (e) { if (e % 2) kq *= b; b *= b; e = Math.trunc(e / 2); } return n < 0 ? 1 / kq : kq; };
  const bàiNguyên = "hàm f(a, n) { trả_về lũy_thừa(a, n) }", bàiThực = "hàm g(a: số_thực, n): số_thực { trả_về lũy_thừa(a, n) }";
  thử("lũy_thừa số nguyên: khớp mẫu BigInt quay vòng 32 bit, kể cả số mũ âm, số mũ cực lớn và cực nhỏ; cơ số 0 mũ âm thì báo chia cho 0", () => {
    const đủ = [[2, 10], [-2, 3], [2, 31], [2, 32], [2, 33], [3, 0], [0, 0], [0, 5], [1, -7], [-1, -7], [-1, -8], [2, -1], [-5, -3], [0, -1],
      [7, 2147483647], [7, -2147483648], [-1, -2147483648], [-1, 2147483647], [3, 1000000007], [-2147483648, 2], [-2147483648, 1], [65536, 2]];
    let h = 11; const ngẫu = () => (h = (Math.imul(h, 1103515245) + 12345) >>> 0);
    for (let k = 0; k < 3000; k++) đủ.push([(ngẫu() % 41) - 20, (ngẫu() % 81) - 20], [ngẫu() | 0, (ngẫu() % 70) - 5]);
    for (const [a, n] of đủ) { const r = ra15(bàiNguyên, "f", a, n), m = mũNguyên(a, n); if ((r.lỗi ?? r.kq) !== m) return `${a} mũ ${n}: ra ${r.lỗi ?? r.kq}, mong ${m}`; }
    return bằng(ra15(bàiNguyên, "f", 2, 10).kq, 1024) && bằng(ra15(bàiNguyên, "f", 2, 31).kq, -2147483648);
  });
  thử("lũy_thừa số thực: đúng từng bit như mẫu bình phương liên tiếp, lũy thừa của 2 đúng tuyệt đối (2^-1023 đến 2^1023), sát Math.pow; 0 mũ 0 = 1, NaN mũ 0 = 1; a^|n| tràn thành vô cùng thì 1/a^|n| ra 0", () => {
    const m = G.chạy(b15(bàiThực));
    const đủ = [[2, 10], [2, -3], [10, -3], [1.1, 10], [0, 0], [NaN, 0], [Infinity, 0], [0, -1], [-0, -1], [-2.5, 3], [0.5, 1074], [2, 1024], [2, -1075], [-1, 2147483647], [1.0000001, -2147483648]];
    let h = 5; const ngẫu = () => (h = (Math.imul(h, 1103515245) + 12345) >>> 0) / 4294967296;
    for (let k = 0; k < 3000; k++) đủ.push([(ngẫu() - 0.5) * 8, Math.floor(ngẫu() * 60) - 30]);
    for (const [a, n] of đủ) if (!Object.is(m.g(a, n), mũThực(a, n))) return `${a} mũ ${n}: ra ${m.g(a, n)}, mong ${mũThực(a, n)}`;
    for (let n = -1023; n <= 1023; n++) if (m.g(2, n) !== 2 ** n) return `2 mũ ${n}`;
    if (m.g(2, -1024) !== 0 || m.g(2, 1024) !== Infinity) return "2 mũ ±1024";
    for (const [a, n] of đủ) { const p = Math.pow(a, n); if (Math.abs(n) <= 64 && Number.isFinite(p) && p !== 0 && Math.abs(m.g(a, n) - p) > Math.abs(p) * 1e-12) return `xa Math.pow: ${a} mũ ${n}`; }
    return bằng([m.g(2, 10), m.g(2, -3), m.g(10, -3), m.g(0, 0), m.g(NaN, 0), m.g(0, -1)], [1024, 0.125, 0.001, 1, 1, Infinity]);
  });
  thử("cơ số tính trước, số mũ sau, mỗi cái đúng một lần; lồng nhau, trong phép tính, trong in; cơ số nguyên với số mũ là biểu thức", () => {
    const bài = "hàm p(x) { in(\"p\", x)\ntrả_về x }\nhàm q(x: số_thực): số_thực { in(\"q\")\ntrả_về x }\n" +
      "hàm f() { trả_về lũy_thừa(p(2), p(5)) }\nhàm g(): số_thực { trả_về lũy_thừa(q(1.5), p(2)) * 4 }\nhàm h() { in(lũy_thừa(lũy_thừa(2, 3), 2), \" \", lũy_thừa(2.0, 1 + 1), \" \", lũy_thừa(3, 2) - 1) }";
    return bằng(ra15(bài, "f"), { kq: 32, chữ: "p2\np5\n" }) && bằng(ra15(bài, "g"), { kq: 9, chữ: "q\np2\n" }) && bằng(ra15(bài, "h").chữ, "64 4.0 8\n");
  });
  thử("nếu dùng như giá trị: một nhánh số thực thì cả biểu thức là số thực, nhánh số nguyên được đổi; hai nhánh số nguyên thì vẫn như cũ", () => {
    const bài = "hàm c(x: số_thực, k): số_thực { trả_về nếu (k > 0) { x } không_thì { k } }\nhàm d(k) { trả_về nếu (k > 0) { 1 } không_thì { 2 } }\n" +
      "hàm e(k): số_thực { trả_về 10 * nếu (k == 1) { 0.5 } không_thì { nếu (k == 2) { 2 } không_thì { 1.5 } } }";
    const m = G.chạy(b15(bài));
    return bằng([m.c(-2.5, 3), m.c(-2.5, -7), m.d(1), m.d(0), m.e(1), m.e(2), m.e(3)], [-2.5, -7, 1, 2, 5, 20, 15])
      && bằng(hợp15("hàm c(x: số_thực, k): số_thực { trả_về nếu (k > 0) { x } không_thì { k } }"),
        ["hàm c 2", "tham_số_thực 0", "kết_quả_thực", "lấy 1", "nạp 0", "lớn_hơn", "nếu_thực", "lấy 0", "không_thì", "lấy 1", "đổi_thực", "hết", "trả_về", "hết"])
      && bằng(hex(b15("hàm d(k) { trả_về nếu (k > 0) { 1 } không_thì { 2 } }")).includes("04 7F"), true)
      && bằng(hex(b15("hàm c(x: số_thực, k): số_thực { trả_về nếu (k > 0) { x } không_thì { k } }")).includes("04 7C"), true)
      && Object.is(G.chạy(ghép("hàm f 1\nkết_quả_thực\nlấy 0\nnếu_thực\nnạp_thực -2.5\nkhông_thì\nnạp_thực 4.0\nhết\nhết", vi)).f(1), -2.5)
      && phảiLỗi(() => b15("hàm f(k) { biến n = 0\nn = nếu (k > 0) { 1.5 } không_thì { 2 }\ntrả_về n }"), `Dòng 2: biến "n" là số nguyên, không gán số thực được`)
      && phảiLỗi(() => b15("hàm f(k): số_nguyên { trả_về nếu (k > 0) { 1.5 } không_thì { 2 } }"), `hàm "f" trả về số nguyên, còn giá trị này là số thực`);
  });
  thử("tầng 3: lũy_thừa sinh lệnh có sẵn (khối, lặp, dư, chia, nhân); không thêm lệnh máy mới", () => {
    const h = hợp15(bàiNguyên);
    return bằng(h.slice(0, 15), ["hàm f 2", "biến 3", "lấy 0", "gán 2", "lấy 1", "gán 3", "lấy 3", "nạp 0", "nhỏ_hơn", "nếu_làm", "nạp 1", "lấy 2", "chia", "gán 2", "hết"])
      && h.includes("khối") && h.includes("lặp") && h.includes("dư") && !h.some(d => d.startsWith("lũy_thừa"))
      && hợp15(bàiThực).includes("nếu_thực") && hợp15(bàiThực).includes("chia_thực");
  });
  thử("lỗi: số đối, số mũ là số thực, đứng một mình, dùng làm tên; lũy_thừa ở tầng 3 thì báo chỉ dùng trong câu", () =>
    phảiLỗi(() => b15("hàm f() { trả_về lũy_thừa(2) }"), `Dòng 1: "lũy_thừa" nhận đúng hai đối: lũy_thừa(cơ số, số mũ), ví dụ lũy_thừa(2, 10)`)
    && phảiLỗi(() => b15("hàm f() { trả_về lũy_thừa(2, 3, 4) }"), `Dòng 1: "lũy_thừa" nhận đúng hai đối: lũy_thừa(cơ số, số mũ), ví dụ lũy_thừa(2, 10)`)
    && phảiLỗi(() => b15("hàm f(): số_thực { trả_về lũy_thừa(2.0, 0.5) }"), `Dòng 1: số mũ của lũy_thừa phải là số nguyên (căn bậc hai thì dùng căn_bậc_hai)`)
    && phảiLỗi(() => b15("hàm f(x: số_thực): số_thực { trả_về lũy_thừa(2.0, x) }"), `số mũ của lũy_thừa phải là số nguyên`)
    && phảiLỗi(() => b15("hàm f() { lũy_thừa(2, 3) }"), `Dòng 1: "lũy_thừa" cho ra một số, cần cất vào đâu đó, ví dụ: biến y = lũy_thừa(a, n)`)
    && phảiLỗi(() => b15("hàm f() { biến lũy_thừa = 1 }"), `cần một tên, gặp "lũy_thừa"`)
    && phảiLỗi(() => b15("hàm f(): số_nguyên { trả_về lũy_thừa(2.0, 3) }"), `hàm "f" trả về số nguyên, còn giá trị này là số thực`)
    && phảiLỗi(() => ghép("hàm f 0\nnạp 2\nnạp 3\nlũy_thừa\nhết", vi), `Dòng 4: "lũy_thừa" chỉ dùng trong câu (tầng 1), không phải lệnh tầng 3`));
  thử("câu tiếng Anh viết @2:15 ra cùng byte với bản vi; đọc ngược bằng gói en hiện @4.124", () => {
    const en = nạpGói("en"), w = (l, m) => G.từCủa(en, l, m);
    const bài = bàiThực + "\nhàm c(x: số_thực, k): số_thực { trả_về nếu (k > 0) { x } không_thì { k } }", b = b15(bài);
    return giống(biênDịch(bài.replace(/lũy_thừa/g, "@2:15").replace(/hàm/g, w(0, 1)).replace(/số_thực/g, "@2:5").replace(/trả_về/g, w(1, 15))
      .replace(/không_thì/g, w(1, 5)).replace(/nếu/g, w(1, [4, 127])), en).byte, b)
      && đọcNgược(b, en).includes("@4.124") && !đọcNgược(b, en).includes("@2:15");
  });
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/luy-thua.vi.cau"), "utf8");
  thử("bài mẫu lũy thừa: bảng 2 mũ k, số mũ âm, lãi kép, giá thành viên", () =>
    bằng(ra15(mẫu, "chính"), { kq: 81, chữ: [...Array(11)].map((_, k) => `2 mũ ${k} = ${2 ** k}\n`).join("") + "(-2) mũ 3 = -8\n2 mũ 31 = -2147483648 (số nguyên 32 bit quay vòng)\n" +
      "10.0 mũ -2 = 0.01, 10 mũ -2 = 0\nGửi 10000000 đồng, lãi 6% một năm, sau 5 năm có 13382256.0 đồng\nGiá 250000 đồng, thành viên trả 225000.0, khách thường trả 250000.0\n" })
    && bằng(ra15(mẫu, "tiềnSau", 1000000, 0.08, 3).kq, 1259712) && bằng(ra15(mẫu, "tiềnSau", 1000, 0, 10).kq, 1000)
    && bằng(node("chay.js", "vi-du/luy-thua.vi.cau", "tiềnSau", "1000000", "0.08", "3").trim().split("\n").pop(), "tiềnSau(1000000.0, 0.08, 3) = 1259712.0"));
  thử("đọc ngược bài mẫu lũy thừa qua 13 gói và @ rồi ghép lại ra đúng byte", () => {
    const b = b15(mẫu);
    return [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(b, gg), gg), b) || (() => { throw new Error(g); })(); });
  });
  thử("bài cũ: byte y như trước (mọi bài mẫu trước bước 15)", () => {
    const băm = f => crypto.createHash("sha1").update(b15(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"))).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "mang.vi.cau", "truyen-mang.vi.cau", "logic.vi.cau", "ham-toan.vi.cau", "nhap.vi.cau", "vecto.vi.cau", "vong-dem.vi.cau", "so-thuc.vi.cau", "lam-tron.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "b48807438efcd558b954b8abe0f469d78f693e0e", "90e333274b4b87c528bd335d4561b87ff55ba014", "4dbe9c1fe54d1c85657c1b45a2a8a4fb6fccdac5",
       "588c91ed7c275878c05e8d8c185acb06baec4fb9", "2f4963ed7bed55a22d14035e83976acb913c2e5e", "29c300734b605eca03906b1dc0f705b926a3dfa7", "480b4725ae2f047fa6995347d5b895e773c2ad1a",
       "1908ca3352d5a7d5d05367c36cd6167021e215b5", "f833c6161280723662660e1b50c45d3cbeedd76d"]); });
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    thử("trang chạy thử: bài mẫu lũy thừa đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ; lũy_thừa được đổi", () => {
      const { G: GT, C, đổiTiếng } = trangThử(html);
      const mẫuT = html.match(/tên: "Lũy thừa, nếu ra số thực"[^`]*`([^`]*)`/)[1];
      if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/luy-thua.vi.cau";
      let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
        let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
        if (về !== mẫuT || a !== b) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
        const mã = sang.split("\n").filter(d => !d.trim().startsWith("//")).join("\n");
        if (!mã.includes("@2:15(") || /lũy_thừa/.test(mã)) return `${m}: chưa đổi lũy_thừa`;
      }
      return true;
    });
  }
}

console.log("27. Hằng: hằng N = 10 (@2:16), dùng ở mọi chỗ viết số được, kể cả số phần tử mảng; mã máy y như viết số thẳng");
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b16 = mã => biênDịch(mã, vi).byte, hợp16 = mã => biênDịch(mã, vi).hợpNgữ;
  const ra16 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b16(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  // Thay tên hằng bằng chữ số của nó (số âm thì trong ngoặc) rồi bỏ dòng khai hằng: phải ra đúng byte như bài có hằng
  const thayChữ = (mã, ds) => ds.reduce((s, [t, v]) => s.replace(new RegExp(`(?<![\\p{L}\\p{N}_])${t}(?![\\p{L}\\p{N}_])`, "gu"), v.startsWith("-") ? `(${v})` : v),
    mã.replace(/^hằng[^\n]*\n/gm, ""));
  const bàiHằng = "hằng N = 5\nhằng PI = 3.141592653589793\nhằng ÂM = -7\nhằng KHÔNG_ÂM = -0.0\nmảng a[N]\nmảng b[N]: số_thực\n" +
    "hàm f() { cho i = 0 đến N - 1 { a[i] = i * i; b[i] = PI * i }\nin(N, \" \", PI, \" \", ÂM, \" \", -ÂM, \" \", độ_dài(a), \" \", KHÔNG_ÂM)\ntrả_về a[N - 1] + ÂM }\n" +
    "hàm g(r: số_thực): số_thực { trả_về PI * r * r + nếu (r > N) { ÂM } không_thì { KHÔNG_ÂM } }\nhàm h(x) { trả_về lũy_thừa(x, N) + giá_trị_tuyệt_đối(ÂM) }";
  thử("bài có hằng ra đúng byte như bài thay tên hằng bằng số viết thẳng (số nguyên, số thực, số âm, -0.0, trong mảng, trong vòng)", () =>
    giống(b16(bàiHằng), b16(thayChữ(bàiHằng, [["N", "5"], ["PI", "3.141592653589793"], ["ÂM", "-7"], ["KHÔNG_ÂM", "-0.0"]])))
    && !hợp16(bàiHằng).includes("N") && hợp16(bàiHằng).includes("nạp_thực 3.141592653589793"));
  thử("chạy: hằng số nguyên, số thực, số âm, -ÂM, độ_dài mảng khai bằng hằng; hằng số nguyên vào chỗ số thực thì thành số thực", () =>
    bằng(ra16(bàiHằng, "f"), { kq: 9, chữ: "5 3.141592653589793 -7 7 5 -0.0\n" }) && Object.is(ra16(bàiHằng, "g", 1).kq, Math.PI)
    && bằng(ra16(bàiHằng, "g", 6).kq, Math.PI * 36 - 7) && bằng(ra16(bàiHằng, "h", 2).kq, 39)
    && bằng(ra16("hằng N = 3\nhàm f(): số_thực { trả_về N }", "f").kq, 3) && bằng(ra16("hằng N = 7\nhàm f(): số_thực { biến x = 0.0\nx = N / 2\ntrả_về x }", "f").kq, 3));
  thử("hằng khai ở đâu cũng được (trước, sau hàm, trước, sau mảng dùng nó); mọi hàm dùng chung; không hằng thì byte như cũ", () =>
    giống(b16("hàm f() { trả_về a[0] + K }\nmảng a[K]\nhằng K = 4"), b16("hằng K = 4\nmảng a[K]\nhàm f() { trả_về a[0] + K }"))
    && giống(b16("hằng K = 4\nmảng a[K]\nhàm f() { trả_về a[0] + K }"), b16("mảng a[4]\nhàm f() { trả_về a[0] + 4 }"))
    && bằng(ra16("hằng K = 4\nmảng a[K]\nhàm f() { a[K - 1] = 2\ntrả_về g() }\nhàm g() { trả_về a[3] * K }", "f").kq, 8)
    && bằng(ra16("hằng K = 4\nmảng a[K]\nhàm f() { a[K] = 2 }", "f").lỗi.includes("ngoài mảng") || ra16("hằng K = 4\nmảng a[K]\nhàm f() { a[K] = 2 }", "f").lỗi, true));
  thử("số lớn nhất, nhỏ nhất của số nguyên 32 bit; số thực rất lớn, rất nhỏ; dấu ; sau khai báo", () =>
    bằng(ra16("hằng LỚN = 2147483647\nhằng NHỎ = -2147483648;\nhàm f() { trả_về LỚN + NHỎ }", "f").kq, -1)
    && bằng(ra16("hằng LỚN = 2147483647\nhàm f() { trả_về LỚN + 1 }", "f").kq, -2147483648)
    && bằng(ra16("hằng X = 123456789012345680000.0\nhằng Y = 0.000000000001\nhàm f(): số_thực { trả_về X * Y }", "f").kq, 123456789012345680000 * 1e-12));
  thử("lỗi: khai trùng, trùng tên hàm, mảng, tham số, biến, biến đếm; gán lại; dùng như mảng; giá trị không phải số; vượt 32 bit", () =>
    phảiLỗi(() => b16("hằng N = 1\nhằng N = 2\nhàm f() { trả_về N }"), `Dòng 2: hằng "N" đã khai báo rồi`)
    && phảiLỗi(() => b16("hằng f = 1\nhàm f() { trả_về 1 }"), `Dòng 1: "f" vừa là tên hàm vừa là tên hằng`)
    && phảiLỗi(() => b16("hằng a = 1\nmảng a[3]\nhàm f() { trả_về 1 }"), `Dòng 2: "a" vừa là tên hằng vừa là tên mảng`)
    && phảiLỗi(() => b16("hằng N = 1\nhàm f(N) { trả_về N }"), `Hàm "f": tham số "N" trùng tên một hằng`)
    && phảiLỗi(() => b16("hằng N = 1\nhàm f() { biến N = 2\ntrả_về N }"), `Dòng 2: biến "N" trùng tên một hằng`)
    && phảiLỗi(() => b16("hằng N = 1\nhàm f() { cho N = 1 đến 3 { }\ntrả_về 0 }"), `Dòng 2: biến đếm "N" trùng tên một hằng`)
    && phảiLỗi(() => b16("hằng N = 1\nhàm f() { N = 2\ntrả_về N }"), `Dòng 2: "N" là hằng, không gán lại được (cần đổi giá trị thì dùng biến)`)
    && phảiLỗi(() => b16("hằng N = 1\nhàm f() { N[0] = 2 }"), `Dòng 2: "N" là hằng, không phải mảng`)
    && phảiLỗi(() => b16("hằng N = 1\nhàm f() { trả_về N[0] }"), `Dòng 2: "N" là hằng, không phải mảng`)
    && phảiLỗi(() => b16("hằng N = 1\nhàm f() { trả_về độ_dài(N) }"), `Dòng 2: "N" là hằng, không phải mảng (độ_dài chỉ dùng cho mảng hay chuỗi)`)
    && phảiLỗi(() => b16("hằng N = M\nhàm f() { trả_về N }"), `Dòng 1: hằng "N" cần giá trị là một số viết sẵn, ví dụ hằng N = 10 hay hằng N = 2.5`)
    && phảiLỗi(() => b16("hằng N = 2 + 3\nhàm f() { trả_về N }"), `Dòng 1: phải bắt đầu bằng từ khai báo hàm (hoặc mảng, hằng), gặp "+"`)
    && phảiLỗi(() => b16("hằng N\nhàm f() { trả_về N }"), `cần "="`)
    && phảiLỗi(() => b16("hằng N = 2147483648\nhàm f() { trả_về N }"), `Dòng 1: hằng "N" = 2147483648 vượt quá số nguyên 32 bit (từ -2147483648 đến 2147483647)`)
    && phảiLỗi(() => b16("hằng N = 2.5\nmảng a[N]\nhàm f() { trả_về 1 }"), `Dòng 2: hằng "N" là số thực; số phần tử của mảng "a" phải là số nguyên`)
    && phảiLỗi(() => b16("mảng a[M]\nhàm f() { trả_về 1 }"), `Dòng 1: mảng "a" cần số phần tử là một số nguyên viết sẵn hay một hằng; chưa có hằng "M"`)
    && phảiLỗi(() => b16("hằng N = 0\nmảng a[N]\nhàm f() { trả_về 1 }"), `mảng "a" cần ít nhất 1 phần tử`)
    && phảiLỗi(() => b16("hằng N = 2.5\nhàm f(): số_nguyên { trả_về N }"), `hàm "f" trả về số nguyên, còn giá trị này là số thực`)
    && phảiLỗi(() => b16("hàm f() { hằng N = 2\ntrả_về N }"), `Dòng 1: hằng khai báo ở ngoài hàm (mọi hàm dùng chung), không khai trong hàm`)
    && phảiLỗi(() => b16("hàm f() { trả_về hằng }"), `Dòng 1: "hằng" khai báo hằng ở ngoài hàm, không dùng làm giá trị được`)
    && phảiLỗi(() => b16("hằng hằng = 1\nhàm f() { trả_về 1 }"), `cần một tên, gặp "hằng"`));
  thử("câu tiếng Anh viết @2:16 ra cùng byte với bản vi; chay.js nhận bài mở đầu bằng hằng (vi và @2:16)", () => {
    const en = nạpGói("en"), w = (l, m) => G.từCủa(en, l, m);
    const bài = "hằng N = 3\nhàm f() { trả_về N * 2 }";
    return giống(biênDịch(bài.replace("hằng", "@2:16").replace("hàm", w(0, 1)).replace("trả_về", w(1, 15)), en).byte, b16(bài))
      && bằng(node("chay.js", "vi-du/hang.vi.cau", "chính").trim().split("\n").pop(), "chính() = 4");
  });
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/hang.vi.cau"), "utf8");
  thử("bài mẫu hằng: số học sinh, điểm đạt, diện tích hình tròn; ra đúng byte như bài viết số thẳng", () =>
    bằng(ra16(mẫu, "chính"), { kq: 4, chữ: "Lớp có 6 học sinh, 4 em đạt (từ 5.0 điểm)\nDiện tích hình tròn bán kính 2: 12.566370614359172\n" })
    && bằng(ra16(mẫu, "diệnTíchTròn", 1).kq, Math.PI)
    && giống(b16(mẫu), b16(thayChữ(mẫu, [["SỐ_HỌC_SINH", "6"], ["ĐIỂM_ĐẠT", "5.0"], ["PI", "3.141592653589793"]]))));
  thử("đọc ngược bài mẫu hằng qua 13 gói và @ rồi ghép lại ra đúng byte", () => {
    const b = b16(mẫu);
    return [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(b, gg), gg), b) || (() => { throw new Error(g); })(); });
  });
  thử("bài cũ: byte y như trước (mọi bài mẫu trước bước 16)", () => {
    const băm = f => crypto.createHash("sha1").update(b16(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"))).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "mang.vi.cau", "truyen-mang.vi.cau", "logic.vi.cau", "ham-toan.vi.cau", "nhap.vi.cau", "vecto.vi.cau", "vong-dem.vi.cau", "so-thuc.vi.cau", "lam-tron.vi.cau", "luy-thua.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "b48807438efcd558b954b8abe0f469d78f693e0e", "90e333274b4b87c528bd335d4561b87ff55ba014", "4dbe9c1fe54d1c85657c1b45a2a8a4fb6fccdac5",
       "588c91ed7c275878c05e8d8c185acb06baec4fb9", "2f4963ed7bed55a22d14035e83976acb913c2e5e", "29c300734b605eca03906b1dc0f705b926a3dfa7", "480b4725ae2f047fa6995347d5b895e773c2ad1a",
       "1908ca3352d5a7d5d05367c36cd6167021e215b5", "f833c6161280723662660e1b50c45d3cbeedd76d", "eb0c351337c2f805a2145f40831ce1b33084fc0d"]); });
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    thử("trang chạy thử: bài mẫu hằng đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ; hằng được đổi, tên hằng giữ nguyên", () => {
      const { G: GT, C, đổiTiếng } = trangThử(html);
      const mẫuT = html.match(/tên: "Hằng: hằng SỐ_HỌC_SINH = 6"[^`]*`([^`]*)`/)[1];
      if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/hang.vi.cau";
      let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
        let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
        if (về !== mẫuT || a !== b) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
        const mã = sang.split("\n").filter(d => !d.trim().startsWith("//")).join("\n");
        if (!mã.includes("@2:16 SỐ_HỌC_SINH = 6") || /hằng/.test(mã)) return `${m}: chưa đổi hằng`;
      }
      return true;
    });
  }
}

console.log("28. Mảng khai trong hàm: mỗi lần gọi hàm một mảng riêng (cả khi gọi đệ quy), ban đầu toàn 0; tầng 3: báo_hết_chỗ_mảng @3:10");
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b17 = mã => biênDịch(mã, vi).byte, hợp17 = mã => biênDịch(mã, vi).hợpNgữ;
  const ra17 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b17(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  thử("gọi đệ quy: lần gọi bên trong không ghi đè mảng của lần gọi bên ngoài (sâu 1000 lần)", () => {
    const bài = "hàm s(k) { mảng b[3]\nb[0] = k\nnếu (k > 0) { b[1] = s(k - 1) }\nb[2] = b[0] + b[1]\ntrả_về b[2] }";
    return bằng(ra17(bài, "s", 4).kq, 10) && bằng(ra17(bài, "s", 1000).kq, 500500)
      && bằng(ra17("hàm s(k): số_thực { mảng x[2]: số_thực\nx[0] = k / 2.0\nnếu (k > 0) { x[1] = s(k - 1) }\ntrả_về x[0] + x[1] }", "s", 3).kq, 3);
  });
  thử("mảng mới toàn 0 mỗi lần chạy tới dòng khai (mỗi lần gọi, mỗi vòng lặp); số thực toàn 0.0", () =>
    bằng(ra17("hàm f() { cho i = 1 đến 3 { mảng a[2]\na[0] = a[0] + i\nin(a[0], \" \", a[1]) }\ntrả_về 0 }", "f").chữ, "1 0\n2 0\n3 0\n")
    && bằng(ra17("hàm g(v) { mảng a[4]\nbiến cũ = a[1]\na[1] = v\ntrả_về cũ }\nhàm f() { biến x = g(7)\ntrả_về x * 100 + g(9) }", "f").kq, 0)
    && Object.is(ra17("hàm f(): số_thực { mảng x[3]: số_thực\nx[0] = 2\ntrả_về x[0] + x[2] }", "f").kq, 2));
  thử("ra khỏi hàm (trả_về giữa vòng, trong nếu, hay chạy hết thân) đều trả lại chỗ: gọi 200000 lần không hết chỗ", () => {
    const bài = "hàm g(k) { mảng a[1000]\nkhi (1) { nếu (k == 1) { trả_về 1 }\nthoát }\nnếu (k == 2) { a[999] = 2\ntrả_về a[999] }\na[0] = 3 }\n" +
      "hàm f() { biến t = 0\ncho i = 1 đến 200000 { t = t + g(i % 3) }\ntrả_về t }";
    return bằng(ra17(bài, "f"), { kq: 66667 * 1 + 66667 * 2, chữ: "" });
  });
  thử("hết chỗ: báo cần bao nhiêu byte, vùng có bao nhiêu, rồi dừng; độ sâu vừa đủ thì chạy được", () => {
    const bài = "hàm f(k) { mảng a[100000]\na[99999] = k\nnếu (k > 0) { trả_về f(k - 1) + a[99999] }\ntrả_về 0 }";
    const r = ra17(bài, "f", 5);
    return bằng(ra17(bài, "f", 1).kq, 1) && typeof r.lỗi === "string" && r.lỗi.includes("hết chỗ cho mảng khai trong hàm (cần 1200000 byte, vùng này có 1114104 byte; thường do hàm gọi lồng nhau quá sâu)")
      && bằng(G.lờiHếtChỗMảng(12, 8), "hết chỗ cho mảng khai trong hàm (cần 12 byte, vùng này có 8 byte; thường do hàm gọi lồng nhau quá sâu)");
  });
  thử("mảng lớn hơn 1 MiB: vùng nới ra đủ một khung (tới 16 MiB); quá 16 MiB thì báo khi dịch", () =>
    bằng(ra17("hàm f() { mảng a[3000000]\na[2999999] = 5\ntrả_về a[2999999] + a[0] }", "f").kq, 5)
    && phảiLỗi(() => b17("hàm f() { mảng a[4194305]\ntrả_về 0 }"), `Dòng 1: mảng "a" có 4194305 phần tử, quá bộ nhớ tối đa 16 MiB`)
    && phảiLỗi(() => b17("hàm f() { mảng a[3000000]\nmảng b[2000000]\ntrả_về 0 }"), `Hàm "f": các mảng khai trong hàm cần 20000000 byte, quá bộ nhớ tối đa 16 MiB`)
    && phảiLỗi(() => b17("mảng g[3000000]\nhàm f() { mảng a[1200000]\ntrả_về 0 }"), "quá bộ nhớ tối đa 16 MiB"));
  thử("mảng khai ngoài hàm, chuỗi và mảng trong hàm không chồng lên nhau; số nguyên, số thực cùng một hàm; độ_dài; hằng làm số phần tử", () =>
    bằng(ra17("hằng N = 5\nmảng g[N]\nmảng h[2]: số_thực\nhàm f() { cho i = 0 đến N - 1 { g[i] = 10 + i }\nh[1] = 0.5\nmảng a[N]\nmảng x[3]: số_thực\nmảng b[1]\n" +
      "cho i = 0 đến 4 { a[i] = -1 }\nx[2] = 2.5\nb[0] = 7\nin(\"g:\", g[0], g[4], \" h:\", h[1], \" a:\", a[4], \" x:\", x[2], \" b:\", b[0], \" dài:\", độ_dài(a), độ_dài(x), độ_dài(b))\ntrả_về g[4] }", "f"),
      { kq: 14, chữ: "g:1014 h:0.5 a:-1 x:2.5 b:7 dài:531\n" }));
  thử("chỉ số ngoài mảng vẫn được kiểm; tham số mảng, mảng ngoài hàm vẫn đưa vào hàm được bên cạnh mảng trong hàm", () =>
    ra17("hàm f(i) { mảng a[3]\ntrả_về a[i] }", "f", 3).lỗi.includes("chỉ số 3 nằm ngoài mảng (mảng có 3 phần tử")
    && ra17("hàm f(i) { mảng a[3]: số_thực\na[i] = 1.0 }", "f", -1).lỗi.includes("chỉ số -1 nằm ngoài mảng")
    && bằng(ra17("mảng g[3]\nhàm tổng(d[]) { biến t = 0\ncho i = 0 đến độ_dài(d) - 1 { t = t + d[i] }\ntrả_về t }\nhàm f() { mảng a[2]\na[1] = 4\ng[2] = 5\ntrả_về tổng(g) + a[1] }", "f").kq, 9));
  thử("tên mảng sống trong khối khai nó; khối khác dùng lại tên được; biến khối trong che được tên mảng khối ngoài", () =>
    bằng(ra17("hàm f() { nếu (1) { mảng a[2]\na[0] = 3 } không_thì { mảng a[5]: số_thực }\nbiến a = 4\ntrả_về a }", "f").kq, 4)
    && bằng(ra17("hàm f() { mảng a[2]\na[1] = 6\nnếu (1) { biến a = 1\na = a + 1 }\ntrả_về a[1] }", "f").kq, 6)
    && phảiLỗi(() => b17("hàm f() { nếu (1) { mảng a[2] }\ntrả_về a[0] }"), `Dòng 2: không có mảng "a"`)
    && phảiLỗi(() => b17("hàm f() { mảng a[2]\nnếu (1) { biến a = 1\ntrả_về a[0] }\ntrả_về 0 }"), `Dòng 3: không có mảng "a"`));
  thử("lỗi: trùng tên trong khối, trùng mảng ngoài hàm, tham số mảng, hằng; số phần tử sai; dùng như số; đưa vào hàm khác", () =>
    phảiLỗi(() => b17("hàm f() { mảng a[2]\nmảng a[3] }"), `Dòng 2: "a" đã có trong khối này rồi`)
    && phảiLỗi(() => b17("hàm f(a) { mảng a[2] }"), `Dòng 1: "a" đã có trong khối này rồi`)
    && phảiLỗi(() => b17("hàm f() { biến a = 1\nmảng a[2] }"), `Dòng 2: "a" đã có trong khối này rồi`)
    && phảiLỗi(() => b17("hàm f() { mảng a[2]\nbiến a = 1 }"), `Dòng 2: biến "a" đã có trong khối này rồi`)
    && phảiLỗi(() => b17("mảng a[2]\nhàm f() { mảng a[2] }"), `Dòng 2: mảng "a" trùng tên một mảng khai ngoài hàm`)
    && phảiLỗi(() => b17("hàm f(a[]) { mảng a[2] }"), `Dòng 1: mảng "a" trùng tên một tham số mảng`)
    && phảiLỗi(() => b17("hằng a = 2\nhàm f() { mảng a[2] }"), `Dòng 2: mảng "a" trùng tên một hằng`)
    && phảiLỗi(() => b17("hàm f() { mảng a[0] }"), `Dòng 1: mảng "a" cần ít nhất 1 phần tử`)
    && phảiLỗi(() => b17("hàm f() { mảng a[n] }"), `Dòng 1: mảng "a" cần số phần tử là một số nguyên viết sẵn hay một hằng; chưa có hằng "n"`)
    && phảiLỗi(() => b17("hàm f() { mảng a[2.5] }"), `Dòng 1: mảng "a" cần số phần tử là một số nguyên viết sẵn hay một hằng, ví dụ a[10]`)
    && phảiLỗi(() => b17("hằng K = 2.0\nhàm f() { mảng a[K] }"), `Dòng 2: hằng "K" là số thực; số phần tử của mảng "a" phải là số nguyên`)
    && phảiLỗi(() => b17("hàm f() { mảng a[2]\ntrả_về a }"), `Dòng 2: "a" là mảng, viết kèm chỉ số: a[...]`)
    && phảiLỗi(() => b17("hàm f() { mảng a[2]\na = 1 }"), `Dòng 2: "a" là mảng, viết kèm chỉ số: a[...]`)
    && phảiLỗi(() => b17("hàm f() { mảng a[2]\na[0] = 1.5 }"), `Dòng 2: mảng "a" chứa số nguyên, không gán số thực được`)
    && phảiLỗi(() => b17("hàm g(d[]: số_thực) { trả_về 0 }\nhàm f() { mảng a[3]\ntrả_về g(a) }"), `Dòng 3: đối 1 của hàm "g" (tham số "d") là mảng số thực, còn "a" là mảng số nguyên`)
    && phảiLỗi(() => b17("hàm g(x) { trả_về 0 }\nhàm f() { mảng a[3]\ntrả_về g(a) }"), `Dòng 3: đối 1 của hàm "g" là số, còn "a" là mảng (muốn đưa một phần tử thì viết a[...])`)
    && phảiLỗi(() => b17("hàm f() { trả_về mảng }"), `Dòng 1: "mảng" là từ khai báo mảng (mảng tên[số phần tử]), không dùng làm giá trị được`));
  thử("tầng 3: có báo_hết_chỗ_mảng, cỡ bộ nhớ 17 trang, khung tròn 8 byte; gói chưa có tên thì hiện @3:10; đọc ngược qua 13 gói và @ ra đúng byte", () => {
    const bài = "hàm f() { mảng a[2]\ntrả_về a[1] }", h = hợp17(bài), b = b17(bài);
    const h1 = hợp17("hàm f() { mảng a[1]\ntrả_về a[0] }");   // khung 4 byte làm tròn thành 8: mảng số thực ở khung sau vẫn ở chỗ chia hết cho 8
    return h.includes("báo_hết_chỗ_mảng") && h.split("\n")[0] === "bộ_nhớ 17" && h1.includes("  đọc_ô 0\n  gán 0\n  lấy 0\n  nạp 8\n  cộng\n  nạp 1114104\n") && đọcNgược(b, nạpGói("en")).includes("@3:10")
      && [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(b, gg), gg), b) || (() => { throw new Error(g); })(); });
  });
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/mang-trong-ham.vi.cau"), "utf8");
  thử("bài mẫu mảng trong hàm: đếm chữ số (lần gọi sau đếm lại từ 0), bình phương gọi đệ quy; chay.js chạy được", () =>
    bằng(ra17(mẫu, "chính"), { kq: 32, chữ: "Số 2026:\n  chữ số 0: 1 lần\n  chữ số 2: 2 lần\n  chữ số 6: 1 lần\nSố 1000:\n  chữ số 0: 3 lần\n  chữ số 1: 1 lần\n" +
      "1 bình phương là 1\n2 bình phương là 4\n3 bình phương là 9\n" })
    && bằng(node("chay.js", "vi-du/mang-trong-ham.vi.cau", "chính").trim().split("\n").pop(), "chính() = 32")
    && bằng(crypto.createHash("sha1").update(b17(mẫu)).digest("hex"), "99781da9285dbd75e1f8d154bae9b10c2e9b3862"));
  thử("bài cũ: byte y như trước (mọi bài mẫu trước bước 17)", () => {
    const băm = f => crypto.createHash("sha1").update(b17(fs.readFileSync(path.join(thư, "vi-du", f), "utf8"))).digest("hex");
    return bằng(["giai-thua-fib.vi.cau", "mang.vi.cau", "truyen-mang.vi.cau", "logic.vi.cau", "ham-toan.vi.cau", "nhap.vi.cau", "vecto.vi.cau", "vong-dem.vi.cau", "so-thuc.vi.cau", "lam-tron.vi.cau", "luy-thua.vi.cau", "hang.vi.cau"].map(băm),
      ["740806774719ca0c348df181ed32a1803ef0d64f", "b48807438efcd558b954b8abe0f469d78f693e0e", "90e333274b4b87c528bd335d4561b87ff55ba014", "4dbe9c1fe54d1c85657c1b45a2a8a4fb6fccdac5",
       "588c91ed7c275878c05e8d8c185acb06baec4fb9", "2f4963ed7bed55a22d14035e83976acb913c2e5e", "29c300734b605eca03906b1dc0f705b926a3dfa7", "480b4725ae2f047fa6995347d5b895e773c2ad1a",
       "1908ca3352d5a7d5d05367c36cd6167021e215b5", "f833c6161280723662660e1b50c45d3cbeedd76d", "eb0c351337c2f805a2145f40831ce1b33084fc0d", "ff7e44416b182fc8be98491c1f0f289cb6337b7a"]); });
  {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    thử("trang chạy thử: bài mẫu mảng trong hàm đổi qua 13 tiếng rồi về vi, chạy ra cùng chữ", () => {
      const { G: GT, C, đổiTiếng } = trangThử(html);
      const mẫuT = html.match(/tên: "Mảng khai trong hàm: mỗi lần gọi một mảng riêng"[^`]*`([^`]*)`/)[1];
      if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/mang-trong-ham.vi.cau";
      let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
      for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
        const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
        let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
        if (về !== mẫuT || a !== b) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
      }
      return true;
    });
  }
}
// Bước 19: chuỗi là giá trị (biến, tham số : chuỗi, hàm trả : chuỗi, in, độ_dài = số chữ)
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b19 = mã => biênDịch(mã, vi).byte, hợp19 = mã => biênDịch(mã, vi).hợpNgữ;
  const ra19 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b19(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  const lỗi19 = (mã, mẩu) => phảiLỗi(() => b19(mã), mẩu);
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/chuoi.vi.cau"), "utf8");
  thử("bài mẫu chuỗi: lời chào theo giờ, xếp loại theo điểm, độ_dài đếm chữ có dấu là một chữ; chay.js chạy được; mã băm ghim", () =>
    bằng(ra19(mẫu, "chính"), { kq: 4, chữ: "Chào buổi sáng, Tuệ Nhi! Tên có 7 chữ.\nChào buổi tối, Minh! Tên có 4 chữ.\nQuê: Cần Thơ (7 chữ)\nQuê mới: Sóc Trăng\n8.5 điểm: Giỏi, 5.75 điểm: Trung bình\n" })
    && bằng(node("chay.js", "vi-du/chuoi.vi.cau", "chính").trim().split("\n").pop(), "chính() = 4")
    && bằng(crypto.createHash("sha1").update(b19(mẫu)).digest("hex"), "0831031fe71171e8d42f2021b14704582dbb5a67"));
  thử("biến chuỗi: khai, gán lại, trong khối, chuỗi rỗng; hàm chuỗi chưa trả về gì thì trả chuỗi rỗng; đệ quy trả chuỗi", () =>
    bằng(ra19('hàm f() { biến s = ""\nin("[", s, "]", độ_dài(s))\nnếu (1) { biến s = "trong"\nin(s) }\ns = "ngoài"\nin(s)\ntrả_về độ_dài(s) }', "f"), { kq: 5, chữ: "[]0\ntrong\nngoài\n" })
    && bằng(ra19('hàm g(): chuỗi { biến x = 1 }\nhàm f() { in("<", g(), ">")\ntrả_về độ_dài(g()) }', "f"), { kq: 0, chữ: "<>\n" })
    && bằng(ra19('hàm c(n): chuỗi { nếu (n == 0) { trả_về "hết" }\ntrả_về c(n - 1) }\nhàm f() { in(c(50)) }', "f"), { kq: 0, chữ: "hết\n" }));
  thử("chuỗi qua nhiều hàm, nếu dùng như giá trị chọn chuỗi, in chuỗi ở giữa và cuối dòng, in chuỗi cạnh số thực", () =>
    bằng(ra19('hàm đi(s: chuỗi): chuỗi { trả_về s }\nhàm f(k) { biến a = nếu (k > 0) { "dương" } không_thì { "không dương" }\nin(đi(đi(a)), " ", 2.5, đi("!"))\nin(1, đi(a))\ntrả_về độ_dài(đi(a)) }', "f", 3),
      { kq: 5, chữ: "dương 2.5!\n1dương\n" }));
  thử("chữ chuỗi giống nhau dùng chung một chỗ; chuỗi để in và chuỗi làm giá trị là hai đoạn dữ liệu riêng (giá trị có thêm số chữ, số byte)", () => {
    const h = hợp19('hàm f() { biến a = "ơi"\nbiến b = "ơi"\nin("ơi")\nin(a) }');
    if (!bằng(ra19('hàm f() { in("ab", 1)\nbiến s = "ab"\nin(s, độ_dài(s)) }', "f").chữ, "ab1\nab2\n")) return false;   // cùng chữ, một để in, một làm giá trị
    return bằng(h.split("\n").filter(d => d.startsWith("dữ_liệu")), ['dữ_liệu "\\u{2}\\u{0}\\u{0}\\u{0}\\u{3}\\u{0}\\u{0}\\u{0}ơi"', 'dữ_liệu "ơi\\n"', 'dữ_liệu "\\n"']);
  });
  // 300 chuỗi ngẫu nhiên (chữ Việt có dấu, chữ Nhật, biểu tượng ngoài BMP, \n \t \" \\): in qua biến, độ_dài so với số chữ của JavaScript
  { let hạt = 19; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    const CHỮ = [..."aZ09 ăâđêôơưÁẦẪỆỘỢỮỸ日本語😀🌾\n\t\"\\-.,!"];
    const ds = Array.from({ length: 300 }, () => Array.from({ length: ngẫu(12) }, () => CHỮ[ngẫu(CHỮ.length)]).join("").normalize("NFC"));
    const viết = s => '"' + s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n").replace(/\t/g, "\\t") + '"';
    thử("300 chuỗi ngẫu nhiên: in qua biến và qua hàm ra đúng chữ, độ_dài đúng số chữ (so với JavaScript)", () => {
      const bài = "hàm đi(s: chuỗi): chuỗi { trả_về s }\nhàm f() {\n  biến t = 0\n" + ds.map(s => `  biến s${ds.indexOf(s)} = ${viết(s)}\n`).filter((v, k, a) => a.indexOf(v) === k).join("") +
        ds.map((s, k) => `  in(đi(s${ds.indexOf(s)}), "|", độ_dài(s${ds.indexOf(s)}))\n  t = t + độ_dài(${viết(s)})\n`).join("") + "  trả_về t\n}";
      return bằng(ra19(bài, "f"), { kq: ds.reduce((a, s) => a + Array.from(s).length, 0), chữ: ds.map(s => `${s}|${Array.from(s).length}\n`).join("") });
    });
  }
  thử("lỗi chuỗi: phép tính, điều kiện, gán lẫn kiểu, đối sai kiểu, trả về sai kiểu, hai nhánh khác kiểu, mảng chuỗi, lấy từng chữ, chữ chuỗi đứng sai chỗ", () =>
    lỗi19('hàm f() { biến x = "a" + 1 }', "Dòng 1: nối chuỗi với số") && lỗi19('hàm f() { biến s = "a"\nbiến b = s < s }', "Dòng 2: chuỗi chỉ nối bằng + và so sánh bằng == hay !=")
    && lỗi19('hàm f() { in(-"a") }', "chuỗi không dùng trong phép tính") && lỗi19('hàm f() { biến s = "a" và 1 }', "chuỗi không dùng trong phép tính")
    && lỗi19('hàm f() { biến x = căn_bậc_hai("a") }', "chuỗi không dùng trong phép tính")
    && lỗi19('hàm f() { biến s = "a"\nnếu (s) { trả_về 1 } }', "Dòng 2: chỗ này cần một số nguyên, còn giá trị là chuỗi")
    && lỗi19('hàm f() { cho i = 1 đến "a" { } }', "Dòng 1: chỗ này cần một số nguyên, còn giá trị là chuỗi")
    && lỗi19('hàm f() { biến s = "a"\ns = 3 }', 'Dòng 2: biến "s" là chuỗi, không gán số được') && lỗi19('hàm f() { biến n = 1\nn = "a" }', "Dòng 2: chỗ này cần một số nguyên, còn giá trị là chuỗi")
    && lỗi19('hàm g(x: chuỗi) { in(x) }\nhàm f() { g(5) }', 'Dòng 2: đối 1 của hàm "g" (tham số "x") là chuỗi, còn giá trị đưa vào là số')
    && lỗi19('hàm g(x: số_nguyên) { trả_về x }\nhàm f() { trả_về g("a") }', "Dòng 2: chỗ này cần một số nguyên, còn giá trị là chuỗi")
    && lỗi19('hàm g(x: số_thực) { trả_về 0 }\nhàm f() { trả_về g("a") }', "chỗ này cần một số thực, còn giá trị là chuỗi")
    && lỗi19('hàm f(): chuỗi { trả_về 1 }', 'Dòng 1: hàm "f" trả về chuỗi, còn giá trị này là số')
    && lỗi19('hàm f(): số_nguyên { trả_về "a" }', 'Dòng 1: hàm "f" trả về số nguyên, còn giá trị này là chuỗi (khai hàm trả chuỗi: hàm f(...): chuỗi { ... })')
    && lỗi19('hàm f(x: chuỗi): số_thực { trả_về x }', "chỗ này cần một số thực, còn giá trị là chuỗi")
    && lỗi19('hàm f() { biến s = nếu (1) { "a" } không_thì { 2 } }', 'hai nhánh của "nếu" phải cùng là chuỗi, hay cùng là số')
    && lỗi19('mảng a[3]: chuỗi\nhàm f() { trả_về 0 }', 'Dòng 1: bản này chưa có mảng chuỗi') && lỗi19('hàm f(d[]: chuỗi) { trả_về 0 }', "bản này chưa có mảng chuỗi")
    && lỗi19('hàm f() { biến s = "a"\nbiến x = s[0] }', 'Dòng 2: "s" là chuỗi, không dùng [ ]; chữ thứ i: cắt_chuỗi(s, i, i + 1), mã của nó: mã_chữ(s, i)')
    && lỗi19('hàm f() { chuỗi }', 'Dòng 1: "chuỗi" chỉ dùng để khai tham số hay kết quả của hàm là chuỗi')
    && lỗi19('hàm f() { biến s = chuỗi }', '"chuỗi" chỉ dùng để khai tham số hay kết quả của hàm là chuỗi')
    && lỗi19('hàm f(k) { trả_về độ_dài(k + 1) }', '"độ_dài" nhận tên một mảng hay một chuỗi') && lỗi19('hàm f(k) { trả_về độ_dài(k) }', '"k" là số, không phải mảng hay chuỗi'));
  thử("hàm nhận hay trả chuỗi: chay.js và trang không gọi thẳng từ ngoài, báo bằng lời thường; hàm khác vẫn gọi được", () => {
    const os = require("os"), t = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "c19-")), "a.vi.cau");
    fs.writeFileSync(t, 'hàm g(): chuỗi { trả_về "x" }\nhàm h(s: chuỗi) { in(s) }\nhàm f() { h(g())\ntrả_về 1 }');
    const lời = đ => { try { return execFileSync(process.execPath, ["chay.js", t, đ], { cwd: thư, encoding: "utf8", stdio: "pipe" }); } catch (e) { return e.stderr.trim(); } };
    const { C } = trangThử(fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"));
    const ok = bằng(lời("g"), 'Lỗi: Hàm "g" nhận hay trả chuỗi; bản này chỉ gọi được hàm đó từ trong bài (gọi trong một hàm khác rồi in kết quả)')
      && bằng(lời("h").startsWith('Lỗi: Hàm "h" nhận hay trả chuỗi'), true) && bằng(lời("f"), "x\nf() = 1\n")
      && bằng(Object.keys(C.biênDịch(fs.readFileSync(t, "utf8"), vi).chặnGọiNgoài), ["g", "h"])
      && fs.readFileSync(path.join(thư, "trang-mau.html"), "utf8").includes('if (chặn[h]) { hiện("Lỗi", chặn[h]); return; }');
    fs.rmSync(path.dirname(t), { recursive: true }); return ok;
  });
  thử("chuỗi: tầng 3 không có lệnh máy mới; gói chưa có tên thì hiện @2:17; viết @2:17 thay chuỗi được; đổi tiếng bài mẫu qua 13 gói và @ rồi về vi y nguyên, chạy ra cùng chữ; trang có bài mẫu", () => {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G: GT, C, đổiTiếng } = trangThử(html);
    const mẫuT = html.match(/tên: "Chuỗi là giá trị: biến, tham số, trả về"[^`]*`([^`]*)`/)[1];
    if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/chuoi.vi.cau";
    if (!giống(b19('hàm g(s: @2:17): @2:17 { trả_về s }\nhàm f() { in(g("a")) }'), b19('hàm g(s: chuỗi): chuỗi { trả_về s }\nhàm f() { in(g("a")) }'))) return "@2:17";
    let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
    for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
      const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
      let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
      if (về !== mẫuT || a !== b || (m !== "vi" && !sang.includes("@2:17"))) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
    }
    const bm = b19(mẫu);
    return [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(bm, gg), gg), bm); });
  });
}
// Bước 20: phép bit số nguyên (và_bit @113, hoặc_bit @114, hoặc_loại_trừ @115, dịch_trái @116, dịch_phải @117)
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b20 = mã => biênDịch(mã, vi).byte, hợp20 = mã => biênDịch(mã, vi).hợpNgữ;
  const ra20 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b20(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/phep-bit.vi.cau"), "utf8");
  thử("bài mẫu phép bit: chẵn lẻ, đếm bit 1, 2 mũ 10, dịch phải số âm, gộp quyền, tráo hai số, tập con; chay.js chạy được; mã băm ghim", () =>
    bằng(ra20(mẫu, "chính"), { kq: 8, chữ: "13 là số lẻ\nSố bit 1 của 2026: 8\n2 mũ 10 = dịch_trái(1, 10) = 1024\n-20 dịch phải 2 chỗ = -5 (chia 4, làm tròn xuống)\nGộp quyền đọc (1) và ghi (2): 3\n" +
      "Tráo hai số không cần biến tạm: a = 9, b = 5\n{ }\n{ 1 }\n{ 2 }\n{ 1 2 }\n{ 3 }\n{ 1 3 }\n{ 2 3 }\n{ 1 2 3 }\n" })
    && bằng(node("chay.js", "vi-du/phep-bit.vi.cau", "chính").trim().split("\n").pop(), "chính() = 8")
    && bằng(crypto.createHash("sha1").update(b20(mẫu)).digest("hex"), "7c011c7dbc7e03c230d2d27d060583f6db9c19b8"));
  thử("mỗi phép bit là đúng một lệnh máy, cùng từ ở câu và tầng 3; viết @113... thay từ được; gói chưa có tên thì hiện @113", () => {
    const h = hợp20("hàm f(a, b) { trả_về và_bit(hoặc_bit(a, b), hoặc_loại_trừ(dịch_trái(a, b), dịch_phải(a, b))) }");
    return h.includes("  lấy 0\n  lấy 1\n  hoặc_bit\n  lấy 0\n  lấy 1\n  dịch_trái\n  lấy 0\n  lấy 1\n  dịch_phải\n  hoặc_loại_trừ\n  và_bit\n")
      && giống(b20("hàm f(a, b) { trả_về @113(@114(a, b), @115(@116(a, b), @117(a, b))) }"), b20("hàm f(a, b) { trả_về và_bit(hoặc_bit(a, b), hoặc_loại_trừ(dịch_trái(a, b), dịch_phải(a, b))) }"))
      && bằng(chạy(ghép("hàm f 2\nlấy 0\nlấy 1\nvà_bit\nhết", vi)).f(12, 10), 8) && đọcNgược(b20("hàm f(a, b) { trả_về dịch_trái(a, b) }"), nạpGói("en")).includes("@116");
  });
  // 2000 cặp số ngẫu nhiên (cả số biên, số âm, số dịch ngoài 0..31): so với & | ^ << >> của JavaScript (cùng quy ước 32 bit)
  { let hạt = 20; const ngẫu = () => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt; };
    const BIÊN = [0, 1, -1, 31, 32, 33, -32, 2147483647, -2147483648, 255, 65535];
    const số = k => k % 7 === 0 ? BIÊN[ngẫu() % BIÊN.length] : (ngẫu() % 2 ? -1 : 1) * (ngẫu() % 2147483648) | 0;
    thử("2000 cặp số ngẫu nhiên: năm phép bit ra y như JavaScript", () => {
      const f = G.chạy(b20("hàm f(a, b, p) { nếu (p == 0) { trả_về và_bit(a, b) }\nnếu (p == 1) { trả_về hoặc_bit(a, b) }\nnếu (p == 2) { trả_về hoặc_loại_trừ(a, b) }\nnếu (p == 3) { trả_về dịch_trái(a, b) }\ntrả_về dịch_phải(a, b) }")).f;
      const JS = [(a, b) => a & b, (a, b) => a | b, (a, b) => a ^ b, (a, b) => a << b, (a, b) => a >> b];
      for (let k = 0; k < 2000; k++) { const a = số(k), b = số(k + 3), p = k % 5; if (f(a, b, p) !== JS[p](a, b)) throw new Error(`${p}(${a}, ${b}) ra ${f(a, b, p)}, mong ${JS[p](a, b)}`); }
      return true;
    });
  }
  thử("lỗi phép bit: số thực, chuỗi, thiếu hay thừa đối, đứng một mình làm lệnh", () =>
    phảiLỗi(() => b20("hàm f() { trả_về và_bit(1.5, 2) }"), "Dòng 1: và_bit chỉ dùng cho số nguyên; đối 1 là số thực (dùng phần_nguyên(...))")
    && phảiLỗi(() => b20("hàm f(x: số_thực) { trả_về dịch_trái(1, x) }"), "dịch_trái chỉ dùng cho số nguyên; đối 2 là số thực")
    && phảiLỗi(() => b20('hàm f() { trả_về hoặc_bit("a", 1) }'), "chuỗi không dùng trong phép tính")
    && phảiLỗi(() => b20("hàm f() { trả_về và_bit(1) }"), '"và_bit" nhận đúng hai đối, ví dụ và_bit(a, b)')
    && phảiLỗi(() => b20("hàm f() { trả_về và_bit(1, 2, 3) }"), '"và_bit" nhận đúng hai đối, ví dụ và_bit(a, b)')
    && phảiLỗi(() => b20("hàm f() { và_bit(1, 2) }"), 'Dòng 1: "và_bit" cho ra một số, cần cất vào đâu đó, ví dụ: biến y = và_bit(a, b)')
    && phảiLỗi(() => b20("hàm f() { trả_về lũy_thừa(1) }"), '"lũy_thừa" nhận đúng hai đối: lũy_thừa(cơ số, số mũ)'));
  thử("phép bit: đổi tiếng bài mẫu qua 13 gói và @ rồi về vi y nguyên, chạy ra cùng chữ; trang có bài mẫu; đọc ngược qua mọi gói ra đúng byte", () => {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G: GT, C, đổiTiếng } = trangThử(html);
    const mẫuT = html.match(/tên: "Phép bit: và_bit, hoặc_bit, hoặc_loại_trừ, dịch bit"[^`]*`([^`]*)`/)[1];
    if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/phep-bit.vi.cau";
    let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
    for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
      const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
      let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
      if (về !== mẫuT || a !== b || !sang.includes("@115")) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
    }
    const bm = b20(mẫu);
    return [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(bm, gg), gg), bm); });
  });
}
// Bước 21: số dài 64 bit (số_dài @2:18, tầng 3: tham_số_dài, kết_quả_dài, biến_dài, nạp_dài, phép _dài, đổi_dài, đổi_thực_dài, nếu_dài, ghi_số_dài, nhập_dài)
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b21 = mã => biênDịch(mã, vi).byte, hợp21 = mã => biênDịch(mã, vi).hợpNgữ;
  const ra21 = (mã, tên, đ = [], vào = "") => { let chữ = ""; try { return { kq: G.chạy(b21(mã), c => { chữ += c; }, vào)[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  const lỗi21 = (mã, mẩu) => phảiLỗi(() => b21(mã), mẩu);
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/so-dai.vi.cau"), "utf8");
  thử("bài mẫu số dài: 20!, tổng tới 10^9, lũy thừa chia dư, số dài lớn nhất, so với số nguyên quay vòng; chay.js chạy được; mã băm ghim", () =>
    bằng(ra21(mẫu, "chính"), { kq: 0, chữ: "20! = 2432902008176640000\n1 + 2 + ... + 10^9 = 500000000500000000\n2 mũ 10^18 chia dư cho 10^9+7 = 719476260\n" +
      "Số dài lớn nhất: 9223372036854775807, chia 2.0 ra số thực: 4611686018427388000.0\nSố nguyên thường 2147483647 + 1 quay vòng thành -2147483648, số dài thì ra 2147483648\n" })
    && bằng(node("chay.js", "vi-du/so-dai.vi.cau", "lũyThừaDư", "3", "1000000006").trim(), "lũyThừaDư(3, 1000000006) = 1")
    && bằng(crypto.createHash("sha1").update(b21(mẫu)).digest("hex"), "625d1ba7689f5dec1e29b164be907cffbf64790d"));
  thử("số dài: tham số, kết quả, biến, số viết sẵn ngoài 32 bit tự là số dài, trộn với số nguyên (đổi lên), với số thực (đổi sang số thực), so sánh ra 1/0, nếu dùng như giá trị", () => {
    const h = hợp21("hàm f(a: số_dài, b): số_dài { biến c = a + b\nbiến d = 5000000000\nbiến x = c * 1.5\ntrả_về nếu (c > d) { c } không_thì { b } }");
    return h.includes("  tham_số_dài 0\n  kết_quả_dài\n") && h.includes("biến_dài") && h.includes("nạp_dài 5000000000") && h.includes("đổi_dài") && h.includes("đổi_thực_dài") && h.includes("nếu_dài") && h.includes("lớn_hơn_dài")
      && bằng(ra21("hàm f(a: số_dài, b): số_dài { biến c = a + b\nbiến d = 5000000000\ntrả_về nếu (c > d) { c } không_thì { b } }", "f", [6000000000n, 7]).kq, 6000000007n)
      && bằng(ra21("hàm f(a: số_dài, b): số_dài { trả_về nếu (a > 5000000000) { a } không_thì { b } }", "f", [1n, 7]).kq, 7n)
      && bằng(ra21("hàm f(): số_dài { trả_về 1 + số_dài(2147483647) }", "f").kq, 2147483648n)   // số nguyên bên trái, số dài bên phải
      && bằng(ra21("hàm f() { biến d = 2147483648\nbiến e = -2147483649\nin(d, \" \", e, \" \", -2147483648) }", "f").chữ, "2147483648 -2147483649 -2147483648\n")   // biên 32 bit
      && /nạp_dài -5\n[^]*nạp_dài -9223372036854775808\n/.test(đọcNgược(ghép("hàm f 0\n  kết_quả_dài\n  nạp_dài -5\n  nạp_dài -9223372036854775808\n  cộng_dài\nhết", vi), vi))
      && bằng(ra21("hàm f(): số_thực { biến d = 9007199254740993\nin(d, \" \", d == 9007199254740992, \" \", -d)\ntrả_về d * 1.0 }", "f"), { kq: 9007199254740992, chữ: "9007199254740993 0 -9007199254740993\n" })
      && bằng(ra21("hàm f(): số_dài { biến s = số_dài(0)\ncho i = 1 đến 100000 { s = s + số_dài(i) * i }\ntrả_về s }", "f").kq, 333338333350000n)
      && bằng(ra21("hàm f(): số_dài { biến s = số_dài(0)\ncho i = 1 đến 100000 { s = s + i * i }\ntrả_về s }", "f").kq, 18104913692784n);   // i * i là số nguyên, tràn 32 bit trước khi cộng vào số dài
  });
  thử("số dài: nhập_dài() đọc số tới 19 chữ số; hết số hay số sai thì báo; chay.js nhận đối số dài và in kết quả dài", () => {
    const bài = "hàm f(): số_dài { biến a = nhập_dài()\nbiến b = nhập_dài()\ntrả_về a * b }";
    return bằng(ra21(bài, "f", [], "3000000000 -3").kq, -9000000000n)
      && bằng(ra21(bài, "f", [], "1 9223372036854775808").lỗi, '"9223372036854775808" không phải số dài (nhập số nguyên từ -9223372036854775808 đến 9223372036854775807)')
      && bằng(ra21(bài, "f", [], "1").lỗi, "hết dữ liệu nhập: bài cần thêm một số")
      && bằng(G.đốiSố(["-9223372036854775808"], 1, "g", [G.SỐ_DÀI]), [-9223372036854775808n])
      && phảiLỗi(() => G.đốiSố(["1.5"], 1, "g", [G.SỐ_DÀI]), 'Đối 1 của "g": "1.5" không phải số dài');
  });
  // 1500 phép tính số dài ngẫu nhiên (cả biên, âm, gần tràn) so với BigInt.asIntN(64, ...) của JavaScript; chia/dư cho 0 và MIN / -1 thì máy báo
  { let hạt = 21; const ngẫu = () => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return BigInt(hạt); };
    const BIÊN = [0n, 1n, -1n, 2n ** 31n, -(2n ** 31n) - 1n, 2n ** 63n - 1n, -(2n ** 63n), 10n ** 18n, -(10n ** 18n)];
    const số = k => k % 5 === 0 ? BIÊN[Number(ngẫu() % BigInt(BIÊN.length))] : BigInt.asIntN(64, (ngẫu() << 33n) ^ (ngẫu() << 2n) ^ ngẫu()) >> (ngẫu() % 60n);
    thử("1500 phép tính số dài ngẫu nhiên: + - * / % và so sánh ra y như BigInt (quay vòng 64 bit, chia bỏ phần lẻ về 0)", () => {
      const OP = ["+", "-", "*", "/", "%", "<", ">=", "=="];
      const f = G.chạy(b21("hàm f(a: số_dài, b: số_dài, p): số_dài {\n" + OP.map((o, k) => `  nếu (p == ${k}) { trả_về a ${o} b }`).join("\n") + "\n  trả_về 0\n}")).f;
      const JS = [(a, b) => a + b, (a, b) => a - b, (a, b) => a * b, (a, b) => a / b, (a, b) => a % b, (a, b) => BigInt(a < b), (a, b) => BigInt(a >= b), (a, b) => BigInt(a === b)];
      for (let k = 0; k < 1500; k++) {
        const a = số(k), b = số(k + 2), p = k % 8; let mong, ra;
        try { mong = (p === 3 || p === 4) && b === 0n ? "chia 0" : p === 3 && a === -(2n ** 63n) && b === -1n ? "tràn" : BigInt.asIntN(64, JS[p](a, b)); } catch { mong = "lỗi"; }
        try { ra = f(a, b, p); } catch (e) { ra = /zero/i.test(e.message) ? "chia 0" : /overflow|unrepresentable/i.test(e.message) ? "tràn" : e.message; }
        if (ra !== mong) throw new Error(`${a} ${OP[p]} ${b}: ra ${ra}, mong ${mong}`);
      }
      return true;
    });
  }
  thử("lỗi số dài: điều kiện, gán vào số nguyên, chỉ số, đổi từ số thực hay chuỗi, đối sai kiểu, hàm toán, phép bit, phần_nguyên, mảng chuỗi, vượt 64 bit, đứng sai chỗ, trả về sai kiểu", () =>
    lỗi21("hàm f() { biến d = số_dài(1)\nnếu (d) { trả_về 1 } }", "Dòng 2: chỗ này cần một số nguyên 32 bit, còn giá trị là số dài (64 bit)")
    && lỗi21("hàm f() { biến d = số_dài(1)\nbiến n = 0\nn = d }", "Dòng 3: chỗ này cần một số nguyên 32 bit, còn giá trị là số dài (64 bit)")
    && lỗi21("mảng a[3]\nhàm f() { biến d = số_dài(1)\ntrả_về a[d] }", "Dòng 3: chỗ này cần một số nguyên 32 bit")
    && lỗi21("hàm f() { biến d = số_dài(2.5) }", "Dòng 1: số_dài(...) đổi một số nguyên sang số dài; giá trị này là số thực (dùng phần_nguyên(...) trước)")
    && lỗi21('hàm f() { biến d = số_dài("a") }', "giá trị này là chuỗi")
    && lỗi21("hàm g(n: số_dài) { in(n) }\nhàm f() { g(1.5) }", 'Dòng 2: đối 1 của hàm "g" (tham số "n") là số dài, còn giá trị đưa vào là số thực')
    && lỗi21("hàm f() { biến d = số_dài(1)\nbiến x = căn_bậc_hai(d) }", "Dòng 2: căn_bậc_hai bản này chưa dùng cho số dài")
    && lỗi21("hàm f() { biến d = số_dài(1)\nbiến x = và_bit(d, 1) }", "và_bit bản này chưa dùng cho số dài")
    && lỗi21("hàm f() { biến d = số_dài(1)\nbiến x = phần_nguyên(d) }", "bản này chưa đổi số dài sang số nguyên 32 bit")
    && lỗi21("mảng a[3]: chuỗi\nhàm f() { trả_về 0 }", "bản này chưa có mảng chuỗi") && lỗi21("hàm f(d[]: chuỗi) { trả_về 0 }", "bản này chưa có mảng chuỗi")
    && lỗi21("hàm f(): số_dài { trả_về 99999999999999999999 }", "Dòng 1: số 99999999999999999999 vượt giới hạn số dài (từ -9223372036854775808 đến 9223372036854775807)")
    && lỗi21("hàm f() { số_dài(1) }", 'Dòng 1: "số_dài" cho ra một số dài, cần cất vào đâu đó') && lỗi21("hàm f() { nhập_dài() }", '"nhập_dài" cho ra một số dài, cần cất vào đâu đó')
    && lỗi21("hàm f() { biến x = số_dài }", '"số_dài" đổi một số nguyên sang số dài: số_dài(1)')
    && lỗi21("hàm f(): số_nguyên { trả_về 5000000000 }", 'Dòng 1: hàm "f" trả về số nguyên, còn giá trị này là số dài (khai hàm trả số dài: hàm f(...): số_dài { ... })')
    && lỗi21("hàm f(): số_dài { trả_về 1.5 }", "chỗ này cần một số dài (số nguyên), còn giá trị là số thực")
    && lỗi21("hàm f() { biến d = số_dài(1) % 2.0 }", "phép % (chia lấy dư) chỉ dùng cho số nguyên"));
  thử("tầng 3 số dài: ghi hai lần, trộn kiểu kết quả thì báo; nạp_dài ngoài 64 bit thì báo; đọc ngược qua 13 gói và @ ra đúng byte; gói chưa có tên thì hiện @66, @0:8...", () => {
    const L = (s, m) => phảiLỗi(() => ghép(s, vi), m);
    const b = b21(mẫu);
    return L("hàm f 0\n  kết_quả_dài\n  kết_quả_dài\n  nạp_dài 1\nhết", '"kết_quả_dài" chỉ ghi một lần cho mỗi hàm')
      && L("hàm f 0\n  kết_quả_thực\n  kết_quả_dài\n  nạp_dài 1\nhết", "kiểu kết quả của hàm đã ghi là số thực rồi")
      && L("hàm f 1\n  tham_số_thực 0\n  tham_số_dài 0\n  nạp 1\nhết", "tham số 0 đã ghi là số thực rồi")
      && L("hàm f 0\n  kết_quả_dài\n  nạp_dài 9223372036854775808\nhết", '"9223372036854775808" không phải số dài hợp lệ')
      && bằng(chạy(ghép("hàm f 1\n  tham_số_dài 0\n  kết_quả_dài\n  lấy 0\n  nạp_dài -9223372036854775808\n  cộng_dài\nhết", vi)).f(-1n), 9223372036854775807n)
      && đọcNgược(b, nạpGói("en")).includes("@0:9") && đọcNgược(b, {}).includes("@66 ")
      && [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(b, gg), gg), b) || (() => { throw new Error(g); })(); });
  });
  thử("số dài: đổi tiếng bài mẫu qua 13 gói và @ rồi về vi y nguyên, chạy ra cùng chữ; trang có bài mẫu", () => {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G: GT, C, đổiTiếng } = trangThử(html);
    const mẫuT = html.match(/tên: "Số dài 64 bit: giai thừa 20, lũy thừa chia dư"[^`]*`([^`]*)`/)[1];
    if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/so-dai.vi.cau";
    let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
    for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
      const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
      let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
      if (về !== mẫuT || a !== b || !sang.includes("@2:18")) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
    }
    return true;
  });
}
// Bước 22: đưa mảng khai trong hàm vào hàm khác (mô tả 12 byte trong khung, đưa bằng số âm; bài không đưa thì byte y như cũ)
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b22 = mã => biênDịch(mã, vi).byte, hợp22 = mã => biênDịch(mã, vi).hợpNgữ;
  const ra22 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b22(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/dua-mang-trong-ham.vi.cau"), "utf8");
  thử("bài mẫu: sắp xếp trộn mảng khai trong hàm (mảng tạm khai trong hàm ghép); chay.js chạy được; mã băm ghim", () =>
    bằng(ra22(mẫu, "chính"), { kq: 19, chữ: "Trước khi xếp: 7 3 9 1 8 2 6 5\nSau khi xếp:   1 2 3 5 6 7 8 9\n" })
    && bằng(node("chay.js", "vi-du/dua-mang-trong-ham.vi.cau", "chính").trim().split("\n").pop(), "chính() = 19")
    && bằng(crypto.createHash("sha1").update(b22(mẫu)).digest("hex"), "6956a9428a7c5401114d6b62df033a94313d9b91"));
  const bài = "hàm tổng(d[]) { biến t = 0\ncho i = 0 đến độ_dài(d) - 1 { t = t + d[i] }\ntrả_về t }\nhàm điền(d[], v) { cho i = 0 đến độ_dài(d) - 1 { d[i] = v + i } }\n" +
    "hàm tb(x[]: số_thực): số_thực { biến t = 0.0\ncho i = 0 đến độ_dài(x) - 1 { t = t + x[i] }\ntrả_về t / độ_dài(x) }\nhàm quaTay(d[]) { trả_về tổng(d) }\n" +
    "hàm đệQuy(n) { mảng a[3]\nđiền(a, n)\nnếu (n > 0) { biến c = đệQuy(n - 1) }\ntrả_về tổng(a) }\n";
  thử("mảng số nguyên, số thực khai trong hàm: hàm nhận đọc và ghi thẳng vào; chuyển tiếp qua tham số mảng; đệ quy mỗi lần một mảng; khai trong vòng thì mỗi vòng mảng mới", () =>
    bằng(ra22(bài + "hàm f() { mảng a[5]\nđiền(a, 10)\nmảng x[4]: số_thực\nx[0] = 1.5; x[1] = 2.5; x[2] = 3.0; x[3] = 5.0\nin(tổng(a), \" \", quaTay(a), \" \", tb(x), \" \", đệQuy(3), \" \", a[4])\ntrả_về 0 }", "f").chữ, "60 60 3.0 12 14\n")
    && bằng(ra22(bài + "hàm f() { biến s = 0\ncho k = 1 đến 3 { mảng b[2]\ns = s + tổng(b)\nđiền(b, k) }\ntrả_về s }", "f").kq, 0)
    && bằng(ra22(bài + "mảng g[2]\nhàm f() { mảng a[2]\nđiền(g, 5)\nđiền(a, 1)\ntrả_về tổng(g) * 100 + tổng(a) }", "f").kq, 1103));
  thử("bài có mảng khai trong hàm nhưng không đưa đi: không thêm mô tả, không đổi đầu hàm nhận mảng (byte y như trước)", () => {
    const h = hợp22("hàm g(d[]) { trả_về độ_dài(d) }\nmảng m[2]\nhàm f() { mảng a[2]\ntrả_về a[0] + g(m) }");
    return !h.includes("hoặc_loại_trừ") && hợp22("hàm g(d[]) { trả_về độ_dài(d) }\nhàm f() { mảng a[2]\ntrả_về g(a) }").includes("hoặc_loại_trừ");
  });
  thử("gọi từ ngoài hàm nhận mảng với số âm (không phải mô tả thật) thì dừng và báo; số âm đúng mô tả chỉ do bài tự đưa", () => {
    const f = G.chạy(b22(bài + "hàm f() { mảng a[2]\ntrả_về tổng(a) }")).tổng;
    const lời = st => { try { f(st); return "không báo"; } catch (e) { return G.lỗiChạy(e); } };
    return [-1, -4, -8, -1048584, -1048592, -2147483648, -7].every(st => lời(st) === `không có mảng số nguyên ở chỗ ${-st} (số thứ tự âm chỉ dùng khi bài tự đưa mảng khai trong hàm vào hàm khác)`)
      && bằng(lời(0), "không có mảng số nguyên số thứ tự 0 (bài chưa khai mảng số nguyên nào)");
  });
  // 30 dãy ngẫu nhiên (dài 1 đến 90): sắp xếp trộn trên mảng khai trong hàm, so với sort của JavaScript
  { let hạt = 22; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    const thân = mẫu.slice(mẫu.indexOf("// Ghép hai đoạn"), mẫu.indexOf("hàm chính()"));
    thử("30 dãy ngẫu nhiên: sắp xếp trộn trên mảng khai trong hàm ra y như sort của JavaScript", () => {
      for (let k = 0; k < 30; k++) {
        const ds = Array.from({ length: 1 + ngẫu(90) }, () => ngẫu(2001) - 1000);
        const r = ra22(thân + `hàm f() { mảng d[${ds.length}]\n` + ds.map((x, i) => `d[${i}] = ${x}`).join("\n") + `\nxếpTrộn(d, 0, ${ds.length - 1})\nin(${ds.map((_, i) => `d[${i}]`).join(', " ", ')})\ntrả_về 0 }`, "f");
        if (r.chữ !== [...ds].sort((a, b) => a - b).join(" ") + "\n") throw new Error(`${ds.join(",")} -> ${JSON.stringify(r)}`);
      }
      return true;
    });
  }
  thử("đưa mảng khai trong hàm: đổi tiếng bài mẫu qua 13 gói và @ rồi về vi y nguyên, chạy ra cùng chữ; trang có bài mẫu; đọc ngược qua mọi gói ra đúng byte", () => {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G: GT, C, đổiTiếng } = trangThử(html);
    const mẫuT = html.match(/tên: "Đưa mảng khai trong hàm vào hàm khác: sắp xếp trộn"[^`]*`([^`]*)`/)[1];
    if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/dua-mang-trong-ham.vi.cau";
    let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
    for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
      const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
      let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
      if (về !== mẫuT || a !== b) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
    }
    const bm = b22(mẫu);
    return [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(bm, gg), gg), bm); });
  });
}
// Bước 23: chạy song song (SIMD) qua cộng_mảng, nhân_mảng, tổng_mảng; tầng 3 có lệnh 128 bit (tiền tố 253)
{
  const G = require("./ghep.js"), crypto = require("crypto");
  const b23 = mã => biênDịch(mã, vi).byte, hợp23 = mã => biênDịch(mã, vi).hợpNgữ;
  const ra23 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b23(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/song-song.vi.cau"), "utf8");
  thử("bài mẫu chạy song song: thành tiền hóa đơn, tổng hóa đơn, điểm trung bình (mảng khai trong hàm); chay.js chạy được; mã băm ghim", () =>
    bằng(ra23(mẫu, "chính"), { kq: 0, chữ: "Món đầu: 25.0, món cuối: 25.0\nCả hóa đơn: 182.0\nĐiểm trung bình: 7.571428571428571\n" })
    && bằng(node("chay.js", "vi-du/song-song.vi.cau", "điểmTrungBình").trim(), "điểmTrungBình() = 7.571428571428571")
    && bằng(crypto.createHash("sha1").update(b23(mẫu)).digest("hex"), "f6fc80d4396a6a5eacf8990c4ec71d8f40a8b62e"));
  thử("tầng 3: lệnh song song ghép ra byte 253 rồi số lệnh LEB128, canh lề 2^4, làn một byte; đọc ngược ra đúng; gói chưa có tên hiện @253.174; làn quá số làn thì báo", () => {
    const t = "hàm f 0\n  biến 1\n  biến_128 1\n  nạp 0\n  đọc_ô_128 0\n  nạp 0\n  đọc_ô_128 16\n  cộng_4_nguyên\n  gán 1\n  lấy 1\n  lấy_làn_nguyên 3\nhết";
    const b = ghép(t, vi), s = [...b].map(x => x.toString(16).padStart(2, "0")).join(" ");
    return s.includes("fd 00 04 00") && s.includes("fd 00 04 10") && s.includes("fd ae 01") && s.includes("fd 1b 03") && bằng(đọcNgược(b, vi), t)
      && đọcNgược(b, nạpGói("en")).includes("@253.174") && đọcNgược(b, {}).includes("@0:11 1")
      && phảiLỗi(() => ghép("hàm f 0\n  biến_128 1\n  lấy 0\n  lấy_làn_thực 2\n  đổi_nguyên\nhết", vi), '"lấy_làn_thực" chỉ có làn 0 đến 1');
  });
  // Mảng ngẫu nhiên đủ cỡ (0 đến 21 phần tử, có phần dư), số nguyên (cả tràn) và số thực: so với vòng lặp JavaScript cùng thứ tự cộng
  { let hạt = 23; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    thử("120 bộ mảng ngẫu nhiên: cộng_mảng, nhân_mảng ra y như từng phần tử; tổng_mảng số nguyên y như cộng lần lượt (quay vòng 32 bit), số thực theo hai làn rồi phần dư", () => {
      let đã = 0;
      for (let k = 0; k < 120; k++) {
        const n = ngẫu(22), thực = k % 2 === 1;
        const sốN = () => ngẫu(2) ? ngẫu(2147483647) : -ngẫu(100), sốT = () => (ngẫu(200001) - 100000) / 7;
        const A = Array.from({ length: n }, thực ? sốT : sốN), B = Array.from({ length: n }, thực ? sốT : sốN);
        const kiểu = thực ? ": số_thực" : "", viết = x => thực ? (Number.isInteger(x) ? x.toFixed(1) : String(x)) : String(x);
        if (thực && [...A, ...B].some(x => String(x).includes("e"))) continue;
        const gán = (t, X) => X.map((x, i) => `${t}[${i}] = ${thực ? `${Math.trunc(x * 7)}.0 / 7.0` : x}`).join("\n");
        const bài = n === 0 ? null : `mảng a[${n}]${kiểu}\nmảng b[${n}]${kiểu}\nmảng c[${n}]${kiểu}\nhàm f() {\n${gán("a", A)}\n${gán("b", B)}\ncộng_mảng(c, a, b)\nin(${Array.from({ length: n }, (_, i) => `c[${i}]`).join(', " ", ')})\nnhân_mảng(c, c, b)\nin(${Array.from({ length: n }, (_, i) => `c[${i}]`).join(', " ", ')})\nin(tổng_mảng(a))\n}`;
        if (!bài) continue;
        const A2 = A.map(x => thực ? Math.trunc(x * 7) / 7 : x), B2 = B.map(x => thực ? Math.trunc(x * 7) / 7 : x);
        const cộng = A2.map((x, i) => thực ? x + B2[i] : (x + B2[i]) | 0), nhân = cộng.map((x, i) => thực ? x * B2[i] : Math.imul(x, B2[i]));
        let tổng;
        if (thực) { let s = 0, i = 0; if (n >= 2) { let l0 = A2[0], l1 = A2[1]; for (i = 2; i + 2 <= n; i += 2) { l0 += A2[i]; l1 += A2[i + 1]; } s = l0 + l1; } for (; i < n; i++) s += A2[i]; tổng = s; }
        else tổng = A2.reduce((s, x) => (s + x) | 0, 0);
        const vt = x => thực ? G.viếtSốThực(x) : String(x);
        const mong = [cộng.map(vt).join(" "), nhân.map(vt).join(" "), vt(tổng)].join("\n") + "\n", r = ra23(bài, "f");
        đã++; if (r.chữ !== mong) throw new Error(`n=${n} ${thực ? "thực" : "nguyên"}: ${JSON.stringify(r).slice(0, 300)} mong ${JSON.stringify(mong).slice(0, 300)}`);
      }
      return đã >= 100 || `chỉ chạy ${đã} bộ`;
    });
  }
  thử("song song trên tham số mảng, mảng khai trong hàm (cả khi đưa đi), đích trùng nguồn; mảng rỗng phần dư; khác số phần tử thì dừng và báo", () =>
    bằng(ra23("hàm gấpĐôi(d[]) { cộng_mảng(d, d, d) }\nhàm f() { mảng a[5]\ncho i = 0 đến 4 { a[i] = i }\ngấpĐôi(a)\ntrả_về tổng_mảng(a) }", "f").kq, 20)
    && bằng(ra23("hàm t(d[]: số_thực): số_thực { trả_về tổng_mảng(d) }\nmảng x[3]: số_thực\nhàm f(): số_thực { x[0] = 0.5; x[1] = 0.25; x[2] = 1.0\ntrả_về t(x) }", "f").kq, 1.75)
    && bằng(ra23("mảng a[3]\nmảng b[4]\nhàm f() { cộng_mảng(a, a, b) }", "f").lỗi, "hai mảng khác số phần tử (3 và 4); cộng_mảng, nhân_mảng cần các mảng cùng số phần tử")
    && bằng(ra23("mảng a[3]\nmảng b[3]\nmảng c[2]\nhàm f() { nhân_mảng(c, a, b) }", "f").lỗi, "hai mảng khác số phần tử (3 và 2); cộng_mảng, nhân_mảng cần các mảng cùng số phần tử")
    && bằng(ra23("hàm f() { mảng a[1]\na[0] = 9\ntrả_về tổng_mảng(a) }", "f").kq, 9));
  thử("lỗi song song: không phải mảng, hằng, khác loại mảng, thiếu đối, dùng sai chỗ", () =>
    phảiLỗi(() => b23("hàm f() { trả_về tổng_mảng(x) }"), 'Dòng 1: không có mảng "x" (tổng_mảng dùng cho mảng)')
    && phảiLỗi(() => b23("hằng N = 3\nhàm f() { trả_về tổng_mảng(N) }"), '"N" là hằng, không phải mảng')
    && phảiLỗi(() => b23("mảng a[2]\nmảng x[2]: số_thực\nhàm f() { cộng_mảng(a, a, x) }"), 'Dòng 3: "cộng_mảng" cần ba mảng cùng loại; "a" là mảng số nguyên, còn "x" là mảng số thực')
    && phảiLỗi(() => b23("mảng a[2]\nhàm f() { cộng_mảng(a, a) }"), '"cộng_mảng" nhận ba tên mảng: cộng_mảng(đích, a, b)')
    && phảiLỗi(() => b23("mảng a[2]\nhàm f() { cộng_mảng(a, a, 3) }"), 'gặp "3"')
    && phảiLỗi(() => b23("mảng a[2]\nhàm f() { biến s = cộng_mảng(a, a, a) }"), '"cộng_mảng" là lệnh ghi kết quả vào mảng đầu')
    && phảiLỗi(() => b23("mảng a[2]\nhàm f() { tổng_mảng(a) }"), '"tổng_mảng" cho ra một số, cần cất vào đâu đó')
    && phảiLỗi(() => b23("mảng a[2]\nhàm f() { trả_về tổng_mảng(a + 1) }"), '"tổng_mảng" nhận tên một mảng'));
  thử("song song: đổi tiếng bài mẫu qua 13 gói và @ rồi về vi y nguyên, chạy ra cùng chữ; trang có bài mẫu; đọc ngược qua mọi gói ra đúng byte", () => {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G: GT, C, đổiTiếng } = trangThử(html);
    const mẫuT = html.match(/tên: "Chạy song song: cộng_mảng, nhân_mảng, tổng_mảng"[^`]*`([^`]*)`/)[1];
    if (mẫuT !== mẫu.replace(/\n$/, "")) return "bài trên trang khác vi-du/song-song.vi.cau";
    let b = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => b += c).chính();
    for (const m of ["en", "zh", "ar", "hi", "ru", "ja", "ko", "id", "pt", "fr", "de", "es", "@"]) {
      const sang = đổiTiếng(mẫuT, "vi", m), về = đổiTiếng(sang, m, "vi"), gói = m === "@" ? {} : GT.nạpGói(m);
      let a = ""; GT.chạy(C.biênDịch(sang, gói).byte, c => a += c).chính();
      if (về !== mẫuT || a !== b || !sang.includes("@2:20")) return `${m}: ${JSON.stringify(sang.slice(0, 200))}`;
    }
    const bm = b23(mẫu);
    return [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(bm, gg), gg), bm); });
  });
}
// Bước 27: nối chuỗi (+), so sánh chuỗi (== !=), chuỗi_số(n); vùng chuỗi mới cấp chồng dần; tầng 3 có chép_vùng, đọc_byte, lưu_byte
{
  const G = require("./ghep.js");
  const b27 = mã => biênDịch(mã, vi).byte, hợp27 = mã => biênDịch(mã, vi).hợpNgữ;
  const ra27 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b27(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  thử("nối chuỗi: độ_dài đếm chữ của chuỗi mới; nối trong hàm, trả về, nối rỗng; so sánh == != (giống từng byte, hoa khác thường)", () =>
    bằng(ra27('hàm ghép(a: chuỗi, b: chuỗi): chuỗi { trả_về a + "-" + b }\nhàm f() { biến s = ghép("Cần", "Thơ")\nin(s, " ", độ_dài(s), " ", độ_dài(s + ""), " ", độ_dài("" + ""))\nin(s == "Cần-Thơ", s != "Cần-Thơ", "a" == "A", "" == "", "ab" == "abc", s == ghép("Cần", "Thơ"))\ntrả_về độ_dài(ghép(s, s)) }', "f"),
      { kq: 15, chữ: "Cần-Thơ 7 7 0\n100101\n" }));
  thử("chuỗi_số: số nguyên và số dài ra đúng chữ số, cả số âm nhỏ nhất; nối trong vòng lặp", () =>
    bằng(ra27("hàm f() { in(chuỗi_số(0) + \" \" + chuỗi_số(-2147483648) + \" \" + chuỗi_số(2147483647) + \" \" + chuỗi_số(-9223372036854775808) + \" \" + chuỗi_số(số_dài(10) * 1000000000000))\nbiến s = \"\"\ncho i = 1 đến 12 { s = s + chuỗi_số(i % 10) }\nin(s, \" \", độ_dài(s)) }", "f").chữ,
      "0 -2147483648 2147483647 -9223372036854775808 10000000000000\n123456789012 12\n"));
  // 400 số ngẫu nhiên (nguyên và dài): chuỗi_số ra y như String của JavaScript; so sánh chuỗi ngẫu nhiên y như ===
  { let hạt = 27; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    thử("400 số ngẫu nhiên: chuỗi_số y như String của JavaScript (số nguyên, số dài); 300 cặp chuỗi ngẫu nhiên: == y như ===", () => {
      const sn = Array.from({ length: 200 }, (_, k) => k % 9 === 0 ? [0, -1, 1, 2147483647, -2147483648][k % 5] : (ngẫu(2) ? 1 : -1) * ngẫu(2147483647));
      const sd = Array.from({ length: 200 }, (_, k) => BigInt.asIntN(64, (BigInt(ngẫu(2147483647)) << 33n) ^ BigInt(ngẫu(2147483647))) >> BigInt(ngẫu(60)));
      const f = G.chạy(b27("hàm a(n) { in(chuỗi_số(n)) }\nhàm d(n: số_dài) { in(chuỗi_số(n)) }"), c => ra += c); let ra = "";
      sn.forEach(x => f.a(x)); sd.forEach(x => f.d(x));
      if (ra !== [...sn, ...sd].map(x => String(x) + "\n").join("")) return "chuỗi_số khác String";
      const CHỮ = ["a", "b", "ă", "ơ", "😀", " "], ds = Array.from({ length: 300 }, () => [0, 1].map(() => Array.from({ length: ngẫu(4) }, () => CHỮ[ngẫu(CHỮ.length)]).join("")));
      const bài = "hàm f() {\n" + ds.map(([x, y]) => `  in(${JSON.stringify(x)} == ${JSON.stringify(y)}, ${JSON.stringify(x)} != ${JSON.stringify(y)})`).join("\n") + "\n}";
      return bằng(ra27(bài, "f").chữ, ds.map(([x, y]) => `${+(x === y)}${+(x !== y)}\n`).join(""));
    });
  }
  thử("in(\"a\" + s) in thẳng từng vế, không cấp chuỗi mới; bài chỉ có chuỗi cũ thì không có vùng chuỗi (byte y như trước)", () => {
    const h = hợp27('hàm f(s: chuỗi) { in("Chào " + s + "!") }'), h2 = hợp27('hàm f() { biến s = "a" + "b"\nin(s) }');
    return !h.includes("chép_vùng") && !h.includes("bộ_nhớ") && h2.includes("chép_vùng") && h2.includes("báo_hết_chỗ_chuỗi") && h2.startsWith("bộ_nhớ 17");
  });
  thử("nối quá nhiều (hết vùng chuỗi 1 MiB) thì dừng và báo bằng lời thường", () =>
    bằng(ra27('hàm f() { biến s = "abcdefghij"\ncho i = 1 đến 30 { s = s + s }\ntrả_về độ_dài(s) }', "f").lỗi.startsWith("hết chỗ cho chuỗi mới (cần thêm "), true));
  thử("lỗi nối, so sánh chuỗi: nối với số, so sánh với số, < > - với chuỗi, chuỗi_số của số thực, chuỗi, đứng một mình", () =>
    phảiLỗi(() => b27('hàm f() { biến s = "a" + 1 }'), "Dòng 1: nối chuỗi với số; đổi số ra chuỗi bằng chuỗi_số(n) trước")
    && phảiLỗi(() => b27('hàm f() { biến s = 1 == "a" }'), "Dòng 1: so sánh chuỗi với số")
    && phảiLỗi(() => b27('hàm f() { biến s = "a" < "b" }'), "chuỗi chỉ nối bằng + và so sánh bằng == hay != (không có < cho chuỗi)")
    && phảiLỗi(() => b27("hàm f() { biến s = chuỗi_số(1.5) }"), "chuỗi_số(...) đổi số nguyên hay số dài ra chuỗi; giá trị này là số thực")
    && phảiLỗi(() => b27('hàm f() { biến s = chuỗi_số("a") }'), "giá trị này là chuỗi")
    && phảiLỗi(() => b27("hàm f() { chuỗi_số(1) }"), 'Dòng 1: "chuỗi_số" cho ra một chuỗi, cần cất vào đâu đó'));
  thử("tầng 3: chép_vùng ghép ra 252 10 0 0, đọc_byte / lưu_byte canh lề 2^0; đọc ngược qua 13 gói và @ ra đúng byte; gói chưa có tên hiện @252.10; trang có bài 9 nối chuỗi chạy đúng", () => {
    const t = 'dữ_liệu "abcd"\nhàm f 0\n  nạp 4\n  nạp 0\n  nạp 2\n  chép_vùng\n  nạp 5\n  đọc_byte 0\n  nạp 6\n  nạp 90\n  lưu_byte 0\n  nạp 6\n  đọc_byte 0\n  cộng\nhết';
    const b = ghép(t, vi), s = [...b].map(x => x.toString(16).padStart(2, "0")).join(" "), bm = b27(fs.readFileSync(path.join(thư, "bai-hoc/09-noi-chuoi.vi.cau"), "utf8"));
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G: GT, C } = trangThử(html);
    const mẫuT = JSON.parse(html.match(/tên: "Bài 9: nối và so sánh chuỗi", chạy: \["_", \[\]\], mã: ("(?:[^"\\]|\\.)*")/)[1]);
    let a = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => a += c)._();
    return s.includes("fc 0a 00 00") && s.includes("2d 00 00") && s.includes("3a 00 00") && bằng(chạy(b).f(), 188) && đọcNgược(b, nạpGói("en")).includes("@252.10")
      && [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(bm, gg), gg), bm) || (() => { throw new Error(g); })(); })
      && bằng(a, "Lê Tuệ Nhi có 10 chữ\nBình phương: 1 4 9 16 25 \nĐúng mật khẩu\nHai chuỗi khác nhau: 1\n");
  });
}
// Bước 28: phép không dấu (32 bit xem như số từ 0 đến 2^32 - 1), mỗi phép đúng một lệnh máy; số_dài_không_dấu(x)
{
  const G = require("./ghep.js");
  const b28 = mã => biênDịch(mã, vi).byte, hợp28 = mã => biênDịch(mã, vi).hợpNgữ;
  const PHÉP28 = { dịch_phải_không_dấu: [118, (a, b) => (a >>> b) | 0], chia_không_dấu: [110, (a, b) => ((a >>> 0) / (b >>> 0)) | 0], dư_không_dấu: [112, (a, b) => ((a >>> 0) % (b >>> 0)) | 0],
    nhỏ_hơn_không_dấu: [73, (a, b) => +((a >>> 0) < (b >>> 0))], lớn_hơn_không_dấu: [75, (a, b) => +((a >>> 0) > (b >>> 0))],
    nhỏ_hơn_bằng_không_dấu: [77, (a, b) => +((a >>> 0) <= (b >>> 0))], lớn_hơn_bằng_không_dấu: [79, (a, b) => +((a >>> 0) >= (b >>> 0))] };
  { let hạt = 28; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    thử("7 phép không dấu: mỗi phép đúng một lệnh máy; 2000 cặp số ngẫu nhiên y như >>> của JavaScript; số_dài_không_dấu y như x >>> 0", () => {
      const tên = Object.keys(PHÉP28), f = G.chạy(b28(tên.map((t, k) => `hàm p${k}(a, b) { trả_về ${t}(a, b) }`).join("\n") + "\nhàm d(x): số_dài { trả_về số_dài_không_dấu(x) }"));
      const SỐ = [0, 1, -1, 2, 31, 32, 33, 2147483647, -2147483648, 10];
      for (let k = 0; k < 2000; k++) {
        const a = k % 5 === 0 ? SỐ[ngẫu(SỐ.length)] : ngẫu(2147483647) * (ngẫu(2) ? 1 : -1), b = (k % 3 === 0 ? SỐ[ngẫu(SỐ.length)] : ngẫu(2147483647) * (ngẫu(2) ? 1 : -1)) || 1;
        for (const [i, t] of tên.entries()) if (f["p" + i](a, b) !== PHÉP28[t][1](a, b)) return `${t}(${a}, ${b})`;
        if (f.d(a) !== BigInt(a >>> 0)) return `số_dài_không_dấu(${a})`;
      }
      return tên.every(t => hợp28(`hàm f(a, b) { trả_về ${t}(a, b) }`).split("\n").filter(d => d.trim() === t).length === 1);
    });
  }
  thử("chia_không_dấu, dư_không_dấu cho 0 thì báo chia cho 0; số_dài_không_dấu(-1) = 4294967295 in được, cộng với số dài được", () => {
    const f = G.chạy(b28("hàm c(a, b) { trả_về chia_không_dấu(a, b) }\nhàm r(a, b) { trả_về dư_không_dấu(a, b) }\nhàm d(): số_dài { trả_về số_dài_không_dấu(-1) + 1 }"));
    const lỗi = g => { try { g(); return ""; } catch (e) { return G.lỗiChạy(e); } };
    return lỗi(() => f.c(5, 0)).includes("chia cho 0") && lỗi(() => f.r(-5, 0)).includes("chia cho 0") && bằng(f.d(), 4294967296n);
  });
  thử("lỗi phép không dấu: số thực, chuỗi, số dài đưa vào; đứng một mình; số_dài_không_dấu của số thực, số dài, thiếu ngoặc", () =>
    phảiLỗi(() => b28("hàm f() { biến x = chia_không_dấu(1.5, 2) }"), "Dòng 1: chia_không_dấu chỉ dùng cho số nguyên; đối 1 là số thực")
    && phảiLỗi(() => b28('hàm f() { biến x = nhỏ_hơn_không_dấu(1, "a") }'), "Dòng 1:")
    && phảiLỗi(() => b28("hàm f() { biến x = dư_không_dấu(số_dài(1), 2) }"), "Dòng 1: dư_không_dấu bản này chưa dùng cho số dài")
    && phảiLỗi(() => b28("hàm f() { dịch_phải_không_dấu(1, 2) }"), 'Dòng 1: "dịch_phải_không_dấu" cho ra một số, cần cất vào đâu đó')
    && phảiLỗi(() => b28("hàm f() { biến x = số_dài_không_dấu(1.5) }"), "Dòng 1: số_dài_không_dấu(...) đổi một số nguyên 32 bit; giá trị này là số thực")
    && phảiLỗi(() => b28("hàm f() { biến x = số_dài_không_dấu(số_dài(1)) }"), "giá trị này là số dài rồi")
    && phảiLỗi(() => b28("hàm f() { số_dài_không_dấu(1) }"), 'Dòng 1: "số_dài_không_dấu" cho ra một số dài, cần cất vào đâu đó')
    && phảiLỗi(() => b28("hàm f() { biến x = số_dài_không_dấu }"), "đổi một số nguyên sang số dài, xem 32 bit như số không âm"));
  thử("bài mẫu khong-dau chạy đúng ở chay.js và trên trang; đọc ngược qua 13 gói và @ ra đúng byte; gói chưa có tên hiện @118 @173", () => {
    const mẫu = fs.readFileSync(path.join(thư, "vi-du/khong-dau.vi.cau"), "utf8"), bm = b28(mẫu);
    const đúng = "-1 dịch phải 28 chỗ, giữ dấu: -1, không dấu: 15\n-1 xem như không dấu: 4294967295\n-1 chia không dấu cho 2: 2147483647\n-7 dư không dấu khi chia 10: 9\n-1 < 5 có dấu: 1, không dấu: 0\n-2 nằm ngoài 0..9\n-1 nằm ngoài 0..9\n10 nằm ngoài 0..9\n11 nằm ngoài 0..9\n";
    const trộn = x => { x ^= x >>> 16; x = Math.imul(x, 73244475); x ^= x >>> 16; return x >>> 0; };
    const đủ = đúng + `Mã băm của 1, 2, 3: ${trộn(1)} ${trộn(2)} ${trộn(3)}\n`;
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G: GT, C } = trangThử(html);
    const mẫuT = JSON.parse(html.match(/tên: "Phép không dấu: dịch, chia, so sánh, mã băm", chạy: \["chính", \[\]\], mã: ("(?:[^"\\]|\\.)*")/)[1]);
    let a = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => a += c).chính();
    const en = đọcNgược(bm, nạpGói("en"));
    return bằng(node("chay.js", "vi-du/khong-dau.vi.cau", "chính"), đủ + "chính() = 0\n") && bằng(a, đủ) && en.includes("@118") && en.includes("@173")
      && [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(bm, gg), gg), bm) || (() => { throw new Error(g); })(); });
  });
}
// Bước 29: mảng số dài (mảng a[n]: số_dài, tham số d[]: số_dài), đánh số riêng; cộng_mảng, nhân_mảng, tổng_mảng cho số dài
{
  const G = require("./ghep.js");
  const b29 = mã => biênDịch(mã, vi).byte;
  const ra29 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b29(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  thử("mảng số dài ngoài hàm, trong hàm, tham số: đọc ghi đúng 64 bit, số nguyên gán vào tự đổi; mảng trong hàm đưa sang hàm khác, đệ quy", () =>
    bằng(ra29("mảng a[3]: số_dài\nhàm t(d[]: số_dài): số_dài { biến s = số_dài(0)\ncho i = 0 đến độ_dài(d) - 1 { s = s + d[i] }\ntrả_về s }\n"
      + "hàm sâu(k): số_dài { mảng m[2]: số_dài\nm[0] = số_dài(k) * 4000000000\nm[1] = nếu (k > 0) { sâu(k - 1) } không_thì { số_dài(0) }\ntrả_về t(m) }\n"
      + "hàm f(): số_dài { a[0] = -9223372036854775807 - 1\na[1] = 5\na[2] = 9223372036854775807\nin(a[0], \" \", a[1], \" \", a[2], \" \", t(a))\ntrả_về sâu(3) }", "f"),
      { kq: 24000000000n, chữ: "-9223372036854775808 5 9223372036854775807 4\n" }));
  { let hạt = 29; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    thử("120 bộ mảng số dài ngẫu nhiên (số phần tử lẻ, chẵn, 0, 1): cộng_mảng, nhân_mảng, tổng_mảng y như BigInt quay vòng 64 bit", () => {
      for (let k = 0; k < 120; k++) {
        const n = k < 4 ? k : 1 + ngẫu(9), x = () => BigInt.asIntN(64, (BigInt(ngẫu(2147483647)) << 33n) ^ BigInt(ngẫu(2147483647)) ^ BigInt(ngẫu(8)));
        const a = Array.from({ length: n }, x), b = Array.from({ length: n }, x);
        const khai = (t, v) => v.map((y, i) => `${t}[${i}] = ${y}`).join("\n");
        const mã = `hàm f() { mảng a[${n || 1}]: số_dài\nmảng b[${n || 1}]: số_dài\nmảng c[${n || 1}]: số_dài\nmảng d[${n || 1}]: số_dài\n${khai("a", a)}\n${khai("b", b)}\ncộng_mảng(c, a, b)\nnhân_mảng(d, a, b)\n`
          + `cho i = 0 đến ${(n || 1) - 1} { in(c[i], " ", d[i]) }\nin(tổng_mảng(a)) }`;
        const n1 = n || 1, a1 = n ? a : [0n], b1 = n ? b : [0n];
        const đúng = a1.map((y, i) => `${BigInt.asIntN(64, y + b1[i])} ${BigInt.asIntN(64, y * b1[i])}\n`).join("") + `${BigInt.asIntN(64, a1.reduce((s, y) => s + y, 0n))}\n`;
        const r = ra29(mã, "f"); if (r.chữ !== đúng) return `n = ${n1}: ${r.lỗi ?? r.chữ}`;
      }
      return true;
    });
  }
  thử("ba loại mảng cùng bài: mỗi loại đánh số riêng từ 0; gọi từ ngoài với số sai thì báo không có mảng số dài; mô tả mảng trong hàm kiểm đúng loại", () => {
    const f = G.chạy(b29("mảng n1[2]\nmảng t1[2]: số_thực\nmảng d1[3]: số_dài\nmảng d2[4]: số_dài\nhàm đếm(d[]: số_dài) { trả_về độ_dài(d) }\nhàm đếmT(d[]: số_thực) { trả_về độ_dài(d) }\nhàm g() { trả_về đếm(d1) * 10 + đếm(d2) + đếmT(t1) * 100 }"));
    const lỗi = g => { try { g(); return ""; } catch (e) { return G.lỗiChạy(e); } };
    return bằng(f.g(), 234) && bằng(f.đếm(1), 4) && bằng(lỗi(() => f.đếm(2)), G.lờiKhôngCóMảng(2, 2, "dài"))
      && bằng(G.lờiKhôngCóMảng(2, 2, "dài"), "không có mảng số dài số thứ tự 2 (bài có 2 mảng số dài, số thứ tự từ 0 đến 1, theo thứ tự khai)")
      && bằng(lỗi(() => f.đếm(-8)).startsWith("không có mảng số dài ở chỗ 8"), true);
  });
  thử("lỗi mảng số dài: gán số thực, gán chuỗi; đưa mảng số dài vào tham số mảng số nguyên và ngược lại; cộng_mảng khác loại", () =>
    phảiLỗi(() => b29("mảng a[2]: số_dài\nhàm f() { a[0] = 1.5 }"), "chỗ này cần một số dài (số nguyên), còn giá trị là số thực")
    && phảiLỗi(() => b29('mảng a[2]: số_dài\nhàm f() { a[0] = "x" }'), "còn giá trị là chuỗi")
    && phảiLỗi(() => b29("mảng a[2]: số_dài\nhàm g(d[]) { trả_về 0 }\nhàm f() { g(a) }"), 'Dòng 3: đối 1 của hàm "g" (tham số "d") là mảng số nguyên, còn "a" là mảng số dài')
    && phảiLỗi(() => b29("mảng a[2]\nhàm g(d[]: số_dài) { trả_về 0 }\nhàm f() { g(a) }"), "là mảng số dài, còn \"a\" là mảng số nguyên")
    && phảiLỗi(() => b29("mảng a[2]: số_dài\nmảng b[2]: số_thực\nhàm f() { cộng_mảng(a, a, b) }"), '"a" là mảng số dài, còn "b" là mảng số thực'));
  thử("tầng 3: đọc_ô_dài / lưu_ô_dài canh lề 2^3, cộng_2_dài, nhân_2_dài, lấy_làn_dài (làn 0, 1); bài mẫu chạy đúng ở chay.js và trang, đọc ngược qua 13 gói và @ ra đúng byte", () => {
    const t = "hàm f 0\n  biến_dài 1\n  nạp 0\n  nạp_dài 7\n  lưu_ô_dài 8\n  nạp 0\n  đọc_ô_dài 8\n  gán 0\n  lấy 0\n  đổi_nguyên_dài\nhết";
    const b = ghép("bộ_nhớ 1\n" + t, vi), s = [...b].map(x => x.toString(16).padStart(2, "0")).join(" ");
    const mẫu = fs.readFileSync(path.join(thư, "vi-du/mang-dai.vi.cau"), "utf8"), bm = b29(mẫu);
    const đúng = "Số Fibonacci thứ 90: 2880067194370816120\nTổng 91 số đầu: 7540113804746346428 (đúng bằng số thứ 92 trừ 1)\n20! = 2432902008176640000\nThành tiền: 500000 7500000000 9900000000, tổng 17400500000\n";
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G: GT, C } = trangThử(html);
    const mẫuT = JSON.parse(html.match(/tên: "Mảng số dài: Fibonacci thứ 90, giai thừa, thành tiền", chạy: \["chính", \[\]\], mã: ("(?:[^"\\]|\\.)*")/)[1]);
    let a = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => a += c).chính();
    const hợp = biênDịch(mẫu, vi).hợpNgữ;
    return s.includes("37 03 08") && s.includes("29 03 08") && bằng(chạy(b).f(), 7) && phảiLỗi(() => ghép("hàm f 0\n  lấy_làn_dài 2\nhết", vi), "chỉ có làn 0 đến 1")
      && ["cộng_2_dài", "nhân_2_dài", "lấy_làn_dài", "đọc_ô_dài", "lưu_ô_dài"].every(w => hợp.includes(w))
      && bằng(node("chay.js", "vi-du/mang-dai.vi.cau", "chính"), đúng + "chính() = 0\n") && bằng(a, đúng) && đọcNgược(bm, nạpGói("en")).includes("@253.213")
      && [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(bm, gg), gg), bm) || (() => { throw new Error(g); })(); });
  });
}
// Bước 30: số thực 32 bit (số_thực_32): biến, tham số, kết quả, mảng, phép tính, so sánh, in ngắn nhất; tầng 3 có lệnh _thực_32
{
  const G = require("./ghep.js"), f = Math.fround;
  const b30 = mã => biênDịch(mã, vi).byte;
  const ra30 = (mã, tên, ...đ) => { let chữ = ""; try { return { kq: G.chạy(b30(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  { let hạt = 30; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    thử("2000 cặp số ngẫu nhiên: + - * / và so sánh số thực 32 bit y như Math.fround; đổi từ số nguyên, số dài, số thực y như Math.fround", () => {
      const ff = G.chạy(b30("hàm c(a: số_thực_32, b: số_thực_32): số_thực_32 { trả_về a + b }\nhàm t(a: số_thực_32, b: số_thực_32): số_thực_32 { trả_về a - b }\nhàm n(a: số_thực_32, b: số_thực_32): số_thực_32 { trả_về a * b }\nhàm h(a: số_thực_32, b: số_thực_32): số_thực_32 { trả_về a / b }\n"
        + "hàm s(a: số_thực_32, b: số_thực_32) { trả_về (a < b) * 1 + (a == b) * 2 + (a > b) * 4 + (a <= b) * 8 + (a >= b) * 16 + (a != b) * 32 }\nhàm ti(x): số_thực_32 { trả_về x }\nhàm td(x: số_dài): số_thực_32 { trả_về x }\nhàm tt(x: số_thực): số_thực_32 { trả_về số_thực_32(x) }\nhàm pn(x: số_thực_32) { trả_về phần_nguyên(x) }"));
      const SỐ = [0, -0, 1, -1, 0.1, 1e38, -1e-38, 1.5e-45, 3.4028234663852886e38, Infinity, -Infinity, NaN, 16777217];
      const lấy = () => ngẫu(6) === 0 ? SỐ[ngẫu(SỐ.length)] : f((ngẫu(2) ? 1 : -1) * ngẫu(2147483647) / (1 + ngẫu(100000)) * 10 ** (ngẫu(20) - 10));
      const như = (x, y) => Object.is(x, y) || (Number.isNaN(x) && Number.isNaN(y));
      for (let k = 0; k < 2000; k++) {
        const a = f(lấy()), b = f(lấy());
        if (!như(ff.c(a, b), f(a + b)) || !như(ff.t(a, b), f(a - b)) || !như(ff.n(a, b), f(a * b)) || !như(ff.h(a, b), f(a / b))) return `phép tính ${a} ${b}`;
        const ss = (a < b) * 1 + (a == b) * 2 + (a > b) * 4 + (a <= b) * 8 + (a >= b) * 16 + (a != b) * 32; if (ff.s(a, b) !== ss) return `so sánh ${a} ${b}`;
        const i = (ngẫu(2) ? 1 : -1) * ngẫu(2147483647), d = BigInt.asIntN(64, (BigInt(ngẫu(2147483647)) << 33n) ^ BigInt(ngẫu(2147483647))), x = (ngẫu(2) ? 1 : -1) * ngẫu(2147483647) / 7 * 10 ** (ngẫu(80) - 40);
        if (!như(ff.ti(i), f(i)) || !như(ff.td(d), f(Number(d))) || !như(ff.tt(x), f(x))) return `đổi ${i} ${d} ${x}`;
        if (Number.isFinite(a) && Math.abs(a) < 2e9 && ff.pn(a) !== Math.floor(a)) return `phần_nguyên ${a}`;
      }
      return true;
    });
  }
  thử("in số thực 32 bit theo cách ngắn nhất (0.1, 0.33333334, 1.0000001, 16777216.0, inf, nan, -0.0); viếtGiáTrị, đối số làm tròn về 32 bit", () =>
    bằng(ra30('hàm f() { biến x = số_thực_32(0.1)\nin(x, " ", số_thực_32(1) / 3, " ", số_thực_32(16777217), " ", x / 0, " ", (x - x) / (x - x), " ", -số_thực_32(0))\nbiến s = số_thực_32(0)\ncho i = 1 đến 10 { s = s + 0.1 }\nin(s) }', "f").chữ,
      "0.1 0.33333334 16777216.0 inf nan -0.0\n1.0000001\n")
    && bằng(G.viếtSốThực32(f(3.3)), "3.3") && bằng(G.viếtSốThực32(f(1e-45)), "1e-45") && bằng(G.viếtSốThực32(f(3.4028234663852886e38)), "3.4028235e+38")
    && bằng(G.đốiSố(["3.3"], 1, "g", [G.SỐ_THỰC_32]), [f(3.3)]) && bằng(G.viếtGiáTrị(f(0.1), G.SỐ_THỰC_32), "0.1"));
  thử("trộn kiểu: số viết sẵn và số nguyên đi với số thực 32 bit ra số thực 32 bit; đi với biến số thực 64 bit ra số thực 64 bit; gán 64 bit vào chỗ 32 bit thì làm tròn; nếu ra số thực 32 bit; căn_bậc_hai nhận được", () =>
    bằng(ra30('hàm f() { biến x = số_thực_32(0.1)\nbiến d = 0.1\nbiến y = x + 0.2\nbiến z = x + d\nbiến n = x * 2\nin(y, " ", z, " ", n, " ", nếu (x > 0) { x } không_thì { 1 }, " ", căn_bậc_hai(x * 40))\nx = d * 3\nin(x) }', "f").chữ,
      `0.3 ${f(0.1) + 0.1} 0.2 0.1 ${G.viếtSốThực(Math.sqrt(f(f(0.1) * 40)))}\n0.3\n`));
  thử("mảng số thực 32 bit ngoài hàm, trong hàm, tham số; cộng_mảng, nhân_mảng, tổng_mảng (4 số một lần) đúng với 0 đến 9 phần tử; đánh số riêng, gọi từ ngoài sai số thì báo không có mảng số thực 32 bit", () => {
    for (let n = 1; n <= 9; n++) {
      const a = Array.from({ length: n }, (_, i) => f(i * 1.1 + 0.3)), b = Array.from({ length: n }, (_, i) => f(2.5 - i * 0.7));
      const mã = `hàm f() { mảng a[${n}]: số_thực_32\nmảng b[${n}]: số_thực_32\nmảng c[${n}]: số_thực_32\n${a.map((x, i) => `a[${i}] = ${G.viếtSốThực32(x)}`).join("\n")}\n${b.map((x, i) => `b[${i}] = ${G.viếtSốThực32(x)}`).join("\n")}\ncộng_mảng(c, a, b)\nnhân_mảng(c, c, a)\nin(c[${n - 1}], " ", tổng_mảng(c)) }`;
      const c = a.map((x, i) => f(f(x + b[i]) * x)); let làn = [0, 0, 0, 0], k = 0; for (; k + 4 <= n; k += 4) làn = làn.map((s, j) => f(s + c[k + j])); let t = f(f(f(làn[0] + làn[1]) + làn[2]) + làn[3]); for (; k < n; k++) t = f(t + c[k]);
      const r = ra30(mã, "f"); if (r.chữ !== `${G.viếtSốThực32(c[n - 1])} ${G.viếtSốThực32(t)}\n`) return `n = ${n}: ${r.lỗi ?? r.chữ}`;
    }
    const g = G.chạy(b30("mảng a[2]: số_thực_32\nmảng b[3]: số_thực\nhàm đếm(d[]: số_thực_32) { trả_về độ_dài(d) }\nhàm h() { trả_về đếm(a) }"));
    const lỗi = x => { try { x(); return ""; } catch (e) { return G.lỗiChạy(e); } };
    return bằng(g.h(), 2) && bằng(lỗi(() => g.đếm(1)), G.lờiKhôngCóMảng(1, 1, "thực32")) && bằng(G.lờiKhôngCóMảng(1, 1, "thực32"), "không có mảng số thực 32 bit số thứ tự 1 (bài có 1 mảng số thực 32 bit, số thứ tự từ 0 đến 0, theo thứ tự khai)");
  });
  thử("lỗi số thực 32 bit: % , chuỗi, làm chỉ số, điều kiện, gán vào số nguyên, hàm toán chưa có, phép bit, số_thực_32 đứng một mình hay của chuỗi, số quá lớn, đưa nhầm loại mảng", () =>
    phảiLỗi(() => b30("hàm f() { biến x = số_thực_32(1) % 2 }"), "phép % (chia lấy dư) chỉ dùng cho số nguyên")
    && phảiLỗi(() => b30('hàm f() { biến x = số_thực_32("a") }'), "đổi một số sang số thực 32 bit; giá trị này là chuỗi")
    && phảiLỗi(() => b30("mảng a[3]\nhàm f() { trả_về a[số_thực_32(1)] }"), "chỉ số phải là số nguyên")
    && phảiLỗi(() => b30("hàm f() { nếu (số_thực_32(1)) { trả_về 1 } }"), "điều kiện là số thực")
    && phảiLỗi(() => b30("hàm f() { biến n = 1\nn = số_thực_32(1) }"), 'biến "n" là số nguyên, không gán số thực được')
    && phảiLỗi(() => b30("hàm f() { biến x = giá_trị_tuyệt_đối(số_thực_32(1)) }"), "giá_trị_tuyệt_đối bản này chưa dùng cho số thực 32 bit")
    && phảiLỗi(() => b30("hàm f() { biến x = và_bit(số_thực_32(1), 1) }"), "và_bit chỉ dùng cho số nguyên")
    && phảiLỗi(() => b30("hàm f() { số_thực_32(1) }"), 'Dòng 1: "số_thực_32" cho ra một số thực 32 bit, cần cất vào đâu đó')
    && phảiLỗi(() => b30("hàm f() { biến x = số_thực_32 }"), "đổi một số sang số thực 32 bit")
    && phảiLỗi(() => b30("hàm f() { biến x = số_thực_32(1000000000000000000000000000000000000000.0) }"), "vượt giới hạn số thực 32 bit")
    && phảiLỗi(() => b30("mảng a[2]: số_thực_32\nhàm g(d[]: số_thực) { trả_về 0 }\nhàm f() { g(a) }"), '"a" là mảng số thực 32 bit')
    && phảiLỗi(() => b30("hàm f(x: số_thực_32): số_dài { trả_về x }"), "còn giá trị là số thực 32 bit"));
  thử("tầng 3: nạp_thực_32 (4 byte), tham_số_thực_32, kết_quả_thực_32, biến_thực_32, đọc_ô_thực_32 canh lề 2^2, lấy_làn_thực_32 (làn 0 đến 3); ghi hai lần thì báo; bài mẫu chạy đúng ở chay.js và trang, đọc ngược qua 13 gói và @ ra đúng byte", () => {
    const t = "hàm f 1\n  tham_số_thực_32 0\n  kết_quả_thực_32\n  biến_thực_32 1\n  nạp 0\n  nạp_thực_32 2.5\n  lưu_ô_thực_32 4\n  nạp 0\n  đọc_ô_thực_32 4\n  lấy 0\n  nhân_thực_32\nhết";
    const b = ghép(t, vi), s = [...b].map(x => x.toString(16).padStart(2, "0")).join(" ");
    const mẫu = fs.readFileSync(path.join(thư, "vi-du/so-thuc-32.vi.cau"), "utf8"), bm = b30(mẫu);
    const đúng = "1/3 ở 32 bit: 0.33333334, ở 64 bit: 0.3333333333333333\nCộng 0.1 mười lần: 1.0000001 (32 bit) và 0.9999999999999999 (64 bit)\n16777217 ở 32 bit thành 16777216.0 (từ 2^24 trở lên, số nguyên lẻ không giữ đúng được)\nĐiểm trung bình: 7.85\nPhần nguyên của 9.99: 9\n";
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G: GT, C } = trangThử(html);
    const mẫuT = JSON.parse(html.match(/tên: "Số thực 32 bit: gọn hơn, ít chữ số hơn", chạy: \["chính", \[\]\], mã: ("(?:[^"\\]|\\.)*")/)[1]);
    let a = ""; GT.chạy(C.biênDịch(mẫuT, vi).byte, c => a += c).chính();
    return s.includes("43 00 00 20 40") && s.includes("38 02 04") && s.includes("2a 02 04") && bằng(chạy(b).f(3), 7.5) && phảiLỗi(() => ghép("hàm f 0\n  lấy_làn_thực_32 4\nhết", vi), "chỉ có làn 0 đến 3")
      && phảiLỗi(() => ghép("hàm f 0\n  kết_quả_thực_32\n  kết_quả_thực_32\nhết", vi), "chỉ ghi một lần") && phảiLỗi(() => ghép("hàm f 0\n  nạp_thực_32 1e39\nhết", vi), "vượt giới hạn số thực 32 bit")
      && bằng(đọcNgược(ghép("hàm f 0\n  kết_quả_thực_32\n  nạp_thực_32 0.1\nhết", vi), vi).includes("nạp_thực_32 0.1"), true)
      && bằng(node("chay.js", "vi-du/so-thuc-32.vi.cau", "chính"), đúng + "chính() = 0\n") && bằng(a, đúng) && đọcNgược(bm, nạpGói("en")).includes("@0:13")
      && [...góiCóSẵn(), "@"].every(g => { const gg = g === "@" ? {} : nạpGói(g); return giống(ghép(đọcNgược(bm, gg), gg), bm) || (() => { throw new Error(g); })(); });
  });
}
// Trò chơi mẫu tro-choi/: cờ ca-rô (máy không thua) và Game of Life viết bằng tiếng Việt
thử("tro-choi: kiem-tra.js đạt hết; game.wasm, game.html khớp với game.vi.cau; game.wasm ghim mã băm (byte y như trình dịch bản đầu)", () => {
  const b = fs.readFileSync(path.join(thư, "tro-choi/game.wasm"));
  return node("tro-choi/kiem-tra.js").trim().endsWith("Tất cả đạt") && node("tro-choi/xay.js", "--kiem").includes("khớp với game.vi.cau")
    && bằng(require("crypto").createHash("sha1").update(b).digest("hex").slice(0, 12), "9194289a993e");
});
// Thuần Việt khi dùng: mọi lời chay.js in ra (cả lỗi tệp của Node) là tiếng Việt, không lọt chữ tiếng Anh
{
  const os = require("os"), tạm = fs.mkdtempSync(path.join(os.tmpdir(), "tv-"));
  const lệnh = (...đ) => { try { return execFileSync(process.execPath, ["chay.js", ...đ], { cwd: thư, encoding: "utf8", input: "", stdio: "pipe" }); } catch (e) { return "LỖI " + e.stdout + e.stderr; } };
  const tệp = (tên, mã) => { const t = path.join(tạm, tên); fs.writeFileSync(t, mã); return t; };
  // Chữ tiếng Anh hay lọt ra từ Node hay từ máy chạy WebAssembly
  const CẤM = /\b(Error|error|no such|undefined|null|TypeError|RangeError|SyntaxError|RuntimeError|CompileError|at [\w.<]+ \(|expected|unexpected|invalid|cannot|out of bounds|divide|unreachable|overflow|Maximum|exceeded|ENOENT|EISDIR|ENOTDIR|EACCES|directory|function|WebAssembly|i32|i64|f32|f64)\b/;
  const thuầnViệt = s => { const m = s.match(CẤM); if (m) throw new Error(`lọt chữ "${m[0]}": ${s.trim().slice(0, 200)}`); return true; };
  thử("lỗi tệp của Node đổi ra lời thường: không có tệp, là thư mục, ghi vào thư mục chưa có", () =>
    bằng(lệnh(path.join(tạm, "khong-co.vi.cau")).trim(), `LỖI Lỗi: không đọc được "${path.join(tạm, "khong-co.vi.cau")}": không có tệp hay thư mục này`)
    && bằng(lệnh(tạm).trim(), `LỖI Lỗi: không đọc được "${tạm}": đây là thư mục, không phải tệp`)
    && bằng(lệnh(tệp("a.vi.cau", "hàm f() { trả_về 1 }"), "--ra", path.join(tạm, "chua-co", "a.wasm")).trim(), `LỖI Lỗi: không ghi được "${path.join(tạm, "chua-co", "a.wasm")}": không có tệp hay thư mục này`));
  thử("tùy chọn lạ hay thiếu chữ sau tùy chọn thì báo, kèm cách dùng", () =>
    lệnh(tệp("b.vi.cau", "hàm f() { trả_về 1 }"), "f", "--la").startsWith('LỖI Lỗi: không biết tùy chọn "--la"\nCách dùng:')
    && lệnh(path.join(tạm, "b.vi.cau"), "--doc").startsWith("LỖI Lỗi: sau --doc cần viết thêm một chữ\nCách dùng:")
    && lệnh().startsWith("LỖI Cách dùng: node chay.js") && bằng(lệnh(path.join(tạm, "b.vi.cau"), "f", "-5").trim(), 'LỖI Lỗi: Hàm "f" cần 0 đối, đưa 1'));
  thử("bài trống (hay chỉ có chú thích) thì báo bài trống", () =>
    bằng(lệnh(tệp("trong.vi.cau", "// chưa viết gì\n\n")).trim(), `LỖI Lỗi: bài trống: tệp "${path.join(tạm, "trong.vi.cau")}" chưa có lệnh nào`));
  thử("số nguyên viết sẵn quá lớn cho số nguyên 32 bit: báo dòng và cách khai số dài bằng lời thường", () =>
    bằng(lệnh(tệp("to.vi.cau", "hàm f(): số_nguyên {\n trả_về 99999999999 }"), "f").trim(), "LỖI Lỗi: Dòng 2: hàm \"f\" trả về số nguyên, còn giá trị này là số dài (khai hàm trả số dài: hàm f(...): số_dài { ... })"));
  thử("lỗi lạ của máy chạy thì có lời tiếng Việt đi trước; lời của hàm có sẵn giữ nguyên", () =>
    bằng(require("./ghep.js").lỗiChạy(new WebAssembly.RuntimeError("abc")), "lỗi lạ, máy báo: abc") && bằng(require("./ghep.js").lỗiChạy(new Error("hết dữ liệu nhập")), "hết dữ liệu nhập"));
  const BÀI_LỖI = ["hàm chính() { biến x = }", "hàm chính() { trả_về y }", "hàm chính() { biến a = 0\n trả_về 5 / a }", "mảng a[3]\nhàm chính() { trả_về a[5] }",
    "hàm f(n) { trả_về f(n + 1) }\nhàm chính() { trả_về f(0) }", "hàm chính() { nếu (1) { trả_về 1 }", "hàm chính() { trả_về 1 $ 2 }", "hàm chính() { trả_về nhập() }",
    "hàm chính() { in(\"abc) }", "hàm chính(): số_nguyên { trả_về 99999999999 }", "hàm f(a) { trả_về a }\nhàm chính() { trả_về f(1, 2) }", "hàm chính() { biến x = 1e999 }",
    "hàm chính() { biến a = -2147483648\n trả_về a / -1 }", "hàm chính() { trả_về phần_nguyên(1.0 / 0.0) }", "hàm chính(): số_nguyên { trả_về nhập_thực() }", "chào", "hàm chính() { mảng b[999999999] }"];
  thử(`${BÀI_LỖI.length} bài lỗi thường gặp qua chay.js: lời báo đều là tiếng Việt, mở đầu bằng "Lỗi:"`, () =>
    BÀI_LỖI.every((m, k) => { const r = lệnh(tệp(`l${k}.vi.cau`, m), "chính"); if (!r.startsWith("LỖI Lỗi: ")) throw new Error(`bài ${k} không báo lỗi: ${r.slice(0, 100)}`); return thuầnViệt(r); }));
  fs.rmSync(tạm, { recursive: true });
}
// Bước 24: bài chạy thẳng (lệnh viết ngoài hàm, như in(1 + 1)) và bài học bai-hoc/:
// mã trong bài học phải y như tệp mẫu, chữ in ra ghi trong bài học phải y như chạy thật
{
  const { TÊN_CHẠY_THẲNG } = require("./cau.js");
  const chạyThẳng = (m, vào = "") => { let ra = ""; chạy(biênDịch(m, vi).byte, s => { ra += s; }, vào)[TÊN_CHẠY_THẲNG](); return ra; };
  const lệnh24 = (vào, ...đ) => { try { return execFileSync(process.execPath, ["chay.js", ...đ], { cwd: thư, encoding: "utf8", input: vào, stdio: "pipe" }); } catch (e) { return e.stdout + e.stderr; } };
  thử("bài chạy thẳng: in(1 + 1) in ra 2; lệnh xen giữa hàm chạy theo thứ tự; hàm khai sau vẫn gọi được; mảng, hằng, nhập dùng được", () =>
    bằng(chạyThẳng("in(1 + 1)"), "2\n") && bằng(chạyThẳng("biến x = 3\nin(x)\nhàm f(n) { trả_về n * 2 }\nin(f(x))"), "3\n6\n")
    && bằng(chạyThẳng("mảng a[2]\nhằng K = 4\na[1] = K\nin(a[1] + nhập())", "5"), "9\n")
    && bằng(chạyThẳng("cho i = 1 đến 3 { nếu (i == 2) { thoát } in(i) }\nin(\"xong\")"), "1\nxong\n"));
  thử("bài chỉ có hàm không thêm hàm ẩn; đặt trùng tên hàm ẩn thì báo; lời báo gọi là phần chạy thẳng; dấu lạ ở ngoài hàm báo như cũ", () =>
    bằng(tháo(biênDịch("hàm f() { trả_về 1 }", vi).byte).map(h => h.tên), ["f"])
    && bằng(tháo(biênDịch("in(1)\nhàm g() { trả_về 1 }", vi).byte).map(h => h.tên), [TÊN_CHẠY_THẲNG, "g"])
    && phảiLỗi(() => biênDịch("in(1)\nhàm _() { trả_về 1 }", vi), 'không đặt tên hàm là "_"')
    && phảiLỗi(() => biênDịch("in(b)", vi), 'Dòng 1: phần chạy thẳng chưa có biến "b"')
    && phảiLỗi(() => biênDịch("hằng N = 2 + 3\nin(N)", vi), 'Dòng 1: phải bắt đầu bằng từ khai báo hàm (hoặc mảng, hằng), gặp "+"'));
  thử("chay.js: bài chạy thẳng không ghi tên hàm thì chạy và không in dòng kết quả; ghi tên hàm thì chạy hàm đó; --doc in lệnh tầng 3", () =>
    bằng(lệnh24("", "bai-hoc/01-mot-cong-mot.vi.cau"), "2\n") && bằng(lệnh24("", "bai-hoc/05-ham.vi.cau", "bìnhPhương", "9"), "bìnhPhương(9) = 81\n")
    && lệnh24("", "bai-hoc/01-mot-cong-mot.vi.cau", "--doc", "vi").includes(`hàm ${TÊN_CHẠY_THẲNG} 0`));
  thử("trang chạy thử: nhận in(1 + 1) là câu (tầng 3 thì không), mã nhúng biên dịch và chạy được hàm ẩn", () => {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G, C } = trangThử(html);
    const làCâu = new Function("return " + html.match(/const làCâu = (.*);\n/)[1])();
    let ra = ""; G.chạy(C.biênDịch("in(1 + 1)", vi).byte, s => { ra += s; })[C.TÊN_CHẠY_THẲNG]();
    return bằng([làCâu("in(1 + 1)"), làCâu("hàm f 1\n  lấy 0\nhết"), làCâu('dữ_liệu "(=)"\nhàm f 0\nhết')], [true, false, false]) && bằng(ra, "2\n");
  });
  const thưBài = path.join(thư, "bai-hoc"), dsBài = fs.readdirSync(thưBài).filter(f => /^\d\d-.*\.md$/.test(f)).sort();
  const mụcLục = fs.readFileSync(path.join(thưBài, "README.md"), "utf8"), dùng = new Set();
  thử(`bài học: ${dsBài.length} bài đều có trong mục lục, mục lục có trong README.txt, tệp mẫu nào cũng có bài dùng`, () => {
    for (const b of dsBài) if (!mụcLục.includes(`](${b})`)) throw new Error(`mục lục thiếu ${b}`);
    for (const b of dsBài) for (const m of fs.readFileSync(path.join(thưBài, b), "utf8").matchAll(/Tệp `bai-hoc\/([^`]+)`:/g)) dùng.add(m[1]);
    const thừa = fs.readdirSync(thưBài).filter(f => f.endsWith(".vi.cau") && !dùng.has(f));
    return bằng(thừa, []) && fs.readFileSync(path.join(thư, "README.txt"), "utf8").includes("bai-hoc/README.md");
  });
  for (const b of [...dsBài, "../README.md"]) thử(`bài học ${b}: mã y như tệp mẫu, chạy ra đúng chữ ghi trong bài`, () => {
    const v = fs.readFileSync(path.join(thưBài, b), "utf8");
    const mã = [...v.matchAll(/Tệp `bai-hoc\/([^`]+)`:\n\n```\n([\s\S]*?)```/g)], lần = [...v.matchAll(/Chạy: `([^`]+)`\n\n```\n([\s\S]*?)```/g)];
    if (!mã.length || !lần.length) throw new Error("bài không có mã hay lệnh chạy");
    for (const [, tệp, chữ] of mã) bằng(chữ, fs.readFileSync(path.join(thưBài, tệp), "utf8"));
    for (const [, l, mong] of lần) {
      const m = l.match(/^(?:echo "([^"]*)" \| )?node chay\.js (.+)$/); if (!m) throw new Error(`lệnh lạ: ${l}`);
      bằng(lệnh24(m[1] === undefined ? "" : m[1] + "\n", ...m[2].split(" ")), mong);
    }
    return true;
  });
}
// Bước 25: thư viện chuẩn thu-vien/ (viết bằng chính ngôn ngữ này). mang.vi.cau sinh từ khuôn: tệp phải y như đầu ra
// tao-mang.js. Mỗi hàm chạy trên dữ liệu ngẫu nhiên (hạt giống cố định) và so với kết quả tính bằng JavaScript.
{
  const { viếtSốThực } = require("./ghep.js"), { tạo } = require("./thu-vien/tao-mang.js");
  const thưViện = t => fs.readFileSync(path.join(thư, "thu-vien", t), "utf8");
  const chạyKèm = (bài, ...tv) => { let ra = ""; chạy(biênDịch([bài, ...tv.map(thưViện)].join("\n"), vi).byte, s => { ra += s; }, "")["_"](); return ra; };
  let hạt = 2024; const ngẫu = n => (hạt = (hạt * 1103515245 + 12345) % 2147483648) % n;
  thử("thư viện mảng: thu-vien/mang.vi.cau y như đầu ra của thu-vien/tao-mang.js (sửa khuôn rồi chạy lại, không sửa tay)", () => bằng(thưViện("mang.vi.cau"), tạo()));
  for (const thực of [false, true]) thử(`thư viện mảng, bản số ${thực ? "thực" : "nguyên"}: 10 hàm trên 25 mảng ngẫu nhiên khớp với JavaScript`, () => {
    const S = thực ? "Thực" : "", viết = x => thực ? viếtSốThực(x) : String(x), bài = [], mong = [];
    for (let k = 0; k < 25; k++) {
      const n = 1 + ngẫu(12), d = Array.from({ length: n }, () => (ngẫu(21) - 10) / (thực ? 4 : 1)), x = (ngẫu(21) - 10) / (thực ? 4 : 1);
      const kiểu = thực ? ": số_thực" : "", sx = v => thực ? (Number.isInteger(v) ? v.toFixed(1) : String(v)) : String(v);
      bài.unshift(`mảng a${k}[${n}]${kiểu}`, `mảng b${k}[${n}]${kiểu}`);
      bài.push(d.map((v, i) => `a${k}[${i}] = ${sx(v)}`).join("; "));
      const tênA = `a${k}`, tênB = `b${k}`, các = i => Array.from({ length: n }, (_, j) => `${tênB}[${j}]`).join(', " ", ');
      bài.push(`in(lớnNhấtMảng${S}(${tênA}), " ", nhỏNhấtMảng${S}(${tênA}), " ", vịTríLớnNhất${S}(${tênA}), " ", tìm${S}(${tênA}, ${sx(x)}), " ", đếm${S}(${tênA}, ${sx(x)}), " ", trungBình${S}(${tênA}))`);
      bài.push(`in(chépMảng${S}(${tênB}, ${tênA}))`, `sắpXếp${S}(${tênB})`, `in(${các()})`);
      bài.push(`biến t${k} = tìmNhịPhân${S}(${tênB}, ${sx(x)})`, `nếu (t${k} >= 0) { in("có ", ${tênB}[t${k}]) } không_thì { in("không") }`);
      bài.push(`đảoMảng${S}(${tênB})`, `in(${các()})`);
      const lớn = Math.max(...d), nhỏ = Math.min(...d), xếp = [...d].sort((p, q) => p - q);
      mong.push([viết(lớn), viết(nhỏ), d.indexOf(lớn), d.indexOf(x), d.filter(v => v === x).length, viếtSốThực(d.reduce((p, q) => p + q, 0) / n)].join(" "));
      mong.push(String(n), xếp.map(viết).join(" "), xếp.includes(x) ? "có " + viết(x) : "không", [...xếp].reverse().map(viết).join(" "));
    }
    return bằng(chạyKèm(bài.join("\n"), "mang.vi.cau"), mong.join("\n") + "\n");
  });
  thử("thư viện số học: ƯCLN, BCNN, số nguyên tố, tổng chữ số, đảo số, giai thừa, lũy thừa chia dư khớp với JavaScript (có số âm, 0)", () => {
    const ucln = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
    const nt = n => { if (n < 2) return 0; for (let d = 2; d * d <= n; d++) if (n % d === 0) return 0; return 1; };
    const đảo = n => (n < 0 ? -1 : 1) * Number(String(Math.abs(n)).split("").reverse().join(""));
    const gt = n => { let t = 1n; for (let i = 2n; i <= BigInt(n); i++) t *= i; return t; };
    const lt = (a, b, m) => { let k = 1n % m; a = ((a % m) + m) % m; while (b > 0n) { if (b % 2n) k = k * a % m; a = a * a % m; b /= 2n; } return k; };
    const bài = [], mong = [];
    for (let k = 0; k < 60; k++) {
      const a = ngẫu(2001) - 1000, b = ngẫu(2001) - 1000, n = ngẫu(3000), f = ngẫu(21);
      const la = BigInt(ngẫu(2000000000)) - 1000000000n, lb = BigInt(ngẫu(1000000)), m = BigInt(1 + ngẫu(2000000000));
      bài.push(`in(ướcChungLớnNhất(${a}, ${b}), " ", bộiChungNhỏNhất(${a}, ${b}), " ", làSốNguyênTố(${n}), " ", tổngChữSố(${a}), " ", đảoSố(${a}), " ", giaiThừa(${f}), " ", lũyThừaDư(số_dài(${la}), số_dài(${lb}), số_dài(${m})))`);
      mong.push([ucln(a, b), a && b ? Math.abs(a / ucln(a, b) * b) : 0, nt(n), String(Math.abs(a)).split("").reduce((p, q) => p + +q, 0), đảo(a), gt(f), lt(la, lb, m)].join(" "));
    }
    bài.push("in(làSốNguyênTố(2147483647), làSốNguyênTố(2147483646), làSốNguyênTố(-7), làSốNguyênTố(1), làSốNguyênTố(2))"); mong.push("10001");
    return bằng(chạyKèm(bài.join("\n"), "so-hoc.vi.cau"), mong.join("\n") + "\n");
  });
  thử("chay.js --kem: ghép thư viện sau bài (kèm nhiều tệp được); thiếu tệp hay kèm vào bài không phải câu thì báo", () => {
    const l = (...đ) => { try { return execFileSync(process.execPath, ["chay.js", ...đ], { cwd: thư, encoding: "utf8", input: "", stdio: "pipe" }); } catch (e) { return e.stdout + e.stderr; } };
    return bằng(l("bai-hoc/12-thu-vien.vi.cau", "--kem", "thu-vien/so-hoc.vi.cau", "--kem", "thu-vien/mang.vi.cau").split("\n")[0], "ƯCLN(84, 36) = 12")
      && bằng(l("bai-hoc/12-thu-vien.vi.cau", "--kem", "khong-co.vi.cau").trim(), 'Lỗi: không đọc được "khong-co.vi.cau": không có tệp hay thư mục này')
      && bằng(l("vi-du/cong.vi.lenh", "--kem", "thu-vien/so-hoc.vi.cau").trim(), "Lỗi: --kem chỉ dùng với bài câu (.cau)")
      && phảiLỗi(() => biênDịch("hàm f() { trả_về 1 }\nhàm g() { trả_về 2 }\n\nhàm f() { trả_về 3 }", vi), 'Dòng 4: hàm "f" đã khai ở dòng 1, hai hàm không được trùng tên');
  });
}
// Bước 26: trang chạy thử dùng được thư viện (ô Kèm thư viện), như chay.js --kem: thư viện nhúng y nguyên tệp,
// ghép sau bài, hàm thư viện không hiện trong danh sách chạy, thiếu thì nhắc bật ô; đổi tiếng vẫn ra cùng byte
{
  const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G, C, đổiTiếng } = trangThử(html);
  const khối = html.slice(html.indexOf("const THƯ_VIỆN = "), html.indexOf("const làCâu = "));
  const { THƯ_VIỆN, tênThưViện, ghépKèm, nhắcKèm } = new Function(khối + "\nreturn { THƯ_VIỆN, tênThưViện, ghépKèm, nhắcKèm };")();
  const bài12 = fs.readFileSync(path.join(thư, "bai-hoc/12-thu-vien.vi.cau"), "utf8"), ds = ["so-hoc", "mang"];
  thử("trang: thư viện nhúng y như thu-vien/*.vi.cau, mẫu bài 12 y như bai-hoc/12-thu-vien.vi.cau", () =>
    bằng(Object.keys(THƯ_VIỆN), ["cau-truc", "chuoi", "do-thi", "hinh-hoc", "ma-tran", "mang", "so-hoc", "thong-ke", "toan-ly", "vat-ly", "vecto"]) && bằng(THƯ_VIỆN["so-hoc"], fs.readFileSync(path.join(thư, "thu-vien/so-hoc.vi.cau"), "utf8"))
    && bằng(THƯ_VIỆN.mang, fs.readFileSync(path.join(thư, "thu-vien/mang.vi.cau"), "utf8")) && html.includes(JSON.stringify(bài12).replace(/</g, "\\u003c")));
  thử("trang: kèm hai thư viện, bài 12 chạy ra y như chay.js --kem; hàm thư viện nằm trong danh sách ẩn; đổi sang tiếng Anh vẫn ra cùng byte", () => {
    const b = C.biênDịch(ghépKèm(bài12, ds, v => v), vi).byte; let ra = ""; G.chạy(b, s => { ra += s; })["_"]();
    const thật = execFileSync(process.execPath, ["chay.js", "bai-hoc/12-thu-vien.vi.cau", "--kem", "thu-vien/so-hoc.vi.cau", "--kem", "thu-vien/mang.vi.cau"], { cwd: thư, encoding: "utf8" });
    const en = C.biênDịch(ghépKèm(đổiTiếng(bài12, "vi", "en"), ds, v => đổiTiếng(v, "vi", "en")), nạpGói("en")).byte;
    return bằng(ra, thật) && tênThưViện.mang.has("sắpXếpThực") && tênThưViện["so-hoc"].has("ướcChungLớnNhất") && tênThưViện.mang.size === 20 && giống(en, b);
  });
  thử("trang: dùng hàm thư viện mà chưa kèm thì lời báo nhắc bật ô Kèm thư viện đúng thư viện", () => {
    let lời = ""; try { C.biênDịch("in(sắpXếp(1))", vi); } catch (e) { lời = e.message; }
    let lời2 = ""; try { C.biênDịch("in(ướcChungLớnNhất(4, 6))", vi); } catch (e) { lời2 = e.message; }
    return nhắcKèm(lời, []).endsWith("(hàm này có trong thư viện mảng: bật ô Kèm thư viện)") && nhắcKèm(lời2, ["mang"]).includes("thư viện số học")
      && bằng(nhắcKèm(lời2, ["so-hoc"]), lời2) && bằng(nhắcKèm("Dòng 1: lỗi khác", []), "Dòng 1: lỗi khác");
  });
}
// Bước 31: số lớn 128 bit, 256 bit (số_lớn_128 = @2:25, số_lớn_256 = @2:26); tầng 3 thêm phép số dài không dấu, phép bit số dài
{
  const G = require("./ghep.js");
  const b31 = mã => biênDịch(mã, vi).byte;
  const ra31 = (mã, tên = "_", ...đ) => { let chữ = ""; try { return { kq: G.chạy(b31(mã), c => { chữ += c; })[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  const lỗi31 = (mã, mẩu) => phảiLỗi(() => b31(mã), mẩu);
  for (const B of [128, 256]) {
    const T = `số_lớn_${B}`, NHỎ = -(2n ** BigInt(B - 1)), LỚN = 2n ** BigInt(B - 1) - 1n, q = x => BigInt.asIntN(B, x);
    let hạt = B; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    const MÉP = [0n, 1n, -1n, 2n, -2n, 10n, NHỎ, LỚN, NHỎ + 1n, LỚN - 1n, 2n ** 32n, 2n ** 63n, -(2n ** 63n), 2n ** 64n - 1n, 2n ** 64n, -(2n ** 64n), 2n ** 127n - 1n, -(2n ** 127n)].map(q);
    const lấy = () => { if (ngẫu(4) === 0) return MÉP[ngẫu(MÉP.length)]; let x = 0n; const bit = 1 + ngẫu(B); for (let k = 0; k < bit; k += 30) x = (x << 30n) | BigInt(ngẫu(1 << 30)); x &= (1n << BigInt(bit)) - 1n; return q(ngẫu(2) ? -x : x); };
    thử(`300 cặp số ${B} bit ngẫu nhiên (có số nhỏ nhất, lớn nhất, quanh 2^64): + - * / % và 6 phép so sánh, đổi dấu, in, y như BigInt quay vòng ${B} bit`, () => {
      const cặp = Array.from({ length: 300 }, () => [lấy(), lấy()]);
      const mã = `hàm f(a: ${T}, b: ${T}) { in(a + b, " ", a - b, " ", a * b, " ", -a, " ", (a < b) * 1 + (a == b) * 2 + (a > b) * 4 + (a <= b) * 8 + (a >= b) * 16 + (a != b) * 32) }\n`
        + `hàm g(a: ${T}, b: ${T}) { in(a / b, " ", a % b) }\nhàm chính() {\n${cặp.map(([a, b]) => `f(${a}, ${b})${b ? `; g(${a}, ${b})` : ""}`).join("\n")}\n}`;
      const mong = cặp.map(([a, b]) => `${q(a + b)} ${q(a - b)} ${q(a * b)} ${q(-a)} ${(a < b) * 1 + (a == b) * 2 + (a > b) * 4 + (a <= b) * 8 + (a >= b) * 16 + (a != b) * 32}\n${b ? `${q(a / b)} ${a % b}\n` : ""}`).join("");
      return bằng(ra31(mã, "chính").chữ, mong);
    });
  }
  thử("đổi và trộn kiểu: số nguyên, số dài, số lớn 128 bit đi với số lớn 256 bit ra 256 bit (nối dấu đúng); số viết sẵn lấy kiểu nhỏ nhất vừa nó; số nhỏ nhất viết thẳng được", () =>
    bằng(ra31('biến a = số_lớn_256(-1)\nbiến b = số_lớn_128(-5)\nbiến c = số_lớn_256(b)\nbiến d = số_lớn_256(số_dài(-9223372036854775807) - 1)\n'
      + 'in(a, " ", c, " ", d, " ", c * a, " ", b + 3, " ", số_dài(4000000000) * b, " ", b < c * 2, " ", số_lớn_128(7) == số_lớn_256(7))\n'
      + 'in(1180591620717411303424, " ", 1180591620717411303424 * 1180591620717411303424 * 1180591620717411303424, " ", -170141183460469231731687303715884105728 - 1)\n'
      + 'in(-57896044618658097711785492504343953926634992332820282019728792003956564819968, " ", 57896044618658097711785492504343953926634992332820282019728792003956564819967 + 1)').chữ,
      `-1 -5 -9223372036854775808 5 -2 -20000000000 0 1\n1180591620717411303424 0 170141183460469231731687303715884105727\n${-(2n ** 255n)} ${-(2n ** 255n)}\n`));
  thử("hàm nhận, trả số lớn: đệ quy, gọi làm lệnh (bỏ kết quả), chưa trả về gì thì ra 0, trả số nguyên thì đổi sang số lớn, gán số nguyên vào biến số lớn", () =>
    bằng(ra31('hàm fib(n): số_lớn_128 { nếu (n < 2) { trả_về n }\ntrả_về fib(n - 1) + fib(n - 2) }\nhàm khôngGì(): số_lớn_256 { biến x = 1 }\n'
      + 'hàm cộng(a: số_lớn_256, b: số_lớn_128, k): số_lớn_256 { trả_về a + b * k }\nhàm chính() { biến x = số_lớn_128(0)\nx = -7\nfib(5)\n'
      + 'in(fib(20), " ", khôngGì(), " ", x, " ", cộng(2, -3, 4), " ", cộng(số_lớn_256(1) * 18446744073709551616 * 18446744073709551616 * 18446744073709551616, 1, 1)) }', "chính").chữ,
      `6765 0 -7 -10 ${2n ** 192n + 1n}\n`));
  thử("chia, chia lấy dư số lớn cho 0 thì dừng, báo chia cho 0; hàm nhận số lớn gọi từ ngoài thì báo; hàm phụ không hiện trong danh sách hàm của trang", () => {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    return bằng(ra31("biến a = số_lớn_128(5)\nin(a / (a - a))").lỗi, "chia cho 0") && bằng(ra31("biến a = số_lớn_256(5)\nin(a % (a * 0))").lỗi, "chia cho 0")
      && bằng(biênDịch("hàm f(a: số_lớn_128) { trả_về 1 }\nhàm g(): số_lớn_256 { trả_về 1 }", vi).chặnGọiNgoài, { f: 'Hàm "f" nhận hay trả số lớn; bản này chỉ gọi được hàm đó từ trong bài (gọi trong một hàm khác rồi in kết quả)', g: 'Hàm "g" nhận hay trả số lớn; bản này chỉ gọi được hàm đó từ trong bài (gọi trong một hàm khác rồi in kết quả)' })
      && html.includes('!h.tên.startsWith("_.")');
  });
  thử("lỗi số lớn: trộn số thực 32 bit, chỉ số, điều kiện, gán vào số nguyên, số dài; nếu giá trị, đứng một mình, quá 256 bit, trả về sai kiểu", () =>
    lỗi31("biến a = số_lớn_128(1) + số_thực_32(1.5)", "số lớn chưa tính chung với số thực 32 bit")
    && lỗi31("mảng a[3]\nin(a[số_lớn_128(1)])", "chỗ này cần một số nguyên 32 bit, còn giá trị là số lớn 128 bit")
    && lỗi31("nếu (số_lớn_256(1)) { in(1) }", "còn giá trị là số lớn 256 bit")
    && lỗi31("biến n = 1\nn = số_lớn_128(2)", "còn giá trị là số lớn 128 bit")
    && lỗi31("biến n = số_dài(1)\nn = số_lớn_128(2)", "chỗ này cần một số dài (64 bit), còn giá trị là số lớn 128 bit")
    && lỗi31("in(nếu (1) { số_lớn_128(2) } không_thì { 3 })", "chưa cho ra số lớn")
    && lỗi31("hàm f(a: số_lớn_128) { trả_về 0 }\nf(số_lớn_256(1))", 'tham số "a") là số lớn 128 bit, còn giá trị đưa vào là số lớn 256 bit')
    && lỗi31("in(số_lớn_128(1.5))", "đổi một số nguyên sang số lớn; giá trị này là số thực")
    && lỗi31("số_lớn_128(1)", '"số_lớn_128" cho ra một số lớn, cần cất vào đâu đó')
    && lỗi31("biến x = số_lớn_256", "đổi một số nguyên sang số lớn")
    && lỗi31(`in(${2n ** 255n})`, `vượt giới hạn số lớn 256 bit`)
    && lỗi31(`in(số_lớn_128(${2n ** 127n}))`, `vượt giới hạn số lớn 128 bit`)
    && lỗi31("hàm f(): số_nguyên { trả_về số_lớn_128(1) }", "trả về số nguyên, còn giá trị này là số lớn 128 bit (khai hàm trả số lớn: hàm f(...): số_lớn_128 { ... })"));
  thử("tầng 3: hàm phụ _.+128, _./256, ... chỉ có khi bài dùng; đọc ngược rồi ghép lại đúng byte; tên trung lập @2:25 dịch ra cùng byte; phép mới số dài (dịch, và/hoặc bit, không dấu) chạy đúng", () => {
    const mã = "biến a = số_lớn_128(3)\nbiến b = số_lớn_256(a)\nin(a * a, b / 2)", bb = b31(mã), tên = G.tháo(bb).map(h => h.tên);
    const t = "hàm f 2\n  tham_số_dài 0\n  tham_số_dài 1\n  kết_quả_dài\n  lấy 0\n  nạp_dài 60\n  dịch_trái_dài\n  lấy 1\n  dịch_phải_không_dấu_dài\n  lấy 1\n  nạp_dài 1\n  dịch_phải_dài\n  hoặc_bit_dài\n  nạp_dài 255\n  và_bit_dài\n  lấy 1\n  hoặc_loại_trừ_dài\nhết\n"
      + "hàm g 2\n  tham_số_dài 0\n  tham_số_dài 1\n  lấy 0\n  lấy 1\n  nhỏ_hơn_không_dấu_dài\n  lấy 0\n  lấy 1\n  lớn_hơn_không_dấu_dài\n  nạp 2\n  nhân\n  cộng\n  lấy 0\n  bằng_không_dài\n  nạp 4\n  nhân\n  cộng\nhết\nhàm h 2\n  tham_số_dài 0\n  tham_số_dài 1\n  kết_quả_dài\n  lấy 0\n  lấy 1\n  chia_không_dấu_dài\n  lấy 0\n  lấy 1\n  dư_không_dấu_dài\n  cộng_dài\nhết";
    const m = G.chạy(ghép(t, vi)), x = -12345678901234567n, y = 7n, U = v => BigInt.asUintN(64, v);
    return bằng(tên, ["_", "_.*128", "_./256", "_.10.128", "_.10.256"]) && giống(ghép(đọcNgược(bb, vi), vi), bb)
      && giống(b31(mã.replace(/số_lớn_128/g, "@2:25").replace(/số_lớn_256/g, "@2:26")), bb)
      && bằng(G.tháo(b31("in(số_dài(1) + 1)")).map(h => h.tên), ["_"])
      && bằng(m.f(x, y), BigInt.asIntN(64, (((U(x << 60n) >> y) | (y >> 1n)) & 255n) ^ y))
      && bằng(m.g(-1n, 1n), 2) && bằng(m.g(0n, 1n), 5) && bằng(m.h(x, y), BigInt.asIntN(64, U(x) / 7n + U(x) % 7n));
  });
  thử("bài mẫu vi-du/so-lon.vi.cau chạy đúng ở chay.js và ở trang chạy thử", () => {
    const đúng = "50! = 30414093201713378043612608166064768844377641568960512000000000000\nSố Fibonacci thứ 184: 127127879743834334146972278486287885163\nTổng chữ số của 50!: 216\n"
      + "Số lớn 128 bit lớn nhất: 170141183460469231731687303715884105727, cộng 1 quay vòng thành -170141183460469231731687303715884105728\n2^100 = 1267650600228229401496703205376\n-7 / 2 = -3, -7 % 2 = -1 (bỏ phần lẻ về phía 0, như số nguyên)\n";
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G: GT, C } = trangThử(html), mẫu = fs.readFileSync(path.join(thư, "vi-du/so-lon.vi.cau"), "utf8");
    let ra = ""; GT.chạy(C.biênDịch(mẫu, vi).byte, s => { ra += s; }).chính();
    return bằng(node("chay.js", "vi-du/so-lon.vi.cau", "chính"), đúng + "chính() = 0\n") && bằng(ra, đúng);
  });
}
// Bước 32: số lớn đổi về số dài, thu 256 về 128 bit (giữ bit thấp), sang số thực (gần nhất); nhập_lớn_128/256 (@2:27 @2:28,
// máy chủ nhập_số_lớn @3:18); mảng số lớn (báo_không_có_mảng_lớn @3:19); tầng 3 thêm đếm_0_đầu_dài @121, đổi_thực_dài_không_dấu @186
{
  const G = require("./ghep.js");
  const b32 = mã => biênDịch(mã, vi).byte;
  const ra32 = (mã, tên = "_", vào = "", ...đ) => { let chữ = ""; try { return { kq: G.chạy(b32(mã), c => { chữ += c; }, vào)[tên](...đ), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  for (const B of [128, 256]) {
    const T = `số_lớn_${B}`, q = x => BigInt.asIntN(B, x);
    let hạt = B + 7; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    const lấy = () => { let x = 0n; const bit = 1 + ngẫu(B); for (let k = 0; k < bit; k += 30) x = (x << 30n) | BigInt(ngẫu(1 << 30)); x &= (1n << BigInt(bit)) - 1n; return q(ngẫu(2) ? -x : x); };
    const MÉP = [0n, 1n, -1n, q(1n << BigInt(B - 1)), q((1n << BigInt(B - 1)) - 1n), (1n << 53n) + 1n, (1n << 54n) + 3n, (1n << 64n) + (1n << 11n), (1n << 117n) + (1n << 64n) + 1n, -((1n << 66n) + (1n << 13n) + 1n)].map(q);
    thử(`300 số ${B} bit (có số nhỏ nhất, lớn nhất, số đúng giữa hai số thực): số_dài(x) giữ 64 bit thấp, ${B === 256 ? "số_lớn_128(x) giữ 128 bit thấp, " : ""}x + 0.0 ra số thực gần nhất y như Number(BigInt), so với số thực`, () => {
      const ds = [...MÉP, ...Array.from({ length: 290 }, lấy)];
      const mã = `hàm f(x: ${T}) { in(số_dài(x), " ", ${B === 256 ? "số_lớn_128(x)" : "x"}, " ", x + 0.0, " ", x * 0.5, " ", x < 1.5) }\nhàm chính() {\n${ds.map(x => `f(${x})`).join("\n")}\n}`;
      const mong = ds.map(x => `${BigInt.asIntN(64, x)} ${BigInt.asIntN(128, x)} ${G.viếtSốThực(Number(x))} ${G.viếtSốThực(Number(x) * 0.5)} ${Number(x) < 1.5 ? 1 : 0}\n`).join("");
      return bằng(ra32(mã, "chính").chữ, mong);
    });
    thử(`mảng số lớn ${B} bit: ngoài hàm, trong hàm, tham số mảng, đưa mảng trong hàm sang hàm khác; 40 phần tử ngẫu nhiên, tổng và tích y như BigInt; chỉ số ngoài mảng, số thứ tự sai thì báo`, () => {
      const ds = Array.from({ length: 40 }, lấy), tổng = q(ds.reduce((s, x) => s + x, 0n)), tích = q(ds.slice(33).reduce((s, x) => s * x, 1n));
      const mã = `mảng g[40]: ${T}\nhàm tổng(d[]: ${T}): ${T} { biến s = ${T}(0)\ncho i = 0 đến độ_dài(d) - 1 { s = s + d[i] }\ntrả_về s }\n`
        + `hàm tích(d[]: ${T}) { biến p = ${T}(1)\ncho i = 0 đến 6 { p = p * d[i] }\nin(p) }\nhàm chính() { mảng t[40]: ${T}\n${ds.map((x, i) => `g[${i}] = ${x}`).join("\n")}\ncho i = 0 đến 39 { t[39 - i] = g[i] }\nin(tổng(g), " ", tổng(t), " ", t[39])\ntích(t) }\nhàm đếm(d[]: ${T}) { trả_về độ_dài(d) }`;
      const r = ra32(mã, "chính"), g = G.chạy(b32(mã)), lỗi = x => { try { x(); return ""; } catch (e) { return G.lỗiChạy(e); } };
      return bằng(r.chữ, `${tổng} ${tổng} ${ds[0]}\n${tích}\n`) && bằng(g.đếm(0), 40) && bằng(lỗi(() => g.đếm(1)), `không có mảng số lớn ${B} bit số thứ tự 1 (bài có 1 mảng số lớn ${B} bit, số thứ tự từ 0 đến 0, theo thứ tự khai)`)
        && bằng(ra32(`mảng a[2]: ${T}\nin(a[2])`).lỗi, "chỉ số 2 nằm ngoài mảng (mảng có 2 phần tử, chỉ số từ 0 đến 1)");
    });
  }
  thử("nhập_lớn_128(), nhập_lớn_256() lấy chung dòng dữ liệu với nhập(); số sai hay quá giới hạn thì báo; chay.js đọc từ bàn phím; trang hiện ô nhập", () =>
    bằng(ra32("biến a = nhập_lớn_128()\nbiến n = nhập()\nbiến b = nhập_lớn_256()\nin(a * n, \" \", b - 1)", "_", "-170141183460469231731687303715884105728 -1 57896044618658097711785492504343953926634992332820282019728792003956564819967").chữ,
      "-170141183460469231731687303715884105728 57896044618658097711785492504343953926634992332820282019728792003956564819966\n")
    && bằng(ra32("in(nhập_lớn_128())", "_", "170141183460469231731687303715884105728").lỗi, '"170141183460469231731687303715884105728" không phải số lớn 128 bit (nhập số nguyên từ -170141183460469231731687303715884105728 đến 170141183460469231731687303715884105727)')
    && bằng(ra32("in(nhập_lớn_256())", "_", "1.5").lỗi, G.lờiSốLớnNhậpSai("1.5", 256))
    && bằng(execFileSync(process.execPath, ["chay.js", "vi-du/so-lon.vi.cau", "đọcVào"], { cwd: thư, encoding: "utf8", input: "123456789012345678901234567890\n" }), "Gấp đôi: 246913578024691357802469135780\nđọcVào() = 0\n")
    && G.tháoĐủ(b32("in(nhập_lớn_128())")).nhập.includes(18));
  thử("lỗi: thu ngầm 256 về 128 bit, số lớn với số thực 32 bit, số_dài_không_dấu, tổng_mảng và cộng_mảng cho mảng số lớn, nhập_lớn đứng một mình hay có đối", () =>
    phảiLỗi(() => b32("biến a = số_lớn_128(1)\na = số_lớn_256(2)"), "thu về 128 bit thì viết rõ: số_lớn_128(...), giữ 128 bit thấp")
    && phảiLỗi(() => b32("in(số_lớn_128(1) * số_thực_32(2))"), "số lớn chưa tính chung với số thực 32 bit")
    && phảiLỗi(() => b32("in(số_dài_không_dấu(số_lớn_128(1)))"), "đổi một số nguyên 32 bit; giá trị này là số lớn 128 bit")
    && phảiLỗi(() => b32("mảng a[3]: số_lớn_128\nin(tổng_mảng(a))"), "tổng_mảng bản này chưa dùng cho mảng số lớn")
    && phảiLỗi(() => b32("mảng a[3]: số_lớn_256\ncộng_mảng(a, a, a)"), '"cộng_mảng" bản này chưa dùng cho mảng số lớn')
    && phảiLỗi(() => b32("nhập_lớn_128()"), '"nhập_lớn_128" cho ra một số lớn, cần cất vào đâu đó')
    && phảiLỗi(() => b32("in(nhập_lớn_256(1))"), '"nhập_lớn_256" không nhận đối'));
  thử("tầng 3: _.~256 trả số thực, số_dài(x) không cần hàm phụ; đọc ngược rồi ghép lại đúng byte", () => {
    const bb = b32("mảng a[2]: số_lớn_256\na[1] = nhập_lớn_256()\nin(a[1] + 0.5, số_dài(a[1]))");
    return bằng(G.tháo(bb).map(h => h.tên), ["_", "_.~256"]) && giống(ghép(đọcNgược(bb, vi), vi), bb) && bằng(G.tháoĐủ(bb).hàm[1].kiểuTrả, G.SỐ_THỰC);
  });
}
// Bước 33: chuỗi_số cho số lớn (hàm phụ _.=10.128 viết chữ số, chép ra vùng chuỗi); hàm toán với số lớn: giá_trị_tuyệt_đối,
// nhỏ_nhất, lớn_nhất, lũy_thừa (quay vòng), làm_tròn* (giữ nguyên), căn_bậc_hai (qua số thực gần nhất)
{
  const G = require("./ghep.js");
  const b33 = mã => biênDịch(mã, vi).byte;
  const ra33 = (mã, tên = "_") => { let chữ = ""; try { return { kq: G.chạy(b33(mã), c => { chữ += c; })[tên](), chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  for (const B of [128, 256]) {
    const T = `số_lớn_${B}`, q = x => BigInt.asIntN(B, x), MIN = q(1n << BigInt(B - 1));
    let hạt = B + 33; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    const lấy = () => { if (ngẫu(6) === 0) return [0n, 1n, -1n, MIN, -MIN - 1n][ngẫu(5)]; let x = 0n; const bit = 1 + ngẫu(B); for (let k = 0; k < bit; k += 30) x = (x << 30n) | BigInt(ngẫu(1 << 30)); x &= (1n << BigInt(bit)) - 1n; return q(ngẫu(2) ? -x : x); };
    const lũy = (a, n) => { if (n < 0) { if (a === 0n) return null; a = a === 1n || a === -1n ? a : 0n; n = -n; } let r = 1n; for (let i = 0; i < n; i++) r = q(r * a); return r; };
    thử(`250 bộ số ${B} bit: chuỗi_số (và độ_dài), giá_trị_tuyệt_đối, nhỏ_nhất, lớn_nhất (3 đối), lũy_thừa (số mũ -3 đến 300) y như BigInt quay vòng`, () => {
      const ds = Array.from({ length: 250 }, () => [lấy(), lấy(), lấy(), ngẫu(304) - 3]).map(([a, b, c, n]) => [a, b, c, b === 0n && n < 0 ? 2 : n]);
      const mã = `hàm f(a: ${T}, b: ${T}, c: ${T}, n) { biến s = chuỗi_số(a)\nin(s, " ", độ_dài(s), " ", giá_trị_tuyệt_đối(a), " ", nhỏ_nhất(a, b, c), " ", lớn_nhất(a, b, c), " ", lũy_thừa(b, n)) }\nhàm chính() {\n${ds.map(([a, b, c, n]) => `f(${a}, ${b}, ${c}, ${n})`).join("\n")}\n}`;
      const mong = ds.map(([a, b, c, n]) => `${a} ${String(a).length} ${q(a < 0n ? -a : a)} ${[a, b, c].reduce((x, y) => y < x ? y : x)} ${[a, b, c].reduce((x, y) => y > x ? y : x)} ${lũy(b, n)}\n`).join("");
      return bằng(ra33(mã, "chính").chữ, mong);
    });
  }
  thử("trộn: nhỏ_nhất với số thực ra số thực; căn_bậc_hai qua số thực gần nhất; làm_tròn giữ nguyên; lũy_thừa(0, -1) báo chia cho 0; chuỗi_số nối được, so sánh được", () =>
    bằng(ra33('biến a = số_lớn_128(10)\nin(nhỏ_nhất(a, 2.5), " ", căn_bậc_hai(lũy_thừa(a, 30)), " ", làm_tròn(a * 3), " ", làm_tròn_lên(-a), " ", chuỗi_số(a) + "!" == "10!")').chữ, "2.5 1000000000000000.0 30 -10 1\n")
    && bằng(ra33("in(lũy_thừa(số_lớn_256(0), -1))").lỗi, "chia cho 0"));
  thử("lỗi: phép bit với số lớn, số mũ số lớn, số lớn với số thực 32 bit trong nhỏ_nhất, chuỗi trong hàm toán", () =>
    phảiLỗi(() => b33("in(và_bit(số_lớn_128(1), 1))"), "và_bit chỉ dùng cho số nguyên 32 bit; bản này chưa có phép bit cho số lớn")
    && phảiLỗi(() => b33("in(lũy_thừa(2, số_lớn_128(3)))"), "số mũ của lũy_thừa phải là số nguyên 32 bit")
    && phảiLỗi(() => b33("in(lũy_thừa(số_lớn_128(2), số_lớn_128(3)))"), "số mũ của lũy_thừa phải là số nguyên")
    && phảiLỗi(() => b33("in(lớn_nhất(số_lớn_128(1), số_thực_32(2)))"), "số lớn chưa tính chung với số thực 32 bit")
    && phảiLỗi(() => b33('in(nhỏ_nhất(số_lớn_128(1), "a"))'), "chuỗi không dùng trong phép tính này"));
}
// Bước 34: thư viện toán lý (toan-ly.vi.cau, sinh bởi tao-toan-ly.js), vectơ (vecto.vi.cau), vật lý (vat-ly.vi.cau).
// Viết bằng chính ngôn ngữ, không thêm từ mới. So từng hàm với Math của JavaScript trên số ngẫu nhiên (hạt giống cố định),
// tính lệch theo đơn vị ở chữ số cuối (ulp). Ngoài kho đã so thêm 39 nghìn giá trị với thư viện C (glibc).
{
  const { tạo, thập } = require("./thu-vien/tao-toan-ly.js");
  const tv = t => fs.readFileSync(path.join(thư, "thu-vien", t), "utf8");
  const chạy34 = (bài, ...ds) => { let ra = ""; chạy(biênDịch([bài, ...ds.map(tv)].join("\n"), vi).byte, s => { ra += s; }, "")["_"](); return ra; };
  const số = s => s === "inf" ? Infinity : s === "-inf" ? -Infinity : s === "nan" ? NaN : Number(s);
  const thứTự = x => { const b = new BigInt64Array(new Float64Array([x]).buffer)[0]; return b < 0n ? -(b & 0x7fffffffffffffffn) : b; };
  const lệch = (x, y) => Number.isNaN(x) || Number.isNaN(y) ? (Number.isNaN(x) && Number.isNaN(y) ? 0 : Infinity) : Math.abs(Number(thứTự(x) - thứTự(y)));
  let hạt = 3434; const ngẫu = () => (hạt = (hạt * 1103515245 + 12345) % 2147483648) / 2147483648;
  const đều = (a, b) => a + ngẫu() * (b - a), mũ = (a, b) => Math.exp(đều(Math.log(a), Math.log(b))) * (ngẫu() < 0.5 ? -1 : 1);
  thử("thư viện toán lý: thu-vien/toan-ly.vi.cau y như đầu ra của thu-vien/tao-toan-ly.js (sửa khuôn rồi chạy lại, không sửa tay)", () => bằng(tv("toan-ly.vi.cau"), tạo()));
  thử("tao-toan-ly.js: số thực viết không có mũ, đọc lại ra đúng số (rất nhỏ, rất lớn, -0)", () =>
    bằng([1e-30, 1e21, -0, 0.5, 3].map(thập), ["0." + "0".repeat(29) + "1", "1000000000000000000000.0", "-0.0", "0.5", "3.0"])
    && [5e-324, 2 ** -1022, 6.07710050630396597660e-11, 1.7976931348623157e308, -1.98412698298579493134e-04].every(x => !/e/.test(thập(x)) && Number(thập(x)) === x));
  const CÁC = [["sin", Math.sin, 3, () => ngẫu() < 0.5 ? đều(-10, 10) : mũ(1e-9, 1.6e6)], ["cos", Math.cos, 3, () => ngẫu() < 0.5 ? đều(-10, 10) : mũ(1e-9, 1.6e6)],
    ["tan", Math.tan, 4, () => đều(-20, 20)], ["eMũ", Math.exp, 3, () => đều(-745, 709.7)], ["ln", Math.log, 3, () => Math.abs(mũ(1e-310, 1e308))],
    ["lg", Math.log10, 3, () => Math.abs(mũ(1e-300, 1e300))], ["log2", Math.log2, 3, () => Math.abs(mũ(1e-300, 1e300))], ["arctan", Math.atan, 3, () => mũ(1e-12, 1e20)],
    ["arcsin", Math.asin, 3, () => đều(-1, 1)], ["arccos", Math.acos, 3, () => đều(-1, 1)], ["cănBậcBa", Math.cbrt, 4, () => mũ(1e-300, 1e300)]];
  thử(`thư viện toán lý: ${CÁC.length} hàm một đối và arctan2, lũyThừaThực, mỗi hàm 60 số ngẫu nhiên, lệch với Math của JavaScript trong giới hạn`, () => {
    const bài = [], mong = [];
    for (const [tên, f, giới, sinh] of CÁC) for (let i = 0; i < 60; i++) { const x = sinh(); bài.push(`in(${tên}(${thập(x)}))`); mong.push([tên, x, f(x), giới]); }
    for (const k of [1, 2, 3, 7, 10, 100, 1000, 12345, 100000, 500000, 1000000]) for (const x of [Math.PI * k, Math.PI / 2 * (2 * k + 1)]) for (const [tên, f] of [["sin", Math.sin], ["cos", Math.cos]]) {
      bài.push(`in(${tên}(${thập(x)}))`); mong.push([tên, x, f(x), 3]);   // gần bội của pi/2: phần rút gọn bị triệt tiêu nhiều
    }
    for (let i = 0; i < 60; i++) { const y = mũ(1e-5, 1e5), x = mũ(1e-5, 1e5); bài.push(`in(arctan2(${thập(y)}, ${thập(x)}))`); mong.push(["arctan2", [y, x], Math.atan2(y, x), 3]); }
    for (let i = 0; i < 60; i++) {
      const a = Math.abs(mũ(1e-3, 1e3)), x = đều(-50, 50), y = Math.abs(x * Math.log(a));
      bài.push(`in(lũyThừaThực(${thập(a)}, ${thập(x)}))`); mong.push(["lũyThừaThực", [a, x], a ** x, 3 + Math.ceil((1 + y) * 2.5)]);
    }
    const ra = chạy34(bài.join("\n"), "toan-ly.vi.cau").trim().split("\n");
    mong.forEach(([tên, x, đúng, giới], i) => { const l = lệch(số(ra[i]), đúng); if (l > giới) throw new Error(`${tên}(${x}) = ${ra[i]}, Math ra ${đúng}, lệch ${l} ulp`); });
    return ra.length === mong.length;
  });
  thử("thư viện toán lý: giá trị đặc biệt (0, -0, vô cùng, nan, số rất nhỏ), lũy thừa đúng của 10 và 2, góc quen thuộc", () => {
    const ca = [["sin(-0.0)", "-0.0"], ["sin(1.0 / 0.0)", "nan"], ["cos(0.0)", "1.0"], ["tan(0.0 / 0.0)", "nan"], ["eMũ(0.0)", "1.0"], ["eMũ(710.0)", "inf"],
      ["eMũ(-746.0)", "0.0"], ["eMũ(-1.0 / 0.0)", "0.0"], ["eMũ(709.7)", String(Math.exp(709.7))], ["eMũ(-740.0)", String(Math.exp(-740))], ["ln(1.0)", "0.0"], ["ln(0.0)", "-inf"],
      ["ln(-1.0)", "nan"], ["ln(1.0 / 0.0)", "inf"], [`ln(${thập(5e-324)})`, String(Math.log(5e-324))],
      ["lg(1000.0)", "3.0"], ["lg(1000000000000000.0)", "15.0"], ["log2(lũyThừaHai(440))", "440.0"], [`arctan2(${thập(3e-16)}, -1.0)`, String(Math.atan2(3e-16, -1))], ["lg(0.001)", "-3.0"], ["lg(10000000000000000000000.0)", "22.0"], ["log2(0.125)", "-3.0"], ["log2(1024.0)", "10.0"],
      ["arctan2(0.0, -1.0)", String(Math.PI)], ["arctan2(-0.0, -1.0)", String(-Math.PI)], ["arctan2(-0.0, 1.0)", "-0.0"], ["arctan2(1.0, 0.0)", String(Math.PI / 2)],
      ["arctan2(1.0 / 0.0, -1.0 / 0.0)", String(3 * Math.PI / 4)], ["arctan(-1.0 / 0.0)", String(-Math.PI / 2)], ["arcsin(1.0)", String(Math.PI / 2)], ["arccos(1.0)", "0.0"],
      ["arcsin(1.5)", "nan"], ["lũyThừaThực(2.0, 10.0)", "1024.0"], ["lũyThừaThực(-2.0, 3.0)", "-8.0"], ["lũyThừaThực(-2.0, 0.5)", "nan"], ["lũyThừaThực(0.0, -1.0)", "inf"],
      ["lũyThừaThực(4.0, 0.5)", "2.0"], ["lũyThừaThực(0.0 / 0.0, 0.0)", "1.0"], ["cănBậcBa(-27.0)", "-3.0"], ["cănBậcBa(-0.0)", "-0.0"], ["lũyThừaHai(-1074)", "5e-324"],
      ["lũyThừaHai(1024)", "inf"], ["radianSangĐộ(SỐ_PI)", "180.0"], ["độSangRadian(180.0)", String(Math.PI)], ["sin(độSangRadian(30.0))", String(Math.sin(Math.PI / 6))], ["SỐ_E", String(Math.E)]];
    return bằng(chạy34(ca.map(c => `in(${c[0]})`).join("\n"), "toan-ly.vi.cau"), ca.map(c => c[1]).join("\n") + "\n");
  });
  thử("thư viện vectơ: cộng, trừ, nhân, tích vô hướng, tích có hướng, độ dài, khoảng cách, chuẩn hóa, góc, in; kq trùng a được; 2D, 3D, 5 chiều", () =>
    bằng(chạy34(`mảng a[3]: số_thực
mảng b[3]: số_thực
mảng c[3]: số_thực
mảng p[2]: số_thực
mảng q[2]: số_thực
mảng n[5]: số_thực
đặtVectơ3(a, 1.0, 2.0, 2.0); đặtVectơ3(b, -2.0, 0.5, 4.0); đặtVectơ2(p, 3.0, 4.0); đặtVectơ2(q, -4.0, 3.0)
cho i = 0 đến 4 { n[i] = 1.0 }
cộngVectơ(a, b, c); inVectơ(c); trừVectơ(a, b, c); inVectơ(c); nhânVôHướng(0.5, a, c); inVectơ(c)
tíchCóHướng(a, b, c); inVectơ(c); in(tíchVôHướng(c, a), " ", tíchVôHướng(c, b), " ", tíchVôHướng(a, b))
in(độDàiVectơ(a), " ", độDàiVectơ(p), " ", khoảngCách(p, q), " ", độDàiVectơ(n))
chuẩnHóa(p, p); inVectơ(p); in(radianSangĐộ(gócGiữa(p, q)), " ", gócGiữa(a, a), " ", radianSangĐộ(gócGiữa(c, c)) == 0.0)
nhânVôHướng(-1.0, a, b); in(radianSangĐộ(gócGiữa(a, b)))
đặtVectơ2(q, 0.0, 0.0); chuẩnHóa(q, q); inVectơ(q); in(gócGiữa(p, q))
inVectơ(n)`, "vecto.vi.cau", "toan-ly.vi.cau"), ["(-1.0, 2.5, 6.0)", "(3.0, 1.5, -2.0)", "(0.5, 1.0, 1.0)", "(7.0, -8.0, 4.5)", "0.0 0.0 7.0", "3.0 5.0 7.0710678118654755 2.23606797749979",
      "(0.6, 0.8)", "90.0 0.0 1", "180.0", "(nan, nan)", "nan", "1.0", "1.0", "1.0", "1.0", "1.0"].join("\n") + "\n")
    && phảiLỗi(() => chạy34("mảng a[2]: số_thực\nmảng b[2]: số_thực\nmảng c[3]: số_thực\ntíchCóHướng(a, b, c)", "vecto.vi.cau", "toan-ly.vi.cau"), "chỉ số 2 nằm ngoài mảng")
    && phảiLỗi(() => biênDịch(["mảng a[2]: số_thực\nin(độDàiVectơ(a))", tv("vecto.vi.cau")].join("\n"), vi), 'không có hàm "arccos"'));
  thử("thư viện vật lý: động năng, thế năng, rơi tự do, lực, hấp dẫn, lò xo, ném xiên, con lắc, định luật Ôm, năng lượng nghỉ", () => {
    const g = 9.80665, ra = chạy34(`in(độngNăng(2.0, 3.0), " ", thếNăng(2.0, 10.0), " ", quãngĐườngRơi(2.0), " ", vậnTốcRơi(2.0), " ", lực(3.0, 4.0))
in(lựcHấpDẫn(5.972, 7.342, 2.0), " ", lựcĐànHồi(100.0, 0.05), " ", cườngĐộDòngĐiện(12.0, 4.0), " ", côngSuấtĐiện(220.0, 0.5), " ", năngLượngNghỉ(0.001))
in(tầmXa(20.0, 45.0), " ", độCaoCựcĐại(20.0, 90.0), " ", chuKỳConLắc(1.0), " ", GIA_TỐC_RƠI, " ", HẰNG_SỐ_HẤP_DẪN)`, "vat-ly.vi.cau", "toan-ly.vi.cau").trim().split("\n").map(d => d.split(" ").map(Number));
    const gần = (x, y) => Math.abs(x - y) <= 4e-16 * Math.abs(y) * 4;
    const mong = [[9, 2 * g * 10, 0.5 * g * 4, g * 2, 12], [6.6743e-11 * 5.972 * 7.342 / 4, 5, 3, 110, 0.001 * 299792458 ** 2],
      [400 / g, 400 / (2 * g), 2 * Math.PI * Math.sqrt(1 / g), g, 6.6743e-11]];
    return mong.every((d, i) => d.every((v, j) => gần(ra[i][j], v)));
  });
  thử("bài học 13 chạy ở trang (ô Kèm thư viện toán lý, vectơ, vật lý) ra y như chay.js --kem; dùng sin mà chưa kèm thì nhắc thư viện toán lý", () => {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8"), { G, C } = trangThử(html);
    const khối = html.slice(html.indexOf("const THƯ_VIỆN = "), html.indexOf("const làCâu = "));
    const { ghépKèm, nhắcKèm } = new Function(khối + "\nreturn { ghépKèm, nhắcKèm };")();
    const bài = fs.readFileSync(path.join(thư, "bai-hoc/13-toan-ly.vi.cau"), "utf8"), ds = ["toan-ly", "vecto", "vat-ly"];
    let ra = ""; G.chạy(C.biênDịch(ghépKèm(bài, ds, v => v), vi).byte, s => { ra += s; })["_"]();
    const thật = execFileSync(process.execPath, ["chay.js", "bai-hoc/13-toan-ly.vi.cau", ...ds.flatMap(k => ["--kem", `thu-vien/${k}.vi.cau`])], { cwd: thư, encoding: "utf8" });
    let lời = ""; try { C.biênDịch("in(sin(1.0))", vi); } catch (e) { lời = e.message; }
    return bằng(ra, thật) && nhắcKèm(lời, []).endsWith("(hàm này có trong thư viện toán lý: bật ô Kèm thư viện)") && html.includes('id="kèm-vat-ly"');
  });
}
// Bước 35: thư viện cấu trúc dữ liệu (cau-truc.vi.cau, sinh bởi tao-cau-truc.js), ma trận (ma-tran.vi.cau),
// thêm hàm số học (so-hoc.vi.cau). So với mô hình JavaScript trên dữ liệu ngẫu nhiên (hạt giống cố định).
// Ngoài kho: định thức, giải hệ, nghịch đảo của 300 ma trận ngẫu nhiên y từng bit với cùng cách tính viết bằng C.
{
  const { tạo } = require("./thu-vien/tao-cau-truc.js"), { viếtSốThực } = require("./ghep.js");
  const tv = t => fs.readFileSync(path.join(thư, "thu-vien", t), "utf8");
  const chạy35 = (bài, ...ds) => { let ra = ""; chạy(biênDịch([bài, ...ds.map(tv)].join("\n"), vi).byte, s => { ra += s; }, "")["_"](); return ra; };
  let hạt = 3535; const ngẫu = n => (hạt = (hạt * 1103515245 + 12345) % 2147483648) % n;
  thử("thư viện cấu trúc dữ liệu: thu-vien/cau-truc.vi.cau y như đầu ra của thu-vien/tao-cau-truc.js (sửa khuôn rồi chạy lại, không sửa tay)", () => bằng(tv("cau-truc.vi.cau"), tạo()));
  for (const thực of [false, true]) thử(`ngăn xếp, hàng đợi, đống bản số ${thực ? "thực" : "nguyên"}: 600 thao tác ngẫu nhiên khớp mô hình JavaScript`, () => {
    const S = thực ? "Thực" : "", K = thực ? ": số_thực" : "", viết = x => thực ? viếtSốThực(x) : String(x), số = x => thực ? (Number.isInteger(x) ? x.toFixed(1) : String(x)) : String(x);
    const bài = [`mảng ngăn[9]${K}`, `mảng hàng[9]${K}`, `mảng đống[9]${K}`, `tạoNgănXếp${S}(ngăn)`, `tạoHàngĐợi${S}(hàng)`, `tạoĐống${S}(đống)`], mong = [];
    const ng = [], hg = [], đg = [];
    for (let i = 0; i < 600; i++) {
      const x = (ngẫu(41) - 20) / (thực ? 4 : 1), loại = ngẫu(3), đẩy = ngẫu(2) === 0;
      const [m, cỡ, tên] = [[ng, 8, "Ngăn"], [hg, 7, "Hàng"], [đg, 8, "Đống"]][loại];
      if (đẩy && m.length < cỡ) { bài.push(loại === 0 ? `đẩyVàoNgăn${S}(ngăn, ${số(x)})` : loại === 1 ? `xếpVàoHàng${S}(hàng, ${số(x)})` : `đẩyVàoĐống${S}(đống, ${số(x)})`); m.push(x); }
      else if (m.length) {
        const ra = loại === 0 ? m.pop() : loại === 1 ? m.shift() : (m.sort((p, q) => p - q), m.shift());
        bài.push(`in(${loại === 0 ? `lấyRaNgăn${S}(ngăn)` : loại === 1 ? `lấyRaHàng${S}(hàng)` : `lấyNhỏNhấtĐống${S}(đống)`}, " ", cỡ${tên}${S}(${["ngăn", "hàng", "đống"][loại]}))`); mong.push(`${viết(ra)} ${m.length}`);
      }
      if (i % 50 === 49) { bài.push(`in(cỡNgăn${S}(ngăn), cỡHàng${S}(hàng), cỡĐống${S}(đống))`); mong.push(`${ng.length}${hg.length}${đg.length}`); }
    }
    return bằng(chạy35(bài.join("\n"), "cau-truc.vi.cau"), mong.join("\n") + "\n");
  });
  thử("cấu trúc dữ liệu: rỗng mà lấy ra thì báo chỉ số -1, đầy mà thêm thì báo ngoài mảng; đỉnh, đầu, nhỏ nhất chỉ xem không lấy", () =>
    phảiLỗi(() => chạy35("mảng n[3]\ntạoNgănXếp(n)\nin(lấyRaNgăn(n))", "cau-truc.vi.cau"), "chỉ số -1 nằm ngoài mảng")
    && phảiLỗi(() => chạy35("mảng h[4]: số_thực\ntạoHàngĐợiThực(h)\nxếpVàoHàngThực(h, 1.0)\nxếpVàoHàngThực(h, 2.0)\nxếpVàoHàngThực(h, 3.0)", "cau-truc.vi.cau"), "chỉ số 4 nằm ngoài mảng")
    && phảiLỗi(() => chạy35("mảng d[2]\ntạoĐống(d)\nđẩyVàoĐống(d, 1)\nđẩyVàoĐống(d, 2)", "cau-truc.vi.cau"), "chỉ số 2 nằm ngoài mảng")
    && bằng(chạy35("mảng n[3]\nmảng h[4]\nmảng d[4]\ntạoNgănXếp(n); tạoHàngĐợi(h); tạoĐống(d)\nđẩyVàoNgăn(n, 4); xếpVàoHàng(h, 5); xếpVàoHàng(h, 6); đẩyVàoĐống(d, 9); đẩyVàoĐống(d, 7)\nin(đỉnhNgăn(n), đầuHàng(h), nhỏNhấtĐống(d), cỡNgăn(n), cỡHàng(h), cỡĐống(d))", "cau-truc.vi.cau"), "457122\n"));
  // cùng cách khử Gau-xơ như ma-tran.vi.cau, viết lại bằng JavaScript (so từng bit)
  const khử = (b, n, w) => { let d = 1; for (let c = 0; c < n; c++) { let p = c; for (let h = c + 1; h < n; h++) if (Math.abs(b[h * w + c]) > Math.abs(b[p * w + c])) p = h; const ch = b[p * w + c]; if (ch === 0) return 0;
    if (p !== c) { d = -d; for (let k = 0; k < w; k++) [b[c * w + k], b[p * w + k]] = [b[p * w + k], b[c * w + k]]; } d *= ch; for (let k = 0; k < w; k++) b[c * w + k] /= ch;
    for (let h = 0; h < n; h++) if (h !== c) { const f = b[h * w + c]; if (f !== 0) for (let k = 0; k < w; k++) b[h * w + k] -= f * b[c * w + k]; } } return d; };
  thử("thư viện ma trận: định thức, giải hệ, nghịch đảo của 40 ma trận ngẫu nhiên (có ma trận suy biến) y từng bit với cách tính viết bằng JavaScript", () => {
    const bài = ["mảng a[64]: số_thực", "mảng v[8]: số_thực", "mảng x[8]: số_thực", "mảng nd[64]: số_thực"], mong = [];
    for (let k = 0; k < 40; k++) {
      const n = 1 + ngẫu(8), a = Array.from({ length: n * n }, () => (ngẫu(13) - 6) / (k % 4 ? 4 : 1) * (k % 7 === 0 ? 0 : 1) + (k % 7 === 0 ? ngẫu(2) : 0)), v = Array.from({ length: n }, () => (ngẫu(21) - 10) / 8);
      bài.push(a.map((y, i) => `a[${i}] = ${viếtSốThực(y)}`).join("; "), v.map((y, i) => `v[${i}] = ${viếtSốThực(y)}`).join("; "));
      bài.push(`in(địnhThức(a, ${n}))`, `nếu (giảiHệ(a, v, x, ${n}) == 1) { cho i = 0 đến ${n - 1} { in(x[i]) } } không_thì { in("suy biến") }`, `nếu (nghịchĐảo(a, nd, ${n}) == 1) { cho i = 0 đến ${n * n - 1} { in(nd[i]) } }`);
      mong.push(viếtSốThực(khử([...a], n, n)));
      const w = n + 1, B = []; for (let h = 0; h < n; h++) { for (let c = 0; c < n; c++) B[h * w + c] = a[h * n + c]; B[h * w + n] = v[h]; }
      if (khử(B, n, w) === 0) mong.push("suy biến"); else for (let h = 0; h < n; h++) mong.push(viếtSốThực(B[h * w + n]));
      const w2 = 2 * n, C = []; for (let h = 0; h < n; h++) { for (let c = 0; c < n; c++) { C[h * w2 + c] = a[h * n + c]; C[h * w2 + n + c] = 0; } C[h * w2 + n + h] = 1; }
      if (khử(C, n, w2) !== 0) for (let h = 0; h < n; h++) for (let c = 0; c < n; c++) mong.push(viếtSốThực(C[h * w2 + n + c]));
    }
    return bằng(chạy35(bài.join("\n"), "ma-tran.vi.cau"), mong.join("\n") + "\n") && mong.includes("suy biến");
  });
  thử("thư viện ma trận: nhân, chuyển vị, vết, ma trận đơn vị, in; ma trận đưa vào không đổi sau định thức, nghịch đảo, giải hệ", () =>
    bằng(chạy35(`mảng a[6]: số_thực
mảng b[6]: số_thực
mảng c[4]: số_thực
mảng t[6]: số_thực
mảng e[9]: số_thực
cho i = 0 đến 5 { a[i] = i + 1.0; b[i] = 6.0 - i }
nhânMaTrận(a, b, c, 2, 3, 2); inMaTrận(c, 2, 2)
chuyểnVị(a, t, 2, 3); inMaTrận(t, 3, 2)
đặtMaTrậnĐơnVị(e, 3); in(vết(e, 3), " ", vết(c, 2), " ", địnhThức(c, 2), " ", a[5])
inMaTrận(a, 1, 6)`, "ma-tran.vi.cau"), ["20.0 14.0", "56.0 41.0", "1.0 4.0", "2.0 5.0", "3.0 6.0", `3.0 61.0 ${viếtSốThực(khử([20, 14, 56, 41], 2, 2))} 6.0`, "1.0", "2.0", "3.0", "4.0", "5.0", "6.0"].join("\n") + "\n"));
  thử("thư viện số học thêm: tổ hợp, chỉnh hợp, Fibonacci, số chính phương, tổng ước, số hoàn hảo, nghịch đảo môđun, thừa số nguyên tố, sàng, đổi cơ số khớp BigInt", () => {
    const C = (n, k) => { if (k < 0 || k > n) return 0n; let r = 1n; for (let i = 1n; i <= BigInt(k); i++) r = r * (BigInt(n) - BigInt(k) + i) / i; return r; };
    const A = (n, k) => { if (k < 0 || k > n) return 0n; let r = 1n; for (let i = 0; i < k; i++) r *= BigInt(n - i); return r; };
    const F = n => { let [a, b] = [0n, 1n]; for (let i = 0; i < n; i++) [a, b] = [b, a + b]; return a; };
    const tư = n => { let s = 0; for (let d = 1; d < n; d++) if (n % d === 0) s += d; return n <= 1 ? 0 : s; };
    const nđ = (a, m) => { a = ((a % m) + m) % m; for (let x = 0; x < m; x++) if (a * x % m === 1 % m && m > 1) return x; return -1; };
    const ts = n => { const r = []; for (let d = 2; d * d <= n; d++) while (n % d === 0) { r.push(d); n /= d; } if (n > 1) r.push(n); return r; };
    const bài = ["mảng tsố[31]"], mong = [];
    for (let k = 0; k < 40; k++) {
      const n = ngẫu(67), kk = ngẫu(70) - 2, f = ngẫu(93), q = ngẫu(3000) ** 2 + ngẫu(2), u = 1 + ngẫu(9000), a = ngẫu(200) - 100, m = 2 + ngẫu(300), p = 2 + ngẫu(1000000), cs = 2 + ngẫu(15), z = ngẫu(2000001) - 1000000;
      bài.push(`in(tổHợp(${n}, ${kk}), " ", chỉnhHợp(${Math.min(n, 20)}, ${kk}), " ", sốFibonacci(${f}), " ", làSốChínhPhương(${q}), " ", tổngƯớc(${u}), " ", làSốHoànHảo(${u}), " ", nghịchĐảoModulo(${a}, ${m}), " ", đổiCơSố(${z}, ${cs}))`);
      bài.push(`biến đếm${k} = phânTíchThừaSố(${p}, tsố)`, `cho i = 0 đến đếm${k} - 1 { in(tsố[i]) }`);
      mong.push([C(n, kk), A(Math.min(n, 20), kk), F(f), Number(Number.isInteger(Math.sqrt(q))), tư(u), Number(u > 1 && tư(u) === u), nđ(a, m), z.toString(cs).toUpperCase()].join(" "), ...ts(p).map(String));
    }
    bài.push("mảng sàng[1000]", "in(sàngNguyênTố(sàng), \" \", sàng[997], sàng[999], sàng[2], sàng[1], \" \", làSốChínhPhương(2147395600), làSốChínhPhương(2147483647), làSốHoànHảo(8128), \" \", tổHợp(66, 33), \" \", sốFibonacci(92))");
    mong.push(`168 1010 101 ${C(66, 33)} ${F(92)}`);
    return bằng(chạy35(bài.join("\n"), "so-hoc.vi.cau"), mong.join("\n") + "\n");
  });
}
// Bước 36: thư viện thống kê (thong-ke.vi.cau), hình học (hinh-hoc.vi.cau), đồ thị (do-thi.vi.cau).
// Ngoài kho: thống kê 200 bộ so với mô-đun statistics của Python (lệch tương đối dưới 1e-13); khoảng cách mọi cặp
// của 100 đồ thị ngẫu nhiên y như bản viết bằng C, và Đai-xtra từ mọi gốc khớp Phlôi-Uơ-san.
{
  const { viếtSốThực } = require("./ghep.js");
  const tv = t => fs.readFileSync(path.join(thư, "thu-vien", t), "utf8");
  const chạy36 = (bài, ...ds) => { let ra = ""; chạy(biênDịch([bài, ...ds.map(tv)].join("\n"), vi).byte, s => { ra += s; }, "")["_"](); return ra; };
  let hạt = 3636; const ngẫu = n => (hạt = (hạt * 1103515245 + 12345) % 2147483648) % n;
  thử("thư viện thống kê: 30 bộ số ngẫu nhiên, trung bình, phương sai, độ lệch chuẩn, trung vị, tương quan, hồi quy y từng bit với cách tính hai lượt viết bằng JavaScript", () => {
    const bài = [], mong = [];
    for (let k = 0; k < 30; k++) {
      const n = 2 + ngẫu(40), x = Array.from({ length: n }, () => (ngẫu(20001) - 10000) / 16), y = x.map(v => (k % 3 ? 2.5 : -1) * v + (ngẫu(201) - 100) / 8);
      bài.push(`mảng x${k}[${n}]: số_thực`, `mảng y${k}[${n}]: số_thực`, x.map((v, i) => `x${k}[${i}] = ${viếtSốThực(v)}`).join("; "), y.map((v, i) => `y${k}[${i}] = ${viếtSốThực(v)}`).join("; "));
      bài.push(`in(trungBìnhCộng(x${k}), " ", phươngSai(x${k}), " ", phươngSaiMẫu(x${k}), " ", độLệchChuẩnMẫu(x${k}), " ", trungVị(x${k}), " ", hệSốTươngQuan(x${k}, y${k}), " ", hồiQuyHệSốGóc(x${k}, y${k}), " ", hồiQuyTungĐộGốc(x${k}, y${k}))`);
      const tb = d => d.reduce((p, q) => p + q, 0) / d.length, ss = d => { const m = tb(d); return d.reduce((p, q) => p + (q - m) * (q - m), 0); };
      const hps = (a, b) => { const ma = tb(a), mb = tb(b); return a.reduce((p, q, i) => p + (q - ma) * (b[i] - mb), 0) / a.length; };
      const xs = [...x].sort((p, q) => p - q), tv2 = n % 2 ? xs[n >> 1] : (xs[n / 2 - 1] + xs[n / 2]) / 2;
      const r = Math.max(-1, Math.min(1, hps(x, y) / Math.sqrt(ss(x) / n * (ss(y) / n)))), a = hps(x, y) / (ss(x) / n);
      mong.push([tb(x), ss(x) / n, ss(x) / (n - 1), Math.sqrt(ss(x) / (n - 1)), tv2, r, a, tb(y) - a * tb(x)].map(viếtSốThực).join(" "));
    }
    return bằng(chạy36(bài.join("\n"), "thong-ke.vi.cau"), mong.join("\n") + "\n");
  });
  thử("thư viện hình học: tam giác (tọa độ, Hê-rông, góc, điểm trong), giao điểm, hai đoạn cắt nhau, khoảng cách tới đường thẳng, đa giác, hình tròn, cầu, trụ, nón", () =>
    bằng(chạy36(`mảng g[2]: số_thực
mảng hx[4]: số_thực
mảng hy[4]: số_thực
hx[1] = 2.0; hx[2] = 2.0; hy[2] = 3.0; hy[3] = 3.0
in(diệnTíchTamGiác(0.0, 0.0, 4.0, 0.0, 0.0, 3.0), " ", diệnTíchHêRông(3.0, 4.0, 5.0), " ", diệnTíchHêRông(1.0, 1.0, 3.0), " ", radianSangĐộ(gócĐốiCạnh(5.0, 3.0, 4.0)))
in(điểmTrongTamGiác(1.0, 1.0, 0.0, 0.0, 4.0, 0.0, 0.0, 3.0), điểmTrongTamGiác(3.0, 3.0, 0.0, 0.0, 4.0, 0.0, 0.0, 3.0), điểmTrongTamGiác(2.0, 0.0, 0.0, 0.0, 4.0, 0.0, 0.0, 3.0), " ", hướngBaĐiểm(0.0, 0.0, 1.0, 0.0, 0.0, 1.0))
in(giaoĐiểm(0.0, 0.0, 2.0, 2.0, 0.0, 2.0, 2.0, 0.0, g), " ", g[0], " ", g[1], " ", giaoĐiểm(0.0, 0.0, 1.0, 1.0, 0.0, 1.0, 1.0, 2.0, g), " ", g[0])
in(haiĐoạnCắtNhau(0.0, 0.0, 2.0, 2.0, 0.0, 2.0, 2.0, 0.0), haiĐoạnCắtNhau(0.0, 0.0, 1.0, 1.0, 1.0, 1.0, 2.0, 0.0), haiĐoạnCắtNhau(0.0, 0.0, 1.0, 0.0, 2.0, 0.0, 3.0, 0.0), haiĐoạnCắtNhau(0.0, 0.0, 2.0, 0.0, 1.0, 0.0, 3.0, 0.0), haiĐoạnCắtNhau(0.0, 0.0, 1.0, 1.0, 0.0, 1.0, 0.4, 0.6))
in(khoảngCáchTớiĐườngThẳng(0.0, 5.0, -1.0, 0.0, 1.0, 0.0), " ", diệnTíchĐaGiác(hx, hy), " ", chuViĐaGiác(hx, hy))
in(diệnTíchHìnhTròn(2.0), " ", chuViHìnhTròn(1.0), " ", diệnTíchMặtCầu(1.0), " ", thểTíchCầu(3.0), " ", thểTíchTrụ(1.0, 2.0), " ", thểTíchNón(3.0, 1.0))`, "hinh-hoc.vi.cau", "toan-ly.vi.cau"),
      ["6.0 6.0 nan 90.0", "101 1.0", "1 1.0 1.0 0 1.0", "11010", "5.0 6.0 10.0", [Math.PI * 2 * 2, 2 * Math.PI * 1, 4 * Math.PI * 1 * 1, 4 / 3 * Math.PI * 3 * 3 * 3, Math.PI * 1 * 1 * 2, Math.PI * 3 * 3 * 1 / 3].map(viếtSốThực).join(" ")].join("\n") + "\n"));
  thử("thư viện đồ thị: 25 đồ thị ngẫu nhiên, tìm theo chiều rộng, thành phần liên thông, Đai-xtra (cả đỉnh liền trước), mọi cặp, sắp xếp tô-pô khớp mô hình JavaScript", () => {
    const bài = ["mảng k[900]", "mảng d[900]", "mảng kc[30]", "mảng tr[30]", "mảng nh[30]", "mảng tt[30]"], mong = [];
    for (let lần = 0; lần < 25; lần++) {
      const n = 1 + ngẫu(30), có = lần % 3 === 0, w = Array.from({ length: n * n }, (_, i) => ngẫu(100) < 12 && (!có || Math.floor(i / n) < i % n) ? 1 + ngẫu(50) : 0);
      bài.push(`cho i = 0 đến ${n * n - 1} { k[i] = 0 }`, w.map((v, i) => v ? `k[${i}] = ${v}` : "").filter(Boolean).join("; "));
      const g = ngẫu(n);
      bài.push(`in(tìmTheoChiềuRộng(k, ${n}, ${g}, kc))`, `cho v = 0 đến ${n - 1} { in(kc[v]) }`, `in(thànhPhầnLiênThông(k, ${n}, nh))`, `cho v = 0 đến ${n - 1} { in(nh[v]) }`);
      bài.push(`đườngNgắnNhất(k, ${n}, ${g}, kc, tr)`, `cho v = 0 đến ${n - 1} { in(kc[v], " ", tr[v]) }`, `khoảngCáchMọiCặp(k, ${n}, d)`, `cho v = 0 đến ${n * n - 1} { in(d[v]) }`);
      bài.push(`biến tô${lần} = sắpXếpTôPô(k, ${n}, tt)`, `in(tô${lần})`, `nếu (tô${lần} == 1) { cho v = 0 đến ${n - 1} { in(tt[v]) } }`);
      const bfs = (s, hai) => { const d = Array(n).fill(-1), q = [s]; d[s] = 0; let nh = 0; while (q.length) { const u = q.shift(); for (let v = 0; v < n; v++) if ((w[u * n + v] > 0 || hai && w[v * n + u] > 0) && d[v] < 0) { d[v] = d[u] + 1; q.push(v); } } return d; };
      const b = bfs(g, false); mong.push(String(b.filter(x => x >= 0).length), ...b.map(String));
      const nhãn = Array(n).fill(-1); let c = 0; for (let s = 0; s < n; s++) if (nhãn[s] < 0) { bfs(s, true).forEach((x, v) => { if (x >= 0) nhãn[v] = c; }); c++; } mong.push(String(c), ...nhãn.map(String));
      // Đai-xtra: cùng cách chọn đỉnh (khoảng cách nhỏ nhất, bằng nhau lấy số nhỏ) nên đỉnh liền trước cũng y như nhau
      const dk = Array(n).fill(-1), tr = Array(n).fill(-1), xong = Array(n).fill(false); dk[g] = 0;
      for (let l = 0; l < n; l++) { let u = -1; for (let v = 0; v < n; v++) if (!xong[v] && dk[v] >= 0 && (u < 0 || dk[v] < dk[u])) u = v; if (u < 0) break; xong[u] = true;
        for (let v = 0; v < n; v++) { const L = w[u * n + v]; if (L > 0 && !xong[v] && (dk[v] < 0 || dk[u] + L < dk[v])) { dk[v] = dk[u] + L; tr[v] = u; } } }
      mong.push(...dk.map((x, v) => `${x} ${tr[v]}`));
      const D = w.map(x => x > 0 ? x : -1); for (let v = 0; v < n; v++) D[v * n + v] = 0;
      for (let m = 0; m < n; m++) for (let a = 0; a < n; a++) if (D[a * n + m] >= 0) for (let z = 0; z < n; z++) if (D[m * n + z] >= 0 && (D[a * n + z] < 0 || D[a * n + m] + D[m * n + z] < D[a * n + z])) D[a * n + z] = D[a * n + m] + D[m * n + z];
      mong.push(...D.map(String));
      const vào = Array(n).fill(0); w.forEach((x, i) => { if (x > 0) vào[i % n]++; }); const tt = [];
      for (let l = 0; l < n; l++) { const u = vào.findIndex(x => x === 0); if (u < 0) break; tt.push(u); vào[u] = -1; for (let v = 0; v < n; v++) if (w[u * n + v] > 0) vào[v]--; }
      mong.push(tt.length === n ? "1" : "0", ...(tt.length === n ? tt.map(String) : []));
    }
    const ra = chạy36(bài.join("\n"), "do-thi.vi.cau");
    return bằng(ra, mong.join("\n") + "\n") && mong.includes("0") && ra.split("\n").filter(x => x === "1").length > 0;
  });
}
// Bước 36 (tiếp): mục lục thu-vien/README.md sinh từ thư viện; tham số thư viện không trùng tên mảng thường gặp
{
  const { tạo, DANH_SÁCH } = require("./thu-vien/tao-muc-luc.js");
  thử("mục lục thư viện: thu-vien/README.md y như đầu ra của thu-vien/tao-muc-luc.js, liệt kê đủ mọi tệp thư viện", () =>
    bằng(fs.readFileSync(path.join(thư, "thu-vien/README.md"), "utf8"), tạo())
    && bằng(DANH_SÁCH.map(d => d[0]).sort(), fs.readdirSync(path.join(thư, "thu-vien")).filter(f => f.endsWith(".vi.cau")).map(f => f.slice(0, -7)).sort()));
  thử("thư viện kèm cùng nhau được, bài khai mảng tên một chữ (a, b, d, n, x, k, v...) vẫn dùng được mọi thư viện", () => {
    const tệp = fs.readdirSync(path.join(thư, "thu-vien")).filter(f => f.endsWith(".vi.cau")).sort().map(f => fs.readFileSync(path.join(thư, "thu-vien", f), "utf8"));
    const tên = "a b c d e g h i j k m n p q r s t u v w x y z kq".split(" ");
    biênDịch([tên.map(t => `mảng ${t}[3]: số_thực`).join("\n") + "\nin(ướcChungLớnNhất(4, 6))", ...tệp].join("\n"), vi);
    return true;
  });
}
// Bước 37: lấy từng chữ, cắt, tìm trong chuỗi: mã_chữ(s, i), chữ_từ_mã(mã), cắt_chuỗi(s, đầu, cuối), tìm_chuỗi(s, t[, từ]).
// Vị trí tính theo chữ (mã Unicode), từ 0. So với JavaScript (Array.from) trên chuỗi ngẫu nhiên có chữ 1 tới 4 byte.
{
  const G = require("./ghep.js");
  const b37 = mã => biênDịch(mã, vi).byte;
  const ra37 = mã => { let chữ = ""; try { G.chạy(b37(mã), c => { chữ += c; })["_"](); return { chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e), chữ }; } };
  let hạt = 37; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
  const KHO = [..."abcxyz019 .,!?-", ..."ăâđêôơưàáảãạầấẩẫậếệìíỉĩịòóỏõọờớởỡợùúủũụừứửữựỳýỷỹỵĐĂÂƠƯ", ..."éñßжπ", ..."中文한", ..."😀🐟𝔸"];
  const chuỗiNgẫu = () => { const n = ngẫu(6) === 0 ? 0 : ngẫu(12); let s = ""; for (let k = 0; k < n; k++) s += KHO[ngẫu(ngẫu(3) === 0 ? 15 : KHO.length)]; return s; };
  thử("400 chuỗi ngẫu nhiên: mã_chữ, cắt_chuỗi, tìm_chuỗi (2 và 3 đối) y như JavaScript; chuỗi toàn chữ 1 byte và chuỗi có chữ nhiều byte", () => {
    const dòng = [], mong = [];
    for (let k = 0; k < 400; k++) {
      const s = chuỗiNgẫu(), c = Array.from(s), n = c.length;
      const i = ngẫu(n || 1), a = ngẫu(n + 1), b = a + ngẫu(n - a + 1), từ = ngẫu(n + 1);
      const t = ngẫu(3) === 0 ? chuỗiNgẫu().slice(0, 2) : c.slice(a, b).join("");
      const tìm = (x, f) => { for (let j = f; j <= n; j++) if (c.slice(j, j + Array.from(x).length).join("") === x) return j; return -1; };
      dòng.push(`in(${n ? `mã_chữ("${s}", ${i})` : "0"}, "|", cắt_chuỗi("${s}", ${a}, ${b}), "|", tìm_chuỗi("${s}", "${t}"), "|", tìm_chuỗi("${s}", "${t}", ${từ}))`);
      mong.push(`${n ? c[i].codePointAt(0) : 0}|${c.slice(a, b).join("")}|${tìm(t, 0)}|${tìm(t, từ)}\n`);
    }
    const r = ra37(dòng.join("\n"));
    return bằng(r.lỗi, undefined) && bằng(r.chữ, mong.join(""));
  });
  thử("chữ_từ_mã: mã ở mọi ranh giới 1/2/3/4 byte và 300 mã ngẫu nhiên ra đúng chữ, độ_dài 1, mã_chữ đọc lại đúng mã", () => {
    const ds = [0, 1, 65, 127, 128, 233, 2047, 2048, 7879, 55295, 57344, 65533, 65535, 65536, 128512, 1114111];
    for (let k = 0; k < 300; k++) { let x = ngẫu(1114112); if (x >= 55296 && x <= 57343) x -= 4096; ds.push(x); }
    const r = ra37(ds.map((x, k) => `biến c${k} = chữ_từ_mã(${x})\nin(c${k}, "|", độ_dài(c${k}), "|", mã_chữ(c${k}, 0))`).join("\n"));
    return bằng(r.lỗi, undefined) && bằng(r.chữ, ds.map(x => `${String.fromCodePoint(x)}|1|${x}\n`).join(""));
  });
  thử("dựng lại chuỗi từng chữ (đảo ngược) rồi so bằng ==; cắt rồi nối lại ra chuỗi cũ; tìm hết mọi chỗ xuất hiện", () => bằng(ra37(
    'biến s = "Đi chợ nổi Cái Răng 😀 chợ"\nbiến t = ""\ncho i = 0 đến độ_dài(s) - 1 { t = chữ_từ_mã(mã_chữ(s, i)) + t }\nin(t)\n' +
    'biến u = ""\ncho i = 0 đến độ_dài(t) - 1 { u = cắt_chuỗi(t, i, i + 1) + u }\nin(u == s, " ", cắt_chuỗi(s, 0, 9) + cắt_chuỗi(s, 9, độ_dài(s)) == s)\n' +
    'biến k = tìm_chuỗi(s, "chợ")\nkhi (k >= 0) { in(k); k = tìm_chuỗi(s, "chợ", k + 1) }').chữ, "ợhc 😀 gnăR iáC iổn ợhc iĐ\n1 1\n3\n22\n"));
  thử("lỗi khi chạy: vị trí ngoài chuỗi (âm, quá cuối, chuỗi rỗng, đầu > cuối), mã chữ sai (âm, quá 1114111, nửa cặp UTF-16)", () =>
    bằng(ra37('in(mã_chữ("ab", 2))').lỗi, "vị trí chữ 2 nằm ngoài khoảng 0 đến 1 (chuỗi có 2 chữ, chữ đầu ở vị trí 0)")
    && bằng(ra37('in(mã_chữ("ab", -1))').lỗi, "vị trí chữ -1 nằm ngoài khoảng 0 đến 1 (chuỗi có 2 chữ, chữ đầu ở vị trí 0)")
    && bằng(ra37('in(mã_chữ("", 0))').lỗi, "vị trí chữ 0 nằm ngoài chuỗi (chuỗi rỗng, không có chữ nào)")
    && bằng(ra37('in(cắt_chuỗi("ăn", 0, 3))').lỗi, "vị trí chữ 3 nằm ngoài khoảng 0 đến 2 (chuỗi có 2 chữ, chữ đầu ở vị trí 0)")
    && bằng(ra37('in(cắt_chuỗi("abc", 2, 1))').lỗi, "vị trí chữ 2 nằm ngoài khoảng 0 đến 1 (chuỗi có 3 chữ, chữ đầu ở vị trí 0)")
    && bằng(ra37('in(cắt_chuỗi("abc", -1, 1))').lỗi, "vị trí chữ -1 nằm ngoài khoảng 0 đến 1 (chuỗi có 3 chữ, chữ đầu ở vị trí 0)")
    && bằng(ra37('in(tìm_chuỗi("abc", "c", 4))').lỗi, "vị trí chữ 4 nằm ngoài khoảng 0 đến 3 (chuỗi có 3 chữ, chữ đầu ở vị trí 0)")
    && [-1, 1114112, 55296, 57343, -2147483648].every(x => bằng(ra37(`in(chữ_từ_mã(${x}))`).lỗi, G.lờiMãChữSai(x))));
  thử("lỗi khi dịch: sai kiểu đối, sai số đối, đứng làm lệnh, thiếu ngoặc", () =>
    phảiLỗi(() => b37("in(mã_chữ(5, 0))"), '"mã_chữ": đối đầu phải là chuỗi')
    && phảiLỗi(() => b37('in(mã_chữ("a", 0.5))'), '"mã_chữ": vị trí chữ')
    && phảiLỗi(() => b37('in(tìm_chuỗi("a", 1))'), "đối thứ hai là chuỗi cần tìm")
    && phảiLỗi(() => b37('in(chữ_từ_mã("a"))'), "một số nguyên")
    && phảiLỗi(() => b37('in(cắt_chuỗi("a", 0))'), '"cắt_chuỗi" nhận đúng 3 đối')
    && phảiLỗi(() => b37('in(tìm_chuỗi("a"))'), '"tìm_chuỗi" nhận 2 hay 3 đối')
    && phảiLỗi(() => b37('cắt_chuỗi("a", 0, 1)'), "cần cất vào đâu đó")
    && phảiLỗi(() => b37("biến x = mã_chữ"), "là hàm có sẵn")
    && phảiLỗi(() => b37('in(mã_chữ("a", 0) + "b")'), "nối chuỗi với số"));
}
// Bước 37 (tiếp): thư viện chuỗi (chuoi.vi.cau) so với JavaScript trên chuỗi ngẫu nhiên; chuỗi dài 6000 chữ không hết vùng chuỗi
{
  const G = require("./ghep.js"), thưViện = fs.readFileSync(path.join(thư, "thu-vien/chuoi.vi.cau"), "utf8");
  const chạy37 = mã => { let chữ = ""; G.chạy(biênDịch(mã + "\n" + thưViện, vi).byte, c => { chữ += c; })["_"](); return chữ; };
  let hạt = 3737; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
  const KHO = [..."ab AB\t\nxyz09-+", ..."ăâđêôơưàáạầậếệìịòọờợùụừựỳỵĂÂĐÊÔƠƯÀẦẬẾỆỲỴ", ..."éÉñÑĀāŁłİıßÿ", ..."жЖ中😀"];
  const ngẫuChuỗi = n => { let s = ""; for (let k = 0; k < n; k++) s += KHO[ngẫu(KHO.length)]; return s; };
  const lit = s => s.replace(/\t/g, "\\t").replace(/\n/g, "\\n");
  const trongPhạmVi = c => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || (c >= 192 && c <= 254 && c !== 215 && c !== 247 && c !== 223) || (c >= 256 && c <= 311 && c !== 304 && c !== 305) || [416, 417, 431, 432].includes(c) || (c >= 7680 && c <= 7829) || (c >= 7840 && c <= 7929);
  const hoa = s => Array.from(s, x => trongPhạmVi(x.codePointAt(0)) ? x.toUpperCase() : x).join(""), thường = s => Array.from(s, x => trongPhạmVi(x.codePointAt(0)) ? x.toLowerCase() : x).join("");
  const cp = s => Array.from(s), lastCP = (s, t) => { const a = cp(s), b = cp(t); for (let j = a.length - b.length; j >= 0; j--) if (a.slice(j, j + b.length).join("") === t) return j; return -1; };
  const so = (a, b) => { const x = cp(a).map(c => c.codePointAt(0)), y = cp(b).map(c => c.codePointAt(0)); for (let k = 0; k < Math.min(x.length, y.length); k++) if (x[k] !== y[k]) return x[k] < y[k] ? -1 : 1; return Math.sign(x.length - y.length); };
  const đếm = (s, t) => t ? s.split(t).length - 1 : 0, trắng = /^[ \t\n\r]+|[ \t\n\r]+$/g;
  thử("thư viện chuỗi: 150 chuỗi ngẫu nhiên, viếtHoa, viếtThường (mọi mã trong phạm vi y như toUpperCase/toLowerCase), thayThế, đảoChuỗi, tìmCuối, đếmLầnXuấtHiện, cắtGọn, soSánhChuỗi, đếmTừ, đệmTrái", () => {
    const dòng = [], mong = [];
    for (let k = 0; k < 150; k++) {
      const s = ngẫuChuỗi(ngẫu(40)), c = cp(s), a = ngẫu(c.length + 1), t = ngẫu(3) ? c.slice(a, a + ngẫu(3)).join("") : ngẫuChuỗi(1), m = ngẫuChuỗi(ngẫu(3)), s2 = ngẫuChuỗi(ngẫu(4));
      dòng.push(`in(viếtHoa("${lit(s)}"), "|", viếtThường("${lit(s)}"), "|", thayThế("${lit(s)}", "${lit(t)}", "${lit(m)}"), "|", đảoChuỗi("${lit(s)}"), "|", tìmCuối("${lit(s)}", "${lit(t)}"), "|", đếmLầnXuấtHiện("${lit(s)}", "${lit(t)}"), "|", cắtGọn("${lit(s)}"), "|", soSánhChuỗi("${lit(s2)}", "${lit(t)}"), "|", đếmTừ("${lit(s)}"), "|", đệmTrái("${lit(t)}", 5, "${lit(m)}"))`);
      const pad = m && cp(t).length < 5 ? cp(m.repeat(5)).slice(0, 5 - cp(t).length).join("") + t : t;
      mong.push([hoa(s), thường(s), t ? s.split(t).join(m) : s, c.reverse().join(""), lastCP(s, t), đếm(s, t), s.replace(trắng, ""), so(s2, t), s.split(/[ \t\n\r]+/).filter(Boolean).length, pad].join("|") + "\n");
    }
    return bằng(chạy37(dòng.join("\n")), mong.join(""));
  });
  thử("thư viện chuỗi: mọi mã 0..8000 qua mãChữHoa, mãChữThường y như JavaScript trong phạm vi Latin và tiếng Việt, ngoài phạm vi giữ nguyên", () => {
    const ra = chạy37("cho m = 0 đến 8000 { in(mãChữHoa(m), \" \", mãChữThường(m)) }").trim().split("\n");
    return ra.every((d, m) => { const x = String.fromCodePoint(m); return d === (trongPhạmVi(m) ? `${x.toUpperCase().codePointAt(0)} ${x.toLowerCase().codePointAt(0)}` : `${m} ${m}`) || (() => { throw new Error(`mã ${m}: ${d}`); })(); });
  });
  thử("thư viện chuỗi: chuỗi 6000 chữ có dấu viếtHoa, đảoChuỗi hai lần, lặpChuỗi 1000 lần đều xong (chia đôi, không hết vùng chuỗi); chuỗiSangSố, làSốNguyên, từThứ", () => {
    const ra = chạy37('biến s = lặpChuỗi("Đi chợ nổi ", 545)\nin(độ_dài(s), " ", viếtHoa(s) == lặpChuỗi("ĐI CHỢ NỔI ", 545), " ", đảoChuỗi(đảoChuỗi(s)) == s, " ", độ_dài(lặpChuỗi("ab", 1000)))\n' +
      'in(chuỗiSangSố("-2147483648"), " ", chuỗiSangSố("2147483648"), " ", chuỗiSangSố("12a"), " ", làSốNguyên("+0"), làSốNguyên(""), làSốNguyên("+"), " ", từThứ(" a  bc d ", 1), "|", từThứ("a", 1), "|")');
    return bằng(ra, "5995 1 1 2000\n-2147483648 -2147483648 0 100 bc||\n");
  });
}
// Bước 38: kiểu cấu trúc. cấu_trúc Tên { trường: kiểu, ... }; Tên(giá trị, ...) tạo mới; p.x đọc, p.x = ... gán; tham số
// và kết quả của hàm; trường là số nguyên, số thực, số dài, chuỗi hay cấu trúc khai trước. Gán, đưa vào hàm là đưa chỗ.
{
  const G = require("./ghep.js");
  const b38 = mã => biênDịch(mã, vi).byte;
  const ra38 = mã => { let chữ = ""; try { G.chạy(b38(mã), c => { chữ += c; })["_"](); return { chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e) || e.message, chữ }; } };
  thử("cấu trúc: tạo, đọc, gán trường (cả lồng nhau a.b.c), đưa vào hàm, hàm trả cấu trúc, nếu dùng như giá trị, số nguyên đổi sang số thực", () => bằng(ra38(
    'cấu_trúc Điểm { x: số_thực, y: số_thực }\ncấu_trúc Người { tên: chuỗi, tuổi, chỗ: Điểm, mã: số_dài }\n' +
    'hàm khoảngCách(a: Điểm, b: Điểm): số_thực { trả_về căn_bậc_hai((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)) }\n' +
    'hàm dời(p: Điểm, dx: số_thực): Điểm { trả_về Điểm(p.x + dx, p.y) }\n' +
    'biến p = Điểm(0, 0)\nbiến q = Điểm(3.0, 4.0)\nin(khoảngCách(p, q), " ", dời(q, 1.5).x, " ", q.x)\n' +
    'biến n = Người("Nhi", 22, q, 9000000000)\nn.tuổi = n.tuổi + 1\nn.chỗ.y = 10.5\nin(n.tên, " ", n.tuổi, " ", q.y, " ", n.mã, " ", độ_dài(n.tên))\n' +
    'biến r = p\nr.x = 7.0\nin(p.x, " ", nếu (p.x > 1.0) { p } không_thì { q }.y)').chữ, "5.0 4.5 3.0\nNhi 23 10.5 9000000000 3\n7.0 0.0\n"));
  thử("cấu trúc: 200 bộ giá trị ngẫu nhiên (số nguyên, số thực, số dài, chuỗi) đi qua tạo, hàm, sửa trường y như JavaScript; đọc lại cả 200 ở cuối vẫn đúng", () => {
    let hạt = 38; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    const dòng = ["cấu_trúc B { a, x: số_thực, d: số_dài, s: chuỗi, b }", "hàm đổi(v: B, k): B { v.a = v.a * k; v.b = v.b - k; v.x = v.x * 2.0; trả_về v }"], mong = [];
    for (let k = 0; k < 200; k++) {
      const a = ngẫu(2000001) - 1000000, x = (ngẫu(100000) - 50000) / 64, d = BigInt(ngẫu(1 << 30)) * 4294967296n + BigInt(ngẫu(1 << 30)), s = ["", "ăn", "Cần Thơ", "😀"][ngẫu(4)], b = ngẫu(1000), m = ngẫu(7) - 3;
      dòng.push(`biến v${k} = đổi(B(${a}, ${G.viếtSốThực(x)}, ${d}, "${s}", ${b}), ${m})\nin(v${k}.a, " ", v${k}.x, " ", v${k}.d, " ", v${k}.s, "|", v${k}.b)`);
      mong.push(`${Math.imul(a, m)} ${G.viếtSốThực(x * 2)} ${d} ${s}|${b - m}\n`);
    }
    dòng.push(`in(${Array.from({ length: 200 }, (_, k) => `v${k}.s + "|" + chuỗi_số(v${k}.b)`).join(' + ";" + ')})`);   // đọc lại khi mọi cấu trúc đã tạo: không ô nào đè lên nhau
    mong.push(mong.map(d => d.split(" ").slice(3).join(" ").trim()).join(";") + "\n");
    const r = ra38(dòng.join("\n")); return bằng(r.lỗi, undefined) && bằng(r.chữ, mong.join(""));
  });
  thử("cấu trúc: hàm nhận hay trả cấu trúc chỉ gọi từ trong bài; hàm trả cấu trúc chạy tới cuối mà chưa trả về thì báo khi chạy", () =>
    bằng(Object.keys(biênDịch("cấu_trúc E { x }\nhàm f(e: E) { trả_về e.x }\nhàm g(): E { trả_về E(1) }\nhàm h() { trả_về 1 }", vi).chặnGọiNgoài), ["f", "g"])
    && bằng(ra38("cấu_trúc E { x }\nhàm g(k): E { nếu (k > 0) { trả_về E(k) } }\nin(g(1).x)\nin(g(0).x)").lỗi, G.lờiChưaTrảVề)
    && bằng(ra38("cấu_trúc E { x }\nhàm g(k): E { nếu (k > 0) { trả_về E(k) } }\nin(g(1).x)\nin(g(0).x)").chữ, "1\n"));
  thử("cấu trúc, lỗi khi dịch: sai số giá trị, sai kiểu trường, trường lạ, so sánh, in cả cấu trúc, phép tính, gán khác kiểu, khai sai", () =>
    phảiLỗi(() => b38("cấu_trúc Đ { x: số_thực, y }\nbiến p = Đ(1.0)"), 'cấu trúc "Đ" có 2 trường (x, y), đưa 1 giá trị')
    && phảiLỗi(() => b38("cấu_trúc Đ { x: số_thực, y }\nbiến p = Đ(1.0, 2.5)"), 'trường "y" của "Đ" là số nguyên, còn giá trị là số thực')
    && phảiLỗi(() => b38("cấu_trúc Đ { x: số_thực, y }\nbiến p = Đ(1, 2)\nin(p.z)"), 'cấu trúc "Đ" không có trường "z" (có x, y)')
    && phảiLỗi(() => b38("cấu_trúc Đ { x }\nbiến p = Đ(1)\nin(p == p)"), "cấu trúc Đ không dùng trong phép tính, so sánh hay điều kiện")
    && phảiLỗi(() => b38("cấu_trúc Đ { x }\nbiến p = Đ(1)\nin(p)"), "chưa in được cả cấu trúc Đ")
    && phảiLỗi(() => b38("cấu_trúc Đ { x }\nbiến p = Đ(1)\nin(-p)"), "cấu trúc Đ không dùng trong phép tính")
    && phảiLỗi(() => b38("cấu_trúc Đ { x }\ncấu_trúc F { x }\nbiến p = Đ(1)\np = F(1)"), 'biến "p" là cấu trúc Đ, còn giá trị là cấu trúc F')
    && phảiLỗi(() => b38("cấu_trúc Đ { x }\nhàm f(e: Đ) { trả_về 1 }\nin(f(3))"), "là cấu trúc Đ, còn giá trị là số nguyên")
    && phảiLỗi(() => b38("biến k = 3\nin(k.x)"), '".x" chỉ dùng sau một cấu trúc, còn giá trị trước dấu chấm là số nguyên')
    && phảiLỗi(() => b38("in(3.)"), "số thực viết đủ chữ số hai bên dấu chấm")
    && phảiLỗi(() => b38("cấu_trúc A { b: B }\ncấu_trúc B { x }\nin(1)"), 'trường "b" có kiểu "B" khai sau')
    && phảiLỗi(() => b38("cấu_trúc C { c: C }\nin(1)"), "chưa có cấu trúc tự trỏ tới mình")
    && phảiLỗi(() => b38("cấu_trúc E { }\nin(1)"), "cần ít nhất một trường")
    && phảiLỗi(() => b38("cấu_trúc E { x, x }\nin(1)"), 'trường "x" của "E" bị lặp')
    && phảiLỗi(() => b38("cấu_trúc E { x }\nhàm E() { trả_về 1 }"), 'cấu_trúc "E" trùng tên một hàm')
    && phảiLỗi(() => b38("cấu_trúc E { x }\nmảng a[3]: E\nin(1)"), "mảng chỉ chứa số; muốn nhiều cấu trúc thì dùng danh_sách(E)")
    && phảiLỗi(() => b38("cấu_trúc E { x }\nbiến p = E(1)\np.x"), "phải là gán trường"));
}
// Bước 39: danh sách (mảng tự nới). danh_sách(kiểu) tạo rỗng; thêm_vào(ds, x), lấy_cuối(ds), ds[i], ds[i] = x, độ_dài(ds).
// Phần tử: số nguyên, số thực, số dài, chuỗi, cấu trúc, danh sách. Nhờ đó có mảng chuỗi, mảng cấu trúc, cây (cấu trúc chứa
// danh sách chính nó).
{
  const G = require("./ghep.js");
  const b39 = mã => biênDịch(mã, vi).byte;
  const ra39 = mã => { let chữ = ""; try { G.chạy(b39(mã), c => { chữ += c; })["_"](); return { chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e) || e.message, chữ }; } };
  thử("danh sách: số nguyên, chuỗi, cấu trúc, cây, danh sách lồng nhau (lưới[i][j] = ...), đưa vào hàm", () => bằng(ra39("c\u1ea5u_tr\u00fac \u0110i\u1ec3m { x: s\u1ed1_th\u1ef1c, y: s\u1ed1_th\u1ef1c }\nc\u1ea5u_tr\u00fac N\u00fat { t\u00ean: chu\u1ed7i, con: danh_s\u00e1ch(N\u00fat) }\nbi\u1ebfn s\u1ed1 = danh_s\u00e1ch()\ncho i = 1 \u0111\u1ebfn 10 { th\u00eam_v\u00e0o(s\u1ed1, i * i) }\nin(\u0111\u1ed9_d\u00e0i(s\u1ed1), \" \", s\u1ed1[0], \" \", s\u1ed1[9])\ns\u1ed1[2] = 100\nin(l\u1ea5y_cu\u1ed1i(s\u1ed1), \" \", \u0111\u1ed9_d\u00e0i(s\u1ed1), \" \", s\u1ed1[2])\nbi\u1ebfn t\u00ean = danh_s\u00e1ch(chu\u1ed7i)\nth\u00eam_v\u00e0o(t\u00ean, \"Nhi\"); th\u00eam_v\u00e0o(t\u00ean, \"C\u1ea7n Th\u01a1\")\nin(t\u00ean[0] + \" \u1edf \" + t\u00ean[1])\nbi\u1ebfn \u0111 = danh_s\u00e1ch(\u0110i\u1ec3m)\nth\u00eam_v\u00e0o(\u0111, \u0110i\u1ec3m(1, 2)); th\u00eam_v\u00e0o(\u0111, \u0110i\u1ec3m(3.5, 4))\n\u0111[1].y = 9.0\nin(\u0111[0].x + \u0111[1].x, \" \", \u0111[1].y, \" \", \u0111\u1ed9_d\u00e0i(\u0111))\nbi\u1ebfn g\u1ed1c = N\u00fat(\"g\u1ed1c\", danh_s\u00e1ch(N\u00fat))\nth\u00eam_v\u00e0o(g\u1ed1c.con, N\u00fat(\"l\u00e1 1\", danh_s\u00e1ch(N\u00fat)))\nth\u00eam_v\u00e0o(g\u1ed1c.con, N\u00fat(\"l\u00e1 2\", danh_s\u00e1ch(N\u00fat)))\nin(g\u1ed1c.t\u00ean, \" c\u00f3 \", \u0111\u1ed9_d\u00e0i(g\u1ed1c.con), \" con: \", g\u1ed1c.con[1].t\u00ean)\nbi\u1ebfn l\u01b0\u1edbi = danh_s\u00e1ch(danh_s\u00e1ch(s\u1ed1_th\u1ef1c))\ncho i = 0 \u0111\u1ebfn 2 { bi\u1ebfn h\u00e0ng = danh_s\u00e1ch(s\u1ed1_th\u1ef1c)\n  cho j = 0 \u0111\u1ebfn 2 { th\u00eam_v\u00e0o(h\u00e0ng, i * 3 + j) }\n  th\u00eam_v\u00e0o(l\u01b0\u1edbi, h\u00e0ng) }\nl\u01b0\u1edbi[1][2] = 0.5\nin(l\u01b0\u1edbi[2][1], \" \", l\u01b0\u1edbi[1][2])\nh\u00e0m t\u1ed5ng(d: danh_s\u00e1ch()) { bi\u1ebfn s = 0\n  cho i = 0 \u0111\u1ebfn \u0111\u1ed9_d\u00e0i(d) - 1 { s = s + d[i] }\n  tr\u1ea3_v\u1ec1 s }\nin(t\u1ed5ng(s\u1ed1))\n").chữ, "10 1 100\n100 9 100\nNhi ở Cần Thơ\n4.5 9.0 2\ngốc có 2 con: lá 2\n7.0 0.5\n376\n"));
  thử("danh sách: 3000 thao tác ngẫu nhiên (thêm, lấy cuối, đọc, ghi) trên danh sách số nguyên, số thực, số dài, chuỗi y như mảng JavaScript", () => {
    let hạt = 39; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    const LOẠI = [["", x => String(x), () => ngẫu(2000) - 1000], ["số_thực", x => G.viếtSốThực(x), () => (ngẫu(4000) - 2000) / 8], ["số_dài", x => String(x), () => BigInt(ngẫu(1 << 30)) * 1000003n], ["chuỗi", x => `"${x}"`, () => ["", "a", "ă", "Cần Thơ", "😀"][ngẫu(5)]]];
    const dòng = [], mong = [];
    for (const [k, viết, tạo] of LOẠI) {
      const tên = `d${dòng.length}`, js = []; dòng.push(`biến ${tên} = danh_sách(${k})`);
      const inRa = x => k === "số_thực" ? G.viếtSốThực(x) : String(x);
      for (let b = 0; b < 750; b++) {
        const c = js.length ? ngẫu(5) : 0;
        if (c <= 1) { const x = tạo(); js.push(x); dòng.push(`thêm_vào(${tên}, ${viết(x)})`); }
        else if (c === 2) { dòng.push(`in(lấy_cuối(${tên}))`); mong.push(inRa(js.pop()) + "\n"); }
        else if (c === 3) { const i = ngẫu(js.length); dòng.push(`in(${tên}[${i}])`); mong.push(inRa(js[i]) + "\n"); }
        else { const i = ngẫu(js.length), x = tạo(); js[i] = x; dòng.push(`${tên}[${i}] = ${viết(x)}`); }
      }
      dòng.push(`in(độ_dài(${tên}))`); mong.push(js.length + "\n");
    }
    const r = ra39(dòng.join("\n")); return bằng(r.lỗi, undefined) && bằng(r.chữ, mong.join(""));
  });
  thử("danh sách: 100000 lần thêm vẫn đủ chỗ (khối gấp đôi), tổng đúng; số nguyên thêm vào danh sách số thực thì đổi", () =>
    bằng(ra39("biến d = danh_sách(số_dài)\ncho i = 1 đến 100000 { thêm_vào(d, i) }\nbiến s = số_dài(0)\ncho i = 0 đến độ_dài(d) - 1 { s = s + d[i] }\nin(s, \" \", độ_dài(d))\nbiến t = danh_sách(số_thực)\nthêm_vào(t, 3)\nin(t[0])").chữ, "5000050000 100000\n3.0\n"));
  thử("danh sách, lỗi khi chạy: chỉ số ngoài (rỗng, quá cuối, âm), lấy_cuối khi rỗng", () =>
    bằng(ra39("biến d = danh_sách()\nin(d[0])").lỗi, "chỉ số 0 nằm ngoài danh sách (danh sách đang rỗng)")
    && bằng(ra39("biến d = danh_sách()\nthêm_vào(d, 1)\nin(d[1])").lỗi, "chỉ số 1 nằm ngoài danh sách (danh sách có 1 phần tử, chỉ số từ 0 đến 0)")
    && bằng(ra39("biến d = danh_sách()\nthêm_vào(d, 1)\nd[-1] = 2").lỗi, "chỉ số -1 nằm ngoài danh sách (danh sách có 1 phần tử, chỉ số từ 0 đến 0)")
    && bằng(ra39("biến d = danh_sách()\nin(lấy_cuối(d))").lỗi, G.lờiDanhSáchRỗng));
  thử("danh sách, lỗi khi dịch: sai kiểu phần tử, in cả danh sách, phép tính, gán khác kiểu, thêm_vào sai chỗ, mảng danh sách", () =>
    phảiLỗi(() => b39("biến d = danh_sách()\nthêm_vào(d, 1.5)"), "danh sách chứa số nguyên, còn giá trị là số thực")
    && phảiLỗi(() => b39("biến d = danh_sách(chuỗi)\nthêm_vào(d, 1)"), "danh sách chứa chuỗi, còn giá trị là số nguyên")
    && phảiLỗi(() => b39("biến d = danh_sách()\nin(d)"), "chưa in được cả danh sách số nguyên")
    && phảiLỗi(() => b39("biến d = danh_sách()\nin(d == d)"), "danh sách số nguyên không dùng trong phép tính")
    && phảiLỗi(() => b39("biến d = danh_sách()\nd = danh_sách(số_thực)"), 'biến "d" là danh sách số nguyên, còn giá trị là danh sách số thực')
    && phảiLỗi(() => b39("biến k = 1\nthêm_vào(k, 2)"), '"thêm_vào" cần một danh sách ở đối đầu')
    && phảiLỗi(() => b39("biến d = thêm_vào(danh_sách(), 1)"), '"thêm_vào" là lệnh, không cho ra giá trị')
    && phảiLỗi(() => b39("biến d = danh_sách()\nin(d[0.5])"), "chỉ số của danh sách phải là số nguyên")
    && phảiLỗi(() => b39("mảng a[3]: danh_sách()\nin(1)"), "mảng chỉ chứa số")
    && phảiLỗi(() => b39("biến d = danh_sách(số_thực_32)"), "chưa có danh sách số thực 32 bit")
    && phảiLỗi(() => b39("cấu_trúc A { con: danh_sách(B) }\nin(1)"), 'gặp "B"; viết được cả tên một cấu trúc đã khai hay danh_sách(...)')
    && phảiLỗi(() => b39("hàm f(d: danh_sách(chuỗi)) { trả_về 1 }\nin(f(danh_sách()))"), "là danh sách chuỗi, còn giá trị là danh sách số nguyên"));
}
// Bước 40: hàm làm giá trị. Kiểu hàm(kiểu, ...): kiểu; tên hàm không gọi là giá trị (số ô trong bảng hàm); gọi bằng f(x),
// p.f(x), ds[i](x). Tầng 3: bảng_hàm (@0:15) và gọi_gián_tiếp (@17, call_indirect) với chữ ký "kiểu,kiểu:kết_quả".
{
  const G = require("./ghep.js");
  const b40 = mã => biênDịch(mã, vi).byte;
  const ra40 = mã => { let chữ = ""; try { G.chạy(b40(mã), c => { chữ += c; })["_"](); return { chữ }; } catch (e) { return { lỗi: G.lỗiChạy(e) || e.message, chữ }; } };
  thử("hàm làm giá trị: đưa hàm vào hàm, cất trong cấu trúc và danh sách, gán vào biến, nếu dùng như giá trị", () => bằng(ra40("c\u1ea5u_tr\u00fac Ph\u00e9pT\u00ednh { t\u00ean: chu\u1ed7i, l\u00e0m: h\u00e0m(s\u1ed1_th\u1ef1c, s\u1ed1_th\u1ef1c): s\u1ed1_th\u1ef1c }\nh\u00e0m c\u1ed9ng(a: s\u1ed1_th\u1ef1c, b: s\u1ed1_th\u1ef1c): s\u1ed1_th\u1ef1c { tr\u1ea3_v\u1ec1 a + b }\nh\u00e0m nh\u00e2nHai(a: s\u1ed1_th\u1ef1c, b: s\u1ed1_th\u1ef1c): s\u1ed1_th\u1ef1c { tr\u1ea3_v\u1ec1 a * b }\nh\u00e0m \u00e1pD\u1ee5ng(f: h\u00e0m(s\u1ed1_th\u1ef1c, s\u1ed1_th\u1ef1c): s\u1ed1_th\u1ef1c, x: s\u1ed1_th\u1ef1c, y: s\u1ed1_th\u1ef1c): s\u1ed1_th\u1ef1c { tr\u1ea3_v\u1ec1 f(x, y) }\nh\u00e0m b\u00ecnhPh\u01b0\u01a1ng(n) { tr\u1ea3_v\u1ec1 n * n }\nh\u00e0m l\u1eadpL\u1ea1i(f: h\u00e0m(s\u1ed1_nguy\u00ean), n) { tr\u1ea3_v\u1ec1 f(f(n)) }\nin(\u00e1pD\u1ee5ng(c\u1ed9ng, 2, 3), \" \", \u00e1pD\u1ee5ng(nh\u00e2nHai, 2, 3), \" \", l\u1eadpL\u1ea1i(b\u00ecnhPh\u01b0\u01a1ng, 3))\nbi\u1ebfn ds = danh_s\u00e1ch(Ph\u00e9pT\u00ednh)\nth\u00eam_v\u00e0o(ds, Ph\u00e9pT\u00ednh(\"c\u1ed9ng\", c\u1ed9ng)); th\u00eam_v\u00e0o(ds, Ph\u00e9pT\u00ednh(\"nh\u00e2n\", nh\u00e2nHai))\ncho i = 0 \u0111\u1ebfn \u0111\u1ed9_d\u00e0i(ds) - 1 { in(ds[i].t\u00ean, \": \", ds[i].l\u00e0m(6.0, 7.0)) }\nbi\u1ebfn g = b\u00ecnhPh\u01b0\u01a1ng\nin(g(9), \" \", n\u1ebfu (1 > 2) { c\u1ed9ng } kh\u00f4ng_th\u00ec { nh\u00e2nHai }(4.0, 5.0))\nbi\u1ebfn c\u00e1cH\u00e0m = danh_s\u00e1ch(h\u00e0m(): s\u1ed1_th\u1ef1c)\n").chữ, "5.0 6.0 81\ncộng: 13.0\nnhân: 42.0\n81 20.0\n"));
  thử("hàm làm giá trị: byte có bảng hàm (đoạn 4, 9) và lệnh 0x11; đọc ngược ra bảng_hàm, gọi_gián_tiếp, ghép lại ra đúng byte; gói khác hiện @0:15, @17", () => {
    const b = b40("c\u1ea5u_tr\u00fac Ph\u00e9pT\u00ednh { t\u00ean: chu\u1ed7i, l\u00e0m: h\u00e0m(s\u1ed1_th\u1ef1c, s\u1ed1_th\u1ef1c): s\u1ed1_th\u1ef1c }\nh\u00e0m c\u1ed9ng(a: s\u1ed1_th\u1ef1c, b: s\u1ed1_th\u1ef1c): s\u1ed1_th\u1ef1c { tr\u1ea3_v\u1ec1 a + b }\nh\u00e0m nh\u00e2nHai(a: s\u1ed1_th\u1ef1c, b: s\u1ed1_th\u1ef1c): s\u1ed1_th\u1ef1c { tr\u1ea3_v\u1ec1 a * b }\nh\u00e0m \u00e1pD\u1ee5ng(f: h\u00e0m(s\u1ed1_th\u1ef1c, s\u1ed1_th\u1ef1c): s\u1ed1_th\u1ef1c, x: s\u1ed1_th\u1ef1c, y: s\u1ed1_th\u1ef1c): s\u1ed1_th\u1ef1c { tr\u1ea3_v\u1ec1 f(x, y) }\nh\u00e0m b\u00ecnhPh\u01b0\u01a1ng(n) { tr\u1ea3_v\u1ec1 n * n }\nh\u00e0m l\u1eadpL\u1ea1i(f: h\u00e0m(s\u1ed1_nguy\u00ean), n) { tr\u1ea3_v\u1ec1 f(f(n)) }\nin(\u00e1pD\u1ee5ng(c\u1ed9ng, 2, 3), \" \", \u00e1pD\u1ee5ng(nh\u00e2nHai, 2, 3), \" \", l\u1eadpL\u1ea1i(b\u00ecnhPh\u01b0\u01a1ng, 3))\nbi\u1ebfn ds = danh_s\u00e1ch(Ph\u00e9pT\u00ednh)\nth\u00eam_v\u00e0o(ds, Ph\u00e9pT\u00ednh(\"c\u1ed9ng\", c\u1ed9ng)); th\u00eam_v\u00e0o(ds, Ph\u00e9pT\u00ednh(\"nh\u00e2n\", nh\u00e2nHai))\ncho i = 0 \u0111\u1ebfn \u0111\u1ed9_d\u00e0i(ds) - 1 { in(ds[i].t\u00ean, \": \", ds[i].l\u00e0m(6.0, 7.0)) }\nbi\u1ebfn g = b\u00ecnhPh\u01b0\u01a1ng\nin(g(9), \" \", n\u1ebfu (1 > 2) { c\u1ed9ng } kh\u00f4ng_th\u00ec { nh\u00e2nHai }(4.0, 5.0))\nbi\u1ebfn c\u00e1cH\u00e0m = danh_s\u00e1ch(h\u00e0m(): s\u1ed1_th\u1ef1c)\n"), t = G.đọcNgược(b, vi), en = G.đọcNgược(b, G.nạpGói("en"));
    return bằng(t.includes("bảng_hàm cộng nhânHai bìnhPhương") && t.includes("gọi_gián_tiếp 124,124:124") && t.includes("gọi_gián_tiếp 127:127"), true)
      && bằng(G.giống(G.ghép(t, vi), b), true) && bằng(G.giống(G.ghép(en, G.nạpGói("en")), b), true) && bằng(/@0:15 .*\n[\s\S]*@17 127:127/.test(en), true)
      && bằng([...b].includes(0x11), true);
  });
  thử("hàm làm giá trị: 300 lần chọn ngẫu nhiên một trong 4 hàm từ danh sách rồi gọi, y như JavaScript", () => {
    let hạt = 40; const ngẫu = n => { hạt = (hạt * 1103515245 + 12345) % 2147483648; return hạt % n; };
    const F = [x => Math.imul(x, 3), x => x - 7, x => Math.imul(x, x) | 0, x => (x / 2) | 0];
    const dòng = ["hàm a(x) { trả_về x * 3 }", "hàm b(x) { trả_về x - 7 }", "hàm c(x) { trả_về x * x }", "hàm d(x) { trả_về x / 2 }",
      "biến ds = danh_sách(hàm(số_nguyên))", "thêm_vào(ds, a); thêm_vào(ds, b); thêm_vào(ds, c); thêm_vào(ds, d)"], mong = [];
    for (let k = 0; k < 300; k++) { const i = ngẫu(4), x = ngẫu(20001) - 10000; dòng.push(`in(ds[${i}](${x}))`); mong.push(F[i](x) + "\n"); }
    const r = ra40(dòng.join("\n")); return bằng(r.lỗi, undefined) && bằng(r.chữ, mong.join(""));
  });
  thử("tầng 3: gọi_gián_tiếp cần bảng_hàm, chữ ký đúng dạng; bảng_hàm ghi một lần, tên hàm phải có", () =>
    phảiLỗi(() => G.ghép("hàm f 0\n  nạp 0\n  gọi_gián_tiếp :127\n  hết", vi), "chưa có bảng hàm")
    && phảiLỗi(() => G.ghép("bảng_hàm f\nhàm f 0\n  nạp 0\n  gọi_gián_tiếp 127-127\n  hết", vi), "chữ ký gọi gián tiếp viết")
    && phảiLỗi(() => G.ghép("bảng_hàm f\nhàm f 0\n  nạp 0\n  gọi_gián_tiếp 3:127\n  hết", vi), "kiểu máy chỉ có 127, 124, 126, 125")
    && phảiLỗi(() => G.ghép("bảng_hàm f\nbảng_hàm f\nhàm f 0\n  nạp 0\n  hết", vi), "chỉ ghi một lần")
    && phảiLỗi(() => G.ghép("bảng_hàm g\nhàm f 0\n  nạp 0\n  hết", vi), 'không có hàm "g"'));
  thử("hàm làm giá trị, lỗi khi dịch: khác kiểu hàm, sai số đối, gọi thứ không phải hàm, hàm nhận mảng, tính toán với hàm; ghi rõ số_nguyên ra cùng byte", () =>
    phảiLỗi(() => b40("hàm f(x) { trả_về x }\nbiến g = f\ng = 3"), "là hàm(số nguyên) trả số nguyên, còn giá trị là số nguyên")
    && phảiLỗi(() => b40("hàm f(x) { trả_về x }\nhàm h(x: số_thực) { trả_về 1 }\nbiến g = f\ng = h"), "là hàm(số nguyên) trả số nguyên, còn giá trị là hàm(số thực) trả số nguyên")
    && phảiLỗi(() => b40("hàm f(x) { trả_về x }\nbiến g = f\nin(g(1, 2))"), "cần 1 đối, đưa 2")
    && phảiLỗi(() => b40("biến k = 3\nin(k(1))"), "chỉ gọi được hàm hay giá trị kiểu hàm, còn giá trị này là số nguyên")
    && phảiLỗi(() => b40("hàm f(a[]) { trả_về 1 }\nbiến g = f"), 'hàm "f" nhận mảng nên chưa dùng làm giá trị được')
    && phảiLỗi(() => b40("hàm f(x) { trả_về x }\nin(f + 1)"), "không dùng trong phép tính, so sánh hay điều kiện; gọi nó để lấy giá trị")
    && phảiLỗi(() => b40("hàm f(x) { trả_về x }\nin(f)"), "chưa in được cả hàm(số nguyên) trả số nguyên")
    && giống(b40("hàm f(x: số_nguyên): số_nguyên { trả_về x }\nbiến g = f"), b40("hàm f(x) { trả_về x }\nbiến g = f"))
    && bằng(Object.keys(biênDịch("hàm f(g: hàm(số_nguyên)) { trả_về g(1) }\nhàm h(x) { trả_về x }", vi).chặnGọiNgoài), ["f"]));
}
// Bước 41: suy kiểu cho hàm. Tham số không ghi kiểu mang kiểu của đối đưa vào ở các chỗ gọi thẳng; hàm không ghi kiểu trả về
// mang kiểu của giá trị sau trả_về. Ghi đủ kiểu hay không ghi đều ra cùng byte; bài chỉ dùng số nguyên y byte như cũ.
{
  const G = require("./ghep.js");
  const b41 = mã => biênDịch(mã, vi).byte;
  const ra41 = mã => { let chữ = ""; G.chạy(b41(mã), c => { chữ += c; })["_"](); return chữ; };
  thử("suy kiểu: số thực, chuỗi, cấu trúc, danh sách, số dài, đệ quy; số nguyên lẫn số thực ra số thực", () =>
    bằng(ra41("hàm tb(a, b) { trả_về (a + b) / 2.0 }\nin(tb(3, 4.5))"), "3.75\n")
    && bằng(ra41('hàm chào(t) { trả_về "Chào " + t }\nin(chào("Nhi"))'), "Chào Nhi\n")
    && bằng(ra41("cấu_trúc Đ { x: số_thực, y: số_thực }\nhàm cộng(a, b) { trả_về Đ(a.x + b.x, a.y + b.y) }\nbiến c = cộng(Đ(1.0, 2.0), Đ(3.0, 4.0))\nin(c.x, \" \", c.y)"), "4.0 6.0\n")
    && bằng(ra41("hàm đếm(ds) { trả_về độ_dài(ds) }\nbiến d = danh_sách(số_thực)\nthêm_vào(d, 1.0)\nin(đếm(d))"), "1\n")
    && bằng(ra41("hàm gấp(n) { trả_về n * 2 }\nin(gấp(5000000000))"), "10000000000\n")
    && bằng(ra41("hàm g(n) { nếu (n < 2) { trả_về 1.0 } trả_về n * g(n - 1) }\nin(g(5))"), "120.0\n")
    && bằng(ra41("hàm h(k) { nếu (k > 0) { trả_về 0.5 } trả_về 0 }\nin(h(1), \" \", h(0))"), "0.5 0.0\n")
    && bằng(ra41("hàm f(x) { trả_về x }\nin(f(1), \" \", f(2.5))"), "1.0 2.5\n"));
  thử("suy kiểu: ghi đủ kiểu và không ghi ra cùng byte; ghi rõ số_nguyên ra cùng byte với không ghi (bài số nguyên)", () =>
    giống(b41("hàm tb(a: số_thực, b: số_thực): số_thực { trả_về (a + b) / 2.0 }\nin(tb(3.0, 4.5))"), b41("hàm tb(a, b) { trả_về (a + b) / 2.0 }\nin(tb(3.0, 4.5))"))
    && giống(b41('hàm c(t: chuỗi): chuỗi { trả_về t + "!" }\nin(c("a"))'), b41('hàm c(t) { trả_về t + "!" }\nin(c("a"))'))
    && giống(b41("hàm f(n: số_nguyên): số_nguyên { trả_về n * n }\nin(f(3))"), b41("hàm f(n) { trả_về n * n }\nin(f(3))")));
  thử("suy kiểu, lỗi: tham số nhận hai kiểu khác nhau, hàm trả hai kiểu khác nhau (chỉ rõ hai dòng); ghi rõ thì theo chữ đã ghi", () =>
    phảiLỗi(() => b41('hàm f(x) { trả_về x }\nin(f(1))\nin(f("a"))'), 'Dòng 3: tham số "x" của hàm "f" không ghi kiểu nên mang kiểu của đối đưa vào, mà dòng 2 đưa số nguyên, dòng 3 đưa chuỗi')
    && phảiLỗi(() => b41('hàm f(k) {\nnếu (k > 0) { trả_về "a" }\ntrả_về 1 }\nin(f(1))'), 'Dòng 3: hàm "f" không ghi kiểu trả về nên mang kiểu của giá trị sau trả_về, mà dòng 2 trả chuỗi, dòng 3 trả số nguyên')
    && phảiLỗi(() => b41("hàm f(x: số_nguyên) { trả_về x }\nin(f(1.5))"), 'đối 1 của hàm "f" (tham số "x") là số nguyên, còn giá trị đưa vào là số thực')
    && phảiLỗi(() => b41("hàm f(): số_nguyên { trả_về 1.5 }\nin(f())"), 'hàm "f" trả về số nguyên, còn giá trị này là số thực'));
}
// Bước 42: đủ 236 lệnh song song (SIMD) ở tầng 3, tên sinh bởi cong-cu/tao-simd.js theo một quy tắc
{
  const G = require("./ghep.js"), T = require("./cong-cu/tao-simd.js"), crypto = require("crypto");
  const ds = T.sinh();
  const nạp = { i32: "nạp 0", i64: "nạp_dài 0", f32: "nạp_thực_32 0.0", f64: "nạp_thực 0.0", v128: "nạp_128 " + Array(16).fill(0).join(" ") };
  const đốiMẫu = o => o.imm === "mem" ? " 16" : o.imm === "ml" ? ` 16 ${o.làn - 1}` : o.imm === "ln" ? ` ${o.làn - 1}`
    : o.imm === "v16" ? " " + [...Array(16).keys()].map(x => x * 17 - 128).join(" ") : o.imm === "shf" ? " " + [...Array(16).keys()].map(x => 31 - x).join(" ") : "";
  const bàiMột = o => ["hàm f 0", ...o.vào.map(k => "  " + nạp[k]), "  " + o.tên + đốiMẫu(o), ...o.ra.map(() => "  bỏ"), "  nạp 1", "hết"].join("\n");
  thử("cong-cu/tao-simd.js --kiem: khối sinh trong ghep.js và 236 tên trong vi.json khớp đầu ra script; tên không trùng, 14 tên cũ giữ nguyên", () =>
    node("cong-cu/tao-simd.js", "--kiem").includes("khớp: 236 lệnh") && bằng(ds.length, 236)
    && bằng(Object.values(vi).filter(m => m[0] === 1 && Array.isArray(m[1]) && m[1][0] === 253).length, 236)
    && bằng(vi["cộng_4_nguyên"], [1, [253, 174], 0]) && bằng(vi["lấy_làn_thực"], [1, [253, 33], 1]) && bằng(vi["đọc_ô_128"], [1, [253, 0], 1]));
  thử("236 lệnh song song: mỗi lệnh trong một hàm đúng kiểu ghép ra mô-đun hợp lệ; đọc ngược qua 13 gói và @ rồi ghép lại ra đúng byte", () => {
    for (const o of ds) {
      const b = G.ghép(bàiMột(o), vi);
      if (!WebAssembly.validate(b)) throw new Error(`${o.tên} (@253.${o.số}) không hợp lệ`);
      for (const g of [...góiCóSẵn(), "@"]) { const gg = g === "@" ? {} : nạpGói(g); if (!giống(G.ghép(G.đọcNgược(b, gg), gg), b)) throw new Error(`${o.tên} đọc ngược qua ${g} khác byte`); }
    }
    return true;
  });
  thử("tên song song theo quy tắc: không dấu ngay sau việc, rồi số làn và kiểu làn; đổi kiểu ghi kiểu đích rồi kiểu nguồn; tên trung lập @253.k cũng dùng được", () =>
    bằng(vi["cộng_bão_hòa_không_dấu_16_nguyên_8"], [1, [253, 112], 0]) && bằng(vi["lấy_làn_không_dấu_nguyên_16"], [1, [253, 25], 1])
    && bằng(vi["đổi_4_nguyên_thực_32"], [1, [253, 248], 0]) && bằng(vi["đổi_không_dấu_2_thực_nguyên"], [1, [253, 255], 0])
    && bằng(vi["đọc_mở_rộng_không_dấu_8_nguyên_16"], [1, [253, 2], 1]) && bằng(vi["lưu_làn_dài"], [1, [253, 91], 2])
    && bằng(vi["nạp_128"], [1, [253, 12], 16]) && bằng(vi["trộn_16_nguyên_8"], [1, [253, 13], 16])
    && giống(G.ghép("@0:1 f 0\n  @65 1\n  @253.15\n  @253.22 3\n@11", {}), G.ghép("hàm f 0\n  nạp 1\n  trải_16_nguyên_8\n  lấy_làn_không_dấu_nguyên_8 3\nhết", vi)));
  thử("byte: nạp_128 ghi 16 byte (số âm thành bù hai), trộn ghi 16 chỉ số, đọc/lưu một làn ghi canh lề tự nhiên, độ lệch, làn; đọc ra lại đúng chữ", () => {
    const t = "hàm f 0\n  nạp 8\n  nạp_128 -1 255 0 1 2 3 4 5 6 7 8 9 10 11 12 -128\n  lưu_làn_nguyên_16 300 7\n  nạp 1\nhết";
    const s = [...G.ghép(t, vi)].map(x => x.toString(16).padStart(2, "0")).join(" ");
    return s.includes("fd 0c ff ff 00 01 02 03 04 05 06 07 08 09 0a 0b 0c 80") && s.includes("fd 59 01 ac 02 07")
      && G.đọcNgược(G.ghép(t, vi), vi).includes("nạp_128 255 255 0 1 2 3 4 5 6 7 8 9 10 11 12 128");
  });
  const mẫu = fs.readFileSync(path.join(thư, "vi-du/song-song-day-du.vi.lenh"), "utf8");
  thử("bài mẫu song song đủ loại ra đúng số tính tay: bão hòa, so có dấu/không dấu, trộn, tích vô hướng, một làn, làm tròn chẵn; chay.js chạy được; mã băm ghim", () => {
    const x = G.chạy(G.ghép(mẫu, vi));
    return bằng([x.bãoHòa(), x.soDấu(), x.trộn(), x.tíchVôHướng(), x.mộtLàn(), x.trònChẵn()], [259, -1, 3102, 24, 77, 6])
      && bằng(node("chay.js", "vi-du/song-song-day-du.vi.lenh", "trộn").trim(), "trộn() = 3102")
      && bằng(crypto.createHash("sha1").update(G.ghép(mẫu, vi)).digest("hex"), "27445ebbab058df03ac49a0ea0a819f8094ef431");
  });
  const một = (thân, thực) => G.chạy(G.ghép(`hàm f 0\n${thực ? "  kết_quả_thực\n" : ""}${thân.split("/").map(d => "  " + d.trim()).join("\n")}\nhết`, vi)).f();
  thử("ngữ nghĩa từng cặp dễ nhầm: lấy làn có dấu/không dấu, thu hẹp, nhỏ nhất/chọn nhỏ hơn với NaN, đổi bão hòa, lấy bit dấu, dịch phải, mở rộng nửa cao", () =>
    bằng(một("nạp 200 / trải_16_nguyên_8 / lấy_làn_nguyên_8 9"), -56) && bằng(một("nạp 200 / trải_16_nguyên_8 / lấy_làn_không_dấu_nguyên_8 9"), 200)
    && bằng(một("nạp 300 / trải_8_nguyên_16 / nạp -5 / trải_8_nguyên_16 / thu_hẹp_16_nguyên_8 / lấy_làn_nguyên_8 0"), 127)
    && bằng(một("nạp 300 / trải_8_nguyên_16 / nạp -5 / trải_8_nguyên_16 / thu_hẹp_không_dấu_16_nguyên_8 / lấy_làn_không_dấu_nguyên_8 15"), 0)
    && Number.isNaN(một("nạp_thực 1.0 / trải_2_thực / nạp_thực nan / trải_2_thực / nhỏ_nhất_2_thực / lấy_làn_thực 0", true))
    && bằng(một("nạp_thực 1.0 / trải_2_thực / nạp_thực nan / trải_2_thực / chọn_nhỏ_hơn_2_thực / lấy_làn_thực 0", true), 1)
    && bằng(một("nạp_thực_32 1e10 / trải_4_thực_32 / đổi_4_nguyên_thực_32 / lấy_làn_nguyên 0"), 2147483647)
    && bằng(một("nạp_thực -3.0 / trải_2_thực / đổi_không_dấu_4_nguyên_thực / lấy_làn_nguyên 0"), 0)
    && bằng(một("nạp_128 128 0 128 0 0 0 0 0 0 0 0 0 0 0 0 255 / lấy_bit_dấu_16_nguyên_8"), 0b1000000000000101)
    && bằng(một("nạp -8 / trải_4_nguyên / nạp 1 / dịch_phải_không_dấu_4_nguyên / lấy_làn_nguyên 0"), 2147483644)
    && bằng(một("nạp_128 0 0 0 0 0 0 0 0 1 2 3 4 5 6 7 250 / mở_rộng_nửa_cao_không_dấu_8_nguyên_16 / lấy_làn_nguyên_16 7"), 250));
  thử("lỗi song song: làn quá số làn (cả đọc/lưu một làn), byte ngoài -128..255, chỉ số trộn quá 31, thiếu số đi kèm", () =>
    phảiLỗi(() => G.ghép("hàm f 0\n  nạp 0\n  nạp_128 " + "0 ".repeat(16) + "\n  đọc_vào_làn_dài 0 2\nhết", vi), '"đọc_vào_làn_dài" chỉ có làn 0 đến 1')
    && phảiLỗi(() => G.ghép("hàm f 0\n  nạp 0\n  trải_4_nguyên\n  lấy_làn_nguyên_8 16\nhết", vi), '"lấy_làn_nguyên_8" chỉ có làn 0 đến 15')
    && phảiLỗi(() => G.ghép("hàm f 0\n  nạp_128 256" + " 0".repeat(15) + "\nhết", vi), '"nạp_128" cần 16 số, mỗi số từ -128 đến 255, gặp "256"')
    && phảiLỗi(() => G.ghép("hàm f 0\n  trộn_16_nguyên_8 32" + " 0".repeat(15) + "\nhết", vi), '"trộn_16_nguyên_8" cần 16 số, mỗi số từ 0 đến 31, gặp "32"')
    && phảiLỗi(() => G.ghép("hàm f 0\n  nạp_128 1 2 3\nhết", vi), '"nạp_128" cần 16 số đi kèm'));
}
// Bước 43: đóng gói ra tệp .wasm chạy thẳng bằng máy chạy WASI (dong-goi.js, chay.js --dong-goi). So với chạy bằng ghep.js.
{
  process.removeAllListeners("warning");   // Node báo WASI còn thử nghiệm; bài thử không cần dòng đó
  const G = require("./ghep.js"), { đóngGói } = require("./dong-goi.js"), { WASI } = require("wasi"), os = require("os");
  const tạm = fs.mkdtempSync(path.join(os.tmpdir(), "dong-goi-"));
  const wasi = (w, nhập = "") => {
    fs.writeFileSync(path.join(tạm, "in"), nhập);
    const f = ["in", "out", "err"].map((t, i) => fs.openSync(path.join(tạm, t), i ? "w" : "r"));
    const wa = new WASI({ version: "preview1", args: [], env: {}, returnOnExit: true, stdin: f[0], stdout: f[1], stderr: f[2] });
    const mã = wa.start(new WebAssembly.Instance(new WebAssembly.Module(w), { wasi_snapshot_preview1: wa.wasiImport }));
    f.forEach(x => fs.closeSync(x));
    return { ra: fs.readFileSync(path.join(tạm, "out"), "utf8"), lỗi: fs.readFileSync(path.join(tạm, "err"), "utf8"), mã: mã ?? 0 };
  };
  const gốc = (b, nhập = "") => {   // như chay.js: lỗi thì xuống dòng nếu màn hình dở dòng, lời ra luồng lỗi, mã 1
    let ra = ""; try { G.chạy(b, c => { ra += c; }, nhập)._(); return { ra, lỗi: "", mã: 0 }; }
    catch (e) { return { ra: ra + (ra === "" || ra.endsWith("\n") ? "" : "\n"), lỗi: "Lỗi: khi chạy: " + G.lỗiChạy(e) + "\n", mã: 1 }; }
  };
  const so = (b, nhập) => { const a = gốc(b, nhập), c = wasi(đóngGói(b), nhập); if (JSON.stringify(a) !== JSON.stringify(c)) throw new Error(`gốc ${JSON.stringify(a)}, gói ${JSON.stringify(c)}`); return true; };
  const lệnh = thân => G.ghép("hàm _ 0\n" + thân.split("/").map(x => "  " + x.trim()).join("\n") + "\n  nạp 0\nhết", vi);
  thử("đóng gói: mô-đun chỉ nhập fd_write, fd_read, proc_exit của WASI, chỉ xuất _start (không trả gì) và memory; chạy ra như ghep.js", () => {
    const b = biênDịch('in("Chào ", 42, " ", số_dài(5000000000) * 3)\nbiến n = nhập()\nbiến t = 0\ncho i = 1 đến n { t = t + nhập() }\nin("Tổng: ", t)', vi).byte;
    const m = new WebAssembly.Module(đóngGói(b));
    return bằng(WebAssembly.Module.imports(m).map(x => x.module + "." + x.name).sort(), ["wasi_snapshot_preview1.fd_read", "wasi_snapshot_preview1.fd_write", "wasi_snapshot_preview1.proc_exit"])
      && bằng(WebAssembly.Module.exports(m).map(x => x.name + ":" + x.kind), ["_start:function", "memory:memory"])
      && bằng(wasi(đóngGói(b), "3 10 -20 7"), { ra: "Chào 42 15000000000\nTổng: -3\n", lỗi: "", mã: 0 }) && so(b, "2 1 2");
  });
  thử("đóng gói: mọi lời báo lỗi của hàm có sẵn ra đúng từng chữ như ghep.js (số âm, 0, số lớn nhất, nhỏ nhất), dở dòng thì xuống dòng trước", () => {
    const ca = [[5, 3], [-2, 0], [0, 0], [2147483647, -2147483648], [-2147483648, 1], [7, 1]];
    for (const [tên, n] of [["báo_ngoài_mảng", 2], ["báo_không_có_mảng", 2], ["báo_không_có_mảng_thực", 2], ["báo_hết_chỗ_mảng", 2], ["báo_khác_số_phần_tử", 2],
      ["báo_hết_chỗ_chuỗi", 2], ["báo_không_có_mảng_dài", 2], ["báo_không_có_mảng_thực_32", 2], ["báo_không_có_mảng_lớn", 3], ["báo_ngoài_chuỗi", 3],
      ["báo_mã_chữ_sai", 1], ["báo_chưa_trả_về", 0], ["báo_danh_sách_rỗng", 0], ["báo_ngoài_danh_sách", 2]])
      for (const [x, y] of ca) so(lệnh(`nạp 9 / ghi_số / ${[x, y, 128].slice(0, n).map(v => "nạp " + v).join(" / ")}${n ? " / " : ""}${tên}`));
    return so(lệnh("nạp 0 / nạp 3 / nạp 0 / báo_ngoài_chuỗi")) && so(lệnh("nạp -3 / nạp 0 / nạp 256 / báo_không_có_mảng_lớn"));
  });
  thử("đóng gói: in số nguyên, số dài ở hai đầu giới hạn; nhập: dấu +, -0, số 0 đầu, tab, xuống dòng kiểu Windows; hết dữ liệu và số sai báo như ghep.js", () =>
    so(lệnh("nạp -2147483648 / in / nạp 2147483647 / ghi_số / nạp_dài -9223372036854775808 / ghi_số_dài / nạp_dài 9223372036854775807 / ghi_số_dài"))
    && so(lệnh("nhập / in / nhập / in / nhập / in / nhập / in"), "+5\t-0\r\n007 \n -2147483648")
    && so(lệnh("nhập_dài / ghi_số_dài / nhập_dài / ghi_số_dài"), "9223372036854775807 -9223372036854775808")
    && ["2147483648", "-2147483649", "5x", "+", "-", "1,5", "99999999999999999999"].every(t => so(lệnh("nhập / in"), t))
    && ["9223372036854775808", "-9223372036854775809", "18446744073709551626"].every(t => so(lệnh("nhập_dài / ghi_số_dài"), t))
    && so(lệnh("nhập / in / nhập / in"), "4") && so(lệnh("nhập / in"), "   \n"));
  thử("đóng gói: dữ liệu nhập dài hơn đệm 64 KiB (nhiều số, chữ nằm vắt qua lần đọc) vẫn đúng; một chữ dài quá 64 KiB thì báo", () => {
    const nhiều = Array.from({ length: 30000 }, (_, i) => String(i * 7919 % 100003)).join(" ");
    const b = biênDịch("biến t = 0\ncho i = 1 đến 30000 { t = t + nhập() }\nin(t)", vi).byte;
    const r = wasi(đóngGói(b), " ".repeat(70000) + nhiều);
    return so(b, nhiều) && bằng(r.ra, gốc(b, nhiều).ra)
      && bằng(wasi(đóngGói(lệnh("nhập / in")), "1".repeat(65537)).lỗi, "Lỗi: khi chạy: một chữ trong dữ liệu nhập dài quá 65536 byte\n");
  });
  thử("đóng gói: các bài mẫu, bài học, trò chơi không dùng số thực chạy ra y như ghep.js; bài có số thực thì báo chưa làm được", () => {
    let đã = 0;
    for (const t of [...fs.readdirSync(path.join(thư, "vi-du")).map(f => "vi-du/" + f), ...fs.readdirSync(path.join(thư, "bai-hoc")).map(f => "bai-hoc/" + f)].filter(f => f.endsWith(".vi.cau"))) {
      let b; try { b = biênDịch(fs.readFileSync(path.join(thư, t), "utf8"), vi).byte; } catch { continue; }
      if (!G.tháo(b).some(h => h.tên === "_")) continue;
      try { đóngGói(b); } catch (e) { if (!/chưa làm được bài (in|nhập) số (thực|lớn)/.test(e.message)) throw new Error(t + ": " + e.message); continue; }
      so(b, "3 4 5 6 7 8 9 10"); đã++;
    }
    return (đã >= 10 || `chỉ ${đã} bài`) && phảiLỗi(() => đóngGói(biênDịch("in(1.5)", vi).byte), "đóng gói bản này chưa làm được bài in số thực; bài này chạy bằng node chay.js")
      && phảiLỗi(() => đóngGói(G.ghép("hàm f 0\n  nạp 1\nhết", vi)), 'đóng gói chạy phần viết thẳng ngoài hàm của bài (hàm "_")');
  });
  thử("chay.js --dong-goi ghi tệp chạy được; byte đóng gói ổn định (ghim mã băm)", () => {
    const ra = path.join(tạm, "vong-lap.wasm"), lời = node("chay.js", "bai-hoc/04-vong-lap.vi.cau", "--dong-goi", ra);
    const b = fs.readFileSync(ra);
    return lời.startsWith(`Đã đóng gói ${b.length} byte vào ${ra}. Chạy: wasmtime`) && bằng(wasi(b), gốc(biênDịch(fs.readFileSync(path.join(thư, "bai-hoc/04-vong-lap.vi.cau"), "utf8"), vi).byte))
      && bằng(require("crypto").createHash("sha1").update(b).digest("hex"), "73b7212716decd06506b192d2e567230ae0f21d6");
  });
}
console.log(`\nKết quả: ${đạt} đạt, ${hỏng.length} hỏng`);
if (hỏng.length) { console.log("Hỏng:", hỏng.join(" | ")); process.exit(1); }
