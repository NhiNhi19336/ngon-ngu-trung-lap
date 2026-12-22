Ngôn ngữ trung lập: lõi là số, tiếng nào cũng chỉ là vỏ nạp vào (goi/*.json).

Nhánh thuan-viet: tiếng Việt làm mẫu chính
------------------------------------------
Nhánh này lớn dần với tiếng Việt làm mẫu: mỗi nghĩa mới vào LÕI đều có tên trong gói vi trước,
kèm bài thử và bài mẫu bằng tiếng Việt. Lõi vẫn là số, tiếng Việt vẫn chỉ là lớp hiển thị.
Gói khác chưa đặt tên cho nghĩa mới thì nghĩa đó hiện bằng tên trung lập (@3:1...), vẫn ghép
và chạy đúng như thường, cho tới khi có người đặt tên. Mỗi bước nhỏ, kiểm kỹ rồi mới sang bước sau.

Nguyên tắc
----------
Lõi là quy ước chung của mã máy: mỗi nghĩa (lấy, gán, cộng, nếu...) là một con số của
WebAssembly. Không có bản gốc bằng tiếng nào để dịch ra. Tiếng Việt, tiếng Anh, tiếng Nhật...
đều chỉ là lớp hiển thị, ngang hàng nhau: "gán", "set", "置く" cùng trỏ thẳng tới lệnh 33.
Danh sách nghĩa nằm ở LÕI trong ghep.js, không nằm trong gói nào.
Gói nào thiếu tên cho một nghĩa thì nghĩa đó hiện bằng tên trung lập: @ và số lệnh
(@33, @4.127, @0:1). Viết thẳng @33 cũng ghép được, không cần gói nào:  vi-du/cong.so.lenh

Lời cảm ơn
----------
Dự án này đứng trên vai những người đi trước. Nó là một bản nháp để học và thử ý tưởng,
không nhằm thay thế ngôn ngữ hay công cụ nào. Người viết làm nó vì muốn đọc code bằng tiếng
mẹ đẻ cho đỡ ngại, và mong nó là một nguồn cảm hứng học tập nhỏ.

Xin cảm ơn:
- WebAssembly và cộng đồng đã soạn chuẩn này: toàn bộ lõi là các số lệnh của họ.
- Unicode: nhờ chuẩn chữ và cách chuẩn hóa NFC mà 13 thứ tiếng nằm chung một tệp được.
- Node.js: chạy được mọi thứ ở đây mà không cần cài thêm gì.
- DWARF, nơi cách ghi số LEB128 được dùng từ trước khi WebAssembly dùng lại.
- Những người đã làm cho việc lập trình bằng tiếng mẹ đẻ thành có thật, mỗi người một cách:
  Hedy, Scratch (khối lệnh dịch ra nhiều tiếng), 易语言, 文言 (wenyan-lang), قلب (Qalb),
  எழில் (Ezhil), Portugol, PSeInt, và nhiều dự án khác mà danh sách này chưa kể hết.
- Những người nói các thứ tiếng trong goi/: từ ngữ ở đây chọn theo cách dạy lập trình thường
  gặp, chắc chắn còn chỗ chưa tự nhiên. Mọi góp ý sửa từ đều được trân trọng.

Bắt đầu nhanh
-------------
1. Cài Node.js bản 18 trở lên (nodejs.org). Không cần cài thêm thư viện nào, không cần npm install.
2. Tải kho về (nút Code > Download ZIP trên GitHub, hoặc git clone), giải nén, mở cửa sổ lệnh trong thư mục đó.
3. Viết bài đầu tiên vào tệp chao.vi.cau (lưu dạng UTF-8), chỉ một dòng:
     in("Xin chào! 6 x 7 = ", 6 * 7)
4. Chạy:  node chay.js chao.vi.cau
   Máy in:  Xin chào! 6 x 7 = 42
   Lệnh viết thẳng ngoài hàm chạy từ trên xuống. Bài có hàm thì gọi một hàm:  node chay.js bai.vi.cau tênHàm số...
5. Học từ đầu, từng bước: bai-hoc/README.md (13 bài, có mã mẫu chạy được).
   Thư viện viết sẵn (số học, mảng, toán lý, vectơ, ma trận, thống kê, hình học, đồ thị...): mục lục ở thu-vien/README.md,
   dùng bằng --kem:  node chay.js bai.vi.cau --kem thu-vien/toan-ly.vi.cau
   Termux (Android): pkg install nodejs git, rồi git clone -b thuan-viet https://github.com/NhiNhi19336/ngon-ngu-trung-lap
   Windows: cài Node.js LTS, mở Terminal trong thư mục kho; chữ in ra bị lỗi trong cmd cũ thì gõ chcp 65001 một lần.
6. Xem thêm 17 bài mẫu trong vi-du/*.vi.cau (vòng lặp, mảng, số thực, nhập số, hàm toán...).
   Không muốn cài gì: mở choi-thu.html bằng trình duyệt, gõ bài và bấm chạy ngay trên trang.
Viết sai thì máy báo bằng tiếng Việt, kèm số dòng, ví dụ:  Lỗi: Dòng 2: hàm "chính" chưa có biến "y".

Chỗ còn chữ tiếng Anh và vì sao
- Lệnh node, đuôi tệp .js .json .html .wasm: tên của công cụ và quy ước tệp, đổi thì máy không nhận.
- Từ khóa JavaScript bên trong trình dịch (function, const...): mã của trình dịch viết bằng JavaScript;
  người viết bài không cần đọc tới. Tên hàm, tên biến trong trình dịch đã là tiếng Việt.
- Khóa trong package.json (name, version...): Node đọc theo tên cố định.
- LICENSE: bản pháp lý gốc của giấy phép Apache 2.0 là tiếng Anh, giữ nguyên để có giá trị (NOTICE ghi bằng hai thứ tiếng).
- Giao diện GitHub, nodejs.org: của nơi khác.
Mọi lời chay.js và trang chạy thử in ra (cách dùng, lỗi dịch, lỗi khi chạy, lỗi đọc ghi tệp) là tiếng Việt;
bài thử (node chay-tat-ca.js) dò chữ tiếng Anh lọt ra để không lọt lại.

Cần Node.js (bản 18 trở lên). Không cần cài thêm gì. Chạy từng bài:  node tên-file.js
Chạy toàn bộ bài thử:  node chay-tat-ca.js   (hoặc npm test)

tang4.js      44 byte WebAssembly viết tay (hàm cộng), không có chữ nào
tang3.js      bộ ghép lệnh + 3 gói ngôn ngữ (vi, en, ja) ra cùng byte
trie.js       từ khóa lưu theo từng ký tự (cây tiền tố)
dich.js, thu.js, may-ao.viet   bộ dịch từ khóa Việt -> JavaScript (giàn giáo)
nhieu-tang.js một câu tiếng Việt đi qua đủ các tầng tới byte rồi chạy
ngay1.js      ngày 1: nếu / không_thì / hết ở tầng lệnh
ghep.js       tầng 3 <-> 4: ghép chữ ra byte, tháo byte, đọc ngược byte ra chữ của gói bất kỳ
cau.js        tầng 1 -> 3: bộ đọc câu (nếu, không_thì, khi, biến, so sánh, gọi hàm)
ngay2.js      ngày 2: số lớn (LEB128) và vòng lặp viết tay ở tầng 3 (giai thừa)
ngay3.js      ngày 3: câu có nếu / không_thì / khi / so sánh (fib, ước chung, phân loại)
ngay4.js      ngày 4: một chương trình viết bằng mọi tiếng có gói ra cùng một dãy byte
chay.js       chạy bài của bạn:  node chay.js vi-du/giai-thua-fib.vi.cau fib 10
                node chay.js vi-du/lon-nhat.vi.lenh --may   (in mã máy: hex và bit)
                node chay.js vi-du/lon-nhat.vi.lenh --doc @   (in chỉ bằng số lệnh, không tiếng nào)
                node chay.js bai.hex   (mã máy viết bằng hex hoặc bit, tệp .hex/.bit, đọc ngược ra chữ)
                echo "5  3 8 -2 7 4" | node chay.js vi-du/nhap.vi.cau xửLý   (số cho nhập() lấy từ
                đầu vào chuẩn: dẫn ống, hoặc gõ phím rồi Enter, xong thì Ctrl+D; bài không nhập thì không đợi)
                node chay.js vi-du/so-thuc.vi.cau cănBậcHai 10   (số thực in ra kiểu 3.162277660168379)
                node chay.js vi-du/truyen-mang.vi.cau tổng 1   (hàm nhận mảng: đưa số thứ tự của mảng,
                0 là mảng khai đầu tiên; mảng số thực đánh số riêng: node chay.js vi-du/vecto.vi.cau độLớn 1)
                node chay.js vi-du/ham-so-thuc.vi.cau khoảngCách 1.5 2 4.5 6   (đối số viết y như dữ liệu
                nhập: số thực có dấu chấm, mũ, inf, nan; số nguyên cũng được)
                echo "5  7.5 8 9.25 4.5 6" | node chay.js vi-du/nhap-so-thuc.vi.cau điểmTrungBình
                (số đầu cho nhập(), các điểm sau cho nhập_thực())
                node chay.js vi-du/logic.vi.cau nămNhuận 2024   (và, hoặc, không)
                node chay.js vi-du/ham-toan.vi.cau giảiBậcHai 1 -3 2   (hàm toán có sẵn)
chay-tat-ca.js  chạy mọi bài thử, in đạt / hỏng
thu-ngau-nhien.js  rà mã máy: hàng nghìn biểu thức và câu lệnh ngẫu nhiên (hạt giống cố định),
                so kết quả với bản tính lại bằng JavaScript theo phép tính 32 bit (số thực: so từng bit)
choi-thu.html   trang chạy thử: mở bằng trình duyệt, gõ câu bằng 13 tiếng, chạy ngay,
                xem tầng 3 và mã máy (hex/bit), dán mã máy để đọc ngược. Không cần mạng.
trang-mau.html  khuôn của trang; tao-trang.js nhúng ghep.js, cau.js, goi/ vào để ra choi-thu.html
                (sửa bộ ghép hay thêm gói xong thì chạy lại: node tao-trang.js)
thu-vien/     thư viện chuẩn viết bằng chính ngôn ngữ này: so-hoc.vi.cau, mang.vi.cau (sinh từ khuôn trong tao-mang.js),
              toan-ly.vi.cau (lượng giác, mũ, logarit; sinh bởi tao-toan-ly.js), vecto.vi.cau (vectơ 2D, 3D), vat-ly.vi.cau.
              cau-truc.vi.cau (ngăn xếp, hàng đợi, đống; sinh bởi tao-cau-truc.js), ma-tran.vi.cau (ma trận, giải hệ).
              thong-ke.vi.cau (thống kê, hồi quy), hinh-hoc.vi.cau (hình học phẳng, khối), do-thi.vi.cau (đồ thị).
              Dùng: node chay.js bai.vi.cau --kem thu-vien/mang.vi.cau
bai-hoc/      bài học cho người mới (README.md là mục lục), mỗi bài có mã mẫu .vi.cau, bài thử chạy lại hết
README.md     trang giới thiệu trên GitHub; anh/ là tranh vẽ bằng mã (SVG)
vi-du/        bài mẫu: giai thừa + Fibonacci bằng 13 tiếng, bài tầng 3, bài viết bằng @số lệnh,
              in-ra.vi.cau (in số nguyên tố, dãy Fibonacci), chao.vi.cau (in câu chữ: bảng nhân, lời chào),
              mang.vi.cau (mảng: sàng số nguyên tố, sắp xếp nổi bọt), nhap.vi.cau (nhập số),
              so-thuc.vi.cau (số thực: căn bậc hai theo Newton, điểm trung bình),
              truyen-mang.vi.cau (hàm nhận mảng: tổng, lớn nhất, sắp xếp chọn, dùng cho hai mảng),
              ham-so-thuc.vi.cau (hàm dùng số thực: căn bậc hai, khoảng cách, lũy thừa, đổi độ),
              nhap-so-thuc.vi.cau (nhập số thực: điểm trung bình, cao nhất, thấp nhất của cả lớp),
              logic.vi.cau (và, hoặc, không: năm nhuận, tìm trong mảng),
              ham-toan.vi.cau (hàm toán: giải phương trình bậc hai, cạnh huyền, nhiệt độ thấp nhất, cao nhất),
              vecto.vi.cau (mảng số thực), vong-dem.vi.cau (vòng đếm cho ... đến, thoát),
              lam-tron.vi.cau (làm tròn: bảng so sánh, điểm trung bình, số xe cần),
              luy-thua.vi.cau (lũy thừa: bảng 2 mũ k, số mũ âm, lãi kép, giá thành viên),
              hang.vi.cau (hằng: số học sinh đạt, diện tích hình tròn),
              mang-trong-ham.vi.cau (mảng khai trong hàm: đếm chữ số, bình phương gọi đệ quy),
              chuoi.vi.cau (chuỗi là giá trị: lời chào theo giờ, xếp loại theo điểm),
              phep-bit.vi.cau (phép bit: đếm bit 1, tráo hai số, liệt kê tập con bằng mặt nạ),
              so-dai.vi.cau (số dài 64 bit: 20!, tổng tới 10^9, lũy thừa chia dư cho 10^9+7),
              dua-mang-trong-ham.vi.cau (sắp xếp trộn: đưa mảng khai trong hàm vào hàm khác, gọi đệ quy),
              song-song.vi.cau (chạy song song: thành tiền hóa đơn, tổng hóa đơn, điểm trung bình),
              song-song-day-du.vi.lenh (tầng 3: lệnh song song đủ loại, mỗi hàm một nhóm lệnh)

Nhật ký
- Ngày 0: tầng 4 và 3, ba gói ngôn ngữ, một câu qua đủ tầng.
- Ngày 1: rẽ nhánh nếu / không_thì (lớnNhất(7,3)=7).
- Việc kế: để bộ phân tích hiểu "nếu" trong câu; sau đó vòng lặp; thêm một ngôn ngữ nữa.
- Ngày 2 (11/12/2026): sửa số lớn, bộ phân tích hiểu nếu / không_thì / so sánh, vòng khi,
  biến cục bộ, nhiều hàm gọi nhau; thêm gói ko (Hàn) và fr (Pháp); en, ja đủ từ như vi;
  bài thử chung; giấy phép MIT.
  Thêm: in mã máy (hex, bit) và đọc mã máy ngược ra chữ (node chay.js ... --may).
- Ngày 3 (11/12/2026): ghi nguyên tắc lên đầu; tên trung lập @số cho từ gói chưa có;
  thêm 8 gói: zh (Trung), ar (Ả Rập), hi (Hindi), ru (Nga), id (Indonesia),
  pt (Bồ Đào Nha, Brasil), de (Đức), es (Tây Ban Nha), tổng 13 tiếng; bài mẫu cho mỗi tiếng;
  trang chạy thử 13 thẻ tiếng. Rà mã máy bằng phép thử ngẫu nhiên; sửa 3 lỗi nó tìm ra:
  -(-2147483648) báo lỗi thay vì quay vòng, biến trùng tên ở hai khối khác nhau bị báo trùng,
  đối số sai (chữ, thiếu, quá lớn) bị lặng lẽ đổi thành 0. Lỗi lúc chạy báo bằng tiếng Việt.
- Việc kế: chuỗi và mảng (bộ nhớ), số thực (f64), in ra màn hình (nhập hàm từ ngoài),
  thêm gói tiếng khác (ai cũng thêm được, xem bên dưới).
- Nhánh thuan-viet, bước 1 (11/12/2026): lệnh in. Nghĩa mới @3:1 = hàm có sẵn "in một số
  nguyên", mô-đun nhập nó dưới tên trung lập ("@", "3:1"); bài không dùng in thì byte y như cũ.
  Câu: in(bt). Tầng 3: in (lấy số trên đỉnh ngăn xếp). Đọc ngược mã máy có in ra chữ được.
  chay.js in từng số rồi mới in kết quả hàm; trang chạy thử hiện các số đã in (tối đa 200).
  Vì sao chọn "in": ngắn, là cách nói quen "in ra màn hình" trong sách Tin học; không chọn
  "xuất" vì trong mã máy "xuất" đã là việc khác (xuất hàm theo tên); "nhập" để dành cho đọc số vào.
- Nhánh thuan-viet, bước 2 (11/12/2026): chuỗi chữ. in("Xin chào ", tên, "!") in nhiều phần, chữ
  và số nối liền (không tự chèn dấu cách), xuống dòng ở cuối. Ba nghĩa mới: @0:3 dữ_liệu (đoạn byte
  đặt sẵn trong bộ nhớ, tầng 3), @3:2 ghi_chuỗi (ghi chuỗi ở vị trí, độ dài; không xuống dòng),
  @3:3 ghi_số (ghi số, không xuống dòng). Chuỗi là UTF-8, lưu liền nhau từ vị trí 0, chuỗi trùng
  chỉ lưu một lần. Bài không dùng chuỗi thì không có bộ nhớ, byte y như bước 1. Đọc ngược mã máy
  ra lại đúng in(...) và dữ_liệu "...". Chữ trong chuỗi chuẩn hóa NFC từng đoạn, không dính vào
  dấu thoát (trước đó chuẩn hóa cả bài làm "\t" + dấu tổ hợp thành chữ khác; bài thử ngẫu nhiên
  tìm ra, đã sửa).
  Vì sao chọn từ: "chuỗi" là từ sách Tin học và người dạy lập trình hiện nay dùng (sách cũ gọi
  "xâu"); "ghi" là viết tiếp trên cùng dòng, còn "in" là in trọn một dòng, nên hai từ khác nhau
  đúng như hai việc khác nhau; "dữ_liệu" là đoạn dữ liệu đặt sẵn, đúng tên phần này trong mã máy.
- Nhánh thuan-viet, bước 3 (12/12/2026): mảng. mảng a[10] khai ở ngoài hàm (mọi hàm dùng chung),
  a[i] đọc, a[i] = x ghi; phần tử là số nguyên 32 bit, ban đầu bằng 0. Mỗi lần đọc hay ghi đều kiểm
  0 <= i < số phần tử (so không dấu nên số âm cũng bị bắt); sai thì bài dừng và báo "chỉ số 7 nằm
  ngoài mảng (mảng có 5 phần tử, chỉ số từ 0 đến 4)", không bao giờ đọc ghi nhầm sang mảng khác hay
  sang chuỗi. Mảng xếp trong bộ nhớ sau chuỗi, vị trí chia hết cho 4; cần hơn 64 KiB thì bộ nhớ tự
  lớn thêm (tối đa 16 MiB). Bài không có mảng thì byte y như bước 2 (bài thử ghim mã băm).
  Bảy nghĩa mới: @2:2 mảng (chỉ trong câu); tầng 3: @40 đọc_ô, @54 lưu_ô (đọc, ghi 4 byte; số đi kèm
  là độ lệch cộng vào địa chỉ, chính là vị trí đầu mảng), @79 lớn_hơn_bằng_không_dấu, @0 dừng,
  @0:4 bộ_nhớ (cỡ bộ nhớ, tính bằng trang 64 KiB), @3:4 báo_ngoài_mảng (hàm có sẵn).
  Vì sao chọn từ: "mảng" là từ sách Tin học dùng cho dãy phần tử có số lượng cố định (mảng một
  chiều); không chọn "danh sách" vì danh sách (list của Python) thêm bớt phần tử được, còn mảng ở
  đây thì không. "ô" theo "ô nhớ" trong sách Tin học; "lưu" chứ không "ghi" vì "ghi" đã là ghi ra
  màn hình (ghi_chuỗi, ghi_số). "không_dấu" là cách gọi số không dấu (unsigned) quen trong sách;
  "dừng" là dừng bài ngay (unreachable); "bộ_nhớ" là cỡ bộ nhớ của bài. Lời báo dùng "chỉ số" và
  "phần tử", đúng hai từ sách dùng khi dạy mảng.
- Nhánh thuan-viet, bước 4 (12/12/2026): nhập số. biến n = nhập() lấy số nguyên kế tiếp trong dữ
  liệu nhập; các số cách nhau bởi dấu cách, tab hay xuống dòng (cả kiểu Windows). Nhận -5, +7, 007;
  số từ -2147483648 đến 2147483647. Hết số thì bài dừng và báo "hết dữ liệu nhập: bài cần thêm một
  số"; gặp chữ, số thực hay số quá biên thì báo ""3.5" không phải số nguyên (...)". Không bao giờ
  lặng lẽ cho ra 0, không cắt bớt số lớn. Một nghĩa mới: @3:5 nhập (hàm có sẵn, không lấy gì, để
  lại một số). Câu: nhập() là một giá trị, dùng được ở mọi chỗ cần số (a[i] = nhập(), nhập() - nhập()
  tính từ trái sang phải). chay.js lấy số từ đầu vào chuẩn, cần tới đâu đọc tới đó; trang chạy thử
  có ô "Dữ liệu nhập" (chỉ hiện khi bài có nhập) và bài mẫu mới. Bài không nhập thì byte y như bước 3.
  Vì sao chọn "nhập": sách Tin học dạy "nhập dữ liệu từ bàn phím" và "nhập, xuất"; từ này đã được để
  dành từ bước 1. Không chọn "đọc" vì "đọc" dễ lẫn với đọc_ô (đọc bộ nhớ) và đọc ngược mã máy. Chỉ
  một từ "nhập" vì kiểu số mặc định là số nguyên; sau này có số thực thì đặt tên riêng, không đổi
  nghĩa từ cũ. Trong mã máy, "nhập hàm" (import) là chuyện khác, nhưng ngôn ngữ không có từ khóa nào
  cho việc đó (hàm có sẵn được nhập tự động), nên hai nghĩa không đụng nhau; tài liệu gọi việc đó là
  "hàm có sẵn". Lời báo chỉ dùng "số nguyên", "dữ liệu nhập" như sách.
- Nhánh thuan-viet, bước 5 (12/12/2026): số thực (f64, 64 bit). Câu: viết 3.5, 0.25, -1.5 (đủ chữ
  số hai bên dấu chấm; chưa nhận cách viết mũ 1e300). Biến mang kiểu của giá trị khai báo đầu tiên:
  biến x = 0.0 là số thực, biến n = 0 là số nguyên. Phép tính có một vế số thực thì vế số nguyên đổi
  sang số thực và kết quả là số thực: 7 / 2 = 3, 7.0 / 2 = 3.5. % chỉ dùng cho số nguyên; so sánh
  ra số nguyên 1 hay 0. Số thực không bao giờ tự đổi sang số nguyên: muốn đổi thì viết phần_nguyên(x),
  là số nguyên lớn nhất không vượt quá x (phần_nguyên(3.9) = 3, phần_nguyên(-2.5) = -3); số vượt số
  nguyên, inf hay nan thì bài dừng và báo lỗi, không cắt bớt. in(x) in số thực theo cách ngắn nhất mà
  đọc lại ra đúng số đó (0.1 + 0.2 in 0.30000000000000004), số tròn có .0 (3.0) cho biết là số thực.
  Theo chuẩn IEEE 754, như mọi máy tính: 1.0 / 0.0 = inf, -1.0 / 0.0 = -inf, 0.0 / 0.0 = nan, bài
  không dừng (khác chia số nguyên cho 0, vẫn dừng và báo lỗi); nan không bằng chính nó; có -0.0.
  Dấu chấm thập phân giống nhau ở mọi tiếng, kể cả khi viết và khi in, vì dấu phẩy đã dùng để tách
  đối; viết 3,05 thì báo "số thực viết bằng dấu chấm, không dùng dấu phẩy: viết 3.05".
  Giới hạn của bước này: đối và giá trị trả về của hàm, phần tử và chỉ số mảng, điều kiện, nhập()
  vẫn là số nguyên; dùng số thực ở đó thì báo lỗi kèm cách sửa. Bài không có số thực thì byte y như
  bước 4. 18 nghĩa mới, đều là việc có sẵn của máy (không tự chế phép tính): @0:5 biến_thực, @68
  nạp_thực, @160..163 cộng_thực trừ_thực nhân_thực chia_thực, @154 đổi_dấu_thực, @97..102 bằng_thực
  khác_thực nhỏ_hơn_thực lớn_hơn_thực nhỏ_hơn_bằng_thực lớn_hơn_bằng_thực, @156 làm_tròn_xuống, @183
  đổi_thực, @170 đổi_nguyên, @2:3 phần_nguyên, @3:6 ghi_số_thực.
  Vì sao chọn từ: "số thực" là tên sách Toán và Tin học dùng (kiểu real của Pascal trong sách Tin
  học); không chọn "số thập phân" vì máy lưu số nhị phân, 0.1 không đúng hẳn 0.1, và gọi thập phân
  sẽ hứa điều máy không làm. "phần_nguyên" là phần nguyên [x] trong sách Toán: số nguyên lớn nhất
  không vượt quá x, đúng y việc máy làm (làm tròn xuống rồi đổi), nên phần_nguyên(-2.5) = -3 đúng như
  sách; không chọn "làm_tròn" vì làm tròn trong sách là tới số gần nhất (2.5 thành 3). Ở tầng 3, đuôi
  "_thực" theo cách đuôi "_không_dấu" đã dùng: cùng việc, khác kiểu số (cộng / cộng_thực). "đổi_dấu",
  "làm_tròn_xuống" là lời sách; "đổi_thực", "đổi_nguyên" nói đổi sang kiểu nào; "ghi_số_thực" đi cặp
  với ghi_số. Từ "biến" trong câu dùng chung cho cả hai kiểu, chỉ tầng 3 mới tách biến / biến_thực.
- Nhánh thuan-viet, bước 6 (12/12/2026): truyền mảng vào hàm. Câu: tham số viết dãy[] là tham số
  mảng, hàm nhận mảng dài bao nhiêu cũng được: hàm tổng(dãy[]) { ... }, gọi tổng(điểm), tổng(tuổi).
  độ_dài(dãy) cho số phần tử của mảng (dùng được cho cả mảng khai ngoài hàm). Hàm làm việc thẳng trên
  mảng được đưa vào, không chép: hàm ghi dãy[i] = x thì mảng gốc đổi theo, nên một hàm sắp xếp được
  mảng của người gọi. Tham số mảng đưa tiếp sang hàm khác được, hàm gọi lại chính nó được. Chỉ số ngoài
  mảng thì báo theo độ dài của chính mảng được đưa. Thêm: gọi hàm đứng một mình làm một lệnh, ví dụ
  sắpXếp(điểm); số hàm trả về bị bỏ (tầng 3 dùng bỏ @26 có sẵn). Lỗi viết sai đều báo kèm cách sửa:
  đưa số cho tham số mảng, đưa mảng cho tham số số (muốn đưa một phần tử thì viết a[...]), ghi số
  phần tử trong tham số (x[3]), dùng tham số mảng như một số.
  Máy đưa mảng thế nào: mỗi mảng có số thứ tự theo thứ tự khai (0 là mảng khai đầu tiên). Gọi hàm thì
  chỉ đưa số thứ tự đó, một số nguyên 32 bit, nên kiểu hàm ở mã máy vẫn toàn số nguyên như trước. Đầu
  bộ nhớ có một bảng, mỗi mảng 8 byte: vị trí đầu và số phần tử; chuỗi chữ nằm sau bảng, mảng sau chuỗi.
  Đầu hàm nhận mảng kiểm số thứ tự (0 <= số < số mảng), sai thì báo rồi dừng, đúng thì tra bảng lấy vị
  trí đầu và số phần tử. Vì sao đưa số thứ tự mà không đưa thẳng vị trí trong bộ nhớ: hàm còn được gọi
  từ ngoài (chay.js, trang chạy thử); đưa vị trí thì một số gõ sai sẽ đọc ghi bừa vào bộ nhớ, còn số
  thứ tự sai thì máy báo rõ "không có mảng số thứ tự 5 (bài có 2 mảng, số thứ tự từ 0 đến 1, theo thứ
  tự khai)". Bài không có hàm nhận mảng thì không có bảng, byte y như bước 5.
  2 nghĩa mới: @2:4 độ_dài (chỉ dùng trong câu), @3:7 báo_không_có_mảng (hàm có sẵn: số thứ tự, số
  mảng, báo rồi dừng).
  Vì sao chọn từ: "độ_dài" là từ sách Tin học dùng cho số phần tử (độ dài xâu, len() trong sách Tin
  học); không chọn "số_phần_tử" vì dài và dễ lẫn với tên biến người viết hay đặt. Tham số mảng chỉ dùng dấu ngoặc vuông dãy[], giống cách khai mảng a[10] và cách
  viết a[i], không thêm từ khóa mới; không ghi số phần tử vì hàm nhận mọi độ dài. "báo_không_có_mảng"
  đi cặp với báo_ngoài_mảng đã có: cùng việc báo lỗi về mảng, nói rõ lỗi gì. Không đặt từ cho "tham
  chiếu" hay "con trỏ": câu không có chỗ nào cần gọi tên việc đó.
- Nhánh thuan-viet, bước 7 (12/12/2026): hàm dùng số thực. Câu: ghi ": số_thực" sau một tham số thì
  tham số đó là số thực, ghi sau ngoặc đóng thì hàm trả về số thực:
    hàm khoảngCách(x1: số_thực, y1: số_thực, x2: số_thực, y2: số_thực): số_thực { ... }
  Không ghi gì thì là số nguyên như trước, nên bài cũ không phải sửa và byte y như bước 6. Gọi hàm
  bằng số nguyên thì số nguyên đổi sang số thực (khoảngCách(0, 0, 3, 4)); trả_về số nguyên trong hàm
  số thực cũng đổi; hàm số thực chưa trả về gì thì trả 0.0. Chiều ngược lại không tự đổi: đưa số thực
  cho tham số số nguyên, hay trả_về số thực trong hàm số nguyên, thì báo lỗi kèm cách sửa (dùng
  phần_nguyên(...) hay ghi : số_thực). Kết quả của hàm số thực dùng như mọi số thực: tính tiếp, so
  sánh, in, phần_nguyên. Gọi từ ngoài (chay.js, trang chạy thử) thì đối số thực viết bằng dấu chấm
  (1.5, -0.25; viết 1,5 thì báo cách sửa), kết quả số thực in như in(...): 5.0, -0.0, inf, nan.
  Vẫn chưa có: mảng số thực, nhập số thực, "nếu" dùng như giá trị cho ra số thực.
  Trong máy: mỗi hàm có kiểu riêng trong mã máy, tham số và kết quả là i32 hay f64. Tầng 3 ghi bằng hai
  chỉ thị ngay sau dòng khai báo hàm: "tham_số_thực k" (tham số số k, đếm từ 0, là số thực) và
  "kết_quả_thực" (hàm trả số thực). 3 nghĩa mới: @0:6 tham_số_thực, @0:7 kết_quả_thực, @2:5 số_thực
  (chỉ dùng trong câu). Dấu ":" là dấu chung của mọi tiếng, như + - ( ).
  Vì sao chọn từ và cách viết: "tên: kiểu" là cách sách Tin học dạy khai báo trong Pascal
  (var x: real; function f(x: real): real), nên x: số_thực đọc lên là "x là số thực". Chữ "số_thực"
  là tên kiểu mà bước 5 đã dùng trong mọi lời báo; không dùng "thực" trơn vì "thực" một mình còn nghĩa
  là "có thật". Không thêm từ "số_nguyên" vì số nguyên là mặc định: thêm thì có hai cách viết cho một
  nghĩa. Ở tầng 3, "tham_số" là tiếng sách gọi tham số của hàm, đuôi "_thực" như biến_thực. Không đặt
  "trả_về_thực" cho kết quả: ở tầng 3 đuôi "_thực" có nghĩa là cùng một lệnh máy làm trên số thực
  (cộng / cộng_thực), còn lệnh trả_về thì không có bản số thực riêng, nên tên đó sẽ hứa một lệnh không
  có. "kết_quả_thực" nói đúng điều được khai: kết quả của hàm là số thực.
- Nhánh thuan-viet, bước 8 (12/12/2026): nhập số thực. biến x = nhập_thực() lấy số kế tiếp trong
  dữ liệu nhập, là số thực. Viết như bài in ra: dấu chấm (7.5, -0.25, +2.5), có thể có mũ (1e+21,
  2.5E-3), hoặc inf, -inf, nan; số nguyên như 8 cũng nhận, ra 8.0. Viết 7,5 thì bài dừng và báo
  "số thực viết bằng dấu chấm, viết 7.5"; số vượt f64 (1e999) thì báo quá lớn, không lặng lẽ thành
  inf; chữ khác thì báo kèm các cách viết đúng. nhập() và nhập_thực() lấy chung một dòng dữ liệu,
  theo đúng thứ tự gọi: "5  7.5 8 ..." thì nhập() lấy 5, mỗi nhập_thực() lấy một điểm. nhập() vẫn
  chỉ nhận số nguyên (3.5 là lỗi như trước). Một nghĩa mới: @3:8 nhập_thực (hàm có sẵn, không lấy
  gì, để lại một số thực f64). Bài không dùng nhập_thực thì byte y như bước 7. Trang chạy thử hiện ô
  Dữ liệu nhập khi bài có nhập() hay nhập_thực(), và có bài mẫu điểm trung bình.
  Đọc ngược mã máy giờ kiểm cả kiểu của hàm có sẵn: mô-đun nhập "3:8" (hay hàm nào khác) với kiểu
  khác lõi thì báo, không đọc ra chữ sai.
  Vì sao chọn "nhập_thực": bước 4 đã hứa "có số thực thì đặt tên riêng, không đổi nghĩa từ cũ", nên
  nhập giữ nghĩa số nguyên. Đuôi "_thực" theo đúng quy ước đã có: cùng một việc, làm trên số thực
  (nạp / nạp_thực, ghi_số / ghi_số_thực); đây cũng là một hàm có sẵn như ghi_số_thực. Không chọn
  "nhập_số_thực" vì từ số nguyên là "nhập" chứ không phải "nhập_số", ghép cặp phải cân; không chọn
  "đọc_thực" vì "đọc_ô" đã là đọc bộ nhớ, dễ lẫn. Không cho nhập() tự đoán kiểu theo chỗ dùng: một
  từ phải luôn ra một lệnh máy, đọc câu là biết số lấy vào là loại gì.
- Nhánh thuan-viet, bước 9 (12/12/2026): dọn mã, không thêm từ, byte mọi bài y như bước 8.
  Trang chạy thử nhúng bộ ghép một lần, dưới dạng một chuỗi; trang và Worker (chỗ chạy bài để vòng
  lặp vô tận không treo trang) đều chạy đúng chuỗi đó. Trước đây trang chép tay bảng từ khóa câu và
  các hàm có sẵn (in, nhập, báo lỗi mảng ...) cho Worker, sửa ghep.js là phải nhớ sửa thêm trang; giờ
  trang lấy thẳng VAI và cây tra từ khóa của cau.js, Worker gọi G.chạy như chay.js. tao-trang.js từ
  chối nhúng mã có </script, <script hay <!-- (trình duyệt sẽ cắt ngang thẻ).
  Một cách đọc số người gõ: đối số đưa từ ngoài (chay.js, trang chạy thử) đọc y như dữ liệu nhập, cùng
  một hàm, cùng lời báo. Đối số thực giờ nhận cả mũ (1e3), inf, -inf, nan và dấu + như nhập_thực();
  lời báo đối sai đổi thành dạng: Đối 1 của "f": "1,5" không phải số thực: ... viết 1.5.
  Cách viết số thực (dấu chấm, có thể có mũ) chỉ ghi một chỗ trong ghep.js, tầng 3 cũng dùng nó.
- Nhánh thuan-viet, bước 10 (13/12/2026): và, hoặc, không. Nối và đảo điều kiện:
  nếu (i < n và a[i] != x), trả_về n % 4 == 0 và n % 100 != 0 hoặc n % 400 == 0, nếu (không xong).
  Luôn cho ra 1 (đúng) hoặc 0 (sai); điều kiện số nguyên: 0 là sai, khác 0 là đúng. Vế sau chỉ được
  tính khi cần: "và" gặp vế trước sai thì thôi, "hoặc" gặp vế trước đúng thì thôi, nên i < n và a[i] > 0
  không bao giờ đọc ngoài mảng, y != 0 và x / y > 1 không bao giờ chia cho 0. Thứ tự: phép tính, rồi so
  sánh, rồi không, rồi và, rồi hoặc (như sách dạy và như Python): không a == b là không (a == b),
  a hoặc b và c là a hoặc (b và c). Số thực phải so sánh trước (x > 0.0), viết x và 1 với x là số thực
  thì báo cách sửa. "không" ở giữa phép tính phải có ngoặc: x + (không y).
  Trong máy không có lệnh mới: a và b ra "nếu a { b } không_thì { 0 }", a hoặc b ra
  "nếu a { 1 } không_thì { b }" (lệnh if có giá trị), không a ra "a bằng_không". Vế sau là số thường
  (không phải so sánh) thì thêm hai lần bằng_không để ra đúng 1 hoặc 0. 3 nghĩa mới chỉ dùng trong câu:
  @2:6 và, @2:7 hoặc, @2:8 không. Bài không dùng chúng thì byte y như bước 9.
  Trang chạy thử: đổi tiếng giờ giữ nguyên lời chú thích // (trước đây từ khóa trong chú thích cũng bị
  đổi, chữ "và" trong lời viết thường sẽ thành @2:6); có bài mẫu logic.
  Vì sao chọn từ: "và", "hoặc", "không" là đúng ba chữ sách Tin học và Toán (mệnh đề, phép hội, phép
  tuyển, phép phủ định) dùng khi đọc AND, OR, NOT, và là chữ người ta nói thật: "nếu còn số và chưa tìm
  thấy". Không dùng dấu && || !: đó là quy ước riêng của họ ngôn ngữ C, người chưa học C đọc không ra
  nghĩa; dùng chữ thì mỗi gói tiếng đặt tên theo tiếng mình (chưa có tên thì hiện @2:6). Không gán "không" vào lệnh
  bằng_không có sẵn ở tầng 3: tầng 3 đã có tên đó cho lệnh máy ấy, gán thêm là hai từ một nghĩa, và
  "không" trong câu còn là phép logic chứ không chỉ một lệnh. "không" và "không_thì" là hai từ riêng
  (bộ đọc lấy trọn chữ có gạch dưới), nên nếu (không x) { } không_thì { } đọc đúng.
- Nhánh thuan-viet, bước 11 (13/12/2026): hàm toán có sẵn. căn_bậc_hai(x), giá_trị_tuyệt_đối(x),
  nhỏ_nhất(a, b, ...), lớn_nhất(a, b, ...). căn_bậc_hai luôn ra số thực (căn_bậc_hai(9) = 3.0; số âm ra
  nan, như máy tính bỏ túi báo lỗi). Ba hàm kia giữ kiểu: toàn số nguyên thì ra số nguyên, có một đối
  số thực thì tính bằng số thực và ra số thực. nhỏ_nhất, lớn_nhất nhận từ hai đối trở lên; mọi đối đều
  được tính đúng một lần, từ trái sang phải. giá_trị_tuyệt_đối(-2147483648) giữ nguyên -2147483648
  (số nguyên 32 bit không có +2147483648, tràn quay vòng như mọi phép tính số nguyên).
  Trong máy: số thực dùng thẳng lệnh máy f64.sqrt, f64.abs, f64.min, f64.max (giống từng bit chuẩn
  IEEE 754: -0.0 nhỏ hơn 0.0, có nan thì ra nan). Số nguyên không có lệnh máy riêng, nên sinh
  "nếu ... không_thì" với chỗ giữ tạm riêng cho mỗi lần gọi (lồng nhau không giẫm lên nhau).
  7 nghĩa mới: 4 lệnh máy @159 căn_bậc_hai, @153 giá_trị_tuyệt_đối_thực, @164 nhỏ_nhất_thực,
  @165 lớn_nhất_thực (dùng được ở tầng 3), và 3 từ chỉ dùng trong câu @2:9 giá_trị_tuyệt_đối,
  @2:10 nhỏ_nhất, @2:11 lớn_nhất. Bài không dùng chúng thì byte y như bước 10.
  Vì sao chọn từ: đúng tên sách Toán dùng (căn bậc hai của x, giá trị tuyệt đối của x, giá trị nhỏ
  nhất, lớn nhất), viết liền bằng gạch dưới như mọi từ khóa nhiều chữ. Không viết tắt (căn, tuyệt,
  min, max): "căn" còn là căn bậc ba, min / max là chữ Latinh người chưa học không đọc ra. Lệnh máy
  căn bậc hai chỉ có cho số thực nên dùng chung một từ ở câu và tầng 3, như làm_tròn_xuống. Ba lệnh
  kia ở tầng 3 chỉ cho số thực nên mang đuôi _thực như cộng_thực; trong câu thì một từ cho cả hai
  kiểu, như dấu + dùng cho cả số nguyên lẫn số thực. Không viết |x|: dấu | không có trên bàn phím
  của nhiều người và trông như chữ l, số 1.
- Nhánh thuan-viet, bước 12 (13/12/2026): mảng số thực (vectơ). mảng u[3]: số_thực khai mảng 3 số thực
  (ban đầu toàn 0.0); hàm f(d[]: số_thực) nhận mảng số thực. Gán số nguyên vào phần tử thì số được đổi
  ra số thực (u[0] = 3 cho 3.0); số thực vào mảng số nguyên vẫn báo lỗi. Chỉ số vẫn là số nguyên, ngoài
  khoảng thì dừng và báo như mảng số nguyên. Đưa mảng số nguyên vào chỗ mảng số thực (hay ngược lại)
  thì báo lỗi ngay lúc dịch: "đối 1 của hàm "g" (tham số "d") là mảng số thực, còn "b" là mảng số
  nguyên". Bài mẫu: vi-du/vecto.vi.cau (độ dài, tích vô hướng, cộng hai vectơ).
  Trong máy: mỗi phần tử 8 byte (f64.load, f64.store canh 8 byte). Mảng số nguyên và mảng số thực đánh
  số thứ tự riêng, mỗi loại từ 0 theo thứ tự khai: gọi từ ngoài "node chay.js vi-du/vecto.vi.cau độLớn
  1" là mảng số thực thứ hai (v), dù có mảng số nguyên khai xen giữa. Nhờ vậy hàm nhận mảng số thực
  không thể nhận nhầm mảng số nguyên, kể cả khi gọi từ ngoài. Bộ nhớ: bảng mảng (số nguyên trước, số
  thực sau), chuỗi, mảng số nguyên, rồi mảng số thực ở vị trí chia hết cho 8. Bài không có mảng số thực
  thì byte y như bước 11.
  3 nghĩa mới: @43 đọc_ô_thực, @57 lưu_ô_thực (lệnh máy, dùng được ở tầng 3), @3:9
  báo_không_có_mảng_thực (hàm có sẵn: số thứ tự, số mảng số thực). Không thêm từ khóa câu nào.
  Vì sao chọn từ: không thêm từ cho câu vì ": số_thực" đã là cách nói "là số thực" ở tham số và kết quả
  hàm; mảng dùng đúng cách đó, một nghĩa một cách viết. Ở tầng 3, đọc_ô_thực, lưu_ô_thực là đọc_ô, lưu_ô
  của số thực, nên mang đuôi _thực như cộng_thực, nhỏ_nhất_thực. báo_không_có_mảng_thực cùng lối đó với
  báo_không_có_mảng; lời báo nói rõ loại: "không có mảng số thực số thứ tự 4 (bài có 2 mảng số thực,
  ...)". Không gọi là "vectơ" trong từ khóa: vectơ chỉ là một cách dùng mảng số thực; mảng số thực còn
  dùng cho bảng điểm, dãy nhiệt độ, nên tên theo cái nó chứa.
- Nhánh thuan-viet, bước 13 (13/12/2026): vòng đếm và thoát. cho i = 1 đến n { ... } cho i chạy từ 1 tới
  n, mỗi lần thêm 1, tính cả n; đầu lớn hơn cuối thì không chạy lần nào. Số đầu tính trước, số cuối tính
  đúng một lần trước khi vào vòng (thân vòng đổi biến dùng ở số cuối thì số lần chạy vẫn giữ). i là biến
  số nguyên mới, chỉ sống trong thân vòng; gán i = ... trong thân thì báo lỗi, vì người đọc nhìn dòng
  "cho" phải biết chắc vòng chạy mấy lần; muốn dừng sớm thì dùng thoát. Số cuối là 2147483647 vẫn dừng
  đúng: vòng so i == cuối trước khi tăng nên không tràn số. thoát ra khỏi vòng lặp gần nhất (khi hay cho),
  viết được trong nếu / không_thì ở mọi tầng; ngoài vòng lặp thì báo lỗi. Bài mẫu: vi-du/vong-dem.vi.cau
  (tổng 1..100, bảng nhân, sắp xếp nổi bọt dừng sớm, số nguyên tố kế tiếp).
  Trong máy: khối { lặp { i > cuối thì thoát; thân; i == cuối thì thoát; i = i + 1; quay lại } }.
  thoát trong câu sinh lệnh thoát (br) kèm đúng số tầng khối tới chỗ ra của vòng; trình dịch tự đếm.
  2 nghĩa mới: @2:12 cho, @2:13 đến (chỉ dùng trong câu). thoát dùng lại nghĩa @12 có sẵn.
  Vì sao chọn từ: "cho i chạy từ 1 đến n" là câu sách giáo khoa toán và tin học vẫn viết, nên dòng
  cho i = 1 đến n đọc lên thành câu tiếng Việt; dấu = giữ đúng nghĩa gán như mọi chỗ khác, chỉ cần
  hai từ mới. "đến" (không phải "tới") vì sách viết "từ 1 đến n" và "đến" quen nghĩa tính cả mốc cuối.
  Không thêm "từ" sau tên biến: "cho i = từ 1" thừa chữ, mà "từ" lại hay dùng làm tên biến. thoát đã là
  tên của lệnh br ở tầng 3 (ra khỏi khối); trong câu nó cũng làm đúng việc đó, "thoát khỏi vòng", nên
  không đặt từ thứ hai như "dừng_vòng" cho cùng một nghĩa. Không ghi số sau thoát trong câu: trình dịch
  tự tính, người viết khỏi đếm tầng.
- Nhánh thuan-viet, bước 14 (13/12/2026): làm tròn. làm_tròn(x) làm tròn kiểu sách: phần lẻ từ 0.5 trở lên
  thì làm tròn ra xa số 0 (2.5 thành 3.0, -2.5 thành -3.0, 2.4 thành 2.0). làm_tròn_lên(x), làm_tròn_xuống(x)
  cho số nguyên gần nhất phía trên, phía dưới (làm_tròn_lên(2.1) = 3.0, làm_tròn_xuống(-2.1) = -3.0). Cả ba
  giữ kiểu như giá_trị_tuyệt_đối: số thực vào thì ra số thực, số nguyên vào thì giữ nguyên. Muốn kết quả là
  số nguyên thì bọc phần_nguyên(...): phần_nguyên(làm_tròn(x)); số thực vẫn chỉ đổi sang số nguyên bằng một
  cách đó. Dấu được giữ theo IEEE 754: làm_tròn(-0.3) và làm_tròn_lên(-0.5) ra -0.0 (in ra "-0.0"), như hàm
  round của C. Bài mẫu: vi-du/lam-tron.vi.cau (bảng so sánh, điểm trung bình đến hàng phần mười, số xe cần).
  Trong máy: làm_tròn_lên, làm_tròn_xuống là lệnh f64.ceil, f64.floor. làm_tròn ghép từ lệnh có sẵn:
  a = |x|, f = làm tròn xuống a, a - f >= 0.5 thì f + 1, rồi lấy lại dấu của x (f64.copysign). a - f luôn
  tính đúng, không sai số, nên 0.49999999999999994 vẫn ra 0.0 (cách cộng 0.5 rồi làm tròn xuống sẽ ra 1.0).
  Không dùng lệnh f64.nearest: lệnh đó làm tròn số đúng nửa về số chẵn (2.5 thành 2.0), khác cách sách dạy.
  3 nghĩa mới: @2:14 làm_tròn (chỉ dùng trong câu), @155 làm_tròn_lên (lệnh máy, dùng được cả trong câu như
  căn_bậc_hai), @166 chép_dấu (lệnh máy tầng 3: độ lớn của số trước, dấu của số sau). làm_tròn_xuống (@156)
  đã có ở tầng 3, nay dùng được cả trong câu.
  Vì sao chọn từ: "làm tròn" là từ sách toán dùng cho đúng quy tắc này ("làm tròn số"), nên làm_tròn không
  kèm chữ nào. làm_tròn_lên đi đôi với làm_tròn_xuống có sẵn, cùng một lối đặt tên; không dùng "trần",
  "sàn" vì sách phổ thông Việt Nam không dạy hai tên đó. Ba tên chung chữ "làm_tròn" nên nhìn là biết cùng
  một họ, khác nhau ở hướng. chép_dấu: lệnh chép dấu của số này sang số kia; chỉ có cho số thực và không có
  bản trong câu, nên không cần đuôi _thực (như làm_tròn_xuống, căn_bậc_hai). Lũy thừa dời sang bước 15.
- Nhánh thuan-viet, bước 15 (14/12/2026): lũy thừa, nếu ra số thực. lũy_thừa(a, n) là a mũ n, số mũ n phải là
  số nguyên (lũy_thừa(2.0, 0.5) báo lỗi, căn bậc hai thì dùng căn_bậc_hai). Cơ số số nguyên thì ra số nguyên, tràn
  thì quay vòng như mọi phép tính 32 bit (lũy_thừa(2, 31) = -2147483648); cơ số số thực thì ra số thực. Số mũ âm:
  cơ số thực ra 1 / a^|n| (lũy_thừa(10.0, -2) = 0.01); cơ số nguyên thì bỏ phần lẻ như phép chia (lũy_thừa(10, -2)
  = 0, lũy_thừa(-1, -3) = -1), lũy_thừa(0, -1) dừng và báo chia cho 0. 0 mũ 0 = 1. a^|n| tràn thành vô cùng thì
  1 / a^|n| ra 0 (lũy_thừa(2.0, -1024) = 0.0, dù đúng ra là số rất nhỏ khác 0). Cơ số tính trước, số mũ sau, mỗi
  cái đúng một lần.
  nếu dùng như giá trị nay cho ra số thực được: một nhánh là số thực thì cả biểu thức là số thực, nhánh số nguyên
  được đổi sang số thực (giá * nếu (thànhViên == 1) { 0.9 } không_thì { 1 }). Hai nhánh số nguyên thì như cũ.
  Bài mẫu: vi-du/luy-thua.vi.cau (bảng 2 mũ k, số mũ âm, tiền gửi lãi kép, giá thành viên).
  Trong máy: lũy_thừa ghép từ lệnh có sẵn theo cách bình phương liên tiếp (khối, lặp, dư, chia, nhân): số mũ
  lẻ thì nhân cơ số vào kết quả, rồi bình phương cơ số, chia đôi số mũ. Số mũ 2147483647 chỉ cần 31 vòng.
  Không có lệnh máy mũ trong WebAssembly. nếu ra số thực là lệnh if có kiểu f64 (@4.124).
  2 nghĩa mới: @2:15 lũy_thừa (chỉ dùng trong câu), @4.124 nếu_thực (lệnh tầng 3: nếu cho ra số thực).
  Vì sao chọn từ: "lũy thừa" là tên sách toán phổ thông dùng cho a mũ n. Viết thành hàm lũy_thừa(a, n), không
  dùng dấu ^: ở nhiều ngôn ngữ lập trình ^ là phép khác (loại trừ bit), và dạng hàm khỏi phải nhớ thứ tự ưu tiên
  (-2^2 là 4 hay -4). nếu_thực theo lối đặt tên có sẵn: bản số thực của một lệnh mà từ gốc đã dùng cho số
  nguyên thì thêm đuôi _thực (nếu / nếu_thực như cộng / cộng_thực). Trong câu vẫn chỉ viết nếu, trình dịch tự
  chọn.
- Nhánh thuan-viet, bước 16 (14/12/2026): hằng. hằng SỐ_HỌC_SINH = 6 đặt tên cho một số không đổi (số nguyên hay số
  thực, có thể âm: hằng ÂM = -7, hằng PI = 3.141592653589793). Khai ở ngoài hàm như mảng, mọi hàm dùng chung, khai
  trước hay sau chỗ dùng đều được. Dùng ở mọi chỗ viết số được, kể cả số phần tử mảng: mảng điểm[SỐ_HỌC_SINH].
  Không gán lại được; tên hằng không trùng tên hàm, mảng, tham số, biến. Giá trị là một số viết sẵn (chưa nhận phép
  tính như 2 + 3). Bài mẫu: vi-du/hang.vi.cau (số học sinh đạt, diện tích hình tròn).
  Trong máy: không có gì. Trình dịch thay mỗi chỗ dùng tên hằng bằng chính số đó, nên mã máy y như bài viết số
  thẳng (bài thử so từng byte), hằng không tốn chỗ, không chậm hơn.
  1 nghĩa mới: @2:16 hằng (chỉ dùng trong câu). chay.js nhận bài mở đầu bằng hằng.
  Vì sao chọn từ: "hằng" là từ sách Tin học dùng đi đôi với "biến" ("biến và hằng"), cũng là chữ đầu của "hằng số"
  trong toán, lý. Ngắn, một âm tiết như biến, mảng, hàm.
- Nhánh thuan-viet, bước 17 (14/12/2026): mảng khai trong hàm. Viết như mảng ngoài hàm (mảng đếm[10],
  mảng x[N]: số_thực) nhưng đặt trong thân hàm hay trong một khối { }. Mỗi lần gọi hàm có mảng riêng, cả khi hàm gọi
  lại chính nó: lần gọi bên trong không ghi đè mảng của lần gọi bên ngoài. Mảng mới toàn 0 (0.0) mỗi lần chạy tới
  dòng khai (khai trong thân vòng thì mỗi vòng một mảng mới). Tên mảng sống trong khối khai nó, như biến; không trùng
  tên mảng ngoài hàm, tham số mảng, hằng. Số phần tử là số viết sẵn hay hằng. Bản này chưa đưa mảng khai trong hàm
  vào hàm khác được (báo lỗi khi dịch); mảng ngoài hàm và tham số mảng vẫn đưa như cũ.
  Bài mẫu: vi-du/mang-trong-ham.vi.cau (đếm chữ số, bình phương gọi đệ quy).
  Trong máy: sau mảng ngoài hàm có vùng mảng trong hàm (ít nhất 1 MiB, nới ra đủ cho mảng lớn hơn, tối đa tới 16 MiB
  cả bộ nhớ). Mỗi lần gọi hàm có mảng khai trong hàm thì lấy một khung trong vùng đó (mọi mảng của hàm có chỗ cố định
  trong khung, biết khi dịch), trả lại ngay trước mỗi lần ra (trả_về, hay chạy hết thân). Ô đầu vùng giữ số byte đang
  dùng. Hết chỗ (thường do gọi lồng nhau quá sâu) thì báo cần bao nhiêu byte, vùng có bao nhiêu, rồi dừng.
  Bài dừng giữa chừng vì lỗi thì khung chưa trả lại; chạy lại bài là bộ nhớ mới. Không dùng lệnh máy mới: chỉ đọc ô,
  lưu ô có sẵn. Bài không khai mảng trong hàm thì byte y như trước (bài thử ghim mã băm mọi bài mẫu).
  1 nghĩa mới: @3:10 báo_hết_chỗ_mảng (hàm có sẵn của máy chủ: số byte cần, số byte vùng có).
  Vì sao chọn từ: theo lối báo_ngoài_mảng, báo_không_có_mảng; "hết chỗ" là lời thường, ai cũng hiểu. Không dùng
  "tràn ngăn xếp" vì "ngăn xếp" ở đây đã chỉ chỗ máy để số đang tính, dùng cho việc khác sẽ thành một từ hai nghĩa.
- Nhánh thuan-viet, bước 18 (18/12/2026): rà soát thuần Việt khi dùng. Lỗi đọc ghi tệp của Node đổi ra lời thường
  (không có tệp, là thư mục, không có quyền...) thay cho "ENOENT: no such file or directory". Tùy chọn lạ hay thiếu
  chữ sau --doc, --ra thì báo kèm cách dùng; cách dùng in đủ các dòng giải thích. Bài trống báo "bài trống". Số viết
  sẵn quá lớn báo số dòng và giới hạn bằng lời (từ -2147483648 đến 2147483647) thay cho "vượt quá i32"; số thực quá
  lớn báo "vượt giới hạn số thực" thay cho "f64". Lỗi lạ của máy chạy (nếu có) có lời tiếng Việt đi trước.
  Thêm phần "Bắt đầu nhanh" và "Chỗ còn chữ tiếng Anh và vì sao" ở đầu tệp này. Bài thử mới chạy 17 bài lỗi thường gặp
  qua chay.js và dò chữ tiếng Anh lọt ra. Không nghĩa mới, byte mọi bài y như bước 17.
  Đối chiếu với bảng mã @_x (WebAssembly 2.0, 437 lệnh): bản này dùng 53 lệnh máy, không lệch số nào. Phần chưa dùng:
  SIMD 236 (chỉ để chạy nhanh), số nguyên 64 bit 51, số thực 32 bit 29, phép bit và phép không dấu của số nguyên 32 bit,
  bộ nhớ khối, bảng, tham chiếu, biến toàn cục (máy dùng bên trong). Lộ trình: chuỗi là giá trị, phép bit, số nguyên 64 bit.
- Nhánh thuan-viet, bước 19 (19/12/2026): chuỗi là giá trị. biến quê = "Cần Thơ", gán lại quê = "Sóc Trăng", tham số
  tên: chuỗi, hàm lờiChào(giờ): chuỗi { ... } (chưa trả về gì thì trả chuỗi rỗng), in(quê), độ_dài(quê) = số chữ (chữ có
  dấu như "ầ" tính là một chữ, "Cần Thơ" có 7 chữ), nếu (...) { "a" } không_thì { "b" } chọn một trong hai chuỗi.
  Bản này chuỗi chưa cộng nối, chưa so sánh, chưa lấy từng chữ, chưa có mảng chuỗi: dùng chuỗi trong phép tính, điều kiện,
  hay đưa chuỗi vào chỗ cần số (và ngược lại) thì báo khi dịch, kèm số dòng. Hàm nhận hay trả chuỗi chỉ gọi được từ trong
  bài: chay.js và trang báo bằng lời thường thay vì in ra một con số vô nghĩa.
  Bài mẫu: vi-du/chuoi.vi.cau (lời chào theo giờ, xếp loại theo điểm). Trang có thêm bài mẫu này.
  Trong máy: chuỗi là số nguyên chỉ chỗ trong bộ nhớ; ở đó có số chữ, số byte (mỗi số 4 byte) rồi byte UTF-8. Chữ chuỗi
  giống nhau dùng chung một chỗ. in(s) gọi ghi_chuỗi(vị trí + 8, số byte); độ_dài(s) đọc ô đầu. Không dùng lệnh máy mới:
  chỉ nạp, đọc ô, cộng, ghi_chuỗi có sẵn. Bài không dùng chuỗi làm giá trị thì byte y như trước (bài thử ghim mã băm).
  1 nghĩa mới: @2:17 chuỗi (chỉ dùng trong câu, ghi sau dấu : như số_thực).
  Vì sao chọn từ: "chuỗi" là từ sách Tin học dùng (kiểu xâu/chuỗi kí tự); chọn "chuỗi" chứ không "xâu" vì trang này đã
  dùng "chuỗi" từ bước 2 (ghi_chuỗi, chuỗi chữ trong in), một từ cho một nghĩa. Biến không ghi kiểu (mang kiểu của giá trị
  đầu) như số thực, nên biến s = "" là biến chuỗi.
- Nhánh thuan-viet, bước 20 (19/12/2026): phép bit số nguyên. và_bit(a, b), hoặc_bit(a, b), hoặc_loại_trừ(a, b),
  dịch_trái(a, k), dịch_phải(a, k): mỗi phép là đúng một lệnh máy, cùng từ ở câu và tầng 3 (như căn_bậc_hai). Làm trên
  số nguyên 32 bit bù hai, y như & | ^ << >> của JavaScript: k lấy phần dư khi chia 32; dịch phải giữ dấu (chia 2^k làm
  tròn xuống). Số thực hay chuỗi đưa vào thì báo khi dịch. Bài mẫu: vi-du/phep-bit.vi.cau (đếm bit 1, tráo hai số bằng
  hoặc_loại_trừ, liệt kê tập con bằng mặt nạ). Trang có thêm bài mẫu này. Bài thử so 2000 cặp số ngẫu nhiên với JavaScript.
  5 nghĩa mới: @113 và_bit, @114 hoặc_bit, @115 hoặc_loại_trừ, @116 dịch_trái, @117 dịch_phải.
  Vì sao chọn từ: sách Tin học gọi là phép AND, OR, XOR, SHL, SHR trên bit; "hoặc loại trừ" là tên tiếng Việt quen của XOR.
  Không dùng "và", "hoặc" trơn vì hai từ đó đã là nối điều kiện (một từ một nghĩa); thêm "_bit" để rõ là làm trên từng bit.
  Chưa làm: dịch phải không dấu (@118), đảo bit (viết hoặc_loại_trừ(x, -1)), đếm bit (@103 @104 @105): để sau.
- Nhánh thuan-viet, bước 21 (19/12/2026): số dài 64 bit, cho bài cần số lớn (giai thừa, tổng lớn, chia lấy dư 10^9+7).
  biến t = số_dài(1) (số_dài(x) đổi số nguyên sang số dài), tham số n: số_dài, hàm f(): số_dài, nhập_dài(), in(t).
  Số viết sẵn ngoài khoảng 32 bit (5000000000) tự là số dài; ngoài khoảng 64 bit thì báo. Phép tính có một vế số dài thì vế
  kia đổi lên số dài; có vế số thực thì ra số thực. + - * / % quay vòng 64 bit, chia bỏ phần lẻ về 0 (y như số nguyên).
  So sánh ra 1/0. nếu dùng như giá trị có nhánh số dài thì ra số dài. Lưu ý: i * i với i số nguyên vẫn tính 32 bit rồi mới
  đổi; muốn tính 64 bit thì viết số_dài(i) * i. chay.js và trang nhận đối số dài, in kết quả dài (tới 19 chữ số).
  Bản này chưa có mảng số dài, chưa đổi số dài về số nguyên 32 bit, chưa dùng hàm toán và phép bit cho số dài: dùng sai chỗ
  thì báo khi dịch, kèm số dòng. Bài mẫu: vi-du/so-dai.vi.cau. Trang có thêm bài mẫu này. Bài thử so 1500 phép tính ngẫu
  nhiên với BigInt của JavaScript. Lời báo tràn số khi chia nay nói cả số nguyên lẫn số dài.
  21 nghĩa mới (bảng từ ở dưới). Tầng 3 có thêm kiểu i64: tham_số_dài, kết_quả_dài, biến_dài, đọc ngược được.
  Vì sao chọn từ: sách Tin học (Pascal) gọi kiểu số nguyên 64 bit là số nguyên dài (int64, longint); "số_dài" ngắn, đọc
  thuận trong câu ("hàm giaiThừa(n): số_dài"). Đuôi _dài cho lệnh tầng 3 theo lối đuôi _thực (cộng_thực, cộng_dài).
  Không dùng "số_lớn" vì "lớn" đã có trong lớn_hơn, lớn_nhất (lớn_hơn_lớn đọc rối).
- Nhánh thuan-viet, bước 22 (19/12/2026): đưa mảng khai trong hàm vào hàm khác. sắpXếp(a) với a là mảng khai trong hàm
  chạy như với mảng khai ngoài hàm: hàm nhận đọc, ghi thẳng vào mảng đó; chuyển tiếp qua tham số mảng được; gọi đệ quy thì
  mỗi lần gọi đưa đúng mảng của lần đó. Đưa nhầm loại mảng vẫn báo khi dịch. Không thêm từ nào.
  Bài mẫu: vi-du/dua-mang-trong-ham.vi.cau (sắp xếp trộn, mảng tạm khai trong hàm ghép). Trang có thêm bài mẫu này.
  Trong máy: chỉ khi bài có đưa mảng khai trong hàm đi, mỗi mảng khai trong hàm có thêm 12 byte mô tả trong khung
  [vị trí, số phần tử, số kiểm], ghi mỗi lần chạy tới dòng khai; mảng được đưa bằng số âm -(chỗ của mô tả). Hàm nhận mảng
  gặp số âm thì đọc mô tả, sau khi kiểm: mô tả nằm trong vùng mảng trong hàm, chỗ chia hết cho 4, số kiểm khớp (số kiểm
  khác nhau cho mảng số nguyên và mảng số thực); sai thì dừng và báo. Số không âm vẫn tra bảng như cũ. Gọi từ ngoài với
  số âm bịa thì dừng và báo. Bài không đưa mảng khai trong hàm đi thì byte y như trước (bài thử ghim mã băm).
  Không dùng lệnh máy mới (dùng và_bit, hoặc_bit, hoặc_loại_trừ có sẵn từ bước 20).
- Nhánh thuan-viet, bước 23 (19/12/2026): chạy song song (SIMD). cộng_mảng(đích, a, b), nhân_mảng(đích, a, b) và
  tổng_mảng(a): trình dịch sinh lệnh 128 bit làm 4 số nguyên (hay 2 số thực) một lần, rồi làm phần dư từng phần tử. Dùng
  được với mảng khai ngoài hàm, trong hàm, tham số mảng. cộng_mảng, nhân_mảng ra y như vòng lặp từng phần tử (số nguyên
  quay vòng 32 bit, số thực đúng chuẩn IEEE từng phép). tổng_mảng số nguyên ra y như cộng lần lượt; tổng_mảng số thực cộng
  theo hai làn (làn 0: phần tử 0, 2, 4...; làn 1: 1, 3, 5...), gộp hai làn rồi cộng phần dư, nên có thể lệch ở chữ số cuối
  so với cộng lần lượt (như mọi máy tính song song). Bài thử so 120 bộ mảng ngẫu nhiên với cách tính đó.
  Không gán đủ 236 lệnh song song của máy: phần lớn là lệnh chi tiết cho dữ liệu nhỏ (8, 16 bit), người viết bài ít cần;
  dùng song song qua vài hàm mảng có sẵn thì người viết chỉ cần nhớ 3 từ. Tầng 3 có 8 lệnh song song (tiền tố 253) và
  nhóm biến 128 bit, đọc ngược được. 13 nghĩa mới (bảng từ ở dưới).
  Bài mẫu: vi-du/song-song.vi.cau (thành tiền và tổng hóa đơn, điểm trung bình). Trang có thêm bài mẫu này.
  Vì sao chọn từ: cộng_mảng, nhân_mảng, tổng_mảng nói đúng việc làm trên cả mảng; tên tầng 3 ghi số làn và loại số
  (cộng_4_nguyên, cộng_2_thực) để đọc là biết làm mấy số một lần; 128 là số bit của lệnh. Không dùng "khối" (đã là block),
  "gói" (dễ lẫn với gói tiếng trong goi/).
  Đối chiếu @_x sau bước này: 80/437 lệnh máy, không lệch.
- Nhánh thuan-viet, bước 24 (19/12/2026): bài chạy thẳng và bài học. Lệnh viết ngoài mọi hàm (ví dụ chỉ một dòng
  in(1 + 1)) được gom theo thứ tự vào một hàm ẩn tên "_" (không thuộc tiếng nào); chay.js không ghi tên hàm thì chạy
  phần đó và không in dòng kết quả; trang chạy thử mở sẵn bài in(1 + 1). Bài chỉ có hàm giữ y byte như cũ.
  Thêm bai-hoc/: 11 bài học cho người mới, mỗi bài có mã mẫu .vi.cau; bài thử kiểm mã trong bài học y như tệp mẫu
  và chữ in ra ghi trong bài y như chạy thật. Thêm README.md (trình bày trên GitHub) và tranh vẽ bằng mã trong anh/.
- Nhánh thuan-viet, bước 25 (20/12/2026): thư viện chuẩn trong thu-vien/, viết bằng chính ngôn ngữ này.
  so-hoc.vi.cau: ướcChungLớnNhất, bộiChungNhỏNhất, làSốNguyênTố, tổngChữSố, đảoSố, giaiThừa, lũyThừaDư.
  mang.vi.cau: lớnNhấtMảng, nhỏNhấtMảng, vịTríLớnNhất, tìm, đếm, trungBình, đảoMảng, sắpXếp, tìmNhịPhân, chépMảng,
  mỗi hàm có bản cho mảng số thực (tên thêm Thực). Hai bản sinh từ một khuôn trong tao-mang.js; bài thử kiểm tệp
  y như đầu ra khuôn và so từng hàm với JavaScript trên dữ liệu ngẫu nhiên. chay.js có --kem tệp (ghép thư viện
  vào sau bài, kèm nhiều tệp được). Hai hàm trùng tên nay báo lỗi kèm dòng đã khai. Bài học 12: dùng thư viện.
- Nhánh thuan-viet, bước 26 (20/12/2026): trang chạy thử dùng được thư viện. Dưới ô soạn có ô Kèm thư viện (số học, mảng);
  bật thì thư viện ghép vào sau bài như --kem, hàm thư viện không hiện trong danh sách chạy, đổi tiếng thì thư viện đổi theo.
  Dùng hàm thư viện mà chưa bật ô thì lời báo nhắc bật. Thư viện nhúng y nguyên tệp trong thu-vien/ (tao-trang.js), có mẫu bài 12.
- Nhánh thuan-viet, bước 27 (21/12/2026): nối và so sánh chuỗi. họ + " " + tên nối chuỗi; a == b, a != b ra 1/0 (giống
  khi cùng từng byte, chữ hoa chữ thường khác nhau); chuỗi_số(n) đổi số nguyên hay số dài ra chuỗi để nối với chữ.
  Nối chuỗi với số, hay dùng - * / < > cho chuỗi thì báo khi dịch, kèm số dòng và cách sửa. in("Tổng: " + chuỗi_số(n))
  ghi y như in("Tổng: ", n). Bài học 9 có thêm phần nối và so sánh (bai-hoc/09-noi-chuoi.vi.cau), trang có mẫu bài này.
  Trong máy: chuỗi mới nằm trong vùng chuỗi (ít nhất 1 MiB, sau mọi vùng khác), cấp chồng dần, không trả lại; hết chỗ thì
  dừng và báo (thường do nối trong vòng lặp quá nhiều lần). Chép byte bằng một lệnh máy (memory.copy, tiền tố 252).
  Bài không nối chuỗi, không dùng chuỗi_số thì byte y như trước (bài thử ghim mã băm). Thử trên Node 18.20.4: đạt hết.
  6 nghĩa mới: @2:22 chuỗi_số, @252.10 chép_vùng, @45 đọc_byte, @58 lưu_byte, @167 đổi_nguyên_dài, @3:14 báo_hết_chỗ_chuỗi.
  Vì sao chọn từ: dùng + và == như số để người mới khỏi nhớ thêm từ; chuỗi_số đọc là "chuỗi của số", cùng lối số_dài(x),
  phần_nguyên(x). Tầng 3: "vùng" là một đoạn bộ nhớ (chép_vùng), "byte" giữ nguyên vì sách Tin học dùng chữ này.
- Nhánh thuan-viet, bước 28 (21/12/2026): phép không dấu. 32 bit của số nguyên xem như số từ 0 đến 4294967295 (không có
  số âm), hay dùng khi làm với bit (mã băm, màu, mặt nạ). dịch_phải_không_dấu(a, k) thêm 0 bên trái (như >>> của
  JavaScript); chia_không_dấu(a, b), dư_không_dấu(a, b) (chia cho 0 thì báo như chia thường); nhỏ_hơn_không_dấu,
  lớn_hơn_không_dấu, nhỏ_hơn_bằng_không_dấu, lớn_hơn_bằng_không_dấu ra 1/0: -1 lớn hơn mọi số khác, nên
  nhỏ_hơn_không_dấu(i, n) kiểm luôn cả i >= 0 và i < n. Mỗi phép đúng một lệnh máy, cùng từ ở câu và tầng 3 (như phép bit).
  Kết quả vẫn là số nguyên 32 bit (từ 2^31 trở lên in ra số âm); muốn in hay tính tiếp không dấu thì viết
  số_dài_không_dấu(x): số_dài_không_dấu(-1) = 4294967295. Bản này chưa có phép không dấu cho số dài: dùng thì báo khi dịch.
  Bài mẫu: vi-du/khong-dau.vi.cau (kiểm khoảng bằng một phép, mã băm trộn bit). Trang có thêm bài mẫu này. Bài thử so
  2000 cặp số ngẫu nhiên với JavaScript. Bài cũ giữ y byte.
  8 nghĩa mới (bảng từ ở dưới); lớn_hơn_bằng_không_dấu (@79) có từ bước 3 ở tầng 3, nay dùng được cả trong câu.
  Vì sao chọn từ: sách Tin học gọi là số nguyên không dấu (unsigned); đuôi _không_dấu theo đúng lớn_hơn_bằng_không_dấu
  đã có, nên một từ một nghĩa. số_dài_không_dấu theo lối số_dài(x); tầng 3 là đổi_dài_không_dấu theo lối đổi_dài.
  Đối chiếu @_x sau bước này: 90/437 lệnh máy; chỉ có @252.10 (chép_vùng, bước 27) là lệnh @_x chưa ghi trong bảng.
- Nhánh thuan-viet (21/12/2026): trò chơi mẫu trong tro-choi/ (của Chillvibes): cờ ca-rô 3x3 (máy khó dùng minimax, không
  thể thua; có mức dễ) và Game of Life lưới 5x6, luật chơi viết bằng tiếng Việt (game.vi.cau), trang game.html chơi không
  cần mạng. Game viết từ bản đầu của ngôn ngữ; trình dịch bây giờ dịch ra đúng từng byte như bản đầu (bài thử ghim mã băm).
  node tro-choi/kiem-tra.js duyệt hết mọi ván để chắc máy khó không thua; node tro-choi/xay.js --kiem kiểm trang còn khớp.
- Nhánh thuan-viet, bước 29 (21/12/2026): mảng số dài. mảng a[n]: số_dài (ngoài hàm hay trong hàm), tham số d[]: số_dài,
  a[i] đọc ghi số nguyên 64 bit, gán số nguyên vào thì tự đổi sang số dài; độ_dài, đưa mảng trong hàm sang hàm khác, đệ quy
  dùng như hai loại mảng kia. cộng_mảng, nhân_mảng, tổng_mảng chạy song song cho số dài (2 số một lần), quay vòng 64 bit.
  Mảng số dài đánh số riêng như mảng số thực (bảng xếp mảng số nguyên, rồi số thực, rồi số dài), đưa nhầm loại thì báo khi
  dịch; gọi từ ngoài với số sai thì báo không có mảng số dài. Bài mẫu: vi-du/mang-dai.vi.cau (Fibonacci thứ 90, giai thừa
  trong mảng, thành tiền). Trang có thêm bài mẫu này. Bài thử so 120 bộ mảng ngẫu nhiên với BigInt. Bài cũ giữ y byte.
  6 nghĩa mới: @41 đọc_ô_dài, @55 lưu_ô_dài, @3:15 báo_không_có_mảng_dài, @253.206 cộng_2_dài, @253.213 nhân_2_dài,
  @253.29 lấy_làn_dài. Tên theo lối đã có (đọc_ô_thực, cộng_2_thực, lấy_làn_thực), đuôi _dài như mọi lệnh số dài.
- Nhánh thuan-viet, bước 30 (21/12/2026): số thực 32 bit, gọn hơn số thực thường (4 byte) nhưng chỉ giữ khoảng 7 chữ số
  đúng; hợp cho mảng rất lớn. biến x = số_thực_32(0.1) (số_thực_32(x) đổi số nguyên, số dài, số thực sang 32 bit, làm tròn
  về số gần nhất), tham số x: số_thực_32, hàm f(): số_thực_32, mảng a[n]: số_thực_32, tham số mảng d[]: số_thực_32.
  + - * / và so sánh y như chuẩn IEEE 32 bit. Phép tính có một vế số thực 32 bit: vế kia là số nguyên, số dài hay số viết sẵn
  thì tính bằng 32 bit (x + 0.5 vẫn là 32 bit); là biến số thực 64 bit thì tính bằng 64 bit. Gán vào chỗ 32 bit thì làm tròn
  về 32 bit. in ghi cách viết ngắn nhất (0.1 chứ không 0.10000000149011612; 1/3 ra 0.33333334). phần_nguyên dùng được.
  nếu dùng như giá trị có nhánh 32 bit thì ra 32 bit. cộng_mảng, nhân_mảng, tổng_mảng chạy song song 4 số một lần.
  chay.js và trang nhận đối số 32 bit (làm tròn như máy), in kết quả 32 bit. Mảng số thực 32 bit đánh số riêng (loại thứ tư).
  Bản này chưa dùng hàm toán cho số thực 32 bit (trừ căn_bậc_hai, tính bằng 64 bit), chưa có nhập_thực_32: dùng thì báo.
  Bài mẫu: vi-du/so-thuc-32.vi.cau (1/3, cộng 0.1 mười lần, 2^24 + 1, điểm trung bình). Trang có thêm bài mẫu này.
  Bài học 7 có thêm một dòng. Bài thử so 2000 cặp số ngẫu nhiên với Math.fround. Bài cũ giữ y byte.
  30 nghĩa mới (bảng từ ở dưới). Vì sao chọn từ: sách Tin học gọi kiểu này là số thực đơn (single); ghi thẳng số bit
  (số_thực_32) cho rõ nghĩa, không thêm chữ "đơn" dễ lẫn. Tầng 3 thêm đuôi _thực_32 theo lối _thực, _dài; lệnh đổi kiểu
  theo lối đổi_<kiểu đích>_<kiểu nguồn> đã có (đổi_thực_dài, đổi_nguyên_dài): đổi_thực_32, đổi_thực_32_dài,
  đổi_thực_32_thực, đổi_thực_thực_32, đổi_nguyên_thực_32.
  Đối chiếu @_x sau bước này: 118/437 lệnh máy; chỉ có @252.10 (chép_vùng) là lệnh @_x chưa ghi trong bảng.
- Nhánh thuan-viet, bước 31 (21/12/2026): số lớn 128 bit và 256 bit, khi số dài 64 bit (19 chữ số) chưa đủ.
  biến a = số_lớn_128(1) (số_lớn_128(x), số_lớn_256(x) đổi số nguyên, số dài, số lớn hẹp hơn sang số lớn), tham số
  x: số_lớn_256, hàm f(): số_lớn_128. Số viết sẵn lấy kiểu nhỏ nhất vừa nó: quá số dài thì là số lớn 128 bit, quá nữa
  là 256 bit, quá 256 bit thì báo. + - * / % và 6 phép so sánh; đổi dấu -x. Một vế số lớn thì vế kia (số nguyên, số dài,
  số lớn hẹp hơn) đổi lên. Mọi phép ra đúng kết quả toán học rồi quay vòng trong 128 (256) bit, như số nguyên thường
  quay vòng trong 32 bit (số nhỏ nhất / -1 ra chính nó); chia bỏ phần lẻ về phía 0, số dư cùng dấu số bị chia; chia
  cho 0 thì dừng và báo. in ghi đủ chữ số. Hàm nhận hay trả số lớn chỉ gọi từ trong bài (chay.js, trang chưa đưa vào được).
  Bản này chưa có mảng số lớn, chưa đổi số lớn về số dài, số nguyên hay số thực, chưa có chuỗi_số, hàm toán, nhập số lớn,
  chưa dùng số lớn trong nếu dạng giá trị: dùng thì báo rõ. Bài mẫu: vi-du/so-lon.vi.cau (50!, Fibonacci 184, tổng chữ số).
  Bài học 10 có thêm mục số lớn. Bài thử so 600 cặp số ngẫu nhiên với BigInt. Bài cũ giữ y byte.
  Trong máy: số lớn là 2 (hay 4) số 64 bit, mảnh thấp trước, bù hai; biến số lớn là 2 (4) biến số dài liền nhau. Phép
  tính làm bằng hàm phụ trình dịch tự thêm, chỉ những hàm bài dùng: _.+128 _.-128 _.*128 _./128 (thương và số dư)
  _.<>128 (so ra -1, 0, 1) _.10.128 (viết chữ số thập phân), và bản 256. Tên có dấu chấm nên không trùng tên người
  viết; dấu phép tính là chung cho mọi tiếng nên tên hàm phụ không thuộc tiếng nào. Hàm phụ ghi kết quả vào một ô
  144 byte trong bộ nhớ rồi trả 0; nơi gọi đọc ngay. Không thêm hàm có sẵn nào của máy chủ: in số lớn chỉ cần ghi_chuỗi.
  13 nghĩa mới: số_lớn_128 @2:25, số_lớn_256 @2:26 và 11 lệnh máy số dài trình dịch cần: bằng_không_dài @80,
  nhỏ_hơn_không_dấu_dài @84, lớn_hơn_không_dấu_dài @86, chia_không_dấu_dài @128, dư_không_dấu_dài @130, và_bit_dài @131,
  hoặc_bit_dài @132, hoặc_loại_trừ_dài @133, dịch_trái_dài @134, dịch_phải_dài @135, dịch_phải_không_dấu_dài @136.
  Vì sao chọn từ: người dùng gọi là "số lớn"; ghi thẳng số bit cho rõ cỡ (theo lối số_thực_32). Lệnh tầng 3 lấy tên
  lệnh số nguyên đã có rồi thêm đuôi _dài (dịch_trái -> dịch_trái_dài), một từ một nghĩa. Câu chưa dùng phép bit,
  phép không dấu cho số dài (chỉ trình dịch dùng ở tầng 3).
- Nhánh thuan-viet, bước 32 (22/12/2026): làm nốt số lớn. Mảng số lớn: mảng a[n]: số_lớn_128 (ngoài hàm hay trong hàm,
  mỗi phần tử 16 byte; 256 bit là 32 byte), tham số mảng d[]: số_lớn_256, độ_dài, đưa mảng trong hàm sang hàm khác; mỗi loại
  đánh số riêng (sai thì báo không có mảng số lớn, máy chủ báo_không_có_mảng_lớn @3:19). Đổi kiểu: số_dài(x) giữ 64 bit thấp,
  số_lớn_128(x) với x 256 bit giữ 128 bit thấp (phải viết rõ; gán ngầm 256 vào chỗ 128 thì báo), như máy quay vòng. Số lớn
  đi với số thực thì đổi sang số thực gần nhất (đúng giữa thì chọn số chẵn, y như Number(BigInt)) rồi tính bằng số thực;
  với số thực 32 bit thì báo. Nhập: nhập_lớn_128(), nhập_lớn_256() (@2:27 @2:28) lấy chung dòng dữ liệu với nhập();
  máy chủ nhập_số_lớn @3:18 ghi từng mảnh vào ô số lớn. Hàm phụ mới _.~128, _.~256 (đổi ra số thực: lấy 64 bit từ bit 1
  cao nhất, gộp phần còn lại vào bit 0, máy đổi ra số thực rồi nhân chia lũy thừa 2, đúng tuyệt đối). Tầng 3 thêm
  đếm_0_đầu_dài @121 (i64.clz), đổi_thực_dài_không_dấu @186 (f64.convert_i64_u). 6 nghĩa mới, vi 197 từ.
  Kiểm chéo ngoài kho: 2000 cặp số 128 bit (+ - * / % <, số_dài) khớp từng dòng với C (gcc, __int128) và Rust (i128);
  bài thử trong kho vẫn chỉ cần Node (so BigInt). 655 bài thử, Node 22 và 18. Bài cũ giữ y byte.
  Chưa: cộng_mảng/tổng_mảng cho mảng số lớn, số lớn với số thực 32 bit, gọi hàm số lớn từ chay.js.
- Nhánh thuan-viet, bước 33 (22/12/2026): chuỗi_số(x) đổi số lớn ra chuỗi (nối, so sánh, độ_dài được); hàm toán nhận số lớn:
  giá_trị_tuyệt_đối, nhỏ_nhất, lớn_nhất (có số thực thì tính bằng số thực), lũy_thừa(x, n) (n là số nguyên 32 bit, quay
  vòng như phép nhân; số mũ âm như số nguyên: 1 và -1 giữ, số khác ra 0, cơ số 0 thì báo chia cho 0), làm_tròn* giữ
  nguyên, căn_bậc_hai qua số thực gần nhất. Phép bit, phần_nguyên chưa nhận số lớn. Hàm phụ mới _.=10.128 (viết chữ số,
  trả vị trí chữ số đầu). Không thêm từ mới. Ngoài kho: 2000 bộ (chuỗi_số, giá_trị_tuyệt_đối, nhỏ_nhất, lớn_nhất,
  lũy_thừa) khớp Rust i128. 659 bài thử, Node 22 và 18. Bài cũ giữ y byte.
- Nhánh thuan-viet, bước 34 (22/12/2026): ba thư viện mới trong thu-vien/, viết bằng chính ngôn ngữ, không thêm từ mới.
  toan-ly.vi.cau (sinh bởi tao-toan-ly.js): sin, cos, tan, arcsin, arccos, arctan, arctan2, eMũ, ln, lg, log2, logCơSố,
  lũyThừaThực, cănBậcBa, lũyThừaHai, độSangRadian, radianSangĐộ, hằng SỐ_PI, SỐ_E. Cách tính theo fdlibm: rút gọn đối số
  (pi/2 chia ba khúc 33 bit) rồi tính đa thức; hệ số viết một lần trong tao-toan-ly.js. vecto.vi.cau: vectơ là mảng số thực
  2 hay 3 phần tử (cộng, trừ, nhân vô hướng, tích vô hướng, tích có hướng, độ dài, khoảng cách, chuẩn hóa, góc, in).
  vat-ly.vi.cau: hằng GIA_TỐC_RƠI, TỐC_ĐỘ_ÁNH_SÁNG, HẰNG_SỐ_HẤP_DẪN và công thức cơ bản (động năng, rơi tự do, ném xiên,
  con lắc, định luật Ôm...). Tham số thư viện đặt tên dài (vectơA, khốiLượng, góc) vì tên biến không được trùng tên mảng.
  Ngoài kho: 39 nghìn giá trị so với thư viện C (glibc) lệch tối đa 1 ulp (sin, cos, ln, lg, log2, arctan, arccos,
  arctan2, eMũ), 2 ulp (tan, arcsin), 3 ulp (cănBậcBa), lũyThừaThực tới khoảng 3e-14 tương đối khi kết quả rất lớn hay rất
  nhỏ. sin, cos, tan chính xác khi |x| không quá khoảng 1,6 triệu. Bài học 13, trang có ô Kèm thư viện toán lý, vectơ,
  vật lý và mẫu bài 13. 667 bài thử, Node 22 và 18. Cài 10 lỗi vào khuôn, bài thử bắt 9 (cái lọt là đổi ngưỡng tương đương).
- Nhánh thuan-viet, bước 35 (22/12/2026): thêm thư viện, không thêm từ mới. cau-truc.vi.cau (sinh bởi tao-cau-truc.js, bản số
  nguyên và bản Thực): ngăn xếp, hàng đợi vòng tròn, đống (lấy ra số nhỏ nhất), dựng trên mảng khai sẵn, ô đầu mảng giữ số đếm;
  rỗng mà lấy ra thì báo chỉ số -1, đầy mà thêm thì báo ngoài mảng. ma-tran.vi.cau: nhân, chuyển vị, vết, ma trận đơn vị,
  định thức, nghịch đảo, giải hệ (khử Gau-xơ chọn phần tử trội, tới 32 x 32, không đổi ma trận đưa vào), in. so-hoc.vi.cau thêm
  tổHợp (rút gọn trước khi nhân, đúng tới n = 66), chỉnhHợp, sốFibonacci, làSốChínhPhương, tổngƯớc, làSốHoànHảo,
  nghịchĐảoModulo, phânTíchThừaSố, sàngNguyênTố, đổiCơSố. Ngoài kho: định thức, nghiệm, ma trận nghịch đảo của 300 ma trận
  ngẫu nhiên y từng bit với cùng cách tính viết bằng C. Trang có ô kèm cấu trúc dữ liệu, ma trận.
- Nhánh thuan-viet, bước 36 (22/12/2026): thêm thư viện, không thêm từ mới. thong-ke.vi.cau: trung bình, phương sai (tổng thể,
  mẫu), độ lệch chuẩn, trung vị (không đổi mảng, tới 4096 số), hiệp phương sai, hệ số tương quan, hồi quy tuyến tính; tính hai
  lượt cho đỡ sai số. hinh-hoc.vi.cau (cần toan-ly): diện tích tam giác theo tọa độ và theo ba cạnh, góc, điểm trong tam giác,
  giao điểm, hai đoạn cắt nhau, khoảng cách tới đường thẳng, diện tích và chu vi đa giác, hình tròn, cầu, trụ, nón.
  do-thi.vi.cau: ma trận kề, tìm theo chiều rộng, thành phần liên thông, Đai-xtra (có đỉnh liền trước), khoảng cách mọi cặp,
  sắp xếp tô-pô; tới 1024 đỉnh. Ngoài kho: 200 bộ thống kê so với mô-đun statistics của Python lệch tương đối dưới 1e-13;
  khoảng cách mọi cặp của 100 đồ thị ngẫu nhiên y như bản C. Công cụ đối chiếu @_x (thuan-viet-tool/doi-chieu.js, ngoài kho)
  nay so cả byte mã hóa và đọc đúng lệnh hai byte @252.x: lệch 0, 132/437 lệnh.
- Nhánh thuan-viet, bước 37 (22/12/2026): lấy từng chữ, cắt, tìm trong chuỗi. mã_chữ(s, i) @2:29 cho mã Unicode của chữ thứ i;
  chữ_từ_mã(m) @2:30 cho chuỗi một chữ; cắt_chuỗi(s, đầu, cuối) @2:31 cho các chữ từ đầu tới trước cuối; tìm_chuỗi(s, t) hay
  tìm_chuỗi(s, t, từ) @2:32 cho vị trí đầu tiên t xuất hiện (không có thì -1). Vị trí tính theo chữ (chữ có dấu là một chữ),
  từ 0. Vị trí ngoài chuỗi thì máy chủ báo_ngoài_chuỗi @3:20 (vị trí, cận trên, số chữ) rồi dừng; mã sai (âm, quá 1114111,
  nửa cặp UTF-16) thì báo_mã_chữ_sai @3:21. Hàm phụ trình dịch tự thêm, chỉ hàm bài dùng: _.chữ _.mã _.cắt _.tìm. Chuỗi
  toàn chữ một byte thì lấy chữ thứ i ngay, có chữ nhiều byte thì đếm từ đầu mỗi lần gọi. Không thêm lệnh máy mới (dùng
  đọc_byte, lưu_byte, phép bit, chép_vùng đã có), nên đối chiếu @_x vẫn lệch 0, 132/437. Vì sao chọn từ: "mã chữ" là cách gọi
  quen (bảng mã), "cắt chuỗi", "tìm" là việc người dùng làm; đuôi _chuỗi cho khỏi trùng tìm() của thư viện mảng.
  Thư viện mới thu-vien/chuoi.vi.cau: chữ thứ, chứa, bắt đầu, kết thúc, tìm cuối, đếm, thay thế, lặp, đảo, cắt gọn, viết hoa,
  viết thường (chữ Latin và tiếng Việt có dấu), so sánh, đổi ra số, đệm, đếm từ, lấy từ; hàm đổi từng chữ chia đôi chuỗi để
  vùng chuỗi chỉ tốn cỡ n log n byte. Bài học 9 thêm mục lấy từng chữ. 6 nghĩa mới, vi 203 từ. Bài cũ giữ y byte.
- Nhánh thuan-viet (22/12/2026): giấy phép đổi sang Apache 2.0 (bản quyền Lê Nguyễn Tuệ Nhi), thêm NOTICE. Công cụ
  cong-cu/kiem-cheo-13-tieng.js kiểm chéo với kho 13 tiếng (neutral-language, chỉ đọc): 30/30 nghĩa lõi, 27 lệnh máy cùng
  byte, 13 gói cùng từ, 16 bài mẫu hai trình dịch ra cùng byte. Lần chạy đầu tìm ra gói hi đặt "khi" là जबतक, còn kho 13
  tiếng đã sửa thành जब_तक (11/12/2026); gói hi và bài mẫu hi bên này sửa theo. Byte không đổi.
- Nhánh thuan-viet, bước 38 (22/12/2026): kiểu cấu trúc. cấu_trúc Điểm { x: số_thực, y: số_thực } (@2:33) khai ở ngoài hàm;
  Điểm(3.0, 4.0) tạo mới (đủ trường, theo thứ tự khai; số nguyên vào trường số thực thì đổi), p.x đọc, p.x = ... gán, lồng
  nhau a.b.c; tham số và kết quả của hàm ghi tên cấu trúc sau dấu ":". Trường: số nguyên, số thực, số dài, chuỗi, cấu trúc
  khai trước. Trong máy cấu trúc là chỗ trong vùng chuỗi; gán và đưa vào hàm là đưa chỗ. Hàm trả cấu trúc chạy tới cuối mà
  chưa trả về thì máy chủ báo_chưa_trả_về @3:22. Không thêm lệnh máy mới (đọc_ô, lưu_ô các cỡ đã có); @_x lệch 0. Vì sao
  chọn từ: sách tin học Việt Nam gọi struct của C là "kiểu cấu trúc". 2 nghĩa mới, vi 205 từ. Bài học 14. Bài cũ giữ y byte.
- Nhánh thuan-viet, bước 39 (22/12/2026): danh sách (mảng tự nới). danh_sách(kiểu) @2:34 tạo rỗng (kiểu: không ghi là số
  nguyên, số_thực, số_dài, chuỗi, tên cấu trúc, danh_sách(...)); thêm_vào(ds, x) @2:35; lấy_cuối(ds) @2:36; ds[i], ds[i] = x,
  độ_dài(ds); hậu tố lồng nhau (ds[i].x = ..., lưới[i][j] = ...). Có mảng chuỗi, mảng cấu trúc, và cây (cấu trúc chứa
  danh_sách(chính nó)). Phần đầu 12 byte trong vùng chuỗi, khối dữ liệu nới gấp đôi bằng hàm phụ _.nới _.ô _.bỏ; bài có
  danh sách thì vùng chuỗi lấy tới 16 MiB. Máy chủ báo_danh_sách_rỗng @3:23, báo_ngoài_danh_sách @3:24. Không thêm lệnh
  máy mới; @_x lệch 0. Vì sao chọn từ: "danh sách" là cách gọi list quen thuộc; "thêm vào", "lấy cuối" nói đúng việc làm
  (không chọn "đẩy", "rút" vì khó đoán nghĩa). 5 nghĩa mới, vi 210 từ. Bài học 15. Bài cũ giữ y byte.
- Nhánh thuan-viet, bước 40 (22/12/2026): hàm làm giá trị. Kiểu hàm(kiểu, ...): kiểu (trong ngoặc số nguyên ghi số_nguyên
  @2:37, cũng dùng được trong danh_sách(số_nguyên)); tên hàm không kèm ngoặc là giá trị; gọi f(x), p.f(x), ds[i](x); cất
  trong biến, trường, danh sách; nếu dùng như giá trị. Tầng 3 thêm bảng_hàm @0:15 (hàm vào bảng 0 từ ô 0; bảng rỗng được) và
  gọi_gián_tiếp @17 (lệnh máy đầu tiên thêm từ bước 31: call_indirect 0x11) với chữ ký viết liền "127,124:124"; trình ghép
  dùng kiểu hàm đầu tiên trùng chữ ký, không có thì thêm; byte có đoạn bảng (4) và đoạn phần tử (9); đọc ngược ra đúng chữ,
  ghép lại ra đúng byte. Đối chiếu @_x: 133/437 lệnh, lệch 0 (@17 khớp byte 0x11 và có toán hạng như @_x). Vì sao chọn từ:
  "gọi gián tiếp" là tên sách dạy hợp ngữ dùng; "bảng hàm" nói đúng thứ nó là. 3 nghĩa mới, vi 213 từ. Bài học 16.
  Thêm thu-vien/README.md: mục lục mọi thư viện (tệp, cần kèm gì, ví dụ chạy thật, mọi hàm và lời giải thích), sinh bởi
  thu-vien/tao-muc-luc.js. Đổi tên tham số ngắn của mang.vi.cau, so-hoc.vi.cau (d, a, b, n, x...) sang tên dài vì tham số
  không được trùng tên mảng của bài: trước đây khai mảng a rồi gọi ướcChungLớnNhất sẽ báo lỗi. README có lệnh chạy cho
  Termux và Windows.
- Nhánh thuan-viet, bước 41 (22/12/2026): suy kiểu cho hàm. Biến vốn mang kiểu của giá trị đầu; nay tham số không ghi kiểu
  mang kiểu của đối đưa vào ở các chỗ gọi thẳng, hàm không ghi kiểu sau ")" mang kiểu của giá trị sau trả_về (số thực,
  chuỗi, số dài, số lớn, cấu trúc, danh sách, hàm). Số nguyên lẫn số thực ra số thực, lẫn số dài ra số dài, lẫn kiểu khác thì
  báo, chỉ rõ hai dòng. Hàm chưa gọi thẳng lần nào thì tham số là số nguyên như cũ. Ghi rõ ": số_nguyên" nay được ở mọi chỗ
  ghi kiểu. Cách làm: đoán mọi chỗ là số nguyên, sinh thử, ghi kiểu thấy được, đoán lại tới khi khớp; bài chỉ dùng số nguyên
  hay ghi đủ kiểu khớp ngay lượt đầu nên byte y như trước (54 bài mẫu, thư viện, trò chơi và 36 nghìn bài đúng của dữ liệu
  train đều y byte; 118 bài cố ý sai trong dữ liệu đó nay báo ở dòng sau vì tham số tự nhận đúng kiểu). Không thêm từ, không thêm lệnh máy; @_x 133/437, lệch 0. Bài học 17.
- Nhánh thuan-viet, bước 42 (22/12/2026): đủ 236 lệnh song song (SIMD, 128 bit) ở tầng 3. Bước 23 chỉ gán 14 lệnh; nay
  tác giả chọn làm đủ. 222 từ mới sinh bằng cong-cu/tao-simd.js theo một quy tắc, không chọn tay từng từ:
    <việc>[_không_dấu]_<số làn>_<kiểu làn>     cộng_bão_hòa_không_dấu_16_nguyên_8 (i8x16.add_sat_u)
    kiểu làn: nguyên_8, nguyên_16, nguyên (32 bit), dài (64 bit), thực_32, thực; 128 = cả 128 bit (và_bit_128, nạp_128)
    lấy/thay một làn không ghi số làn: lấy_làn_không_dấu_nguyên_8, thay_làn_thực (giữ cách đặt của 4 từ có từ bước 23)
    đổi kiểu: đổi[_không_dấu]_<số làn>_<kiểu đích>_<kiểu nguồn>: đổi_4_nguyên_thực_32 (i32x4.trunc_sat_f32x4_s)
  Việc dùng lại từ đã có ở số thường (cộng, trừ, nhỏ_hơn, dịch_phải, làm_tròn_lên, căn_bậc_hai...); việc chỉ song song có:
  trải (một số ra mọi làn), trộn (16 chỉ số viết sẵn), tráo (chỉ số lúc chạy), thu_hẹp, mở_rộng_nửa_thấp/cao, nhân_rộng_nửa_
  thấp/cao, cộng_cặp, tích_vô_hướng, nhân_q15, cộng_bão_hòa, trừ_bão_hòa, trung_bình, đếm_bit_1, đều_khác_không, lấy_bit_dấu,
  chọn_nhỏ_hơn/chọn_lớn_hơn (pmin/pmax: so một lần, khác nhỏ_nhất ở NaN và -0), làm_tròn_chẵn (nearest), lấy_phần_nguyên
  (trunc), đọc_mở_rộng, đọc_trải, đọc_làn_đầu (các làn khác là 0), đọc_vào_làn, lưu_làn, và_bit_đảo (a và không b), chọn_bit.
  Toán hạng: đọc/lưu ô viết độ lệch (canh lề tự nhiên như mọi lệnh đọc ô); đọc/lưu một làn viết độ lệch rồi làn; nạp_128
  viết 16 số -128..255 (byte thấp trước); trộn_16_nguyên_8 viết 16 chỉ số 0..31. Đọc ngược ra lại đúng chữ.
  Kiểm: mỗi lệnh ghép trong một hàm đúng kiểu ra mô-đun hợp lệ (Node kiểm), đọc ngược qua 13 gói và @ ra đúng byte; bảng
  trong script so với bảng @_x (tên đặc tả, toán hạng, canh lề, số làn, kiểu vào/ra) lệch 0; @_x 355/437 (SIMD 236/236).
  Bài mẫu vi-du/song-song-day-du.vi.lenh (6 hàm, kết quả tính tay). Bài cũ y byte. cộng_mảng, nhân_mảng, tổng_mảng giữ nguyên.
- Nhánh thuan-viet, bước 43 (22/12/2026): đóng gói. node chay.js bai.vi.cau --dong-goi bai.wasm ra một tệp .wasm chạy thẳng
  bằng máy chạy WASI (wasmtime bai.wasm, wasmer, Node...), không cần kho này. Tệp chỉ nhập ba việc của WASI (fd_write ghi ra,
  fd_read đọc vào, proc_exit dừng) và chỉ xuất _start, memory. Hàm có sẵn (in, ghi chuỗi, ghi số, số dài, nhập số nguyên, nhập
  số dài, mọi lời báo lỗi) viết lại bằng lệnh tầng 3 tiếng Việt trong dong-goi.js, ghép cùng bài; vùng riêng đặt sau bộ nhớ của
  bài (bài không có lệnh lấy cỡ bộ nhớ nên không chạm tới). Chạy phần viết thẳng ngoài hàm; lỗi ghi "Lỗi: khi chạy: <lời>" ra
  luồng lỗi như chay.js, thoát mã 1. Dữ liệu nhập đọc từng khúc khi cần, như chay.js.
  Chưa làm (báo rõ khi gặp): in và nhập số thực, số thực 32 bit, nhập số lớn (in số thực đúng từng chữ số như chay.js cần
  một bộ đổi số thực ra chữ ngắn nhất, để sau). Khác chay.js: khoảng trắng giữa các số chỉ nhận loại ASCII (dấu cách, tab,
  xuống dòng); lỗi do máy bẫy (chia cho 0, tràn, đệ quy quá sâu) thì máy chạy WASI tự báo bằng lời của nó.
  Kiểm: so với chạy bằng ghep.js (chữ ra màn hình, lời lỗi, mã thoát) trên 29 369 bài của dữ liệu train: khớp hết, 0 khác;
  8 155 bài có số thực chưa đóng gói. Bài thử: mọi lời báo lỗi ở số âm, 0, hai đầu giới hạn; nhập ở các ca biên; dữ liệu nhập
  dài hơn đệm 64 KiB. Chạy được trên Node 18, 22 (node:wasi) và wasmtime 51. Bài cũ y byte (ghép thường không đổi).


Bốn tầng
--------
Tầng 1  câu       hàm fib(n) { biến a = 0 ... trả_về a }        (cau.js)
Tầng 3  lệnh chữ  hàm fib 1 / biến 4 / nạp 0 / gán 1 / ...        (ghep.js)
Tầng 4  byte      00 61 73 6D ...  (mã máy WebAssembly, chạy ở Node hay trình duyệt)
        Đây là mã máy của máy ảo WebAssembly. Lúc chạy, Node / trình duyệt dịch tiếp nó ra mã
        của CPU thật (x86, ARM), nên cùng một dãy byte chạy được trên mọi máy.
Từ khóa ở cả tầng 1 và 3 đều lấy từ gói, nên cùng một câu viết bằng tiếng nào cũng ra cùng byte.
Tên hàm, tên biến là của người viết, không thuộc gói nào.


Câu (tầng 1)
------------
  hàm giaiThừa(n) {
    biến kq = 1
    khi (n > 1) { kq = kq * n; n = n - 1 }
    trả_về kq
  }
  hàm lớnNhất(x, y) { trả_về nếu (x > y) { x } không_thì { y } }

  - biến x = ...      khai báo biến; kiểu theo giá trị đầu: số nguyên 32 bit, hay số thực nếu giá trị
                      là số thực (biến x = 0.0); biến sống trong khối { } chứa nó,
                      nên hai nhánh nếu / không_thì dùng chung một tên được
  - x = ...           gán lại (gán được cả tham số)
  - nếu (...) { } không_thì { }        không_thì nếu ... cũng được
  - nếu (...) { a } không_thì { b }    dùng như một giá trị; một nhánh số thực thì ra số thực
  - khi (...) { }     vòng lặp
  - cho i = 1 đến n { }   vòng đếm: i từ 1 tới n, mỗi lần thêm 1, tính cả n; i chỉ đọc, chỉ sống trong
                      thân vòng; số cuối tính một lần. Bài mẫu: vi-du/vong-dem.vi.cau
  - thoát             ra khỏi vòng lặp gần nhất (khi hay cho): nếu (a[i] == x) { thoát }
  - trả_về ...        hàm chưa trả gì thì trả 0
  - phép tính: + - * / %   so sánh: == != < > <= >= (ra 1 hoặc 0)
  - và, hoặc, không   nối và đảo điều kiện (ra 1 hoặc 0): i < n và a[i] != x, a hoặc b, không xong.
                      Vế sau chỉ tính khi cần. Thứ tự: so sánh, không, và, hoặc. Chỉ nhận số nguyên.
                      Bài mẫu: vi-du/logic.vi.cau
  - căn_bậc_hai(x)  giá_trị_tuyệt_đối(x)  nhỏ_nhất(a, b, ...)  lớn_nhất(a, b, ...)
                      hàm toán có sẵn. căn_bậc_hai luôn ra số thực (số âm ra nan); ba hàm kia toàn số
                      nguyên thì ra số nguyên, có số thực thì ra số thực. Bài mẫu: vi-du/ham-toan.vi.cau
  - làm_tròn(x)  làm_tròn_lên(x)  làm_tròn_xuống(x)
                      làm tròn kiểu sách (2.5 -> 3.0, -2.5 -> -3.0), lên, xuống số nguyên gần nhất; số thực
                      ra số thực, số nguyên giữ nguyên. Cần số nguyên: phần_nguyên(làm_tròn(x)).
                      Bài mẫu: vi-du/lam-tron.vi.cau
  - mảng a[10] trong hàm   mảng khai trong thân hàm: mỗi lần gọi một mảng riêng (cả khi gọi đệ quy), mới toàn 0
                      mỗi lần chạy tới dòng khai; tên sống trong khối khai nó. Đưa vào hàm khác được (từ bước 22).
                      Bài mẫu: vi-du/mang-trong-ham.vi.cau
  - hằng N = 10       đặt tên cho một số không đổi (khai ở ngoài hàm, mọi hàm dùng chung; không gán lại được);
                      dùng ở mọi chỗ viết số, cả mảng a[N]. Bài mẫu: vi-du/hang.vi.cau
  - biến s = "Cần Thơ"   hàm f(tên: chuỗi): chuỗi { ... }
                      chuỗi là giá trị: cất vào biến, gán lại, đưa vào hàm, trả về, in(s), độ_dài(s) = số chữ
                      (chữ có dấu tính là một chữ). Chưa cộng nối, so sánh, lấy từng chữ, mảng chuỗi.
                      Hàm nhận hay trả chuỗi chỉ gọi từ trong bài. Bài mẫu: vi-du/chuoi.vi.cau
  - và_bit(a, b)  hoặc_bit(a, b)  hoặc_loại_trừ(a, b)  dịch_trái(a, k)  dịch_phải(a, k)
                      phép bit trên số nguyên 32 bit; dịch phải giữ dấu (dịch_phải(-7, 1) = -4); k lấy phần dư
                      khi chia 32. Chỉ nhận số nguyên. Bài mẫu: vi-du/phep-bit.vi.cau
  - biến t = số_dài(1)   hàm f(n: số_dài): số_dài { ... }   biến n = nhập_dài()
                      số dài: số nguyên 64 bit (tới 9223372036854775807). Một vế số dài thì vế kia đổi lên số dài;
                      số viết sẵn quá 2147483647 tự là số dài. i * i với i là số nguyên vẫn tính bằng 32 bit (tràn
                      thì quay vòng): viết số_dài(i) * i. Chưa có mảng số dài, chưa dùng hàm toán, phép bit, phần_nguyên.
                      Bài mẫu: vi-du/so-dai.vi.cau
  - biến a = số_lớn_128(1)   hàm f(x: số_lớn_256): số_lớn_256 { ... }
                      số lớn: số nguyên 128 bit (khoảng 39 chữ số) hay 256 bit (khoảng 77 chữ số). + - * / % và so sánh;
                      tràn thì quay vòng, chia cho 0 thì báo. Số viết sẵn quá số dài tự là số lớn. Chưa có mảng số lớn,
                      mảng a[n]: số_lớn_128, nhập_lớn_128(); số_dài(x) giữ 64 bit thấp. Bài mẫu: vi-du/so-lon.vi.cau
  - cộng_mảng(đích, a, b)  nhân_mảng(đích, a, b)  tổng_mảng(a)
                      chạy song song: 4 số nguyên hay 2 số thực một lần (lệnh 128 bit của máy), phần dư từng phần tử.
                      Ba mảng cùng loại, cùng số phần tử (khác thì dừng và báo); đích trùng a hay b cũng được.
                      Đo trên Node 22, mảng 500000 phần tử: tổng_mảng số nguyên nhanh gấp khoảng 4 lần vòng lặp viết tay,
                      tổng số thực gấp khoảng 2 lần, cộng_mảng gấp khoảng 1,4 lần. Bài mẫu: vi-du/song-song.vi.cau
  - lũy_thừa(a, n)    a mũ n, n là số nguyên (âm được). Cơ số nguyên ra số nguyên (tràn thì quay vòng),
                      cơ số thực ra số thực. Bài mẫu: vi-du/luy-thua.vi.cau
  - số 32 bit có dấu, tràn thì quay vòng; / bỏ phần lẻ về phía 0 (-7 / 2 = -3);
    chia cho 0, hay -2147483648 / -1, thì dừng và báo lỗi
  - số thực: 3.5, 0.25 (dấu chấm, đủ chữ số hai bên). Một vế số thực thì phép tính ra số thực
                      (7 / 2 = 3, 7.0 / 2 = 3.5); 1.0 / 0.0 = inf, 0.0 / 0.0 = nan theo IEEE 754
  - phần_nguyên(x)    số nguyên lớn nhất không vượt quá x (phần_nguyên(-2.5) = -3); số thực chỉ đổi
                      sang số nguyên bằng cách này. Chỉ số mảng, điều kiện, nhập() bản này chỉ là số
                      nguyên (nhập số thực thì dùng nhập_thực(); mảng số thực khai : số_thực).
                      Bài mẫu: vi-du/so-thuc.vi.cau
  - hàm f(x: số_thực, n): số_thực    tham số x là số thực, n là số nguyên, hàm trả về số thực. Không ghi
                      ": số_thực" thì là số nguyên. Số nguyên đưa vào chỗ số thực thì tự đổi (f(1, 2));
                      số thực vào chỗ số nguyên thì báo lỗi. Bài mẫu: vi-du/ham-so-thuc.vi.cau
  - gọi hàm: tên(đối, ...), gọi được hàm khai báo sau, gọi lại chính nó; đứng một mình làm một lệnh
                      được (sắpXếp(a)), khi đó số hàm trả về bị bỏ
  - hàm f(dãy[])      tham số mảng: hàm nhận cả một mảng, dài bao nhiêu cũng được; gọi f(a) với a là
                      mảng hay tham số mảng. Hàm đọc ghi thẳng mảng được đưa (không chép), dãy[i] ngoài
                      khoảng thì báo lỗi. Gọi từ ngoài (chay.js, trang) thì đưa số thứ tự mảng, 0 là
                      mảng khai đầu tiên. Bài mẫu: vi-du/truyen-mang.vi.cau
  - độ_dài(a)         số phần tử của mảng a (a là mảng hay tham số mảng): biến n = độ_dài(dãy)
  - in(...)           in ra màn hình một dòng: in(x), in("chữ"), in("Có ", n, " quả"); các phần
                      nối liền, không tự chèn dấu cách, xuống dòng ở cuối. Chỉ là lệnh, không cho
                      ra giá trị (viết x = in(1) là báo lỗi). Bài mẫu: vi-du/in-ra.vi.cau, chao.vi.cau
  - mảng a[10]        khai mảng 10 số nguyên (ban đầu toàn 0) ở ngoài hàm, mọi hàm dùng chung; số phần
                      tử viết sẵn hay là một hằng (mảng a[N]). a[i] đọc, a[i] = x ghi; chỉ số từ 0 đến 9, ngoài khoảng đó bài
                      dừng và báo lỗi. Gán a[i] = x: tính i trước, x sau. Mảng giữ giá trị giữa các lần
                      gọi hàm trong cùng một lần chạy. Bài mẫu: vi-du/mang.vi.cau
  - mảng u[3]: số_thực   mảng 3 số thực (ban đầu toàn 0.0); u[0] = 3 ghi 3.0. Tham số nhận nó viết
                      d[]: số_thực. Gọi từ ngoài thì mảng số thực đánh số riêng, 0 là mảng số thực khai
                      đầu tiên. Bài mẫu: vi-du/vecto.vi.cau
  - nhập()            lấy số nguyên kế tiếp trong dữ liệu nhập (biến n = nhập()); không nhận đối, viết
                      nhập() đứng một mình là báo lỗi (số lấy ra phải cất vào đâu đó). Hết số hay gặp
                      chữ không phải số nguyên thì bài dừng và báo lỗi. Bài mẫu: vi-du/nhap.vi.cau
  - nhập_thực()       lấy số kế tiếp là số thực (biến x = nhập_thực()): 7.5, -0.25, 1e+21, inf, nan;
                      số nguyên như 8 ra 8.0. Viết 7,5 thì báo cách sửa. Lấy chung một dòng dữ liệu
                      với nhập(), theo thứ tự gọi. Bài mẫu: vi-du/nhap-so-thuc.vi.cau
  - "..."             chuỗi chữ, bản này chỉ dùng trong in(...); trên một dòng; dấu thoát:
                      \" \\ \n (xuống dòng) \t (tab). Tầng 3 có thêm \u{1F600} và \x{ff}
  - ; giữa các lệnh là tùy chọn; // là chú thích


Bảng từ của các gói
-------------------
Mỗi mục trong gói là [loại, mã, số toán hạng].  loại 0 = chỉ thị, 1 = lệnh máy, 2 = từ chỉ dùng trong câu,
3 = hàm có sẵn của máy chủ (máy chạy bài cung cấp, ví dụ in ra màn hình).
Tên thật của mỗi nghĩa là số lệnh (cột giữa). Cột trái là tên trong gói vi, cột phải là tên trong
tài liệu WebAssembly, chỉ để tra. Gói vi có đủ 178 từ; 12 gói còn lại có 30 từ (chưa có tên cho 148 từ mới của nhánh này: in, dữ_liệu,
ghi_chuỗi, ghi_số, mảng, đọc_ô, lưu_ô, lớn_hơn_bằng_không_dấu, dừng, bộ_nhớ, báo_ngoài_mảng, nhập,
18 từ số thực, độ_dài, báo_không_có_mảng, tham_số_thực, kết_quả_thực, số_thực, nhập_thực, và, hoặc, không, căn_bậc_hai, giá_trị_tuyệt_đối, nhỏ_nhất, lớn_nhất và ba lệnh _thực của chúng, đọc_ô_thực, lưu_ô_thực,
báo_không_có_mảng_thực, cho, đến, làm_tròn, làm_tròn_lên, chép_dấu, nếu_thực, lũy_thừa, hằng, báo_hết_chỗ_mảng, chuỗi, và_bit, hoặc_bit, hoặc_loại_trừ, dịch_trái, dịch_phải, 21 từ số dài, 13 từ chạy song song, 6 từ nối chuỗi, 8 từ không dấu, 6 từ mảng số dài và 30 từ số thực 32 bit).
Gói chưa có tên cho nghĩa nào thì hiện tên trung lập (@3:5, @2:3) và viết bằng tên đó cũng được:
bài tiếng Anh viết @2:3(x) cho phần_nguyên(x), ra cùng byte với bản vi.

hàm                         @0:1                        khai báo hàm (tên, số tham số)
biến                        @0:2                        số biến cục bộ
lấy                         @32                         local.get
gán                         @33                         local.set
gán_giữ                     @34                         local.tee
nạp                         @65                         i32.const
cộng trừ nhân chia dư       @106 @107 @108 @109 @111    i32.add sub mul div_s rem_s
lớn_hơn nhỏ_hơn bằng khác   @74 @72 @70 @71             i32.gt_s lt_s eq ne
lớn_hơn_bằng nhỏ_hơn_bằng   @78 @76                     i32.ge_s le_s
bằng_không                  @69                         i32.eqz
nếu                         @4.127                      if, có giá trị
nếu_làm                     @4.64                       if, không có giá trị
nếu_thực                    @4.124                      if, có giá trị số thực (f64)
không_thì                   @5                          else
khối                        @2.64                       block
lặp                         @3.64                       loop
thoát thoát_nếu             @12 @13                     br br_if (trong câu, thoát không kèm số: ra khỏi vòng gần nhất)
trả_về                      @15                         return
gọi                         @16                         call (gọi hàm theo tên)
bỏ                          @26                         drop
đọc_ô  lưu_ô                @40 @54                     i32.load i32.store (canh 4 byte; số kèm = độ lệch)
lớn_hơn_bằng_không_dấu      @79                         i32.ge_u
dừng                        @0                          unreachable
hết                         @11                         end
khi                         @2:1                        vòng lặp, chỉ dùng trong câu
mảng                        @2:2                        khai báo mảng, chỉ dùng trong câu
dữ_liệu                     @0:3                        đoạn byte đặt sẵn trong bộ nhớ (data segment)
bộ_nhớ                      @0:4                        cỡ bộ nhớ, số trang 64 KiB (0..256); không ghi thì vừa đủ
                                                        (bộ nhớ xuất ra dưới tên "@")
in                          @3:1                        in một số nguyên rồi xuống dòng (hàm có sẵn: mô-đun "@", tên "3:1")
ghi_chuỗi                   @3:2                        ghi chuỗi UTF-8 (vị trí, độ dài), không xuống dòng
ghi_số                      @3:3                        ghi một số nguyên, không xuống dòng
báo_ngoài_mảng              @3:4                        báo chỉ số nằm ngoài mảng (chỉ số, số phần tử) rồi dừng
nhập                        @3:5                        lấy số nguyên kế tiếp trong dữ liệu nhập, để lại trên ngăn xếp
biến_thực                   @0:5                        số biến cục bộ kiểu số thực (nhóm biến giữ đúng thứ tự)
tham_số_thực                @0:6                        tham số số k (đếm từ 0) là số thực; ghi ngay sau dòng hàm
kết_quả_thực                @0:7                        hàm trả về số thực; ghi ngay sau dòng hàm
số_thực                     @2:5                        chỉ dùng trong câu: x: số_thực, hàm f(...): số_thực
nạp_thực                    @68                         f64.const (8 byte; viết 2.5, -0.0, 1e+21, inf, -inf, nan)
cộng_thực trừ_thực          @160 @161                   f64.add sub
nhân_thực chia_thực         @162 @163                   f64.mul div
đổi_dấu_thực                @154                        f64.neg
bằng_thực khác_thực         @97 @98                     f64.eq ne
nhỏ_hơn_thực lớn_hơn_thực   @99 @100                    f64.lt gt
nhỏ_hơn_bằng_thực           @101                        f64.le
lớn_hơn_bằng_thực           @102                        f64.ge
làm_tròn_xuống              @156                        f64.floor (dùng được cả trong câu từ bước 14)
đổi_thực                    @183                        f64.convert_i32_s (số nguyên -> số thực)
đổi_nguyên                  @170                        i32.trunc_f64_s (số thực -> số nguyên, bỏ phần lẻ; vượt thì dừng)
phần_nguyên                 @2:3                        phần nguyên [x], chỉ dùng trong câu (làm_tròn_xuống rồi đổi_nguyên)
ghi_số_thực                 @3:6                        ghi một số thực, không xuống dòng (3.0, 0.1, inf, nan)
độ_dài                      @2:4                        số phần tử của mảng, chỉ dùng trong câu
báo_không_có_mảng           @3:7                        báo không có mảng số nguyên số thứ tự đó (số thứ tự, số mảng số nguyên) rồi dừng
nhập_thực                   @3:8                        lấy số thực kế tiếp trong dữ liệu nhập, để lại trên ngăn xếp
và hoặc không               @2:6 @2:7 @2:8              chỉ dùng trong câu: nối, đảo điều kiện (sinh ra nếu / bằng_không)
căn_bậc_hai                 @159                        f64.sqrt (dùng cả trong câu: căn_bậc_hai(x), số nguyên thì đổi_thực trước)
giá_trị_tuyệt_đối_thực      @153                        f64.abs
nhỏ_nhất_thực lớn_nhất_thực @164 @165                   f64.min max
giá_trị_tuyệt_đối           @2:9                        chỉ dùng trong câu: số thực ra @153, số nguyên sinh nếu ... không_thì
nhỏ_nhất lớn_nhất           @2:10 @2:11                 chỉ dùng trong câu, từ hai đối: số thực ra @164 @165, số nguyên sinh nếu
đọc_ô_thực  lưu_ô_thực      @43 @57                     f64.load f64.store (canh 8 byte; số kèm = độ lệch)
báo_không_có_mảng_thực      @3:9                        báo không có mảng số thực số thứ tự đó (số thứ tự, số mảng số thực) rồi dừng
báo_hết_chỗ_mảng            @3:10                       báo hết chỗ cho mảng khai trong hàm (số byte cần, số byte vùng có) rồi dừng
cho đến                     @2:12 @2:13                 chỉ dùng trong câu: vòng đếm cho i = 1 đến n { } (sinh khối / lặp)
làm_tròn_lên                @155                        f64.ceil (dùng cả trong câu, như làm_tròn_xuống @156)
chép_dấu                    @166                        f64.copysign
làm_tròn                    @2:14                       chỉ dùng trong câu: làm tròn kiểu sách (sinh lệnh có sẵn và chép_dấu)
lũy_thừa                    @2:15                       chỉ dùng trong câu: a mũ n, số mũ nguyên (sinh khối / lặp, bình phương liên tiếp)
hằng                        @2:16                       chỉ dùng trong câu: hằng N = 10 (trình dịch thay tên bằng số, mã máy không có)
chuỗi                       @2:17                       chỉ dùng trong câu: x: chuỗi, hàm f(): chuỗi (trong máy chuỗi là số nguyên chỉ chỗ)
và_bit                      @113                        i32.and   (dùng cả trong câu: và_bit(a, b))
hoặc_bit                    @114                        i32.or
hoặc_loại_trừ               @115                        i32.xor
dịch_trái                   @116                        i32.shl
dịch_phải                   @117                        i32.shr_s (dịch phải giữ dấu)
số_dài                      @2:18                       chỉ dùng trong câu: x: số_dài, hàm f(): số_dài, số_dài(x) đổi số nguyên sang số dài
tham_số_dài kết_quả_dài     @0:8 @0:9                   tham số thứ k / kết quả của hàm là số dài (i64)
biến_dài                    @0:10                       một nhóm biến số dài
nạp_dài                     @66                         i64.const
cộng_dài trừ_dài nhân_dài   @124 @125 @126              i64.add, i64.sub, i64.mul
chia_dài dư_dài             @127 @129                   i64.div_s, i64.rem_s
bằng_dài khác_dài           @81 @82                     i64.eq, i64.ne
nhỏ_hơn_dài lớn_hơn_dài     @83 @85                     i64.lt_s, i64.gt_s
nhỏ_hơn_bằng_dài            @87                         i64.le_s
lớn_hơn_bằng_dài            @89                         i64.ge_s
đổi_dài                     @172                        i64.extend_i32_s (số nguyên sang số dài)
đổi_thực_dài                @185                        f64.convert_i64_s (số dài sang số thực)
nếu_dài                     @4.126                      if có giá trị số dài
ghi_số_dài nhập_dài         @3:11 @3:12                 hàm có sẵn: ghi một số dài, nhập một số dài
cộng_mảng nhân_mảng         @2:19 @2:20                 chỉ dùng trong câu: lệnh song song trên ba mảng cùng loại
tổng_mảng                   @2:21                       chỉ dùng trong câu: cộng mọi phần tử, song song theo làn
biến_128                    @0:11                       một nhóm biến 128 bit (giữ 4 số nguyên hay 2 số thực)
đọc_ô_128 lưu_ô_128         @253.0 @253.11              v128.load, v128.store (16 byte, canh lề 2^4)
cộng_4_nguyên nhân_4_nguyên @253.174 @253.181           i32x4.add, i32x4.mul
cộng_2_thực nhân_2_thực     @253.240 @253.242           f64x2.add, f64x2.mul
lấy_làn_nguyên lấy_làn_thực @253.27 @253.33             i32x4.extract_lane, f64x2.extract_lane (số làn: một byte)
báo_khác_số_phần_tử         @3:13                       hàm có sẵn: báo hai mảng khác số phần tử
chuỗi_số                    @2:22                       chỉ dùng trong câu: đổi số nguyên, số dài ra chuỗi
chép_vùng                   @252.10                     memory.copy (đích, nguồn, số byte)
đọc_byte lưu_byte           @45 @58                     i32.load8_u, i32.store8 (canh lề 2^0)
đổi_nguyên_dài              @167                        i32.wrap_i64 (số dài về số nguyên, giữ 32 bit thấp)
báo_hết_chỗ_chuỗi           @3:14                       hàm có sẵn: báo vùng chuỗi hết chỗ
dịch_phải_không_dấu         @118                        i32.shr_u (dịch phải thêm 0 bên trái)
chia_không_dấu dư_không_dấu @110 @112                   i32.div_u, i32.rem_u
nhỏ_hơn_không_dấu           @73                         i32.lt_u
lớn_hơn_không_dấu           @75                         i32.gt_u
nhỏ_hơn_bằng_không_dấu      @77                         i32.le_u
số_dài_không_dấu            @2:23                       chỉ dùng trong câu: 32 bit xem như không dấu, đổi sang số dài
đổi_dài_không_dấu           @173                        i64.extend_i32_u
đọc_ô_dài lưu_ô_dài         @41 @55                     i64.load, i64.store (8 byte, canh lề 2^3)
báo_không_có_mảng_dài       @3:15                       hàm có sẵn: báo số thứ tự mảng số dài sai
cộng_2_dài nhân_2_dài       @253.206 @253.213           i64x2.add, i64x2.mul
lấy_làn_dài                 @253.29                     i64x2.extract_lane (làn 0 hay 1)
số_thực_32                  @2:24                       chỉ dùng trong câu: x: số_thực_32, số_thực_32(x) đổi sang số thực 32 bit
tham_số_thực_32             @0:12                       tham số thứ k là số thực 32 bit (f32)
kết_quả_thực_32 biến_thực_32 @0:13 @0:14                kết quả của hàm là số thực 32 bit / một nhóm biến số thực 32 bit
nạp_thực_32                 @67                         f32.const (4 byte)
cộng_thực_32 trừ_thực_32    @146 @147                   f32.add, f32.sub
nhân_thực_32 chia_thực_32   @148 @149                   f32.mul, f32.div
bằng_thực_32 khác_thực_32   @91 @92                     f32.eq, f32.ne
nhỏ_hơn_thực_32             @93                         f32.lt
lớn_hơn_thực_32             @94                         f32.gt
nhỏ_hơn_bằng_thực_32        @95                         f32.le
lớn_hơn_bằng_thực_32        @96                         f32.ge
đổi_dấu_thực_32             @140                        f32.neg
làm_tròn_xuống_thực_32      @142                        f32.floor
đổi_nguyên_thực_32          @168                        i32.trunc_f32_s (số thực 32 bit sang số nguyên)
đổi_thực_32 đổi_thực_32_dài @178 @180                   f32.convert_i32_s, f32.convert_i64_s
đổi_thực_32_thực            @182                        f32.demote_f64 (số thực sang số thực 32 bit)
đổi_thực_thực_32            @187                        f64.promote_f32 (số thực 32 bit sang số thực)
nếu_thực_32                 @4.125                      if có giá trị số thực 32 bit
ghi_số_thực_32              @3:16                       hàm có sẵn: ghi một số thực 32 bit (cách viết ngắn nhất)
báo_không_có_mảng_thực_32   @3:17                       hàm có sẵn: báo số thứ tự mảng số thực 32 bit sai
đọc_ô_thực_32 lưu_ô_thực_32 @42 @56                     f32.load, f32.store (4 byte, canh lề 2^2)
cộng_4_thực_32 nhân_4_thực_32 @253.228 @253.230         f32x4.add, f32x4.mul
lấy_làn_thực_32             @253.31                     f32x4.extract_lane (làn 0 đến 3)
số_lớn_128 số_lớn_256       @2:25 @2:26                 chỉ dùng trong câu: x: số_lớn_128, số_lớn_256(x) đổi số nguyên sang số lớn
bằng_không_dài              @80                         i64.eqz
nhỏ_hơn_không_dấu_dài       @84                         i64.lt_u
lớn_hơn_không_dấu_dài       @86                         i64.gt_u
chia_không_dấu_dài          @128                        i64.div_u
dư_không_dấu_dài            @130                        i64.rem_u
và_bit_dài hoặc_bit_dài     @131 @132                   i64.and, i64.or
hoặc_loại_trừ_dài           @133                        i64.xor
dịch_trái_dài               @134                        i64.shl
dịch_phải_dài               @135                        i64.shr_s (giữ dấu)
dịch_phải_không_dấu_dài     @136                        i64.shr_u
nhập_lớn_128 nhập_lớn_256   @2:27 @2:28                 chỉ dùng trong câu: lấy số kế tiếp trong dữ liệu nhập, là số lớn
nhập_số_lớn                 @3:18                       hàm có sẵn: nhập một số lớn, ghi từng mảnh 64 bit vào bộ nhớ (vị trí, số mảnh)
báo_không_có_mảng_lớn       @3:19                       hàm có sẵn: báo số thứ tự mảng số lớn sai (số thứ tự, số mảng, số bit)
đếm_0_đầu_dài               @121                        i64.clz (đếm bit 0 ở đầu)
đổi_thực_dài_không_dấu      @186                        f64.convert_i64_u

6 từ để viết câu, theo từng tiếng (hàm, biến, nếu, không_thì, trả_về, khi):

vi  hàm  biến  nếu  không_thì  trả_về  khi   (Tiếng Việt)
en  fn  local  if  else  return  while   (English)
zh  函数  变量  如果  否则  返回  当   (中文)
ar  دالة  متغير  إذا  وإلا  أرجع  طالما   (العربية)
hi  फलन  चर  यदि  अन्यथा  लौटाओ  जबतक   (हिन्दी)
ru  функция  переменная  если  иначе  вернуть  пока   (Русский)
ja  関数  変数  もし  でなければ  返す  間   (日本語)
ko  함수  변수  만약  아니면  반환  동안   (한국어)
id  fungsi  variabel  jika  selain_itu  kembalikan  selama   (Bahasa Indonesia)
pt  função  variável  se  senão  retorne  enquanto   (Português (Brasil))
fr  fonction  variable  si  sinon  retourner  tant_que   (Français)
de  funktion  variable  wenn  sonst  gib_zurück  solange   (Deutsch)
es  función  variable  si  sino  devolver  mientras   (Español)

Từ của zh, ar, hi, ru, id, pt, de, es chọn theo từ hay dùng khi dạy lập trình bằng tiếng đó.
Người dùng tiếng nào thấy từ chưa tự nhiên thì sửa goi/<mã>.json; bài thử sẽ kiểm lại.

Thêm một tiếng mới
------------------
1. Chép một gói bất kỳ thành goi/<mã-tiếng>.json, đổi từ bên trái, giữ nguyên số bên phải.
   Không cần đủ 31 từ: nghĩa nào chưa đặt tên thì hiện @số. Để viết câu (tầng 1) chỉ cần 6 từ:
   [0,1] hàm, [0,2] biến, [4,127] nếu, 5 không_thì, 15 trả_về, [2,1] khi. Thiếu cả 6 thì vẫn
   viết câu được bằng @0:1, @0:2, @4.127, @5, @15, @2:1.
2. Viết vi-du/giai-thua-fib.<mã-tiếng>.cau theo mẫu các tệp kia (bài thử chạy bài này cho mọi gói).
   Thêm tên tiếng vào danh sách TIẾNG trong trang-mau.html rồi chạy node tao-trang.js.
3. node chay-tat-ca.js  -> bài thử tự kiểm gói mới chỉ có nghĩa trong lõi, không trùng nghĩa,
   và ra đúng cùng byte với bản tiếng Việt.


Những gì ngày 2 và 3 đã đổi trong file cũ
-----------------------------------------
- ghep.js: viết lại. Số và độ dài ghi bằng LEB128 (trước đây "nạp 100" ra -28, thân hàm dài
  hơn 127 byte thì hỏng). Chuẩn hóa NFC (gõ kiểu tổ hợp vẫn đúng). Thêm: biến cục bộ, nhiều
  hàm trong một bài, gọi hàm theo tên, báo lỗi số sai, tháo(), đọcNgược(), đổiVỏ().
  Bài cũ vẫn ra đúng byte như trước (44 byte của tang4 vẫn trùng).
- tang3.js: bỏ bản ghép riêng (bản cũ đẩy nguyên dãy [4,127] vào thân nên "nếu" hỏng, và đọc
  goi/ theo thư mục đang đứng thay vì thư mục của file), dùng chung ghep.js. Bài lỗi thử đổi
  từ "nhân" sang "nhân_đôi" vì "nhân" giờ là từ thật (phép nhân).
- dich.js: chuẩn hóa NFC trước khi dịch; thêm nếu -> if, không_thì -> else, lặp -> for;
  phần ${...} trong chuỗi ` giờ được dịch như mã.
- thu.js: đọc may-ao.viet theo thư mục của file; nhận tên tệp khác làm đối số.
- ngay1.js: dòng "thân hàm" trước in 17 byte cuối, lẫn 2 byte số hàm và độ dài; giờ in đúng
  phần lệnh.
- goi/vi.json: giữ mọi từ cũ, thêm từ mới. goi/en.json, goi/ja.json: giữ 4 từ cũ, thêm đủ.
- tang4.js, trie.js, nhieu-tang.js, may-ao.viet: không đổi.
- Tên trung lập (@số): ghep.js có danh sách LÕI; từCủa() không còn báo lỗi "gói thiếu từ" mà
  trả về @số; ghép() và bộ đọc câu nhận @33, @4.127, @0:1. chay.js nhận tệp viết bằng @ và có
  --doc @ (in chỉ bằng số lệnh). Trang chạy thử có thêm "Chỉ số lệnh (@)" ở ô "Đọc bằng".
- Thêm trang chạy thử choi-thu.html (dựng từ trang-mau.html bằng tao-trang.js), dùng chung
  mã ghep.js và cau.js, không viết lại.
- Ngày 3: thêm goi/zh, ar, hi, ru, id, pt, de, es.json và vi-du/giai-thua-fib.<tiếng>.cau
  cho 8 tiếng đó. ngay4.js viết lại: dựng bài của mọi gói từ bản vi (chỉ thay 6 từ khóa câu),
  so byte, rồi đọc ngược bằng mọi gói và bằng @. trang-mau.html: 13 thẻ tiếng theo thứ tự
  en, vi, zh, ar, hi, ru, ja, ko, id, pt, fr, de, es; ô mã để dir="ltr" cho tiếng viết từ
  phải sang trái. chay-tat-ca.js: thêm bài thử cho các gói mới, tên @ và trang chạy thử.
- Ngày 3, rà soát: cau.js có phạm vi biến theo khối và sửa dấu trừ trước số âm nhất;
  ghep.js thêm đốiSố() (kiểm đối số) và lỗiChạy() (lỗi lúc chạy bằng lời thường), tháo()
  báo rõ khi mô-đun có nhập hàm từ ngoài; chay.js và trang chạy thử dùng hai hàm đó.
  Thêm thu-ngau-nhien.js.


Giấy phép: Apache 2.0, bản quyền 2026 Lê Nguyễn Tuệ Nhi (xem LICENSE, NOTICE). Từ 22/12/2026 nhánh thuan-viet
đổi từ MIT sang Apache 2.0 theo ý tác giả; mỗi tệp mã và thư viện có hai dòng đầu ghi bản quyền.
