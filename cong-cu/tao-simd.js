// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Sinh phần lệnh song song (SIMD, 128 bit, tiền tố 253) cho ghep.js và tên tiếng Việt cho goi/vi.json.
// Bảng dưới đây chép từ đặc tả WebAssembly (SIMD 128 bit, 236 lệnh). Tên tiếng Việt sinh theo một quy tắc:
//   <việc>[_không_dấu]_<số làn>_<kiểu làn>   ví dụ i8x16.add_sat_u -> cộng_bão_hòa_không_dấu_16_nguyên_8
//   kiểu làn: nguyên_8 (i8), nguyên_16 (i16), nguyên (i32), dài (i64), thực_32 (f32), thực (f64); 128 = cả 128 bit
//   lấy/thay một làn không ghi số làn: lấy_làn_nguyên_8, thay_làn_thực (theo các từ đã có từ bước 23)
//   đổi kiểu: đổi[_không_dấu]_<số làn>_<kiểu đích>_<kiểu nguồn>, như đổi_4_nguyên_thực_32 (i32x4.trunc_sat_f32x4_s)
// Dùng:  node cong-cu/tao-simd.js          ghi lại khối sinh trong ghep.js và thêm từ còn thiếu vào goi/vi.json
//        node cong-cu/tao-simd.js --kiem   chỉ so: tệp trong kho khớp đầu ra script thì in "khớp", không thì báo và thoát 1
const fs = require("fs"), path = require("path");
const KHO = path.join(__dirname, "..");

