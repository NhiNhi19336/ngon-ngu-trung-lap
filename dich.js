// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Bảng dịch từ khóa: vỏ tiếng Việt -> JavaScript (tạm thời, làm giàn giáo)
const bảngDịch = {
  "hàm": "function", "hằng": "const", "biến": "let",
  "nếu": "if", "không_thì": "else", "khi": "while", "lặp": "for",
  "chọn": "switch", "trường_hợp": "case",
  "dừng": "break", "trả_về": "return", "đúng": "true", "sai": "false",
};

const mẫuTên = /[\p{L}_$][\p{L}\p{M}\p{N}_$]*/uy;

// Ngày 2: chuẩn hóa NFC trước (gõ "hàm" kiểu tổ hợp vẫn dịch được),
// và dịch cả phần ${...} nằm trong chuỗi `...`.
function dịch(mã) {
  return quét(mã.normalize("NFC"), 0, false)[0];
}

// trongMẫu = đang ở trong ${...}: dừng ở dấu } cân bằng, trả về [kết quả, vị trí dấu }]
function quét(mã, i, trongMẫu) {
  let kq = "", sâu = 0;
  while (i < mã.length) {
    const c = mã[i];
    if (trongMẫu && c === "{") sâu++;
    if (trongMẫu && c === "}") { if (sâu === 0) return [kq, i]; sâu--; }
    if (c === '"' || c === "'") {                          // chuỗi: giữ nguyên
      let j = i + 1;
      while (j < mã.length && mã[j] !== c) j += mã[j] === "\\" ? 2 : 1;
      kq += mã.slice(i, j + 1); i = j + 1; continue;
    }
    if (c === "`") { const [s, j] = chuỗiMẫu(mã, i); kq += s; i = j; continue; }
    if (mã.startsWith("//", i)) {                          // chú thích dòng
      let e = mã.indexOf("\n", i); if (e < 0) e = mã.length;
      kq += mã.slice(i, e); i = e; continue;
    }
    if (mã.startsWith("/*", i)) {                          // chú thích khối
      let e = mã.indexOf("*/", i); e = e < 0 ? mã.length : e + 2;
      kq += mã.slice(i, e); i = e; continue;
    }
    mẫuTên.lastIndex = i;
    const m = mẫuTên.exec(mã);
    if (m) { kq += bảngDịch[m[0]] ?? m[0]; i += m[0].length; continue; }
    kq += c; i++;
  }
  return [kq, i];
}

// Chuỗi `...`: chữ giữ nguyên, phần ${...} thì dịch như mã thường
function chuỗiMẫu(mã, i) {
  let kq = "`", j = i + 1;
  while (j < mã.length && mã[j] !== "`") {
    if (mã[j] === "\\") { kq += mã.slice(j, j + 2); j += 2; continue; }
    if (mã.startsWith("${", j)) { const [trong, e] = quét(mã, j + 2, true); kq += "${" + trong + "}"; j = e + 1; continue; }
    kq += mã[j++];
  }
  return [kq + "`", j + 1];
}

module.exports = { dịch };
