# Bộ dữ liệu code tiếng Việt (bản thuần Việt) có máy chấm

Dữ liệu để dạy model từ số không hiểu và viết code bằng ngôn ngữ trung lập bản thuần Việt
(kho `NhiNhi19336/ngon-ngu-trung-lap`, nhánh `thuan-viet`).
Không có dữ liệu hội thoại (phần đó làm riêng, sau).

## Trong zip có gì

| Tệp | Nội dung |
|---|---|
| `hoc.jsonl` | tập học |
| `kiem.jsonl` | tập kiểm cùng dạng (~4%, chia cố định theo băm, bài sửa lỗi đi theo bài gốc) |
| `kiem-giu-rieng.jsonl` | tập kiểm gồm các dạng KHÔNG có trong tập học, đo model có tự ghép kiến thức không |
| `bao-cao.json` | số bài từng dạng, số bài bị loại và lý do, commit + sha256 trình dịch đã chấm, hạt giống |
| `cong-cu/dang.js` | các dạng bài và cách làm hỏng bài (tính đầu ra mong đợi bằng JS, độc lập với trình dịch) |
| `cong-cu/xay.js` | sinh + chấm + chia tập + ghi báo cáo |

Mỗi dòng là một bài JSON.

**Bài viết mã** (`loai: "viet_ma"`): `de` (đề bằng lời), `ma` (mã tiếng Việt), `nhap` (dữ liệu nhập, có thể rỗng),
`ra` (đầu ra đúng), `kem` (thư viện cần ghép thêm: `so-hoc`, `mang`), `dang`, `nhom`, `hat`.

**Bài sửa lỗi** (`loai: "sua_loi"`): `ma_sai`, `loi` (lời trình dịch báo, y như `chay.js` in sau "Lỗi:"),
`luc` (`dịch` hay `chạy`), `goi_y` (lỗi là gì, bằng lời), `ma` (bản sửa = bài gốc đã chấm đạt), `ra`, `goc` (id bài gốc).
Cách làm hỏng: sai tên biến, thiếu ngoặc, sai từ khóa, quên chữ `biến`, số viết thành chuỗi, vòng lặp vượt mảng (lỗi lúc chạy).

Từ một bài có thể dựng nhiều kiểu câu hỏi khi train: đề → mã; mã (+ nhập) → đoán đầu ra; mã sai + lỗi → bản sửa.

## Máy chấm

- Chính trình dịch (`cau.js`) dịch bài ra byte WebAssembly; bài nào không dịch được thì loại.
- Byte chạy trong luồng riêng (worker), hạn 2 giây mỗi bài, trần đầu ra 64 KB, quá thì giết luồng.
  Mô-đun chỉ được nối các hàm in/nhập của trình dịch: không đọc tệp, không mạng.
- Bài chỉ được nhận khi chạy ra **đúng y** chuỗi `ra`, mà `ra` tính độc lập bằng JavaScript trong `dang.js`.
  Nên mỗi bài đạt là một lần trình dịch và phép tính JS khớp nhau. Bài lệch được ghi mẫu trong `bao-cao.json` (`mau_lech`).
- Bài sửa lỗi chỉ được nhận khi mã sai thật sự bị báo lỗi (lúc dịch hoặc lúc chạy).
- Bỏ bài trùng (cùng mã và nhập).

## Sinh lại hoặc sinh thêm

Cần Node 18+ và bản kéo về của kho (nhánh `thuan-viet`). Không cài gì thêm.

```
node cong-cu/xay.js --trinh-dich <đường dẫn kho ngon-ngu-trung-lap> --hat 1 --so-bai 40000 --sua-loi 10000 --ra ra
```

- `--hat`: hạt giống. Cùng hạt, cùng commit trình dịch thì ra y hệt. Đổi hạt để có bài mới.
- `--so-bai`: số bài viết mã sinh ra (trước khi bỏ trùng). `--sua-loi`: số bài sửa lỗi muốn có.
- `--thoi-gian` (ms, mặc định 2000), `--luong` (số luồng chạy, mặc định 4).
- Trình dịch đổi (bước mới) thì chạy lại: nếu có bài bị loại vì lệch, xem `mau_lech` trong báo cáo, đó có thể là lỗi trình dịch.
- Thêm dạng mới: viết thêm một `dạng("tên", "nhóm", r => ({ de, ma, nhap, ra, kem }))` trong `dang.js`,
  muốn để làm dạng giữ riêng thì thêm tên vào `GIỮ_RIÊNG`.

## Giới hạn

- Bài do khuôn sinh ra, câu chữ đề còn lặp nhiều; hợp để dạy cú pháp và ngữ nghĩa, chưa thay được bài người viết.
- Chưa phủ vector/toán lý (đang làm ở nhánh trình dịch), chưa có mảng số dài, số lớn trong mảng, chuỗi so sánh lớn nhỏ.