// số lệnh, tên đặc tả, toán hạng: mem <canh> (đọc/lưu ô), ml <canh> (đọc/lưu một làn), ln (chỉ số làn), v16 (16 byte), shf (16 chỉ số làn)
const BẢNG = `
0 v128.load mem 4|1 v128.load8x8_s mem 3|2 v128.load8x8_u mem 3|3 v128.load16x4_s mem 3|4 v128.load16x4_u mem 3|5 v128.load32x2_s mem 3
6 v128.load32x2_u mem 3|7 v128.load8_splat mem 0|8 v128.load16_splat mem 1|9 v128.load32_splat mem 2|10 v128.load64_splat mem 3|11 v128.store mem 4
12 v128.const v16|13 i8x16.shuffle shf|14 i8x16.swizzle|15 i8x16.splat|16 i16x8.splat|17 i32x4.splat|18 i64x2.splat|19 f32x4.splat|20 f64x2.splat
21 i8x16.extract_lane_s ln|22 i8x16.extract_lane_u ln|23 i8x16.replace_lane ln|24 i16x8.extract_lane_s ln|25 i16x8.extract_lane_u ln|26 i16x8.replace_lane ln
27 i32x4.extract_lane ln|28 i32x4.replace_lane ln|29 i64x2.extract_lane ln|30 i64x2.replace_lane ln|31 f32x4.extract_lane ln|32 f32x4.replace_lane ln
33 f64x2.extract_lane ln|34 f64x2.replace_lane ln
35 i8x16.eq|36 i8x16.ne|37 i8x16.lt_s|38 i8x16.lt_u|39 i8x16.gt_s|40 i8x16.gt_u|41 i8x16.le_s|42 i8x16.le_u|43 i8x16.ge_s|44 i8x16.ge_u
45 i16x8.eq|46 i16x8.ne|47 i16x8.lt_s|48 i16x8.lt_u|49 i16x8.gt_s|50 i16x8.gt_u|51 i16x8.le_s|52 i16x8.le_u|53 i16x8.ge_s|54 i16x8.ge_u
55 i32x4.eq|56 i32x4.ne|57 i32x4.lt_s|58 i32x4.lt_u|59 i32x4.gt_s|60 i32x4.gt_u|61 i32x4.le_s|62 i32x4.le_u|63 i32x4.ge_s|64 i32x4.ge_u
65 f32x4.eq|66 f32x4.ne|67 f32x4.lt|68 f32x4.gt|69 f32x4.le|70 f32x4.ge|71 f64x2.eq|72 f64x2.ne|73 f64x2.lt|74 f64x2.gt|75 f64x2.le|76 f64x2.ge
77 v128.not|78 v128.and|79 v128.andnot|80 v128.or|81 v128.xor|82 v128.bitselect|83 v128.any_true
84 v128.load8_lane ml 0|85 v128.load16_lane ml 1|86 v128.load32_lane ml 2|87 v128.load64_lane ml 3
88 v128.store8_lane ml 0|89 v128.store16_lane ml 1|90 v128.store32_lane ml 2|91 v128.store64_lane ml 3
92 v128.load32_zero mem 2|93 v128.load64_zero mem 3|94 f32x4.demote_f64x2_zero|95 f64x2.promote_low_f32x4
96 i8x16.abs|97 i8x16.neg|98 i8x16.popcnt|99 i8x16.all_true|100 i8x16.bitmask|101 i8x16.narrow_i16x8_s|102 i8x16.narrow_i16x8_u
103 f32x4.ceil|104 f32x4.floor|105 f32x4.trunc|106 f32x4.nearest|107 i8x16.shl|108 i8x16.shr_s|109 i8x16.shr_u
110 i8x16.add|111 i8x16.add_sat_s|112 i8x16.add_sat_u|113 i8x16.sub|114 i8x16.sub_sat_s|115 i8x16.sub_sat_u|116 f64x2.ceil|117 f64x2.floor
118 i8x16.min_s|119 i8x16.min_u|120 i8x16.max_s|121 i8x16.max_u|122 f64x2.trunc|123 i8x16.avgr_u
124 i16x8.extadd_pairwise_i8x16_s|125 i16x8.extadd_pairwise_i8x16_u|126 i32x4.extadd_pairwise_i16x8_s|127 i32x4.extadd_pairwise_i16x8_u
128 i16x8.abs|129 i16x8.neg|130 i16x8.q15mulr_sat_s|131 i16x8.all_true|132 i16x8.bitmask|133 i16x8.narrow_i32x4_s|134 i16x8.narrow_i32x4_u
135 i16x8.extend_low_i8x16_s|136 i16x8.extend_high_i8x16_s|137 i16x8.extend_low_i8x16_u|138 i16x8.extend_high_i8x16_u
139 i16x8.shl|140 i16x8.shr_s|141 i16x8.shr_u|142 i16x8.add|143 i16x8.add_sat_s|144 i16x8.add_sat_u|145 i16x8.sub|146 i16x8.sub_sat_s
147 i16x8.sub_sat_u|148 f64x2.nearest|149 i16x8.mul|150 i16x8.min_s|151 i16x8.min_u|152 i16x8.max_s|153 i16x8.max_u|155 i16x8.avgr_u
156 i16x8.extmul_low_i8x16_s|157 i16x8.extmul_high_i8x16_s|158 i16x8.extmul_low_i8x16_u|159 i16x8.extmul_high_i8x16_u
160 i32x4.abs|161 i32x4.neg|163 i32x4.all_true|164 i32x4.bitmask
167 i32x4.extend_low_i16x8_s|168 i32x4.extend_high_i16x8_s|169 i32x4.extend_low_i16x8_u|170 i32x4.extend_high_i16x8_u
171 i32x4.shl|172 i32x4.shr_s|173 i32x4.shr_u|174 i32x4.add|177 i32x4.sub|181 i32x4.mul|182 i32x4.min_s|183 i32x4.min_u|184 i32x4.max_s
185 i32x4.max_u|186 i32x4.dot_i16x8_s|188 i32x4.extmul_low_i16x8_s|189 i32x4.extmul_high_i16x8_s|190 i32x4.extmul_low_i16x8_u
191 i32x4.extmul_high_i16x8_u|192 i64x2.abs|193 i64x2.neg|195 i64x2.all_true|196 i64x2.bitmask
199 i64x2.extend_low_i32x4_s|200 i64x2.extend_high_i32x4_s|201 i64x2.extend_low_i32x4_u|202 i64x2.extend_high_i32x4_u
203 i64x2.shl|204 i64x2.shr_s|205 i64x2.shr_u|206 i64x2.add|209 i64x2.sub|213 i64x2.mul
214 i64x2.eq|215 i64x2.ne|216 i64x2.lt_s|217 i64x2.gt_s|218 i64x2.le_s|219 i64x2.ge_s
220 i64x2.extmul_low_i32x4_s|221 i64x2.extmul_high_i32x4_s|222 i64x2.extmul_low_i32x4_u|223 i64x2.extmul_high_i32x4_u
224 f32x4.abs|225 f32x4.neg|227 f32x4.sqrt|228 f32x4.add|229 f32x4.sub|230 f32x4.mul|231 f32x4.div|232 f32x4.min|233 f32x4.max
234 f32x4.pmin|235 f32x4.pmax|236 f64x2.abs|237 f64x2.neg|239 f64x2.sqrt|240 f64x2.add|241 f64x2.sub|242 f64x2.mul|243 f64x2.div
244 f64x2.min|245 f64x2.max|246 f64x2.pmin|247 f64x2.pmax|248 i32x4.trunc_sat_f32x4_s|249 i32x4.trunc_sat_f32x4_u
250 f32x4.convert_i32x4_s|251 f32x4.convert_i32x4_u|252 i32x4.trunc_sat_f64x2_s_zero|253 i32x4.trunc_sat_f64x2_u_zero
254 f64x2.convert_low_i32x4_s|255 f64x2.convert_low_i32x4_u`;

