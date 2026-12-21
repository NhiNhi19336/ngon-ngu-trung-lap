# Game viết bằng tiếng Việt

Hai trò chơi nhỏ mà **toàn bộ luật chơi và bộ não máy** viết bằng ngôn ngữ này (gói tiếng Việt),
biên dịch ra byte WebAssembly rồi chạy thật:

- **Cờ ca-rô 3x3**: máy khó dùng minimax đệ quy, không thể thua; có mức dễ, tô sáng dòng thắng, bảng điểm.
- **Game of Life** lưới 5x6 cuộn tròn: bước, chạy tự động, mẫu (tàu lượn, đèn nháy, ngẫu nhiên).

JavaScript trong trang chỉ vẽ nút và nối nút bấm với hàm. Không có luật cờ hay công thức Life nào nằm trong JavaScript.

## Các tệp

    game.vi.cau      MÃ NGUỒN tiếng Việt (đọc tệp này)
    xay.js           game.vi.cau  ->  game.wasm + game.html, dùng trình dịch của kho (cau.js, ghep.js, goi/)
    kiem-tra.js      bài kiểm tra
    mau-trang.html   khuôn trang chơi (HTML + CSS + JS vẽ giao diện)
    game.wasm        byte WebAssembly đã biên dịch
    game.html        trang chơi, mở thẳng bằng trình duyệt, không cần mạng

## Chạy (đứng ở thư mục gốc của kho)

    node tro-choi/kiem-tra.js        # cần Node.js 18 trở lên; không cần cài gì thêm
    node tro-choi/xay.js             # biên dịch lại từ game.vi.cau
    node tro-choi/xay.js --kiem      # chỉ kiểm game.wasm, game.html còn khớp với mã nguồn
    node chay.js tro-choi/game.vi.cau nướcĐi 0 2    # hỏi máy: bàn trống, máy là O, chọn ô nào
    node chay.js tro-choi/game.vi.cau bước 7        # một bước Life từ lưới số 7

Mở `game.html` để chơi. Dưới mỗi trò (cờ ca-rô, Life) có 3 mục xổ xuống: luật và code tiếng Việt của trò đó,
lệnh chữ đọc ngược từ chính các byte (13 tiếng hoặc `@số lệnh`), và bảng đối chiếu `@h` (tên trung lập và tên hàm gốc).

## Vì sao tin được là ngôn ngữ chạy thật

`node tro-choi/kiem-tra.js` kiểm tra:

1. Byte sinh ra là mô-đun WebAssembly hợp lệ.
2. Máy khó **không thua trong mọi ván**: duyệt hết mọi cách người chơi đi, cả khi đi trước lẫn đi sau.
3. Life khớp bản tính lại bằng JavaScript trên 3000 lưới ngẫu nhiên; đèn nháy chu kỳ 2; tàu lượn đi hết một vòng lưới sau 120 thế hệ.
4. Tính trung lập: đọc byte ra chữ bằng mỗi tiếng trong 13 tiếng (và bằng `@số`), ghép lại, ra đúng byte cũ.

## Mã nguồn dùng gì

Game viết từ bản đầu của ngôn ngữ, khi mới có số nguyên 32 bit, nên cả bàn cờ là một số hệ 3 (ô i là chữ số thứ i),
cả lưới Life là một số 30 bit. Trình dịch bây giờ (nhánh thuan-viet) dịch game này ra đúng từng byte như trình dịch
bản đầu, nên game cũng là bài thử giữ byte cho bài cũ.
