// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Chạy:  node thu.js              (dịch may-ao.viet)
//        node thu.js tệp.viet     (dịch tệp khác)
const fs = require("fs"), path = require("path");
const { dịch } = require("./dich.js");
const tệp = process.argv[2] ?? path.join(__dirname, "may-ao.viet");
const js = dịch(fs.readFileSync(tệp, "utf8"));
console.log("--- JavaScript sau khi dịch ---\n" + js + "\n--- kết quả ---");
console.log(new Function(js)());