const HÌNH = {                                 // số làn, tên kiểu làn, kiểu giá trị của một làn trong máy
  i8x16: ["16", "nguyên_8", "i32"], i16x8: ["8", "nguyên_16", "i32"], i32x4: ["4", "nguyên", "i32"],
  i64x2: ["2", "dài", "i64"], f32x4: ["4", "thực_32", "f32"], f64x2: ["2", "thực", "f64"],
};
const THEO_BIT = { 8: "i8x16", 16: "i16x8", 32: "i32x4", 64: "i64x2" };   // đọc/lưu theo độ rộng: làn là số nguyên cùng độ rộng
const VIỆC = {
  add: "cộng", sub: "trừ", mul: "nhân", div: "chia", neg: "đổi_dấu", abs: "giá_trị_tuyệt_đối", sqrt: "căn_bậc_hai",
  min: "nhỏ_nhất", max: "lớn_nhất", pmin: "chọn_nhỏ_hơn", pmax: "chọn_lớn_hơn",
  ceil: "làm_tròn_lên", floor: "làm_tròn_xuống", trunc: "lấy_phần_nguyên", nearest: "làm_tròn_chẵn",
  eq: "bằng", ne: "khác", lt: "nhỏ_hơn", gt: "lớn_hơn", le: "nhỏ_hơn_bằng", ge: "lớn_hơn_bằng",
  shl: "dịch_trái", shr: "dịch_phải", add_sat: "cộng_bão_hòa", sub_sat: "trừ_bão_hòa", avgr: "trung_bình",
  popcnt: "đếm_bit_1", all_true: "đều_khác_không", bitmask: "lấy_bit_dấu", q15mulr_sat: "nhân_q15", dot: "tích_vô_hướng",
  splat: "trải", swizzle: "tráo", shuffle: "trộn", narrow: "thu_hẹp",
  extend_low: "mở_rộng_nửa_thấp", extend_high: "mở_rộng_nửa_cao", extmul_low: "nhân_rộng_nửa_thấp", extmul_high: "nhân_rộng_nửa_cao",
  extadd_pairwise: "cộng_cặp",
};
const CẢ_128 = { not: "đảo_bit_128", and: "và_bit_128", andnot: "và_bit_đảo_128", or: "hoặc_bit_128", xor: "hoặc_loại_trừ_128",
  bitselect: "chọn_bit_128", any_true: "có_khác_không_128", load: "đọc_ô_128", store: "lưu_ô_128", const: "nạp_128" };
const MỘT_NGÔI = /^(not|abs|neg|sqrt|ceil|floor|trunc|nearest|popcnt|extend_|extadd_|trunc_sat|convert|demote|promote)/;

function đọcBảng() {
  return BẢNG.trim().split(/[\n|]/).map(s => {
    const [số, ref, imm, canh] = s.trim().split(" ");
    return { số: Number(số), ref, imm: imm || null, canh: canh === undefined ? null : Number(canh) };
  });
}

