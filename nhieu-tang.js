// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
const { ghép, nạpGói } = require("./ghep.js");

// ---- Tầng cao: một câu tiếng Việt ----
const câu = "hàm tăng(a, b) { trả_về a + b + 10 }";

// ---- Bộ đọc chữ: từ khóa nằm trong cây tiền tố, đọc từng ký tự ----
const từKhóa = { "hàm": 1, "trả_về": 2 };
const gốc = {};
for (const [w, id] of Object.entries(từKhóa)) {
  let n = gốc; for (const ch of Array.from(w.normalize("NFD"))) n = n[ch] ??= {}; n.$ = id;
}
const tra = w => { let n = gốc; for (const ch of Array.from(w.normalize("NFD"))) { n = n[ch]; if (!n) return null; } return n.$ ?? null; };

function tách(mã) {
  mã = mã.normalize("NFC");
  const mẫu = /([\p{L}_][\p{L}\p{N}_]*)|(\d+)|([(){},+\-])/gu;
  if (mã.replace(mẫu, "").trim() !== "") throw new Error("Có ký tự lạ trong câu");
  return [...mã.matchAll(mẫu)].map(m => m[1] ? (tra(m[1]) ? { k: "khóa", id: tra(m[1]), v: m[1] } : { k: "tên", v: m[1] })
                                  : m[2] ? { k: "số", v: Number(m[2]) } : { k: "dấu", v: m[3] });
}

// ---- Bộ phân tích: ra cây AST ----
function phânTích(tk) {
  let i = 0; const xem = () => tk[i], lấy = () => tk[i++];
  const cần = v => { const t = lấy(); if (!t || t.v !== v) throw new Error(`Cần "${v}"`); };
  const nhânTố = () => { const t = lấy(); if (t.k === "số") return { số: t.v }; if (t.k === "tên") return { tên: t.v }; throw new Error("Cần số hoặc tên"); };
  const biểuThức = () => { let tr = nhânTố(); while (xem() && (xem().v === "+" || xem().v === "-")) { const op = lấy().v; tr = { op, trái: tr, phải: nhânTố() }; } return tr; };
  if (lấy().id !== 1) throw new Error("Phải bắt đầu bằng từ khai báo hàm");
  const tên = lấy().v, thamSố = []; cần("(");
  while (xem().v !== ")") { thamSố.push(lấy().v); if (xem().v === ",") lấy(); }
  cần(")"); cần("{");
  if (lấy().id !== 2) throw new Error("Thiếu từ trả về");
  const thân = biểuThức(); cần("}");
  return { tên, thamSố, thân };
}

// ---- Sinh lệnh tầng 3 (chữ), rồi ghép ra byte tầng 4 ----
function sinh(ast) {
  const dòng = [`hàm ${ast.tên} ${ast.thamSố.length}`];
  const đi = n => {
    if ("số" in n) dòng.push(`nạp ${n.số}`);
    else if ("tên" in n) { const k = ast.thamSố.indexOf(n.tên); if (k < 0) throw new Error(`Không có tham số "${n.tên}"`); dòng.push(`lấy ${k}`); }
    else { đi(n.trái); đi(n.phải); dòng.push(n.op === "+" ? "cộng" : "trừ"); }
  };
  đi(ast.thân); dòng.push("hết");
  return dòng.join("\n");
}

const tk = tách(câu), ast = phânTích(tk), hợpNgữ = sinh(ast), byte = ghép(hợpNgữ, nạpGói("vi"));
console.log("TẦNG 1  câu      :", câu);
console.log("        từ khóa  :", tk.filter(t => t.k === "khóa").map(t => t.v + "=#" + t.id).join(", "));
console.log("        cây AST  :", JSON.stringify(ast));
console.log("TẦNG 3  lệnh chữ :\n" + hợpNgữ.split("\n").map(l => "           " + l).join("\n"));
console.log("TẦNG 4  byte     :", byte.length, "byte:", [...byte].map(x => x.toString(16).toUpperCase().padStart(2, "0")).join(" "));
const f = new WebAssembly.Instance(new WebAssembly.Module(byte)).exports["tăng"];
console.log("CHẠY    tăng(2,3) =", f(2, 3), "| tăng(4,6) =", f(4, 6));
