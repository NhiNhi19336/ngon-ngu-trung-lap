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
const bằng = (a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`mong ${JSON.stringify(b)}, ra ${JSON.stringify(a)}`); return true; };
const phảiLỗi = (việc, mẩu) => { try { việc(); } catch (e) { if (e.message.includes(mẩu)) return true; throw new Error(`lỗi khác: ${e.message}`); } throw new Error("không báo lỗi"); };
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
  thử("LÕI có đủ 31 nghĩa, không trùng", () => bằng(khóaLõi.size, 31) && bằng(LÕI.length, 31));
  thử("gói rỗng: từCủa trả về @33, không báo lỗi", () => bằng(từCủa({}, 1, 33), "@33") && bằng(từCủa({}, 1, [4, 127]), "@4.127") && bằng(từCủa({}, 0, 1), "@0:1"));
  thử("tra @33 ra đúng nghĩa của gán", () => bằng(tra({}, "@33"), vi["gán"]));
  thử("@ lạ (không có trong LÕI) thì báo không biết từ", () => phảiLỗi(() => ghép("@0:1 f 0\n@40\n@11", {}), "không biết từ"));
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
  thử("đối số: báo chữ không phải số", () => phảiLỗi(() => đốiSố(["7", "abc"], 2, "chia"), 'là "abc"'));
  thử("đối số: báo số ngoài i32", () => phảiLỗi(() => đốiSố(["2147483648"], 1, "f"), "cần số nguyên"));
  thử("đối số: đọc đúng số âm và số biên", () => bằng(đốiSố([" -2147483648", "2147483647 "], 2, "f"), [-2147483648, 2147483647]));
  const bẫy = (câu, h, ...đ) => { try { tầng1(câu, h, ...đ); } catch (e) { return lỗiChạy(e); } return "không bẫy"; };
  thử("lỗi chạy: chia cho 0", () => bằng(bẫy("hàm f(a) { trả_về 1 / a }", "f", 0), "chia cho 0"));
  thử("lỗi chạy: chia lấy dư cho 0", () => bằng(bẫy("hàm f(a) { trả_về 1 % a }", "f", 0), "chia cho 0"));
  thử("lỗi chạy: -2147483648 / -1", () => bằng(bẫy("hàm f(a, b) { trả_về a / b }", "f", -2147483648, -1), "tràn số: -2147483648 chia -1 không ra số i32"));
  thử("lỗi chạy: đệ quy không dừng", () => bằng(bẫy("hàm f(a) { trả_về f(a + 1) }", "f", 0), "gọi hàm lồng nhau quá sâu (đệ quy không dừng?)"));
  thử("chay.js báo đối sai bằng tiếng Việt", () => phảiLỗi(() => execFileSync(process.execPath, ["chay.js", "vi-du/lon-nhat.vi.lenh", "lớnNhất", "7"], { cwd: thư, encoding: "utf8", stdio: "pipe" }), 'Hàm "lớnNhất" cần 2 đối, đưa 1'));
  thử("đọc mã máy có nhập hàm từ ngoài: báo rõ, không đọc sai", () => phảiLỗi(() => tháo(đọcMãMáy("00 61 73 6D 01 00 00 00 01 04 01 60 00 00 02 07 01 01 6D 01 66 00 00")), "nhập hàm từ ngoài"));
}

console.log("12. In ra màn hình (in = @3:1, hàm có sẵn của máy chủ)");
{
  const { tháoĐủ } = require("./ghep.js");
  const ghi = (byte, tên, ...đ) => { const ra = []; const kq = chạy(byte, x => ra.push(x))[tên](...đ); return { ra, kq }; };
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
  thử("trang chạy thử: Worker gom số in ra, giữ 200 số đầu, có lỗi vẫn giữ số đã in", () => {
    const html = fs.readFileSync(path.join(thư, "choi-thu.html"), "utf8");
    const mãW = eval(html.match(/const mãWorker = (`[^`]*`);/)[1]);
    const w = (câu, h, a) => { const hộp = { WebAssembly, String }; require("vm").runInNewContext(mãW, hộp); let kq; hộp.postMessage = d => kq = d; hộp.onmessage({ data: { b: biênDịch(câu, vi).byte, h, a } }); return kq; };
    const nhiều = w("hàm f(n) { biến i = 0; khi (i < n) { in(i); i = i + 1 } }", "f", [1000]);
    return bằng(w(bài, "sốNguyênTố", [12]), { ok: 5, ra: [2, 3, 5, 7, 11], đếm: 5 }) && bằng([nhiều.ra.length, nhiều.ra[199], nhiều.đếm], [200, 199, 1000])
      && bằng(w("hàm f(n) { in(5); trả_về 1 / n }", "f", [0]), { lỗi: "divide by zero", ra: [5], đếm: 1 });
  });
  thử("báo lỗi: in dùng như một giá trị", () => phảiLỗi(() => biênDịch("hàm f() { trả_về in(1) }", vi), "không cho ra giá trị"));
  thử("báo lỗi: in hai số một lần", () => phảiLỗi(() => biênDịch("hàm f() { in(1, 2) }", vi), 'cần ")"'));
  thử("báo lỗi: in thiếu ngoặc", () => phảiLỗi(() => biênDịch("hàm f() { in 1 }", vi), 'cần "("'));
  thử("báo lỗi: in rỗng", () => phảiLỗi(() => biênDịch("hàm f() { in() }", vi), "cần số, tên"));
  thử("báo lỗi: in không làm tên biến được", () => phảiLỗi(() => biênDịch("hàm f() { biến in = 1 }", vi), "cần một tên"));
  thử("báo lỗi: tầng 3 viết số sau in", () => phảiLỗi(() => ghép("hàm f 0\nnạp 1\nin 5\nnạp 0\nhết", vi), "không cần số đi kèm"));
  thử("báo lỗi: mã máy nhập hàm có sẵn chưa có trong lõi (@ 3:9)", () => {
    const b = [...byteBài], k = b.findIndex((x, i) => x === 0x33 && b[i + 1] === 0x3A && b[i + 2] === 0x31);   // "3:1"
    b[k + 2] = 0x39; return phảiLỗi(() => tháo(new Uint8Array(b)), "không có trong lõi");
  });
}

console.log(`\nKết quả: ${đạt} đạt, ${hỏng.length} hỏng`);
if (hỏng.length) { console.log("Hỏng:", hỏng.join(" | ")); process.exit(1); }