// tên tiếng Việt, số làn (với lệnh có chỉ số làn), kiểu vào/ra (để bài thử dựng hàm đúng kiểu)
function đặt(o) {
  const [hình, việcGốc] = o.ref.split(/\.(.*)/);
  const kd = /_u(_|$)/.test(việcGốc) ? "_không_dấu" : "";
  if (hình === "v128") {
    let m;
    if ((m = việcGốc.match(/^load(8|16|32)x(8|4|2)_[su]$/))) { const h = HÌNH[THEO_BIT[2 * m[1]]]; return { tên: `đọc_mở_rộng${kd}_${h[0]}_${h[1]}`, vào: ["i32"], ra: ["v128"] }; }
    if ((m = việcGốc.match(/^load(8|16|32|64)_splat$/))) { const h = HÌNH[THEO_BIT[m[1]]]; return { tên: `đọc_trải_${h[0]}_${h[1]}`, vào: ["i32"], ra: ["v128"] }; }
    if ((m = việcGốc.match(/^load(32|64)_zero$/))) return { tên: `đọc_làn_đầu_${HÌNH[THEO_BIT[m[1]]][1]}`, vào: ["i32"], ra: ["v128"] };
    if ((m = việcGốc.match(/^load(8|16|32|64)_lane$/))) return { tên: `đọc_vào_làn_${HÌNH[THEO_BIT[m[1]]][1]}`, làn: 128 / m[1], vào: ["i32", "v128"], ra: ["v128"] };
    if ((m = việcGốc.match(/^store(8|16|32|64)_lane$/))) return { tên: `lưu_làn_${HÌNH[THEO_BIT[m[1]]][1]}`, làn: 128 / m[1], vào: ["i32", "v128"], ra: [] };
    const tên = CẢ_128[việcGốc]; if (!tên) throw new Error("chưa có tên cho " + o.ref);
    const vào = { load: ["i32"], store: ["i32", "v128"], const: [], bitselect: ["v128", "v128", "v128"], not: ["v128"], any_true: ["v128"] }[việcGốc] ?? ["v128", "v128"];
    return { tên, vào, ra: việcGốc === "store" ? [] : việcGốc === "any_true" ? ["i32"] : ["v128"] };
  }
  const [số, kiểu, một] = HÌNH[hình];
  let m;
  if ((m = việcGốc.match(/^(extract|replace)_lane(_[su])?$/)))
    return m[1] === "extract" ? { tên: `lấy_làn${kd}_${kiểu}`, làn: +số, vào: ["v128"], ra: [một] } : { tên: `thay_làn_${kiểu}`, làn: +số, vào: ["v128", một], ra: ["v128"] };
  if ((m = việcGốc.match(/^(trunc_sat|convert(_low)?|demote|promote_low)_([if]\d+x\d+)/)))    // đổi kiểu: thêm kiểu nguồn
    return { tên: `đổi${kd}_${số}_${kiểu}_${HÌNH[m[3]][1]}`, vào: ["v128"], ra: ["v128"] };
  const gốc = việcGốc.replace(/_i\d+x\d+/, "").replace(/(_[su])?(_zero)?$/, "");
  const việc = VIỆC[gốc]; if (!việc) throw new Error("chưa có tên cho " + o.ref);
  const vào = gốc === "splat" ? [một] : /^sh[lr]$/.test(gốc) ? ["v128", "i32"] : MỘT_NGÔI.test(gốc) || /^(all_true|bitmask)$/.test(gốc) ? ["v128"] : ["v128", "v128"];
  return { tên: `${việc}${kd}_${số}_${kiểu}`, vào, ra: /^(all_true|bitmask)$/.test(gốc) ? ["i32"] : ["v128"] };
}

function sinh() {
  const ds = đọcBảng().map(o => ({ ...o, ...đặt(o) }));
  const tên = new Set(); for (const o of ds) { if (tên.has(o.tên)) throw new Error("trùng tên " + o.tên); tên.add(o.tên); }
  if (ds.length !== 236) throw new Error(`bảng có ${ds.length} lệnh, cần 236`);
  for (const o of ds) if (o.imm === "ln" && !o.làn) throw new Error("thiếu số làn " + o.ref);
  return ds;
}
const sốHạng = o => o.imm === "mem" || o.imm === "ln" ? 1 : o.imm === "ml" ? 2 : o.imm === "v16" || o.imm === "shf" ? 16 : 0;

function khốiGhép(ds) {
  const d = [
    "// ---- SINH BỞI cong-cu/tao-simd.js: đừng sửa tay, sửa script rồi chạy lại (node cong-cu/tao-simd.js) ----",
    "// Lệnh song song (SIMD): 236 lệnh, byte 253 rồi số lệnh LEB128. [loại, mã, số toán hạng]; canh lề tự nhiên theo số byte đọc/lưu.",
    "const SIMD_LÕI = [",
  ];
  for (let i = 0; i < ds.length; i += 12) d.push("  " + ds.slice(i, i + 12).map(o => `[1, [253, ${o.số}], ${sốHạng(o)}]`).join(", ") + ",");
  d.push("];");
  const canh = ds.filter(o => o.imm === "mem").map(o => `"[253,${o.số}]": ${o.canh}`);
  d.push(`const SIMD_CANH = { ${canh.join(", ")} };   // đọc/lưu ô: byte canh lề (2^k byte)`);
  const làn = ds.filter(o => o.imm === "ln").map(o => `"[253,${o.số}]": ${o.làn}`);
  d.push(`const SIMD_LÀN = { ${làn.join(", ")} };   // một byte chỉ làn: số làn`);
  const ml = ds.filter(o => o.imm === "ml").map(o => `"[253,${o.số}]": [${o.canh}, ${o.làn}]`);
  d.push(`const SIMD_Ô_LÀN = { ${ml.join(", ")} };   // đọc/lưu một làn: [canh lề, số làn]; viết độ_lệch rồi làn`);
  d.push("// ---- HẾT PHẦN SINH ----");
  return d.join("\n");
}

const ĐẦU = "// ---- SINH BỞI cong-cu/tao-simd.js", CUỐI = "// ---- HẾT PHẦN SINH ----";
function chạy(chỉKiểm) {
  const ds = sinh(), lỗi = [];
  // ghep.js: thay khối giữa hai mốc
  const pg = path.join(KHO, "ghep.js"), g = fs.readFileSync(pg, "utf8");
  const a = g.indexOf(ĐẦU), b = g.indexOf(CUỐI);
  if (a < 0 || b < a) throw new Error("ghep.js thiếu mốc khối sinh");
  const gMới = g.slice(0, a) + khốiGhép(ds) + g.slice(b + CUỐI.length);
  if (gMới !== g) { lỗi.push("ghep.js khác đầu ra script"); if (!chỉKiểm) fs.writeFileSync(pg, gMới); }
  // goi/vi.json: từ đã có phải đúng tên sinh; từ thiếu thêm vào một dòng cuối
  const pv = path.join(KHO, "goi/vi.json"), vThô = fs.readFileSync(pv, "utf8"), vi = JSON.parse(vThô);
  const theoMã = new Map(Object.entries(vi).filter(([, m]) => m[0] === 1 && Array.isArray(m[1]) && m[1][0] === 253).map(([w, m]) => [m[1][1], [w, m]]));
  const thiếu = [];
  for (const o of ds) {
    const có = theoMã.get(o.số);
    if (có) { if (có[0] !== o.tên || có[1][2] !== sốHạng(o)) throw new Error(`vi.json có "${có[0]}" ${JSON.stringify(có[1])}, script sinh "${o.tên}" [1,[253,${o.số}],${sốHạng(o)}]`); }
    else { if (Object.hasOwn(vi, o.tên)) throw new Error(`từ "${o.tên}" đã dùng cho nghĩa khác`); thiếu.push(o); }
  }
  if (thiếu.length) {
    lỗi.push(`vi.json thiếu ${thiếu.length} từ`);
    if (!chỉKiểm) {
      const dòng = []; for (let i = 0; i < thiếu.length; i += 6) dòng.push("  " + thiếu.slice(i, i + 6).map(o => `"${o.tên}": [1, [253, ${o.số}], ${sốHạng(o)}]`).join(", "));
      const cuối = vThô.lastIndexOf("}"), trước = vThô.slice(0, cuối).replace(/\s*$/, "");
      fs.writeFileSync(pv, trước + ",\n" + dòng.join(",\n") + "\n}\n");
    }
  }
  if (chỉKiểm) { if (lỗi.length) { console.log("KHÔNG KHỚP: " + lỗi.join("; ")); process.exit(1); } console.log(`khớp: 236 lệnh song song, tên trong vi.json đúng quy tắc`); }
  else console.log(lỗi.length ? "đã ghi: " + lỗi.join("; ") : "không có gì đổi");
}

module.exports = { sinh, sốHạng };
if (require.main === module) chạy(process.argv.includes("--kiem"));
