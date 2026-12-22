// Ngôn ngữ trung lập · Copyright 2026 Lê Nguyễn Tuệ Nhi
// SPDX-License-Identifier: Apache-2.0
// Tầng 1 -> tầng 3: đọc câu (kiểu "hàm tăng(a, b) { trả_về a + b }") và sinh lệnh chữ.
// Từ khóa câu lấy từ gói, nên cùng một bộ đọc hiểu được mọi tiếng:
//   khai báo hàm = mục [0,1]   biến = [0,2]   nếu = [1,[4,127]]   không_thì = [1,5]
//   trả_về = [1,15]            khi = [2,1]                    in = [3,1] (hàm có sẵn: in một số nguyên)
//   mảng = [2,2] (khai báo mảng, chỉ dùng trong câu)    nhập = [3,5] (hàm có sẵn: nhập một số nguyên)
//   phần_nguyên = [2,3] (số nguyên lớn nhất không vượt quá x, chỉ dùng trong câu)
//   độ_dài = [2,4] (số phần tử của một mảng, chỉ dùng trong câu)
//   số_thực = [2,5] (ghi sau dấu : để khai tham số hay kết quả của hàm là số thực, chỉ dùng trong câu)
//   nhập_thực = [3,8] (hàm có sẵn: nhập một số thực)
//   và = [2,6]   hoặc = [2,7]   không = [2,8] (nối và đảo điều kiện, chỉ dùng trong câu)
//   căn_bậc_hai = [1,159] (lệnh máy căn bậc hai số thực, dùng được cả trong câu)
//   giá_trị_tuyệt_đối = [2,9]   nhỏ_nhất = [2,10]   lớn_nhất = [2,11] (hàm toán, chỉ dùng trong câu)
//   cho = [2,12]   đến = [2,13] (vòng đếm, chỉ dùng trong câu)   thoát = [1,12] (ra khỏi vòng lặp; ở tầng 3 là lệnh br)
//   làm_tròn = [2,14] (làm tròn kiểu sách, chỉ dùng trong câu)   làm_tròn_lên = [1,155]   làm_tròn_xuống = [1,156]
//   (hai lệnh máy làm tròn số thực, dùng được cả trong câu)
//   lũy_thừa = [2,15] (chỉ dùng trong câu)   nếu dùng như giá trị ra số thực sinh nếu_thực = [1,[4,124]]
//   hằng = [2,16] (khai báo hằng ở ngoài hàm, chỉ dùng trong câu; trình dịch thay tên hằng bằng số của nó)
//   chuỗi = [2,17] (ghi sau dấu : để khai tham số hay kết quả của hàm là chuỗi, chỉ dùng trong câu)
//   và_bit = [1,113]   hoặc_bit = [1,114]   hoặc_loại_trừ = [1,115]   dịch_trái = [1,116]   dịch_phải = [1,117]
//   (phép bit số nguyên, là lệnh máy, dùng được cả trong câu: và_bit(a, b))
//   số_dài = [2,18] (kiểu số nguyên 64 bit; số_dài(x) đổi số nguyên sang số dài)   nhập_dài = [3,12]
//   dịch_phải_không_dấu = [1,118]   chia_không_dấu = [1,110]   dư_không_dấu = [1,112]   nhỏ_hơn_không_dấu = [1,73]
//   lớn_hơn_không_dấu = [1,75]   nhỏ_hơn_bằng_không_dấu = [1,77]   lớn_hơn_bằng_không_dấu = [1,79] (lệnh máy, dùng được cả trong câu)
//   số_dài_không_dấu = [2,23] (chỉ dùng trong câu; sinh đổi_dài_không_dấu = [1,173])
//   cộng_mảng = [2,19]   nhân_mảng = [2,20] (lệnh: đích[i] = a[i] + b[i] / a[i] * b[i])   tổng_mảng = [2,21] (cộng mọi phần tử)
//   (chạy song song: trình dịch sinh lệnh 128 bit cho 4 số nguyên hay 2 số thực một lần, rồi làm phần dư từng phần tử)
// Dấu phép tính là chung cho mọi tiếng: + - * / %  == != < > <= >=  =  [ ]  :
//
// Ngữ pháp:
//   bài       := ( hàm | khai_mảng | khai_hằng | khai_cấu_trúc )*
//   khai_cấu_trúc := CẤU_TRÚC Tên { trường [ : kiểu ] , ... }   kiểu: số_thực, số_dài, chuỗi hay tên cấu trúc khai trước;
//                                  không ghi là số nguyên. Tạo: Tên(giá trị từng trường, theo thứ tự khai); đọc p.x; gán p.x = ...;
//                                  tham số, kết quả của hàm: f(p: Tên): Tên. Trong máy: số nguyên chỉ chỗ trong vùng chuỗi (cấp
//                                  chồng dần, không trả lại), trường số thực, số dài 8 byte (chia hết 8), còn lại 4 byte. Gán, đưa
//                                  vào hàm là đưa chỗ (cùng một cấu trúc). Chưa: so sánh, in cả khối, trường trỏ thẳng tới chính nó.
//   danh sách := DANH_SÁCH ( [ kiểu ] )   danh sách rỗng, phần tử số nguyên (không ghi), số thực, số dài, chuỗi, cấu trúc hay danh
//                                  sách; cũng là kiểu ghi sau dấu ":". THÊM_VÀO(ds, x) thêm vào cuối (lệnh); LẤY_CUỐI(ds) bỏ phần tử
//                                  cuối, cho ra giá trị; ds[i], ds[i] = x, ĐỘ_DÀI(ds); hậu tố lồng nhau ds[i].x, lưới[i][j]. Trong
//                                  máy: phần đầu 12 byte [số phần tử, sức chứa, chỗ dữ liệu] trong vùng chuỗi, khối dữ liệu nới gấp
//                                  đôi (hàm phụ _.nới, _.ô, _.bỏ); bài có danh sách thì vùng chuỗi lấy tới bộ nhớ tối đa 16 MiB.
//   kiểu hàm  := HÀM ( kiểu, ... ) [ : kiểu ]   (trong ngoặc số nguyên ghi SỐ_NGUYÊN; kết quả không ghi là số nguyên)
//              Tên hàm không kèm ngoặc là hàm làm giá trị; gọi f(x), p.f(x), ds[i](x). Trong máy: số ô trong bảng hàm (bảng_hàm,
//              @0:15; ô cấp theo thứ tự hàm được dùng làm giá trị lần đầu), gọi bằng gọi_gián_tiếp (@17, call_indirect) với chữ
//              ký máy "127,124:124". Hàm nhận mảng, số thực 32 bit, số lớn chưa dùng làm giá trị được.
//   khai_hằng := HẰNG tên = [ - ] số     tên cho một số viết sẵn (số nguyên hay số thực), khai ở ngoài hàm, mọi hàm
//                                  dùng chung, dùng được ở mọi chỗ viết số được, kể cả số phần tử mảng: mảng a[N].
//                                  Không gán lại được. Trình dịch thay tên bằng số, nên mã máy y như viết số thẳng.
//   khai_mảng := MẢNG tên [ số ] [ : SỐ_THỰC | : SỐ_DÀI ]   mảng số nguyên 32 bit (ban đầu toàn 0), hay mảng số thực 64 bit khi ghi
//                                  : số_thực (ban đầu toàn 0.0; gán số nguyên vào thì đổi sang số thực), hay mảng số dài 64 bit
//                                  khi ghi : số_dài (gán số nguyên vào thì đổi sang số dài); số phần tử là số
//                                  nguyên viết sẵn hay một hằng số nguyên; khai ở ngoài hàm thì mọi hàm dùng chung (khai trong
//                                  hàm: xem lệnh); chỉ số từ 0 đến số phần tử - 1,
//                                  ngoài khoảng đó thì dừng và báo lỗi
//   hàm       := HÀM tên ( tham_số, ... ) [ : SỐ_THỰC | : SỐ_THỰC_32 | : SỐ_DÀI | : CHUỖI ] { lệnh* }
//                                  ": số_thực" sau ngoặc: hàm trả về số thực (trả_về số nguyên thì đổi sang số thực;
//                                  chưa trả về gì thì trả 0.0). Không ghi thì hàm trả về số nguyên như trước.
//   tham_số   := tên [ : SỐ_THỰC | : SỐ_THỰC_32 | : SỐ_DÀI | : CHUỖI ] | tên [ ] [ : SỐ_THỰC | : SỐ_THỰC_32 | : SỐ_DÀI ]
//              Số thực 32 bit (số_thực_32): biến x = số_thực_32(0.1) (số_thực_32(x) đổi số nguyên, số dài, số thực sang 32 bit,
//              làm tròn về số gần nhất); x: số_thực_32, hàm f(): số_thực_32, mảng a[n]: số_thực_32. Phép tính có một vế số thực
//              32 bit: vế kia là số nguyên, số dài hay số viết sẵn thì tính bằng 32 bit; là số thực 64 bit thì tính bằng 64 bit.
//              Gán vào chỗ 32 bit thì làm tròn về 32 bit. in ghi cách viết ngắn nhất (0.1, 0.33333334). Hàm toán (trừ
//              căn_bậc_hai, nhận và cho ra số thực 64 bit) chưa dùng cho số thực 32 bit.
//                                  tên: số_thực là tham số số thực (gọi bằng số nguyên thì đổi sang số thực);
//                                  không ghi thì là số nguyên. tên[] là tham số mảng: hàm nhận cả một mảng (dài bao nhiêu cũng được), gọi bằng
//                                  tên mảng: tổng(dãy). Hàm đọc, ghi thẳng vào mảng đó (không chép ra bản khác).
//                                  tên[]: số_thực nhận mảng số thực; đưa nhầm loại mảng thì báo lỗi khi dịch.
//                                  Trong máy, mảng được đưa bằng số thứ tự, mỗi loại (số nguyên, số thực) đánh số riêng từ 0
//                                  theo thứ tự khai; đầu bộ nhớ có bảng [vị trí, số phần tử] của từng mảng; số thứ tự sai
//                                  thì dừng và báo lỗi.
//   lệnh      := BIẾN tên = bt | tên = bt | tên [ bt ] = bt | TRẢ_VỀ bt   (gán phần tử: tính chỉ số trước, giá trị sau)
//              | NẾU ( bt ) { lệnh* } [ KHÔNG_THÌ { lệnh* } | KHÔNG_THÌ NẾU ... ]
//              | KHI ( bt ) { lệnh* } | IN ( phần, ... )   (dấu ; giữa các lệnh là tùy chọn)
//              | CHO tên = bt ĐẾN bt { lệnh* }   vòng đếm: tên chạy từ số đầu tới số cuối, mỗi lần thêm 1, tính cả số cuối;
//                                  số đầu tính trước, số cuối tính một lần trước khi vào vòng; đầu > cuối thì không chạy lần
//                                  nào. tên là biến đếm số nguyên mới, chỉ sống trong thân vòng, không gán được. Số cuối là
//                                  2147483647 vẫn dừng đúng (vòng so i == cuối trước khi tăng, không tràn số)
//              | THOÁT                ra khỏi vòng lặp gần nhất (khi hay cho); ngoài vòng lặp thì báo lỗi
//              | khai_mảng            mảng khai trong hàm: mỗi lần gọi hàm một mảng riêng (cả khi gọi đệ quy), mới toàn 0
//                                  mỗi lần chạy tới dòng khai; tên sống trong khối khai nó (như biến). Đưa vào hàm khác
//                                  được như mảng khai ngoài hàm. Hết chỗ (gọi lồng nhau quá sâu) thì dừng và báo lỗi
//              | tên ( bt, ... )      gọi hàm làm một lệnh (như sắpXếp(dãy)): số hàm trả về được bỏ đi
//   phần      := "chuỗi" | bt      in ghi các phần nối liền nhau trên một dòng (không tự thêm dấu cách) rồi xuống dòng
//   chuỗi     := "..." với \" \\ \n \t
//              Chuỗi là giá trị: biến s = "Cần Thơ", gán lại s = "...", tham số tên: chuỗi, hàm f(): chuỗi (chưa trả về gì
//              thì trả chuỗi rỗng), in(s), độ_dài(s) = số chữ (chữ có dấu tính là một chữ), nếu (...) { "a" } không_thì { "b" }.
//              a + b nối hai chuỗi; a == b, a != b so từng byte (ra 1/0); chuỗi_số(n) đổi số nguyên, số dài ra chuỗi.
//              Lấy từng chữ (vị trí tính theo chữ, từ 0): MÃ_CHỮ(s, i) = mã Unicode của chữ thứ i (0 <= i < số chữ);
//              CHỮ_TỪ_MÃ(m) = chuỗi một chữ có mã m (0..1114111, trừ 55296..57343); CẮT_CHUỖI(s, đầu, cuối) = các chữ từ
//              đầu tới trước cuối (0 <= đầu <= cuối <= số chữ); TÌM_CHUỖI(s, t) hay TÌM_CHUỖI(s, t, từ) = vị trí đầu tiên
//              (từ chữ thứ từ, 0 <= từ <= số chữ) mà t bắt đầu ở đó, không có thì -1. Vị trí sai, mã sai thì báo rồi dừng.
//              Trình dịch thêm hàm phụ _.mã, _.chữ, _.cắt, _.tìm (chỉ hàm bài dùng). Chuỗi toàn chữ 1 byte thì lấy chữ thứ
//              i ngay; chuỗi có chữ nhiều byte thì đếm từ đầu chuỗi mỗi lần gọi. Chưa so lớn nhỏ, chưa có mảng chuỗi.
//              Trong máy: chuỗi là số nguyên chỉ chỗ trong bộ nhớ, ở đó có [số chữ, số byte] (mỗi số 4 byte) rồi byte UTF-8.
//              Hàm nhận hay trả chuỗi chỉ gọi từ trong bài (chay.js, trang không đưa chuỗi vào được).
//   bt        := và ( HOẶC và )*      đúng (1) khi có ít nhất một vế đúng; vế trước đúng thì vế sau không tính
//   và        := phủ ( VÀ phủ )*       đúng (1) khi mọi vế đúng; vế trước sai thì vế sau không tính
//   phủ       := KHÔNG phủ | so_sánh   không x: 1 khi x là 0, còn lại 0 (không a == b là không (a == b))
//   so_sánh   := cộng [ (==|!=|<|>|<=|>=) cộng ]
//                Điều kiện là số nguyên: 0 là sai, khác 0 là đúng. và, hoặc, không luôn cho ra 1 hoặc 0, chỉ nhận số nguyên
//                (số thực thì so sánh trước: x > 0.0). Vì vế sau có thể không được tính, viết i < n và a[i] > 0 là an toàn.
//   cộng      := nhân ( (+|-) nhân )*
//   nhân      := đơn ( (*|/|%) đơn )*
//   đơn       := số | tên | tên ( bt, ... ) | tên [ bt ] | ( bt ) | - đơn | NHẬP ( )
//                NHẬP() lấy số nguyên kế tiếp trong dữ liệu nhập; hết số hay gặp chữ không phải số thì dừng và báo lỗi
//              | NHẬP_THỰC ( )      lấy số kế tiếp trong dữ liệu nhập, là số thực (viết 3.5; số nguyên như 3 cũng nhận, ra 3.0);
//                                  nhập() và nhập_thực() lấy chung một dòng dữ liệu, theo thứ tự gọi
//              | PHẦN_NGUYÊN ( bt )   số nguyên lớn nhất không vượt quá bt (phần_nguyên(-2.5) = -3)
//              | ĐỘ_DÀI ( tên )       số phần tử của mảng tên (mảng khai ngoài hàm, trong hàm, hay tham số mảng)
//              | CĂN_BẬC_HAI ( bt )   căn bậc hai, luôn ra số thực (căn_bậc_hai(9) = 3.0; số âm ra nan, như máy tính bỏ túi báo lỗi)
//              | GIÁ_TRỊ_TUYỆT_ĐỐI ( bt )   bỏ dấu âm; cùng kiểu với bt (số nguyên nhỏ nhất -2147483648 giữ nguyên, như i32)
//              | NHỎ_NHẤT ( bt, bt, ... ) | LỚN_NHẤT ( bt, bt, ... )   từ hai đối trở lên; có một đối số thực thì
//                                  tính bằng số thực và ra số thực, không thì ra số nguyên. Mọi đối đều được tính, từ trái sang
//              | LÀM_TRÒN ( bt )      làm tròn kiểu sách: phần lẻ từ 0.5 trở lên thì làm tròn ra xa số 0 (2.5 -> 3.0,
//                                  -2.5 -> -3.0, 2.4999 -> 2.0); số thực ra số thực (giữ dấu: -0.3 -> -0.0), số nguyên giữ nguyên
//              | LÀM_TRÒN_LÊN ( bt ) | LÀM_TRÒN_XUỐNG ( bt )   số nguyên nhỏ nhất không nhỏ hơn bt / lớn nhất không lớn
//                                  hơn bt, viết bằng số thực (làm_tròn_lên(2.1) = 3.0); số nguyên giữ nguyên.
//                                  Muốn ra kiểu số nguyên thì bọc phần_nguyên(...): phần_nguyên(làm_tròn(x))
//              | LŨY_THỪA ( bt, bt )  cơ số mũ số mũ; số mũ phải là số nguyên. Cơ số nguyên ra số nguyên (tràn thì quay vòng
//                                  như i32), cơ số thực ra số thực. 0 mũ 0 = 1. Số mũ âm: số thực ra 1 / a^|n|; số nguyên ra
//                                  1 / a^|n| bỏ phần lẻ như phép chia (1 và -1 ra 1, -1; số khác ra 0; cơ số 0 thì báo chia cho 0).
//                                  Cơ số tính trước, số mũ sau, mỗi đối một lần. Nhân bình phương lặp lại: số mũ n chỉ cần
//                                  khoảng 2 log2|n| phép nhân
//              | VÀ_BIT ( bt, bt ) | HOẶC_BIT ( bt, bt ) | HOẶC_LOẠI_TRỪ ( bt, bt )   phép bit trên số nguyên 32 bit
//                                  (bù hai): bit của kết quả là 1 khi cả hai bit là 1 / khi có ít nhất một bit 1 / khi hai bit khác nhau
//              | DỊCH_TRÁI ( bt, k ) | DỊCH_PHẢI ( bt, k )   dịch các bit sang trái / phải k chỗ; k lấy phần dư khi chia 32
//                                  (dịch 33 như dịch 1); dịch trái thêm 0 bên phải (như nhân 2^k, tràn thì quay vòng); dịch phải
//                                  giữ dấu (như chia 2^k làm tròn xuống: dịch_phải(-7, 1) = -4). Hai đối đều phải là số nguyên
//              | DỊCH_PHẢI_KHÔNG_DẤU ( bt, k ) | CHIA_KHÔNG_DẤU ( bt, bt ) | DƯ_KHÔNG_DẤU ( bt, bt )
//              | NHỎ_HƠN_KHÔNG_DẤU ( bt, bt ) | LỚN_HƠN_KHÔNG_DẤU | NHỎ_HƠN_BẰNG_KHÔNG_DẤU | LỚN_HƠN_BẰNG_KHÔNG_DẤU
//                                  phép không dấu: 32 bit xem như số từ 0 đến 4294967295 (dịch phải thêm 0 bên trái;
//                                  -1 lớn hơn mọi số khác); kết quả vẫn là số nguyên 32 bit (từ 2^31 trở lên in ra số âm)
//              | SỐ_DÀI_KHÔNG_DẤU ( bt )   32 bit của số nguyên xem như không dấu, đổi sang số dài: số_dài_không_dấu(-1) = 4294967295
//   số        := chữ số, hoặc số thực có chữ số hai bên dấu chấm: 3.5, 0.25, 2.0 (dấu phẩy là dấu ngăn đối, không dùng trong số)
// Hai kiểu số: số nguyên (i32) và số thực (f64). Biến mang kiểu của giá trị khai báo đầu tiên (biến x = 0.0 là số thực).
// Phép tính có một vế số thực thì vế kia đổi sang số thực (đổi chính xác, không mất gì) và kết quả là số thực;
// 7 / 2 = 3 (chia số nguyên), 7.0 / 2 = 3.5. % chỉ dùng cho số nguyên. So sánh luôn ra số nguyên 1 hoặc 0.
// Số thực không tự đổi sang số nguyên (sẽ mất phần lẻ): muốn đổi thì viết phần_nguyên(x). Bản này: đối và kết quả của hàm
// là số nguyên trừ khi khai : số_thực; phần tử mảng là số nguyên trừ khi mảng khai : số_thực; chỉ số, điều kiện của
// nếu / khi đều là số nguyên.
//              | NẾU ( bt ) { bt } KHÔNG_THÌ { bt }  (nếu dùng như một giá trị; một nhánh số thực thì nhánh kia đổi sang
//                                  số thực, giá trị là số thực)
const { ghép, từCủa, chuẩn, tra: traTừ, viếtChuỗi, viếtSốThực, TRANG, TRANG_TỐI_ĐA } = require("./ghep.js");

const VAI = { hàm: [0, 1], biến: [0, 2], nếu: [1, [4, 127]], không_thì: [1, 5], trả_về: [1, 15], khi: [2, 1], in: [3, 1], mảng: [2, 2], nhập: [3, 5], phần_nguyên: [2, 3], độ_dài: [2, 4], số_thực: [2, 5], nhập_thực: [3, 8], và: [2, 6], hoặc: [2, 7], không: [2, 8],
  căn_bậc_hai: [1, 159], giá_trị_tuyệt_đối: [2, 9], nhỏ_nhất: [2, 10], lớn_nhất: [2, 11], cho: [2, 12], đến: [2, 13], thoát: [1, 12],
  làm_tròn: [2, 14], làm_tròn_lên: [1, 155], làm_tròn_xuống: [1, 156], lũy_thừa: [2, 15], hằng: [2, 16], chuỗi: [2, 17], số_dài: [2, 18], nhập_dài: [3, 12], cộng_mảng: [2, 19], nhân_mảng: [2, 20], tổng_mảng: [2, 21], chuỗi_số: [2, 22],
  và_bit: [1, 113], hoặc_bit: [1, 114], hoặc_loại_trừ: [1, 115], dịch_trái: [1, 116], dịch_phải: [1, 117],
  dịch_phải_không_dấu: [1, 118], chia_không_dấu: [1, 110], dư_không_dấu: [1, 112], nhỏ_hơn_không_dấu: [1, 73], lớn_hơn_không_dấu: [1, 75],
  nhỏ_hơn_bằng_không_dấu: [1, 77], lớn_hơn_bằng_không_dấu: [1, 79], số_dài_không_dấu: [2, 23], số_thực_32: [2, 24],
  số_lớn_128: [2, 25], số_lớn_256: [2, 26], nhập_lớn_128: [2, 27], nhập_lớn_256: [2, 28],
  mã_chữ: [2, 29], chữ_từ_mã: [2, 30], cắt_chuỗi: [2, 31], tìm_chuỗi: [2, 32], cấu_trúc: [2, 33],
  danh_sách: [2, 34], thêm_vào: [2, 35], lấy_cuối: [2, 36], số_nguyên: [2, 37] };
// phép trên hai số nguyên, mỗi phép đúng một lệnh máy: phép bit, rồi phép không dấu (32 bit xem như số từ 0 đến 2^32 - 1)
const PHÉP_BIT = { và_bit: 113, hoặc_bit: 114, hoặc_loại_trừ: 115, dịch_trái: 116, dịch_phải: 117,
  dịch_phải_không_dấu: 118, chia_không_dấu: 110, dư_không_dấu: 112, nhỏ_hơn_không_dấu: 73, lớn_hơn_không_dấu: 75, nhỏ_hơn_bằng_không_dấu: 77, lớn_hơn_bằng_không_dấu: 79 };
const HÀM_TOÁN = ["căn_bậc_hai", "giá_trị_tuyệt_đối", "nhỏ_nhất", "lớn_nhất", "làm_tròn", "làm_tròn_lên", "làm_tròn_xuống", "lũy_thừa", ...Object.keys(PHÉP_BIT)];
const HAI_ĐỐI = new Set(["lũy_thừa", ...Object.keys(PHÉP_BIT)]);   // hàm nhận đúng hai đối   // hàm toán có sẵn, cho ra một số
const giốngMã = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Cây tiền tố cho từ khóa câu của gói (đọc từng ký tự như trie.js)
function câyTừKhóa(gói) {
  const gốc = {};
  for (const [w, m] of Object.entries(gói))
    for (const [vai, [loại, mã]] of Object.entries(VAI))
      if (m[0] === loại && giốngMã(m[1], mã)) { let n = gốc; for (const ch of Array.from(w)) n = n[ch] ??= {}; n.$ = vai; }
  const vaiTL = w => { const m = w[0] === "@" && traTừ({}, w); if (!m) return null;
    for (const [vai, [loại, mã]] of Object.entries(VAI)) if (m[0] === loại && giốngMã(m[1], mã)) return vai; return null; };
  return w => { if (w[0] === "@") return vaiTL(w); let n = gốc; for (const ch of Array.from(w)) { n = n[ch]; if (!n) return null; } return n.$ ?? null; };
}

const THOÁT = { '"': '"', "\\": "\\", n: "\n", t: "\t" };

// ---- Bộ tách chữ ----
// Văn bản không chuẩn hóa NFC cả khối: tên và từ khóa chuẩn hóa từng chữ, chuỗi chuẩn hóa từng đoạn chữ thường giữa các
// dấu thoát. Nhờ vậy dấu tổ hợp đứng sau \n hay \t không dính vào chữ n, t (n + dấu ngã sẽ thành ñ nếu chuẩn hóa cả khối).
function tách(mã, gói) {
  const tra = câyTừKhóa(gói), ra = [];
  const tênTL = Object.values(VAI).map(([l, m]) => l === 1 ? "@" + [].concat(m).join(".") : `@${l}:${m}`).join(", ");
  const mẫu = /(\s+)|(\/\/[^\n]*)|([\p{L}_][\p{L}\p{M}\p{N}_]*|@\d+(?:[.:]\d+)*)|(\d+(?:\.\d+)?)|(==|!=|<=|>=|[(){}\[\],;:=+\-*\/%<>.])|("(?:[^"\\\n]|\\.)*")/uy;
  let i = 0, dòng = 1;
  while (i < mã.length) {
    mẫu.lastIndex = i;
    const m = mẫu.exec(mã);
    if (!m && mã[i] === '"') throw new Error(`Dòng ${dòng}: chuỗi chưa đóng (thiếu dấu " trên cùng dòng)`);
    if (!m && mã[i] === ".") throw new Error(`Dòng ${dòng}: số thực viết đủ chữ số hai bên dấu chấm, ví dụ 3.0 hay 0.5`);
    if (!m) throw new Error(`Dòng ${dòng}: ký tự lạ "${mã[i]}"`);
    if (m[3]) m[3] = chuẩn(m[3]);
    if (m[3] && m[3][0] === "@" && !tra(m[3])) throw new Error(`Dòng ${dòng}: "${m[3]}" không phải từ khóa câu (tên trung lập trong câu chỉ dùng cho ${tênTL})`);
    if (m[3]) { const vai = tra(m[3]); ra.push(vai ? { k: "khóa", vai, v: m[3], dòng } : { k: "tên", v: m[3], dòng }); }
    else if (m[4]) ra.push({ k: "số", v: Number(m[4]), thực: m[4].includes("."), thô: m[4], dòng });
    else if (m[5]) ra.push({ k: "dấu", v: m[5], dòng });
    else if (m[6]) {
      const v = m[6].slice(1, -1).split(/(\\.)/u).map((đ, k) => {
        if (k % 2 === 0) return chuẩn(đ);              // đoạn chữ thường
        if (đ[1] in THOÁT) return THOÁT[đ[1]];
        throw new Error(`Dòng ${dòng}: "${đ}" không dùng được trong chuỗi (dùng \\" \\\\ \\n \\t)`);
      }).join("");
      ra.push({ k: "chuỗi", v, dòng });
    }
    dòng += (m[0].match(/\n/g) || []).length; i += m[0].length;
  }
  return ra;
}

// ---- Bộ phân tích: ra cây AST ----
// Bài chạy thẳng: lệnh viết ngoài mọi hàm (ví dụ chỉ một dòng in(1 + 1)) được gom vào một hàm ẩn tên "_".
// "_" không thuộc tiếng nào; chay.js không ghi tên hàm thì chạy hàm này, trang chạy thử chọn nó trước.
const TÊN_CHẠY_THẲNG = "_";
const lờiHàm = t => t === TÊN_CHẠY_THẲNG ? "phần chạy thẳng" : `hàm "${t}"`;   // tên hàm trong lời báo lỗi
function phânTích(tk, gói = {}) {
  let i = 0;
  const xem = () => tk[i], lấy = () => tk[i++];
  const chỗ = () => `Dòng ${(tk[i] ?? tk[tk.length - 1] ?? { dòng: 1 }).dòng}`;
  const là = (v, t = xem()) => t && t.k === "dấu" && t.v === v;
  const làKhóa = (vai, t = xem()) => t && t.k === "khóa" && t.vai === vai;
  const từSốThực = tk.find(t => t.k === "khóa" && t.vai === "số_thực")?.v ?? "số_thực";
  const từChuỗi = từCủa(gói, ...VAI.chuỗi), từSốDài = từCủa(gói, ...VAI.số_dài), từSốThực32 = từCủa(gói, ...VAI.số_thực_32);
  const từSốLớn128 = từCủa(gói, ...VAI.số_lớn_128), từSốLớn256 = từCủa(gói, ...VAI.số_lớn_256);
  const từCho = từCủa(gói, ...VAI.cho), từĐến = từCủa(gói, ...VAI.đến);   // tên trong gói, dùng trong lời báo lỗi
  const tênCấuTrúc = new Set(tk.filter((t, j) => j > 0 && t.k === "tên" && tk[j - 1].k === "khóa" && tk[j - 1].vai === "cấu_trúc").map(t => t.v));   // để đọc ": Tên" trước khi tới chỗ khai
  const lờiSốThực = w => `"${w}" chỉ dùng để khai tham số hay kết quả của hàm là số thực, ví dụ hàm f(x: ${w}): ${w} { ... }`;
  const cần = v => { if (!là(v)) throw new Error(`${chỗ()}: cần "${v}"${xem() ? `, gặp "${xem().v}"` : ""}`); lấy(); };
  const cầnTên = () => { const t = lấy(); if (!t || t.k !== "tên") throw new Error(`${chỗ()}: cần một tên${t ? `, gặp "${t.v}"` : ""}`); return t.v; };

  // Đối của hàm toán có sẵn (phần_nguyên, căn_bậc_hai, ...): ít = 1 là đúng một đối, ít = 2 là từ hai đối trở lên,
  // ít = nhiều = 2 là đúng hai đối (lũy_thừa)
  const đốiHàmToán = (ít, nhiều = ít === 1 ? 1 : Infinity) => {
    const t = lấy(); cần("("); const đối = [biểuThức()];
    const đúngHai = () => new Error(làKhóa("lũy_thừa", t) ? `${chỗ()}: "${t.v}" nhận đúng hai đối: ${t.v}(cơ số, số mũ), ví dụ ${t.v}(2, 10)` : `${chỗ()}: "${t.v}" nhận đúng hai đối, ví dụ ${t.v}(a, b)`);
    while (là(",")) {
      if (nhiều === 1) throw new Error(`${chỗ()}: "${t.v}" nhận đúng một đối`);
      if (đối.length === nhiều) throw đúngHai();
      lấy(); đối.push(biểuThức());
    }
    if (đối.length < ít) throw nhiều === 2 ? đúngHai() : new Error(`${chỗ()}: "${t.v}" cần ít nhất ${ít} đối, ví dụ ${t.v}(a, b)`);
    cần(")"); return đối;
  };
  // Hậu tố .trường (cấu trúc): p.x, a.b.c, f(...).x
  const đơn = () => {
    let x = đơnGốc();
    while (là(".") || (là("[") && !("số" in x)) || (là("(") && ("trường" in x || "phầnTửDS" in x || "phầnTử" in x || "gọiGT" in x || "gọi" in x || "chọn" in x))) {
      if (là("(")) {                                  // gọi hàm là giá trị: p.f(x), ds[i](x), f(1)(2)
        const d = lấy().dòng, đối = []; while (!là(")")) { đối.push(biểuThức()); if (là(",")) lấy(); else break; }
        cần(")"); x = { gọiGT: x, đối, dòng: d }; continue;
      }
      if (là("[")) { const d = lấy().dòng, chỉSố = biểuThức(); cần("]"); x = { phầnTửDS: x, chỉSố, dòng: d }; continue; }   // p.ds[i], f()[i]
      const d = lấy().dòng, u = xem();
      if ("số" in x || !u || u.k !== "tên") throw new Error(`Dòng ${d}: ${"số" in x ? "số thực viết đủ chữ số hai bên dấu chấm, ví dụ 3.0 hay 0.5" : `sau dấu "." cần tên một trường của cấu trúc${u ? `, gặp "${u.v}"` : ""}`}`);
      lấy(); x = { trường: u.v, của: x, dòng: d };
    }
    return x;
  };
  const đơnGốc = () => {
    const t = xem();
    if (!t) throw new Error(`${chỗ()}: câu kết thúc giữa chừng`);
    if (t.k === "số") { lấy(); return { số: t.v, thực: t.thực, thô: t.thô, dòng: t.dòng }; }
    if (là("-")) {                                    // -5 là một số; -(x) đổi dấu (số nguyên: 0 - x, tràn thì quay vòng như i32)
      lấy(); if (xem() && xem().k === "số") { const s = lấy(); return { số: -s.v, thực: s.thực, thô: "-" + s.thô, dòng: s.dòng }; }
      return { âm: đơn(), dòng: t.dòng };
    }
    if (là("(")) { lấy(); const x = biểuThức(); cần(")"); return x; }
    if (làKhóa("nếu")) {
      lấy(); cần("("); const đk = biểuThức(); cần(")");
      cần("{"); const có = biểuThức(); cần("}");
      if (!làKhóa("không_thì")) throw new Error(`${chỗ()}: "nếu" dùng như giá trị thì cần cả nhánh không_thì`);
      lấy(); cần("{"); const không = biểuThức(); cần("}");
      return { chọn: đk, có, không, dòng: t.dòng };
    }
    if (t.k === "tên") {
      lấy();
      if (là("[")) { lấy(); const chỉSố = biểuThức(); cần("]"); return { phầnTử: t.v, chỉSố, dòng: t.dòng }; }
      if (!là("(")) return { tên: t.v, dòng: t.dòng };
      lấy(); const đối = [];
      while (!là(")")) { đối.push(biểuThức()); if (là(",")) lấy(); else break; }
      cần(")"); return { gọi: t.v, đối, dòng: t.dòng };
    }
    if (làKhóa("in")) throw new Error(`${chỗ()}: "${t.v}" là lệnh in ra màn hình, không cho ra giá trị để tính tiếp`);
    if (làKhóa("mảng")) throw new Error(`${chỗ()}: "${t.v}" là từ khai báo mảng (mảng tên[số phần tử]), không dùng làm giá trị được`);
    if (làKhóa("hằng")) throw new Error(`${chỗ()}: "${t.v}" khai báo hằng ở ngoài hàm, không dùng làm giá trị được`);
    if (làKhóa("nhập_lớn_128") || làKhóa("nhập_lớn_256")) {   // nhập_lớn_128(): lấy số kế tiếp trong dữ liệu nhập, là số lớn
      const bit = làKhóa("nhập_lớn_128") ? 128 : 256; lấy(); cần("(");
      if (!là(")")) throw new Error(`${chỗ()}: "${t.v}" không nhận đối, viết ${t.v}()`);
      lấy(); return { nhập: true, lớn: bit };
    }
    if (làKhóa("nhập") || làKhóa("nhập_thực") || làKhóa("nhập_dài")) {
      const thực = làKhóa("nhập_thực"), dài = làKhóa("nhập_dài"); lấy(); cần("(");
      if (!là(")")) throw new Error(`${chỗ()}: "${t.v}" không nhận đối, viết ${t.v}()`);
      lấy(); return dài ? { nhập: true, thực, dài } : { nhập: true, thực };
    }
    if (làKhóa("số_thực_32")) {                       // số_thực_32(x): đổi sang số thực 32 bit (làm tròn về số gần nhất)
      if (!là("(", tk[i + 1])) throw new Error(`${chỗ()}: "${t.v}" đổi một số sang số thực 32 bit: ${t.v}(1.5), hay khai tham số, kết quả của hàm: hàm f(x: ${t.v}): ${t.v} { ... }`);
      return { đổiT32: đốiHàmToán(1)[0], từ: t.v, dòng: t.dòng };
    }
    if (làKhóa("số_lớn_128") || làKhóa("số_lớn_256")) {   // số_lớn_128(x), số_lớn_256(x): đổi số nguyên sang số lớn
      if (!là("(", tk[i + 1])) throw new Error(`${chỗ()}: "${t.v}" đổi một số nguyên sang số lớn: ${t.v}(1), hay khai tham số, kết quả của hàm: hàm f(n: ${t.v}): ${t.v} { ... }`);
      const bit = làKhóa("số_lớn_128") ? 128 : 256;
      return { đổiLớn: đốiHàmToán(1)[0], bit, từ: t.v, dòng: t.dòng };
    }
    if (làKhóa("số_dài_không_dấu")) {                // số_dài_không_dấu(x): 32 bit của x xem như số không âm, đổi sang số dài
      if (!là("(", tk[i + 1])) throw new Error(`${chỗ()}: "${t.v}" đổi một số nguyên sang số dài, xem 32 bit như số không âm: ${t.v}(-1) ra 4294967295`);
      return { đổiDài: đốiHàmToán(1)[0], khôngDấu: true, từ: t.v, dòng: t.dòng };
    }
    if (làKhóa("số_dài")) {                           // số_dài(x): đổi số nguyên sang số dài 64 bit
      if (!là("(", tk[i + 1])) throw new Error(`${chỗ()}: "${t.v}" đổi một số nguyên sang số dài: ${t.v}(1), hay khai tham số, kết quả của hàm: hàm f(n: ${t.v}): ${t.v} { ... }`);
      return { đổiDài: đốiHàmToán(1)[0], từ: t.v, dòng: t.dòng };
    }
    if (làKhóa("phần_nguyên")) return { phầnNguyên: đốiHàmToán(1)[0], dòng: t.dòng };
    const toán = HÀM_TOÁN.find(v => làKhóa(v));
    if (toán) return { toán, từ: t.v, đối: toán === "nhỏ_nhất" || toán === "lớn_nhất" ? đốiHàmToán(2) : đốiHàmToán(HAI_ĐỐI.has(toán) ? 2 : 1, HAI_ĐỐI.has(toán) ? 2 : 1), dòng: t.dòng };
    if (làKhóa("chuỗi_số")) return { chuỗiSố: đốiHàmToán(1)[0], từ: t.v, dòng: t.dòng };   // chuỗi_số(n): số nguyên, số dài ra chuỗi
    {                                                 // lấy từng chữ, cắt, tìm trong chuỗi (vị trí tính theo chữ, từ 0)
      const HÀM_CHUỖI = { mã_chữ: ["mã", 2, 2, "(s, i)"], chữ_từ_mã: ["chữ", 1, 1, "(mã)"], cắt_chuỗi: ["cắt", 3, 3, "(s, đầu, cuối)"], tìm_chuỗi: ["tìm", 2, 3, "(s, t) hay (s, t, từ)"] };
      const hc = Object.keys(HÀM_CHUỖI).find(v => làKhóa(v));
      if (hc) {
        const [loại, ít, nhiều, mẫu] = HÀM_CHUỖI[hc];
        if (!là("(", tk[i + 1])) throw new Error(`${chỗ()}: "${t.v}" là hàm có sẵn, viết ${t.v}${mẫu}`);
        const đầu = chỗ(), đối = đốiHàmToán(1, 3);
        if (đối.length < ít || đối.length > nhiều) throw new Error(`${đầu}: "${t.v}" nhận ${ít === nhiều ? `đúng ${ít}` : `${ít} hay ${nhiều}`} đối: ${t.v}${mẫu}`);
        return { chuỗiHàm: loại, đối, từ: t.v, dòng: t.dòng };
      }
    }
    if (làKhóa("tổng_mảng")) {                        // tổng_mảng(tên mảng)
      lấy(); cần("("); const u = lấy();
      if (!u || u.k !== "tên" || !là(")")) throw new Error(`${chỗ()}: "${t.v}" nhận tên một mảng, ví dụ ${t.v}(dãy)`);
      lấy(); return { tổngMảng: u.v, từ: t.v, dòng: t.dòng };
    }
    if (làKhóa("cộng_mảng") || làKhóa("nhân_mảng")) throw new Error(`${chỗ()}: "${t.v}" là lệnh ghi kết quả vào mảng đầu: ${t.v}(đích, a, b); nó không cho ra giá trị để tính tiếp`);
    if (làKhóa("độ_dài")) {
      lấy(); cần("(");
      const u = xem();
      if (u && u.k === "tên" && là(")", tk[i + 1])) { lấy(); lấy(); return { độDài: u.v, dòng: t.dòng }; }   // tên mảng hay biến chuỗi
      if (!u || là(")")) throw new Error(`${chỗ()}: "${t.v}" nhận tên một mảng hay một chuỗi, ví dụ ${t.v}(dãy)`);
      const x = biểuThức(); cần(")"); return { độDàiChuỗi: x, từ: t.v, dòng: t.dòng };
    }
    if (t.k === "chuỗi") { lấy(); return { chuỗiGT: t.v, dòng: t.dòng }; }
    if (làKhóa("danh_sách")) return { dsMới: đọcDanhSách(`"${t.v}"`), dòng: t.dòng };   // danh sách mới, rỗng
    if (làKhóa("lấy_cuối")) return { lấyCuối: đốiHàmToán(1)[0], từ: t.v, dòng: t.dòng };   // bỏ phần tử cuối, cho ra giá trị của nó
    if (làKhóa("thêm_vào")) throw new Error(`${chỗ()}: "${t.v}" là lệnh, không cho ra giá trị: viết thành một dòng riêng, ${t.v}(danhSách, giáTrị)`);
    if (làKhóa("chuỗi")) throw new Error(`${chỗ()}: "${t.v}" chỉ dùng để khai tham số hay kết quả của hàm là chuỗi, ví dụ hàm f(tên: ${t.v}): ${t.v} { ... }`);
    if (làKhóa("số_thực")) throw new Error(`${chỗ()}: ${lờiSốThực(t.v)}`);
    if (làKhóa("không")) throw new Error(`${chỗ()}: "${t.v}" đứng đầu một điều kiện; ở giữa phép tính thì đặt trong ngoặc: (${t.v} ...)`);
    if (làKhóa("và") || làKhóa("hoặc")) throw new Error(`${chỗ()}: "${t.v}" nối hai điều kiện, cần một điều kiện ở trước nó`);
    if (là(".")) throw new Error(`${chỗ()}: số thực viết đủ chữ số hai bên dấu chấm, ví dụ 3.0 hay 0.5`);
    throw new Error(`${chỗ()}: cần số, tên hoặc "(", gặp "${t.v}"`);
  };
  const tầng = (các, dưới) => () => {
    let tr = dưới();
    while (xem() && xem().k === "dấu" && các.includes(xem().v)) { const d = xem().dòng, op = lấy().v; tr = { op, trái: tr, phải: dưới(), dòng: d }; }
    return tr;
  };
  const nhân = tầng(["*", "/", "%"], đơn);
  const cộng = tầng(["+", "-"], nhân);
  const soSánh = () => {
    const tr = cộng();
    if (xem() && xem().k === "dấu" && ["==", "!=", "<", ">", "<=", ">="].includes(xem().v)) { const d = xem().dòng, op = lấy().v; return { op, trái: tr, phải: cộng(), dòng: d }; }
    return tr;
  };
  const phủ = () => { if (!làKhóa("không")) return soSánh(); const t = lấy(); return { phủ: phủ(), từ: t.v, dòng: t.dòng }; };
  const nối = (vai, dưới) => () => {               // và, hoặc: nối trái sang phải
    let tr = dưới();
    while (làKhóa(vai)) { const t = lấy(); tr = { logic: vai, từ: t.v, trái: tr, phải: dưới(), dòng: t.dòng }; }
    return tr;
  };
  const biểuThức = nối("hoặc", nối("và", phủ));

  const khốiLệnh = () => { cần("{"); const ds = []; while (!là("}")) { if (!xem()) throw new Error(`${chỗ()}: thiếu "}"`); ds.push(lệnh()); } lấy(); return ds; };
  const lệnh = () => {
    const t = xem(), d = t.dòng;
    let kq;
    if (làKhóa("biến")) {
      lấy(); const tên = cầnTên();
      if (là(":")) throw new Error(`${chỗ()}: biến mang kiểu của giá trị đầu, không ghi kiểu: viết biến ${tên} = 0.0 cho số thực, biến ${tên} = 0 cho số nguyên, biến ${tên} = "" cho chuỗi`);
      cần("="); kq = { khaiBáo: tên, giáTrị: biểuThức(), dòng: d }; }
    else if (làKhóa("trả_về")) { lấy(); kq = { trảVề: biểuThức(), dòng: d }; }
    else if (làKhóa("nếu")) {
      lấy(); cần("("); const đk = biểuThức(); cần(")");
      const có = khốiLệnh(); let không = [];
      if (làKhóa("không_thì")) { lấy(); không = làKhóa("nếu") ? [lệnh()] : khốiLệnh(); }
      kq = { nếu: đk, có, không, dòng: d };
    }
    else if (làKhóa("khi")) { lấy(); cần("("); const đk = biểuThức(); cần(")"); kq = { khi: đk, thân: khốiLệnh(), dòng: d }; }
    else if (làKhóa("cho")) {                        // cho i = đầu đến cuối { thân }
      lấy(); const v = xem();
      if (!v || v.k !== "tên") throw new Error(`${chỗ()}: sau "${t.v}" cần tên biến đếm, ví dụ: ${t.v} i = 1 ${từĐến} 10 { ... }${v ? `, gặp "${v.v}"` : ""}`);
      lấy();
      if (!là("=")) throw new Error(`${chỗ()}: sau "${t.v} ${v.v}" cần "=" rồi số đầu, ví dụ: ${t.v} ${v.v} = 1 ${từĐến} 10 { ... }${xem() ? `, gặp "${xem().v}"` : ""}`);
      lấy(); const đầu = biểuThức();
      if (!làKhóa("đến")) throw new Error(`${chỗ()}: vòng "${t.v}" cần "${từĐến}" rồi số cuối, ví dụ: ${t.v} ${v.v} = 1 ${từĐến} 10 { ... }${xem() ? `, gặp "${xem().v}"` : ""}`);
      lấy(); const cuối = biểuThức();
      kq = { cho: v.v, từ: t.v, đầu, cuối, thân: khốiLệnh(), dòng: d };
    }
    else if (làKhóa("thoát")) {
      lấy(); const sau = xem();
      if (sau && sau.k === "số" && sau.dòng === d) throw new Error(`Dòng ${d}: "${t.v}" trong câu không ghi số đi kèm; nó ra khỏi vòng lặp gần nhất`);
      kq = { thoátVòng: t.v, dòng: d };
    }
    else if (làKhóa("đến")) throw new Error(`Dòng ${d}: "${t.v}" chỉ dùng trong vòng đếm: ${từCho} i = 1 ${t.v} 10 { ... }`);
    else if (làKhóa("in")) {
      lấy(); cần("("); const phần = [];
      do { const t = xem(); phần.push(t && t.k === "chuỗi" && (là(",", tk[i + 1]) || là(")", tk[i + 1])) ? { chuỗi: lấy().v } : biểuThức()); } while (là(",") && lấy());
      cần(")"); kq = { in: phần };
    }
    else if (t.k === "tên" && là("[", tk[i + 1])) {   // a[i] = x; ds[i].x = ..., lưới[i][j] = ... (chuỗi hậu tố)
      const đích = đơn();
      if (!là("=") && "gọiGT" in đích) { kq = { gọiLệnh: đích, dòng: d }; if (là(";")) lấy(); return kq; }
      cần("=");
      kq = "phầnTử" in đích ? { gánPhầnTử: đích.phầnTử, chỉSố: đích.chỉSố, giáTrị: biểuThức(), dòng: d }
        : "trường" in đích ? { gánTrường: đích, giáTrị: biểuThức(), dòng: d } : { gánPhầnTửDS: đích, giáTrị: biểuThức(), dòng: d };
    }
    else if (làKhóa("cộng_mảng") || làKhóa("nhân_mảng")) {   // cộng_mảng(đích, a, b): đích[i] = a[i] + b[i] với mọi i
      lấy(); cần("("); const tên = [];
      for (let k = 0; k < 3; k++) {
        const u = lấy(); if (!u || u.k !== "tên") throw new Error(`Dòng ${d}: "${t.v}" nhận ba tên mảng: ${t.v}(đích, a, b)${u ? `, gặp "${u.v}"` : ""}`);
        tên.push(u.v); if (k < 2) { if (!là(",")) throw new Error(`Dòng ${d}: "${t.v}" nhận ba tên mảng: ${t.v}(đích, a, b)`); lấy(); }
      }
      cần(")"); kq = { phépMảng: làKhóa("cộng_mảng", t) ? "+" : "*", đích: tên[0], a: tên[1], b: tên[2], từ: t.v, dòng: d };
    }
    else if (làKhóa("chuỗi_số")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một chuỗi, cần cất vào đâu đó, ví dụ: biến s = ${t.v}(n)`);
    else if (["mã_chữ", "chữ_từ_mã", "cắt_chuỗi", "tìm_chuỗi"].some(v => làKhóa(v))) throw new Error(`Dòng ${d}: "${t.v}" cho ra một ${làKhóa("mã_chữ", t) || làKhóa("tìm_chuỗi", t) ? "số" : "chuỗi"}, cần cất vào đâu đó, ví dụ: biến x = ${t.v}(...)`);
    else if (làKhóa("tổng_mảng")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số, cần cất vào đâu đó, ví dụ: biến s = ${t.v}(dãy)`);
    else if (làKhóa("mảng")) kq = { khaiMảng: đọcMảng() };   // mảng khai trong hàm: mỗi lần gọi hàm một mảng riêng
    else if (làKhóa("hằng")) throw new Error(`Dòng ${d}: hằng khai báo ở ngoài hàm (mọi hàm dùng chung), không khai trong hàm`);
    else if (làKhóa("nhập")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số, cần cất vào đâu đó, ví dụ: biến n = ${t.v}()`);
    else if (làKhóa("nhập_dài")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số dài, cần cất vào đâu đó, ví dụ: biến n = ${t.v}()`);
    else if (làKhóa("nhập_lớn_128") || làKhóa("nhập_lớn_256")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số lớn, cần cất vào đâu đó, ví dụ: biến n = ${t.v}()`);
    else if (làKhóa("số_thực_32")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số thực 32 bit, cần cất vào đâu đó, ví dụ: biến x = ${t.v}(1.5)`);
    else if (làKhóa("số_dài_không_dấu")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số dài, cần cất vào đâu đó, ví dụ: biến n = ${t.v}(-1)`);
    else if (làKhóa("số_dài")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số dài, cần cất vào đâu đó, ví dụ: biến n = ${t.v}(1)`);
    else if (làKhóa("số_lớn_128") || làKhóa("số_lớn_256")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số lớn, cần cất vào đâu đó, ví dụ: biến n = ${t.v}(1)`);
    else if (làKhóa("nhập_thực")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số thực, cần cất vào đâu đó, ví dụ: biến x = ${t.v}()`);
    else if (làKhóa("phần_nguyên")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số, cần cất vào đâu đó, ví dụ: biến n = ${t.v}(x)`);
    else if (HÀM_TOÁN.some(v => làKhóa(v))) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số, cần cất vào đâu đó, ví dụ: biến y = ${t.v}(${làKhóa("nhỏ_nhất") || làKhóa("lớn_nhất") ? "a, b" : làKhóa("lũy_thừa") ? "a, n" : Object.keys(PHÉP_BIT).some(v => làKhóa(v)) ? "a, b" : "x"})`);
    else if (làKhóa("độ_dài")) throw new Error(`Dòng ${d}: "${t.v}" cho ra một số, cần cất vào đâu đó, ví dụ: biến n = ${t.v}(dãy)`);
    else if (làKhóa("số_thực")) throw new Error(`Dòng ${d}: ${lờiSốThực(t.v)}`);
    else if (làKhóa("chuỗi")) throw new Error(`Dòng ${d}: "${t.v}" chỉ dùng để khai tham số hay kết quả của hàm là chuỗi, ví dụ hàm f(tên: ${t.v}): ${t.v} { ... }`);
    else if (t.k === "tên" && là("=", tk[i + 1])) { lấy(); lấy(); kq = { gán: t.v, giáTrị: biểuThức(), dòng: d }; }
    else if (t.k === "tên" && là(".", tk[i + 1])) {   // p.x = giá trị (gán trường của cấu trúc), p.ds[i] = giá trị
      const đích = đơn();
      if (!là("=") && "gọiGT" in đích) { kq = { gọiLệnh: đích, dòng: d }; if (là(";")) lấy(); return kq; }
      if (!là("=") || !("trường" in đích || "phầnTửDS" in đích)) throw new Error(`Dòng ${d}: lệnh bắt đầu bằng "${t.v}." phải là gán trường, ví dụ ${t.v}.x = 1`);
      lấy(); kq = "trường" in đích ? { gánTrường: đích, giáTrị: biểuThức(), dòng: d } : { gánPhầnTửDS: đích, giáTrị: biểuThức(), dòng: d };
    }
    else if (làKhóa("thêm_vào")) { const [ds, giáTrị] = đốiHàmToán(2, 2); kq = { thêmVào: ds, giáTrị, từ: t.v, dòng: d }; }   // thêm_vào(ds, x)
    else if (làKhóa("lấy_cuối")) kq = { bỏGiáTrị: đơn(), dòng: d };   // lấy_cuối(ds) đứng làm lệnh: bỏ giá trị
    else if (t.k === "tên" && là("(", tk[i + 1])) kq = { gọiLệnh: đơn(), dòng: d };   // gọi hàm làm một lệnh: bỏ số hàm trả về
    else throw new Error(`Dòng ${d}: không hiểu lệnh bắt đầu bằng "${t.v}"`);
    if (là(",") && tk[i - 1].k === "số" && tk[i + 1] && tk[i + 1].k === "số")
      throw new Error(`Dòng ${xem().dòng}: số thực viết bằng dấu chấm, không dùng dấu phẩy: viết ${tk[i - 1].thô}.${tk[i + 1].thô}, không phải ${tk[i - 1].thô},${tk[i + 1].thô}`);
    if (là(";")) lấy();
    return kq;
  };

  // ": số_thực" sau một tham số, sau ngoặc đóng của hàm hay sau khai báo mảng; sau dấu : chỉ có số_thực (số nguyên thì không ghi gì)
  const kiểuSau = (của) => { if (!là(":")) return false; lấy(); return đọcKiểu(của); };
  // danh_sách hay danh_sách() là danh sách số nguyên; danh_sách(kiểu) là danh sách phần tử kiểu đó (kể cả danh sách lồng nhau)
  const đọcDanhSách = của => {
    lấy(); if (!là("(")) return "ds:" + NGUYÊN;
    lấy(); if (là(")")) { lấy(); return "ds:" + NGUYÊN; }
    const k = đọcKiểu(`phần tử của ${của}`, true); cần(")");
    if (k === T32 || k === L128 || k === L256) throw new Error(`${chỗ()}: bản này chưa có danh sách ${k === T32 ? "số thực 32 bit" : "số lớn"}`);
    return "ds:" + k;
  };
  // hàm(kiểu, ...) [: kiểu] là kiểu của một hàm làm giá trị (kết quả không ghi là số nguyên)
  const đọcKiểuHàm = của => {
    const t = lấy(); cần("("); const tham = [];
    while (!là(")")) { tham.push(đọcKiểu(`tham số của kiểu ${t.v}(...)`, true)); if (là(",")) lấy(); else break; }
    cần(")"); const kq = là(":") ? (lấy(), đọcKiểu(`kết quả của kiểu ${t.v}(...)`, true)) : NGUYÊN;
    for (const k of [...tham, kq]) if (k === T32 || k === L128 || k === L256) throw new Error(`${chỗ()}: hàm làm giá trị bản này chưa nhận, trả ${k === T32 ? "số thực 32 bit" : "số lớn"} (${của})`);
    return "fn:" + JSON.stringify([tham, kq]);
  };
  // trongNgoặc: kiểu viết trong ngoặc của hàm(...) hay danh_sách(...), nơi số nguyên phải ghi rõ là số_nguyên. Ngoài ngoặc
  // ghi số_nguyên cũng được: tham số, kết quả của hàm ghi rõ thì không suy kiểu nữa
  const đọcKiểu = (của, trongNgoặc = false) => {
    if (làKhóa("số_nguyên")) { lấy(); return NGUYÊN; }
    if (làKhóa("danh_sách")) return đọcDanhSách(của);
    if (làKhóa("hàm")) return đọcKiểuHàm(của);
    if (làKhóa("chuỗi")) { lấy(); return CHUỖI; }
    if (làKhóa("số_dài")) { lấy(); return DÀI; }
    if (làKhóa("số_thực_32")) { lấy(); return T32; }
    if (làKhóa("số_lớn_128")) { lấy(); return L128; }
    if (làKhóa("số_lớn_256")) { lấy(); return L256; }
    if (xem() && xem().k === "tên" && tênCấuTrúc.has(xem().v)) return "ct:" + lấy().v;
    if (!làKhóa("số_thực")) throw new Error(`${chỗ()}: ${của.startsWith("phần tử của") ? `trong ngoặc của ${của.slice(12)}` : `sau dấu ":" của ${của}`} chỉ viết ${từSốThực}, ${từSốThực32}, ${từSốDài}, ${từSốLớn128}, ${từSốLớn256} hay ${từChuỗi} (số nguyên ghi ${từCủa(gói, ...VAI.số_nguyên)} hay không ghi gì)${xem() ? `, gặp "${xem().v}"` : ""}; viết được cả tên một cấu trúc đã khai hay ${từCủa(gói, ...VAI.danh_sách)}(...)`);
    lấy(); return THỰC;
  };
  // MẢNG tên [ số hay hằng ] [ : số_thực | : số_dài ] (ngoài hàm hay trong hàm, cùng một cách viết)
  const đọcMảng = () => {
    const d = lấy().dòng, tên = cầnTên(); cần("[");
    const t = lấy();
    if (!t || !(t.k === "tên" || (t.k === "số" && !t.thực))) throw new Error(`Dòng ${d}: mảng "${tên}" cần số phần tử là một số nguyên viết sẵn hay một hằng, ví dụ ${tên}[10]`);
    cần("]"); const k = kiểuSau(`mảng "${tên}"`);
    if (làTC(k)) throw new Error(`Dòng ${d}: mảng chỉ chứa số; muốn nhiều ${làCT(k) ? "cấu trúc" : "danh sách"} thì dùng danh_sách(${làCT(k) ? tênCT(k) : "..."}) (mảng "${tên}")`);
    if (k === CHUỖI) throw new Error(`Dòng ${d}: bản này chưa có mảng chuỗi (mảng "${tên}" chứa số nguyên, hay số thực khi ghi : ${từSốThực}, số dài khi ghi : ${từSốDài})`);
    return { tên, dài: t.k === "tên" ? { hằng: t.v } : t.v, thực: k === THỰC, lm: k || NGUYÊN, dòng: d };
  };
  const dsHàm = [], dsMảng = [], dsHằng = [], dsCấuTrúc = [], chạyThẳng = [], dòngCủaHàm = new Map();
  while (xem()) {
    if (làKhóa("cấu_trúc")) {                         // cấu_trúc Tên { trường, trường: kiểu, ... }
      const k = lấy(), d = k.dòng, tên = cầnTên(), trường = [];
      if (!là("{")) throw new Error(`Dòng ${d}: ${k.v} "${tên}" cần các trường trong { }, ví dụ ${k.v} ${tên} { x: ${từSốThực}, y: ${từSốThực} }`);
      lấy();
      while (!là("}")) {
        if (!xem()) throw new Error(`${chỗ()}: thiếu "}" của ${k.v} "${tên}"`);
        const dt = xem().dòng, tt = cầnTên(); trường.push({ tên: tt, k: kiểuSau(`trường "${tt}"`) || NGUYÊN, dòng: dt });
        if (là(",") || là(";")) lấy();
      }
      lấy(); dsCấuTrúc.push({ tên, trường, dòng: d, từ: k.v }); if (là(";")) lấy(); continue;
    }
    if (làKhóa("mảng")) { dsMảng.push(đọcMảng()); if (là(";")) lấy(); continue; }
    if (làKhóa("hằng")) {                             // hằng tên = số, hay = -số
      const k = lấy(), d = k.dòng, tên = cầnTên(); cần("=");
      const âm = là("-") ? (lấy(), true) : false, t = lấy();
      if (!t || t.k !== "số") throw new Error(`Dòng ${d}: hằng "${tên}" cần giá trị là một số viết sẵn, ví dụ ${k.v} ${tên} = 10 hay ${k.v} ${tên} = 2.5`);
      if (là(";")) lấy();
      dsHằng.push({ tên, số: âm ? -t.v : t.v, thực: t.thực, thô: (âm ? "-" : "") + t.thô, dòng: d }); continue;
    }
    if (!làKhóa("hàm")) {
      // Lệnh viết thẳng ngoài hàm (bài chạy thẳng): gom theo thứ tự vào hàm ẩn TÊN_CHẠY_THẲNG, chạy từ trên xuống
      if (xem().k === "dấu") throw new Error(`${chỗ()}: phải bắt đầu bằng từ khai báo hàm (hoặc mảng, hằng), gặp "${xem().v}"`);
      chạyThẳng.push(lệnh()); continue;
    }
    const dòngHàm = lấy().dòng, tên = cầnTên(), thamSố = []; cần("(");
    if (dòngCủaHàm.has(tên)) throw new Error(`Dòng ${dòngHàm}: hàm "${tên}" đã khai ở dòng ${dòngCủaHàm.get(tên)}, hai hàm không được trùng tên`);
    dòngCủaHàm.set(tên, dòngHàm);
    while (!là(")")) {
      const tên = cầnTên();
      if (là("[")) {                                  // tham số mảng: tên[]
        lấy();
        if (!là("]")) throw new Error(`${chỗ()}: tham số mảng viết ${tên}[], không ghi số phần tử (hàm nhận mảng dài bao nhiêu cũng được; biết số phần tử bằng độ_dài(${tên}))`);
        lấy();
        const k = kiểuSau(`tham số mảng "${tên}"`);
        if (làTC(k)) throw new Error(`${chỗ()}: mảng chỉ chứa số; muốn nhiều ${làCT(k) ? "cấu trúc" : "danh sách"} thì dùng danh_sách (tham số mảng "${tên}")`);
        if (k === CHUỖI) throw new Error(`${chỗ()}: bản này chưa có mảng chuỗi (tham số mảng "${tên}")`);
        thamSố.push({ tên, mảng: true, thực: k === THỰC, lm: k || NGUYÊN });
      } else { const k = kiểuSau(`tham số "${tên}"`); thamSố.push({ tên, mảng: false, suy: k === false, thực: k === THỰC, chuỗi: k === CHUỖI, dài: k === DÀI, t32: k === T32, lớn: k === L128 ? 128 : k === L256 ? 256 : 0, ct: làTC(k) ? k : null }); }
      if (là(",")) lấy(); else break;
    }
    cần(")");
    const kt = kiểuSau(`hàm "${tên}"`);
    dsHàm.push({ tên, thamSố, dòng: dòngHàm, suyTrả: kt === false, trảThực: kt === THỰC, trảChuỗi: kt === CHUỖI, trảDài: kt === DÀI, trảT32: kt === T32, trảLớn: kt === L128 ? 128 : kt === L256 ? 256 : 0, trảCt: làTC(kt) ? kt : null, thân: khốiLệnh() });
  }
  if (chạyThẳng.length) {
    if (dsHàm.some(h => h.tên === TÊN_CHẠY_THẲNG)) throw new Error(`Bài có lệnh viết thẳng ngoài hàm thì không đặt tên hàm là "${TÊN_CHẠY_THẲNG}" (tên này dành cho phần chạy thẳng)`);
    dsHàm.unshift({ tên: TÊN_CHẠY_THẲNG, thamSố: [], trảThực: false, trảChuỗi: false, trảDài: false, thân: chạyThẳng });
  }
  if (dsHàm.length === 0) throw new Error("Câu rỗng: chưa có hàm nào");
  dsHàm.mảng = dsMảng; dsHàm.hằng = dsHằng; dsHàm.cấuTrúc = dsCấuTrúc;          // mảng, hằng của cả bài đi kèm danh sách hàm
  return dsHàm;
}

// ---- Sinh lệnh tầng 3 bằng từ của chính gói đó ----
const PHÉP = { "+": 106, "-": 107, "*": 108, "/": 109, "%": 111, "==": 70, "!=": 71, "<": 72, ">": 74, "<=": 76, ">=": 78 };
const PHÉP_DÀI = { "+": 124, "-": 125, "*": 126, "/": 127, "%": 129, "==": 81, "!=": 82, "<": 83, ">": 85, "<=": 87, ">=": 89 };
const PHÉP_THỰC = { "+": 160, "-": 161, "*": 162, "/": 163, "==": 97, "!=": 98, "<": 99, ">": 100, "<=": 101, ">=": 102 };
const SO_SÁNH = new Set(["==", "!=", "<", ">", "<=", ">="]);
const làCT = k => typeof k === "string" && k.startsWith("ct:"), tênCT = k => k.slice(3);   // kiểu cấu trúc: "ct:" + tên
const làDS = k => typeof k === "string" && k.startsWith("ds:"), phầnTửCủa = k => k.slice(3);   // danh sách: "ds:" + kiểu phần tử
const làFN = k => typeof k === "string" && k.startsWith("fn:"), kiểuFN = k => JSON.parse(k.slice(3));   // hàm làm giá trị: "fn:" + [[tham...], kết quả]
const làTC = k => làCT(k) || làDS(k) || làFN(k);                  // kiểu tham chiếu (giá trị là chỗ trong bộ nhớ): cấu trúc, danh sách
const NGUYÊN = "nguyên", THỰC = "thực", CHUỖI = "chuỗi", DÀI = "dài", VÉC = "128", T32 = "thực32", L128 = "lớn128", L256 = "lớn256";   // thực32: số thực 32 bit (f32)
const PHÉP_T32 = { "+": 146, "-": 147, "*": 148, "/": 149, "==": 91, "!=": 92, "<": 93, ">": 94, "<=": 95, ">=": 96 };   // 128: chỗ giữ 128 bit (lệnh song song), chỉ trình dịch dùng   // dài: số nguyên 64 bit (i64)   // chuỗi: trong máy là số nguyên chỉ chỗ [số chữ, số byte, byte UTF-8]
const VÙNG_MẢNG_TRONG = 1 << 20, VÙNG_CHUỖI = 1 << 20;   // vùng chuỗi mới: ít nhất 1 MiB                     // vùng mảng khai trong hàm: ít nhất 1 MiB

// ---- Số lớn (128 bit, 256 bit) ----
// Trong máy, số lớn là 2 (128 bit) hay 4 (256 bit) số 64 bit ("mảnh"), mảnh thấp trước, bù hai như số nguyên thường. Biến số
// lớn giữ ở 2 hay 4 biến số dài liền nhau; trên ngăn xếp là 2 hay 4 số dài, mảnh cao nhất ở trên cùng. Mọi phép tính cho
// đúng kết quả toán học rồi quay vòng trong 128 (256) bit, như số nguyên thường quay vòng trong 32 bit; chia cho 0 thì dừng.
// Phép tính làm bằng hàm phụ trình dịch tự thêm vào bài (chỉ những hàm bài dùng): tên bắt đầu bằng "_." (người viết không
// đặt được tên có dấu chấm, nên không trùng), nhận các mảnh làm tham số số dài, ghi kết quả vào ô số lớn trong bộ nhớ (vị trí
// biết khi xếp xong bộ nhớ) rồi trả số nguyên 0; nơi gọi đọc kết quả ở đó ngay sau khi gọi. Hàm phụ không gọi hàm nào khác
// nên ô dùng chung không bị ghi đè giữa chừng. Ô số lớn: 64 byte kết quả (thương rồi số dư), rồi 80 byte chữ số để in.
const TÊN_PHÉP_LỚN = { "+": "+", "-": "-", "*": "*", "/": "/", so: "<>", in: "10.", chữ: "=10.", thực: "~" };
const tênPhépLớn = (phép, N) => `_.${TÊN_PHÉP_LỚN[phép]}${64 * N}`;
const CỠ_Ô_LỚN = 144, CHỮ_Ô_LỚN = 64;                 // ô số lớn: 64 byte kết quả, rồi chỗ cho 80 chữ (78 chữ số và dấu trừ là đủ)
function sinhPhépLớn(phép, N, từ, ô) {
  const W = { lấy: từ(1, 32), gán: từ(1, 33), gánGiữ: từ(1, 34), nạp: từ(1, 65), nạpDài: từ(1, 66), cộngDài: từ(1, 124), trừ: từ(1, 107),
    nhânDài: từ(1, 126), cộng: từ(1, 106), nhỏHơnDài: từ(1, 83), lớnHơnDài: từ(1, 85), nhỏHơnKD: từ(1, 84), lớnHơnKD: từ(1, 86),
    bằngKhôngDài: từ(1, 80), bằngKhông: từ(1, 69), chiaKD: từ(1, 128), dưKD: từ(1, 130), và: từ(1, 131), hoặc: từ(1, 132),
    hoặcLoại: từ(1, 133), dịchTrái: từ(1, 134), dịchPhảiKD: từ(1, 136), đổiKD: từ(1, 173), đổiNguyên: từ(1, 167), chiaDài: từ(1, 127),
    lưuÔDài: từ(1, 55), lưuByte: từ(1, 58), ghiChuỗi: từ(3, 2), trảVề: từ(1, 15), nếuLàm: từ(1, [4, 64]), lặp: từ(1, [3, 64]),
    thoátNếu: từ(1, 13), hết: từ(1, 11), bỏ: từ(1, 26), hàm: từ(0, 1), thamSốDài: từ(0, 8), biến: từ(0, 2), biếnDài: từ(0, 10),
    đếm0Đầu: từ(1, 121), đổiThựcKD: từ(1, 186), nạpThực: từ(1, 68), nhânThực: từ(1, 162), chiaThực: từ(1, 163), đổiDấuThực: từ(1, 154),
    kếtQuảThực: từ(0, 7), biếnThực: từ(0, 5), khác0: từ(1, 82) };
  const sốTham = phép === "in" || phép === "chữ" || phép === "thực" ? N : 2 * N, dòng = [], kiểuBiến = []; let thụt = 1;
  const viết = x => { const lề = "  ".repeat(thụt); dòng.push(typeof x === "function" ? () => lề + x() : lề + x); };
  const mở = x => { viết(x); thụt++; }, đóng = () => { thụt--; viết(W.hết); };
  const cấp = k => { kiểuBiến.push(k); return sốTham + kiểuBiến.length - 1; }, dài = () => cấp("dài"), nguyên = () => cấp("nguyên");
  const a = [...Array(N).keys()], b = a.map(k => N + k);
  const lưu = (vị, giáTrị) => { viết(`${W.nạp} 0`); giáTrị(); viết(() => `${W.lưuÔDài} ${ô() + vị}`); };   // ghi 8 byte vào ô + vị
  const thấp32 = () => { viết(W.đổiNguyên); viết(W.đổiKD); };                // giữ 32 bit thấp của số dài trên ngăn xếp
  const đổiDấu = (x, c, t) => {                     // x = -x tại chỗ: đảo bit rồi cộng 1, nhớ chạy lên mảnh cao
    viết(`${W.nạpDài} 1`); viết(`${W.gán} ${c}`);
    x.forEach((v, k) => {
      viết(`${W.lấy} ${v}`); viết(`${W.nạpDài} -1`); viết(W.hoặcLoại); viết(`${W.lấy} ${c}`); viết(W.cộngDài); viết(`${W.gánGiữ} ${t}`); viết(`${W.gán} ${v}`);
      if (k < N - 1) { viết(`${W.lấy} ${t}`); viết(W.bằngKhôngDài); viết(W.đổiKD); viết(`${W.lấy} ${c}`); viết(W.và); viết(`${W.gán} ${c}`); }
    });
  };
  const bằngKhông = x => { x.forEach((v, k) => { viết(`${W.lấy} ${v}`); if (k) viết(W.hoặc); }); viết(W.bằngKhôngDài); };   // 1 khi mọi mảnh là 0
  if (phép === "+" || phép === "-") {               // cộng từng mảnh, nhớ 0/1 sang mảnh kế; trừ là cộng với số đảo bit, nhớ đầu là 1
    const s = dài(), r = dài(), c = dài(), c1 = dài();
    viết(`${W.nạpDài} ${phép === "-" ? 1 : 0}`); viết(`${W.gán} ${c}`);
    a.forEach(k => {
      viết(`${W.lấy} ${a[k]}`); viết(`${W.lấy} ${b[k]}`); if (phép === "-") { viết(`${W.nạpDài} -1`); viết(W.hoặcLoại); }
      viết(W.cộngDài); viết(`${W.gánGiữ} ${s}`);
      if (k < N - 1) { viết(`${W.lấy} ${a[k]}`); viết(W.nhỏHơnKD); viết(W.đổiKD); viết(`${W.gán} ${c1}`); } else viết(W.bỏ);
      viết(`${W.lấy} ${s}`); viết(`${W.lấy} ${c}`); viết(W.cộngDài); viết(`${W.gán} ${r}`);
      lưu(8 * k, () => viết(`${W.lấy} ${r}`));
      if (k < N - 1) { viết(`${W.lấy} ${r}`); viết(`${W.lấy} ${s}`); viết(W.nhỏHơnKD); viết(W.đổiKD); viết(`${W.lấy} ${c1}`); viết(W.hoặc); viết(`${W.gán} ${c}`); }
    });
  }
  else if (phép === "*") {                          // nhân kiểu đặt tính trên từng nửa 32 bit, chỉ giữ 64N bit thấp:
    const H = 2 * N, x = a.flatMap(() => [dài(), dài()]), y = a.flatMap(() => [dài(), dài()]), r = x.map(() => dài()), t = dài(), nhớ = dài();
    [[x, a], [y, b]].forEach(([đích, nguồn]) => đích.forEach((v, i) => {   // x*y + r + nhớ không quá 2^64 - 1, không tràn
      viết(`${W.lấy} ${nguồn[i >> 1]}`); if (i & 1) { viết(`${W.nạpDài} 32`); viết(W.dịchPhảiKD); } thấp32(); viết(`${W.gán} ${v}`);
    }));
    for (let i = 0; i < H; i++) for (let j = 0; i + j < H; j++) {
      viết(`${W.lấy} ${x[i]}`); viết(`${W.lấy} ${y[j]}`); viết(W.nhânDài); viết(`${W.lấy} ${r[i + j]}`); viết(W.cộngDài);
      if (j) { viết(`${W.lấy} ${nhớ}`); viết(W.cộngDài); }
      viết(`${W.gánGiữ} ${t}`); thấp32(); viết(`${W.gán} ${r[i + j]}`);
      if (i + j < H - 1) { viết(`${W.lấy} ${t}`); viết(`${W.nạpDài} 32`); viết(W.dịchPhảiKD); viết(`${W.gán} ${nhớ}`); }
    }
    a.forEach(k => lưu(8 * k, () => { viết(`${W.lấy} ${r[2 * k + 1]}`); viết(`${W.nạpDài} 32`); viết(W.dịchTrái); viết(`${W.lấy} ${r[2 * k]}`); viết(W.hoặc); }));
  }
  else if (phép === "so") {                         // so từ mảnh cao: mảnh cao so có dấu, các mảnh dưới so không dấu; ra -1, 0, 1
    for (let k = N - 1; k >= 0; k--) [[k === N - 1 ? W.nhỏHơnDài : W.nhỏHơnKD, -1], [k === N - 1 ? W.lớnHơnDài : W.lớnHơnKD, 1]].forEach(([so, ra]) => {
      viết(`${W.lấy} ${a[k]}`); viết(`${W.lấy} ${b[k]}`); viết(so); mở(W.nếuLàm); viết(`${W.nạp} ${ra}`); viết(W.trảVề); đóng();
    });
  }
  else if (phép === "/") {                          // chia bỏ phần lẻ về phía 0 (như số nguyên): chia trên trị tuyệt đối, kiểu
    const âmA = nguyên(), âmB = nguyên(), i = nguyên(), r = a.map(() => dài()), d = a.map(() => dài()), mượn = dài(), t = dài(), c = dài();
    bằngKhông(b); mở(W.nếuLàm); viết(`${W.nạpDài} 1`); viết(`${W.nạpDài} 0`); viết(W.chiaDài); viết(W.bỏ); đóng();   // chia cho 0: máy dừng, báo chia cho 0
    [[a, âmA], [b, âmB]].forEach(([x, âm]) => {     // đặt tính nhị phân: dịch (r:a) sang trái 1 bit, r >= b thì r = r - b và bit
      viết(`${W.lấy} ${x[N - 1]}`); viết(`${W.nạpDài} 0`); viết(W.nhỏHơnDài); viết(`${W.gánGiữ} ${âm}`); mở(W.nếuLàm); đổiDấu(x, c, t); đóng();
    });                                              // thương vào chỗ bit vừa trống của a. Số nhỏ nhất đổi dấu vẫn là chính nó, đọc
    viết(`${W.nạp} ${64 * N}`); viết(`${W.gán} ${i}`); mở(W.lặp);   // không dấu là đúng 2^(64N-1), nên chia vẫn đúng; nhỏ nhất / -1 quay vòng
    const dịch = (x, vào) => { for (let k = N - 1; k >= 0; k--) {
      viết(`${W.lấy} ${x[k]}`); viết(`${W.nạpDài} 1`); viết(W.dịchTrái);
      if (k || vào !== null) { viết(`${W.lấy} ${k ? x[k - 1] : vào}`); viết(`${W.nạpDài} 63`); viết(W.dịchPhảiKD); viết(W.hoặc); }
      viết(`${W.gán} ${x[k]}`);
    } };
    dịch(r, a[N - 1]); dịch(a, null);
    viết(`${W.nạpDài} 0`); viết(`${W.gán} ${mượn}`);
    a.forEach(k => {                                 // d = r - b, mượn 0/1 sang mảnh kế
      viết(`${W.lấy} ${r[k]}`); viết(`${W.lấy} ${b[k]}`); viết(từ(1, 125)); viết(`${W.gánGiữ} ${t}`); viết(`${W.lấy} ${mượn}`); viết(từ(1, 125)); viết(`${W.gán} ${d[k]}`);
      viết(`${W.lấy} ${r[k]}`); viết(`${W.lấy} ${b[k]}`); viết(W.nhỏHơnKD); viết(W.đổiKD); viết(`${W.lấy} ${t}`); viết(`${W.lấy} ${mượn}`); viết(W.nhỏHơnKD); viết(W.đổiKD); viết(W.hoặc); viết(`${W.gán} ${mượn}`);
    });
    viết(`${W.lấy} ${mượn}`); viết(W.bằngKhôngDài); mở(W.nếuLàm);
    a.forEach(k => { viết(`${W.lấy} ${d[k]}`); viết(`${W.gán} ${r[k]}`); });
    viết(`${W.lấy} ${a[0]}`); viết(`${W.nạpDài} 1`); viết(W.hoặc); viết(`${W.gán} ${a[0]}`); đóng();
    viết(`${W.lấy} ${i}`); viết(`${W.nạp} 1`); viết(W.trừ); viết(`${W.gánGiữ} ${i}`); viết(`${W.thoátNếu} 0`); đóng();
    viết(`${W.lấy} ${âmA}`); viết(`${W.lấy} ${âmB}`); viết(từ(1, 115)); mở(W.nếuLàm); đổiDấu(a, c, t); đóng();   // thương âm khi hai số khác dấu
    viết(`${W.lấy} ${âmA}`); mở(W.nếuLàm); đổiDấu(r, c, t); đóng();                                              // số dư cùng dấu số bị chia
    a.forEach(k => lưu(8 * k, () => viết(`${W.lấy} ${a[k]}`))); a.forEach(k => lưu(8 * (N + k), () => viết(`${W.lấy} ${r[k]}`)));
  }
  else if (phép === "thực") {                      // số thực gần nhất (chẵn khi đúng giữa): tìm mảnh cao nhất khác 0, lấy 64 bit
    const âm = nguyên(), s = dài(), cửa = dài(), c = dài(), t = dài(), kq = cấp("thực");   // bắt đầu từ bit 1 cao nhất (đếm bit 0 đầu),
    viết(`${W.lấy} ${a[N - 1]}`); viết(`${W.nạpDài} 0`); viết(W.nhỏHơnDài); viết(`${W.gánGiữ} ${âm}`); mở(W.nếuLàm); đổiDấu(a, c, t); đóng();   // bit thấp hơn còn khác 0
    for (let k = N - 1; k >= 0; k--) {             // thì gộp vào bit 0 (đủ để làm tròn đúng, vì 64 bit dư 11 bit so với 53 bit của số thực);
      viết(`${W.lấy} ${a[k]}`); viết(`${W.nạpDài} 0`); viết(W.khác0); mở(W.nếuLàm);   // đổi 64 bit đó ra số thực (máy làm tròn đúng), rồi nhân
      viết(`${W.lấy} ${a[k]}`); viết(W.đếm0Đầu); viết(`${W.gán} ${s}`);               // chia lũy thừa của 2 (đúng tuyệt đối)
      viết(`${W.lấy} ${a[k]}`); viết(`${W.lấy} ${s}`); viết(W.dịchTrái);
      if (k > 0) {
        viết(`${W.lấy} ${a[k - 1]}`); viết(`${W.nạpDài} 1`); viết(W.dịchPhảiKD); viết(`${W.nạpDài} 63`); viết(`${W.lấy} ${s}`); viết(từ(1, 125)); viết(W.dịchPhảiKD); viết(W.hoặc);
        viết(`${W.lấy} ${a[k - 1]}`); viết(`${W.lấy} ${s}`); viết(W.dịchTrái);
        for (let j = k - 2; j >= 0; j--) { viết(`${W.lấy} ${a[j]}`); viết(W.hoặc); }
        viết(`${W.nạpDài} 0`); viết(W.khác0); viết(W.đổiKD); viết(W.hoặc);
      }
      viết(`${W.gán} ${cửa}`); viết(`${W.lấy} ${cửa}`); viết(W.đổiThựcKD);
      if (k > 0) { viết(`${W.nạpThực} ${2 ** (64 * k)}`); viết(W.nhânThực); }
      viết(`${W.nạpDài} 1`); viết(`${W.lấy} ${s}`); viết(W.dịchTrái); viết(W.đổiThựcKD); viết(W.chiaThực); viết(`${W.gán} ${kq}`);
      viết(`${W.lấy} ${âm}`); mở(W.nếuLàm); viết(`${W.lấy} ${kq}`); viết(W.đổiDấuThực); viết(`${W.gán} ${kq}`); đóng();
      viết(`${W.lấy} ${kq}`); viết(W.trảVề); đóng();
    }
    viết(`${W.nạpThực} 0.0`); dòng.push(W.hết);   // mọi mảnh là 0
  }
  else if (phép === "in" || phép === "chữ") {       // viết ra chữ số thập phân: chia trị tuyệt đối cho 10 nhiều lần (chia từng nửa 32
    const âm = nguyên(), p = nguyên(), dư = dài(), cur = dài(), qc = dài(), c = dài(), t = dài();   // bit từ trên xuống, số dư nhỏ hơn 10 nên
    viết(`${W.lấy} ${a[N - 1]}`); viết(`${W.nạpDài} 0`); viết(W.nhỏHơnDài); viết(`${W.gánGiữ} ${âm}`); mở(W.nếuLàm); đổiDấu(a, c, t); đóng();   // dư * 2^32 + nửa không tràn)
    viết(() => `${W.nạp} ${ô() + CỠ_Ô_LỚN}`); viết(`${W.gán} ${p}`); mở(W.lặp);   // chữ số ghi lùi từ cuối ô về trước
    viết(`${W.nạpDài} 0`); viết(`${W.gán} ${dư}`);
    for (let k = N - 1; k >= 0; k--) {
      const nửa = cao => { viết(`${W.lấy} ${dư}`); viết(`${W.nạpDài} 32`); viết(W.dịchTrái); viết(`${W.lấy} ${a[k]}`); if (cao) { viết(`${W.nạpDài} 32`); viết(W.dịchPhảiKD); } else thấp32();
        viết(W.hoặc); viết(`${W.gánGiữ} ${cur}`); viết(`${W.nạpDài} 10`); viết(W.chiaKD); };
      nửa(true); viết(`${W.gán} ${qc}`); viết(`${W.lấy} ${cur}`); viết(`${W.nạpDài} 10`); viết(W.dưKD); viết(`${W.gán} ${dư}`);
      nửa(false); viết(`${W.lấy} ${qc}`); viết(`${W.nạpDài} 32`); viết(W.dịchTrái); viết(W.hoặc); viết(`${W.gán} ${a[k]}`);
      viết(`${W.lấy} ${cur}`); viết(`${W.nạpDài} 10`); viết(W.dưKD); viết(`${W.gán} ${dư}`);
    }
    viết(`${W.lấy} ${p}`); viết(`${W.nạp} 1`); viết(W.trừ); viết(`${W.gánGiữ} ${p}`); viết(`${W.lấy} ${dư}`); viết(W.đổiNguyên); viết(`${W.nạp} 48`); viết(W.cộng); viết(`${W.lưuByte} 0`);
    bằngKhông(a); viết(W.bằngKhông); viết(`${W.thoátNếu} 0`); đóng();
    viết(`${W.lấy} ${âm}`); mở(W.nếuLàm); viết(`${W.lấy} ${p}`); viết(`${W.nạp} 1`); viết(W.trừ); viết(`${W.gánGiữ} ${p}`); viết(`${W.nạp} 45`); viết(`${W.lưuByte} 0`); đóng();
    if (phép === "chữ") { viết(`${W.lấy} ${p}`); dòng.push(W.hết); }   // chữ: trả vị trí chữ số đầu (chữ số nằm tới cuối ô)
    else { viết(`${W.lấy} ${p}`); viết(() => `${W.nạp} ${ô() + CỠ_Ô_LỚN}`); viết(`${W.lấy} ${p}`); viết(W.trừ); viết(W.ghiChuỗi); }
  }
  if (phép !== "thực" && phép !== "chữ") { viết(`${W.nạp} 0`); dòng.push(W.hết); }
  const nhóm = [];
  for (const k of kiểuBiến) { const c = nhóm[nhóm.length - 1]; if (c && c[0] === k) c[1]++; else nhóm.push([k, 1]); }
  return [`${W.hàm} ${tênPhépLớn(phép, N)} ${sốTham}`, ...[...Array(sốTham).keys()].map(k => `  ${W.thamSốDài} ${k}`),
    ...(phép === "thực" ? [`  ${W.kếtQuảThực}`] : []), ...nhóm.map(([k, n]) => `  ${k === "dài" ? W.biếnDài : k === "thực" ? W.biếnThực : W.biến} ${n}`), ...dòng];
}

// Lấy từng chữ, cắt, tìm trong chuỗi: hàm phụ trình dịch tự thêm vào bài (chỉ hàm bài dùng), tên "_.mã", "_.chữ", "_.cắt",
// "_.tìm". Vị trí tính theo chữ (mã Unicode), từ 0. Chuỗi luôn là UTF-8 đúng (chữ viết sẵn, nối, cắt đúng ranh giới chữ,
// chữ_từ_mã), byte nối tiếp có dạng 10xxxxxx. Chữ thứ i bắt đầu ở byte nào: chuỗi toàn chữ một byte (số chữ = số byte)
// thì chính là i, không thì đếm từ đầu (mỗi lần gọi đi qua i chữ). Vị trí sai, mã sai: báo rồi dừng.
const TÊN_HÀM_CHUỖI = { chữ: "_.chữ", mã: "_.mã", cắt: "_.cắt", tìm: "_.tìm" }, THAM_HÀM_CHUỖI = { chữ: 1, mã: 2, cắt: 3, tìm: 3 };
// Bộ viết hàm phụ: từ tầng 3 của gói, viết từng dòng (lệnh ghi trễ là hàm), cấp biến, cấp chỗ trong vùng chuỗi
function bộViết(sốTham, từ, vùng) {
  const W = { lấy: từ(1, 32), gán: từ(1, 33), gánGiữ: từ(1, 34), nạp: từ(1, 65), cộng: từ(1, 106), trừ: từ(1, 107), nhân: từ(1, 108), đọcÔ: từ(1, 40), lưuÔ: từ(1, 54),
    đọcByte: từ(1, 45), lưuByte: từ(1, 58), và: từ(1, 113), hoặc: từ(1, 114), dịchTrái: từ(1, 116), dịchPhảiKD: từ(1, 118), lớnHơn: từ(1, 74),
    lớnHơnKD: từ(1, 75), lớnHơnBằngKD: từ(1, 79), lớnHơnBằng: từ(1, 78), bằng: từ(1, 70), khác: từ(1, 71), bằngKhông: từ(1, 69),
    nếuLàm: từ(1, [4, 64]), nếu: từ(1, [4, 127]), khôngThì: từ(1, 5), khối: từ(1, [2, 64]), lặp: từ(1, [3, 64]), thoát: từ(1, 12), thoátNếu: từ(1, 13),
    dừng: từ(1, 0), chépVùng: từ(1, [252, 10]), hết: từ(1, 11), hàm: từ(0, 1), biến: từ(0, 2),
    báoNgoàiChuỗi: từ(3, 20), báoMãChữSai: từ(3, 21), báoHếtChỗChuỗi: từ(3, 14), báoDanhSáchRỗng: từ(3, 23), báoNgoàiDanhSách: từ(3, 24) };
  const dòng = []; let thụt = 1, sốBiến = 0;
  const viết = x => { const lề = "  ".repeat(thụt); dòng.push(typeof x === "function" ? () => lề + x() : lề + x); };
  const mở = x => { viết(x); thụt++; }, đóng = () => { thụt--; viết(W.hết); }, khôngThì = () => { thụt--; mở(W.khôngThì); };
  const mới = () => sốTham + sốBiến++, l = x => viết(`${W.lấy} ${x}`), g = x => viết(`${W.gán} ${x}`), n = x => viết(`${W.nạp} ${x}`);
  const tăng = (x, d = 1) => { l(x); n(d); viết(W.cộng); g(x); }, giảm = x => { l(x); n(1); viết(W.trừ); g(x); };
  const cấpChuỗi = (cần, p) => {                     // vùng chuỗi: ô đầu giữ số byte đã dùng, cấp chồng dần (như nối chuỗi)
    const cũ = mới();
    n(0); viết(() => `${W.đọcÔ} ${vùng.ô()}`); g(cũ); l(cũ); l(cần); viết(W.cộng); viết(() => `${W.nạp} ${vùng.giới()}`); viết(W.lớnHơn);
    mở(W.nếuLàm); l(cần); viết(() => `${W.nạp} ${vùng.giới()}`); viết(W.báoHếtChỗChuỗi); viết(W.dừng); đóng();
    n(0); l(cũ); l(cần); viết(W.cộng); viết(() => `${W.lưuÔ} ${vùng.ô()}`); l(cũ); viết(() => `${W.nạp} ${vùng.đáy()}`); viết(W.cộng); g(p);
  };
  const xong = tên => [`${W.hàm} ${tên} ${sốTham}`, `  ${W.biến} ${sốBiến}`, ...dòng, W.hết];
  return { W, viết, mở, đóng, khôngThì, mới, l, g, n, tăng, giảm, cấpChuỗi, xong };
}
function sinhHàmChuỗi(loại, từ, vùng) {
  const sốTham = THAM_HÀM_CHUỖI[loại];
  const { W, viết, mở, đóng, khôngThì, mới, l, g, n, tăng, giảm, cấpChuỗi, xong } = bộViết(sốTham, từ, vùng);
  const byteThứ = (s, j) => { l(s); l(j); viết(W.cộng); viết(`${W.đọcByte} 8`); };
  const bỏNốiTiếp = (s, j, sb) => {                  // j tăng qua các byte nối tiếp (tới hết chuỗi)
    mở(W.khối); mở(W.lặp); l(j); l(sb); viết(W.lớnHơnBằngKD); viết(`${W.thoátNếu} 1`);
    byteThứ(s, j); n(192); viết(W.và); n(128); viết(W.khác); viết(`${W.thoátNếu} 1`); tăng(j); viết(`${W.thoát} 0`); đóng(); đóng();
  };
  const vịTríByte = (s, i, vt) => {                  // byte đầu của chữ thứ i (đã kiểm 0 <= i <= số chữ), tính sau 8 byte đầu chuỗi
    const k = mới(), sb = mới();
    l(s); viết(`${W.đọcÔ} 4`); viết(`${W.gánGiữ} ${sb}`); l(s); viết(`${W.đọcÔ} 0`); viết(W.bằng); mở(W.nếuLàm); l(i); g(vt); khôngThì();
    n(0); g(vt); l(i); g(k); mở(W.khối); mở(W.lặp); l(k); viết(W.bằngKhông); viết(`${W.thoátNếu} 1`);
    tăng(vt); bỏNốiTiếp(s, vt, sb); giảm(k); viết(`${W.thoát} 0`); đóng(); đóng(); đóng();
  };
  const báoNgoài = (x, cao, sốChữ) => { mở(W.nếuLàm); l(x); l(cao); l(sốChữ); viết(W.báoNgoàiChuỗi); viết(W.dừng); đóng(); };
  const kiểm = (x, cao, sốChữ) => { l(x); l(cao); viết(W.lớnHơnKD); báoNgoài(x, cao, sốChữ); };   // 0 <= x <= cao (so không dấu)

  if (loại === "chữ") {                              // mã -> chuỗi một chữ: 1 tới 4 byte UTF-8
    const x = 0, dài = mới(), cần = mới(), p = mới(), j = mới();
    l(x); n(1114111); viết(W.lớnHơnKD); l(x); n(-2048); viết(W.và); n(55296); viết(W.bằng); viết(W.hoặc);
    mở(W.nếuLàm); l(x); viết(W.báoMãChữSai); viết(W.dừng); đóng();
    n(1); l(x); n(127); viết(W.lớnHơn); viết(W.cộng); l(x); n(2047); viết(W.lớnHơn); viết(W.cộng); l(x); n(65535); viết(W.lớnHơn); viết(W.cộng); g(dài);
    n(12); g(cần); cấpChuỗi(cần, p);
    l(p); n(1); viết(`${W.lưuÔ} 0`); l(p); l(dài); viết(`${W.lưuÔ} 4`);
    l(dài); n(1); viết(W.trừ); g(j); mở(W.khối); mở(W.lặp); l(j); viết(W.bằngKhông); viết(`${W.thoátNếu} 1`);   // byte sau: 10xxxxxx, từ cuối lên
    l(p); l(j); viết(W.cộng); l(x); n(63); viết(W.và); n(128); viết(W.hoặc); viết(`${W.lưuByte} 8`);
    l(x); n(6); viết(W.dịchPhảiKD); g(x); giảm(j); viết(`${W.thoát} 0`); đóng(); đóng();
    l(p); l(x); l(dài); n(1); viết(W.lớnHơn); mở(W.nếu);   // byte đầu: 0xxxxxxx, 110xxxxx, 1110xxxx, 11110xxx
    n(3840); l(dài); viết(W.dịchPhảiKD); n(255); viết(W.và); khôngThì(); n(0); đóng(); viết(W.hoặc); viết(`${W.lưuByte} 8`);
    l(p);
  } else if (loại === "mã") {                        // mã Unicode của chữ thứ i: 0 <= i < số chữ
    const s = 0, i = 1, sốChữ = mới(), cao = mới(), vt = mới(), b = mới(), c = mới(), x = mới();
    l(s); viết(`${W.đọcÔ} 0`); viết(`${W.gánGiữ} ${sốChữ}`); n(1); viết(W.trừ); g(cao);
    l(i); l(sốChữ); viết(W.lớnHơnBằngKD); báoNgoài(i, cao, sốChữ);   // chuỗi rỗng: cao = -1
    vịTríByte(s, i, vt); byteThứ(s, vt); viết(`${W.gánGiữ} ${b}`); g(x);
    l(b); n(127); viết(W.lớnHơn); mở(W.nếuLàm);      // số byte nối tiếp: 110 -> 1, 1110 -> 2, 11110 -> 3
    l(b); n(223); viết(W.lớnHơn); l(b); n(239); viết(W.lớnHơn); viết(W.cộng); n(1); viết(W.cộng); g(c);
    l(b); n(63); l(c); viết(W.dịchPhảiKD); viết(W.và); g(x);
    mở(W.khối); mở(W.lặp); l(c); viết(W.bằngKhông); viết(`${W.thoátNếu} 1`);
    tăng(vt); l(x); n(6); viết(W.dịchTrái); byteThứ(s, vt); n(63); viết(W.và); viết(W.hoặc); g(x); giảm(c); viết(`${W.thoát} 0`); đóng(); đóng(); đóng();
    l(x);
  } else if (loại === "cắt") {                       // chữ từ đầu tới trước cuối: 0 <= đầu <= cuối <= số chữ
    const s = 0, đ = 1, cu = 2, sốChữ = mới(), a = mới(), b = mới(), cần = mới(), p = mới();
    l(s); viết(`${W.đọcÔ} 0`); g(sốChữ); kiểm(cu, sốChữ, sốChữ); kiểm(đ, cu, sốChữ);
    vịTríByte(s, đ, a); vịTríByte(s, cu, b); l(b); l(a); viết(W.trừ); g(b);   // b: số byte
    l(b); n(11); viết(W.cộng); n(-4); viết(W.và); g(cần); cấpChuỗi(cần, p);   // (8 + byte + 3) làm tròn bội 4
    l(p); l(cu); l(đ); viết(W.trừ); viết(`${W.lưuÔ} 0`); l(p); l(b); viết(`${W.lưuÔ} 4`);
    l(p); n(8); viết(W.cộng); l(s); l(a); viết(W.cộng); n(8); viết(W.cộng); l(b); viết(W.chépVùng);
    l(p);
  } else {                                           // tìm: chữ đầu tiên (từ chữ thứ "từ") mà t bắt đầu ở đó; không có thì -1; t rỗng ra "từ"
    const s = 0, t = 1, k = 2, sốChữ = mới(), j = mới(), sb = mới(), tb = mới(), m = mới(), kq = mới();
    l(s); viết(`${W.đọcÔ} 0`); g(sốChữ); kiểm(k, sốChữ, sốChữ); vịTríByte(s, k, j);
    l(s); viết(`${W.đọcÔ} 4`); g(sb); l(t); viết(`${W.đọcÔ} 4`); g(tb);
    n(-1); g(kq); mở(W.khối); mở(W.lặp); l(j); l(tb); viết(W.cộng); l(sb); viết(W.lớnHơn); viết(`${W.thoátNếu} 1`);
    n(0); g(m); mở(W.khối); mở(W.lặp); l(m); l(tb); viết(W.lớnHơnBằng); mở(W.nếuLàm); l(k); g(kq); viết(`${W.thoát} 4`); đóng();
    l(s); l(j); viết(W.cộng); l(m); viết(W.cộng); viết(`${W.đọcByte} 8`); byteThứ(t, m); viết(W.khác); viết(`${W.thoátNếu} 1`);
    tăng(m); viết(`${W.thoát} 0`); đóng(); đóng();
    tăng(j); bỏNốiTiếp(s, j, sb); tăng(k); viết(`${W.thoát} 0`); đóng(); đóng();
    l(kq);
  }
  return xong(TÊN_HÀM_CHUỖI[loại]);
}
// Danh sách: phần đầu 12 byte trong vùng chuỗi [số phần tử, sức chứa, chỗ dữ liệu]; dữ liệu là một khối riêng, đầy thì cấp
// khối gấp đôi (ít nhất 4 phần tử), chép sang, bỏ khối cũ (vùng chuỗi không trả lại). Phần đầu không bao giờ dời, nên giá trị
// danh sách (chỗ phần đầu) luôn đúng. Hàm phụ nhận cỡ phần tử (4 hay 8 byte), trả chỗ của phần tử để nơi gọi đọc hay ghi:
//   _.nới(ds, cỡ): thêm một ô ở cuối;  _.ô(ds, i, cỡ): ô thứ i (0 <= i < số phần tử);  _.bỏ(ds, cỡ): bỏ ô cuối (danh sách rỗng thì báo)
const TÊN_HÀM_DS = { nới: "_.nới", ô: "_.ô", bỏ: "_.bỏ" }, THAM_HÀM_DS = { nới: 2, ô: 3, bỏ: 2 };
function sinhHàmDS(loại, từ, vùng) {
  const { W, viết, mở, đóng, khôngThì, mới, l, g, n, cấpChuỗi, xong } = bộViết(THAM_HÀM_DS[loại], từ, vùng);
  const ds = 0, sốPT = mới(), dữLiệu = mới(); const cỡ = loại === "ô" ? 2 : 1;
  l(ds); viết(`${W.đọcÔ} 0`); g(sốPT); l(ds); viết(`${W.đọcÔ} 8`); g(dữLiệu);
  const chỗThứ = i => { l(dữLiệu); l(i); l(cỡ); viết(W.nhân); viết(W.cộng); };
  if (loại === "nới") {
    const sức = mới(), cần = mới(), q = mới();
    l(sốPT); l(ds); viết(`${W.đọcÔ} 4`); viết(W.bằng); mở(W.nếuLàm);   // đầy: cấp khối gấp đôi rồi chép sang
    l(sốPT); viết(W.bằngKhông); mở(W.nếu); n(4); khôngThì(); l(sốPT); n(2); viết(W.nhân); đóng(); g(sức);
    l(sức); l(cỡ); viết(W.nhân); g(cần); cấpChuỗi(cần, q);
    l(q); l(dữLiệu); l(sốPT); l(cỡ); viết(W.nhân); viết(W.chépVùng);
    l(ds); l(sức); viết(`${W.lưuÔ} 4`); l(ds); l(q); viết(`${W.lưuÔ} 8`); l(q); g(dữLiệu); đóng();
    l(ds); l(sốPT); n(1); viết(W.cộng); viết(`${W.lưuÔ} 0`); chỗThứ(sốPT);
  } else if (loại === "ô") {
    const i = 1;
    l(i); l(sốPT); viết(W.lớnHơnBằngKD); mở(W.nếuLàm); l(i); l(sốPT); viết(W.báoNgoàiDanhSách); viết(W.dừng); đóng();
    chỗThứ(i);
  } else {
    l(sốPT); viết(W.bằngKhông); mở(W.nếuLàm); viết(W.báoDanhSáchRỗng); viết(W.dừng); đóng();
    l(sốPT); n(1); viết(W.trừ); g(sốPT); l(ds); l(sốPT); viết(`${W.lưuÔ} 0`); chỗThứ(sốPT);
  }
  return xong(TÊN_HÀM_DS[loại]);
}
function sinh(dsHàm, gói, ghi = null) {
  const từ = (loại, mã) => từCủa(gói, loại, mã);
  const W = {
    hàm: từ(0, 1), biến: từ(0, 2), lấy: từ(1, 32), gán: từ(1, 33), nạp: từ(1, 65), nếu: từ(1, [4, 127]),
    nếuLàm: từ(1, [4, 64]), khôngThì: từ(1, 5), khối: từ(1, [2, 64]), lặp: từ(1, [3, 64]), thoát: từ(1, 12),
    thoátNếu: từ(1, 13), bằngKhông: từ(1, 69), trảVề: từ(1, 15), gọi: từ(1, 16), hết: từ(1, 11), in: từ(3, 1),
    ghiChuỗi: từ(3, 2), ghiSố: từ(3, 3), dữLiệu: từ(0, 3),
    bộNhớ: từ(0, 4), gánGiữ: từ(1, 34), nhân: từ(1, 108), đọcÔ: từ(1, 40), lưuÔ: từ(1, 54),
    lớnHơn: từ(1, 74), bằng: từ(1, 70), cho: từ(...VAI.cho), khiCâu: từ(...VAI.khi), lớnHơnBằngKD: từ(1, 79), dừng: từ(1, 0), báoNgoàiMảng: từ(3, 4), nhập: từ(3, 5), nhậpThực: từ(3, 8),
    biếnThực: từ(0, 5), nạpThực: từ(1, 68), đổiDấuThực: từ(1, 154), làmTrònXuống: từ(1, 156), đổiThực: từ(1, 183),
    đổiNguyên: từ(1, 170), chuỗi: từ(...VAI.chuỗi), sốDài: từ(...VAI.số_dài), nạpDài: từ(1, 66), đổiDài: từ(1, 172), đổiDàiKhôngDấu: từ(1, 173), đổiThựcDài: từ(1, 185),
    chuỗiSố: từ(...VAI.chuỗi_số), chépVùng: từ(1, [252, 10]), đọcByte: từ(1, 45), lưuByte: từ(1, 58), đổiNguyênDài: từ(1, 167), báoHếtChỗChuỗi: từ(3, 14),
    đọcÔ128: từ(1, [253, 0]), lưuÔ128: từ(1, [253, 11]), biến128: từ(0, 11), báoKhácSốPhầnTử: từ(3, 13),
    nếuDài: từ(1, [4, 126]), ghiSốDài: từ(3, 11), nhậpDài: từ(3, 12), biếnDài: từ(0, 10), thamSốDài: từ(0, 8), kếtQuảDài: từ(0, 9), ghiSốThực: từ(3, 6), cộng: từ(1, 106), báoKhôngCóMảng: từ(3, 7), bỏ: từ(1, 26),
    thamSốThực: từ(0, 6), kếtQuảThực: từ(0, 7), sốThực: từ(2, 5),
    đọcÔThực: từ(1, 43), lưuÔThực: từ(1, 57), báoKhôngCóMảngThực: từ(3, 9), lưuÔDài: từ(1, 55), báoKhôngCóMảngDài: từ(3, 15), lưuÔThực32: từ(1, 56), báoKhôngCóMảngThực32: từ(3, 17),
    nạpThực32: từ(1, 67), đổiThựcThực32: từ(1, 187), đổiThực32Thực: từ(1, 182), đổiThực32: từ(1, 178), đổiThực32Dài: từ(1, 180), đổiDấuThực32: từ(1, 140),
    làmTrònXuốngThực32: từ(1, 142), đổiNguyênThực32: từ(1, 168), nếuThực32: từ(1, [4, 125]), ghiSốThực32: từ(3, 16), thamSốThực32: từ(0, 12), kếtQuảThực32: từ(0, 13), biếnThực32: từ(0, 14), sốThực32: từ(...VAI.số_thực_32), mảng: từ(2, 2),
    cănBậcHai: từ(1, 159), giáTrịTuyệtĐốiThực: từ(1, 153), nhỏNhấtThực: từ(1, 164), lớnNhấtThực: từ(1, 165),
    làmTrònLên: từ(1, 155), chépDấu: từ(1, 166), nếuThực: từ(1, [4, 124]), báoHếtChỗMảng: từ(3, 10),
    và: từ(...VAI.và), hoặc: từ(...VAI.hoặc), khôngCâu: từ(...VAI.không), độDài: từ(...VAI.độ_dài),
    đọcÔDài: từ(1, 41), dịchPhảiDài: từ(1, 135), nhậpSốLớn: từ(3, 18), báoKhôngCóMảngLớn: từ(3, 19), sốLớn128: từ(...VAI.số_lớn_128), sốLớn256: từ(...VAI.số_lớn_256),
    báoNgoàiChuỗi: từ(3, 20), báoMãChữSai: từ(3, 21), báoChưaTrảVề: từ(3, 22), gọiGián: từ(1, 17), bảngHàm: từ(0, 15),
  };
  const kiểuTrả = new Map(dsHàm.map(h => [h.tên, h.trảThực ? THỰC : h.trảChuỗi ? CHUỖI : h.trảDài ? DÀI : h.trảT32 ? T32 : h.trảLớn === 128 ? L128 : h.trảLớn === 256 ? L256 : h.trảCt ?? NGUYÊN]));      // hàm trả số thực hay số nguyên
  const thamCủa = new Map(dsHàm.map(h => [h.tên, h.thamSố]));
  const sốThamSố = new Map(dsHàm.map(h => [h.tên, h.thamSố.length]));
  const thamMảngCủa = new Map(dsHàm.map(h => [h.tên, h.thamSố.map(t => t.mảng)]));   // đối thứ k của hàm là mảng hay số
  const cóThamMảng = dsHàm.some(h => h.thamSố.some(t => t.mảng));
  // Bài có đưa mảng khai trong hàm vào hàm khác (theo tên, trong cùng hàm có khai mảng tên đó): bật mảng động. Khi đó mỗi
  // mảng khai trong hàm có thêm 12 byte mô tả trong khung [vị trí, số phần tử, số kiểm], và được đưa bằng số âm
  // -(chỗ của mô tả); hàm nhận mảng đọc số âm theo mô tả (kiểm mô tả nằm trong vùng, chia hết cho 4, số kiểm khớp),
  // số không âm theo bảng như cũ. Bài không đưa mảng khai trong hàm thì byte y như trước.
  const mảngĐộng = dsHàm.some(h => {
    const tênTrong = new Set(), gomTên = ds => ds.forEach(l => { if ("khaiMảng" in l) tênTrong.add(l.khaiMảng.tên); for (const k of ["có", "không", "thân"]) if (Array.isArray(l[k])) gomTên(l[k]); });
    gomTên(h.thân); if (!tênTrong.size) return false;
    let có = false;
    const đi = x => {
      if (có || !x || typeof x !== "object") return;
      if (Array.isArray(x)) { x.forEach(đi); return; }
      if ("gọi" in x && thamMảngCủa.has(x.gọi)) x.đối.forEach((y, k) => { if (thamMảngCủa.get(x.gọi)[k] && y && "tên" in y && tênTrong.has(y.tên)) có = true; });
      Object.values(x).forEach(đi);
    };
    đi(h.thân); return có;
  });
  const KIỂM = { [NGUYÊN]: 0x1B4D6E29, [THỰC]: 0x2F3A5C71, [DÀI]: 0x3C6E1A57, [T32]: 0x4A1D7B63, [L128]: 0x5B2E8C41, [L256]: 0x6C3F9D53 }, CỠ_MÔ_TẢ = 12;   // số kiểm của mô tả mảng động, theo loại mảng
  // Mảng: mỗi phần tử 4 byte (số nguyên) hay 8 byte (số thực); nền (vị trí đầu) chỉ biết được sau khi xếp xong chuỗi,
  // nên lệnh đọc/lưu ô ghi trễ
  // Hằng: tên -> số viết sẵn. Trình dịch thay mỗi chỗ dùng tên hằng bằng chính số đó (như viết số thẳng), nên hằng
  // không có chỗ trong máy và mã máy y như bài viết số thẳng
  const hằng = new Map();
  for (const c of dsHàm.hằng ?? []) {
    if (hằng.has(c.tên)) throw new Error(`Dòng ${c.dòng}: hằng "${c.tên}" đã khai báo rồi`);
    if (sốThamSố.has(c.tên)) throw new Error(`Dòng ${c.dòng}: "${c.tên}" vừa là tên hàm vừa là tên hằng`);
    if (!c.thực && (c.số < -2147483648 || c.số > 2147483647)) throw new Error(`Dòng ${c.dòng}: hằng "${c.tên}" = ${c.số} vượt quá số nguyên 32 bit (từ -2147483648 đến 2147483647)`);
    hằng.set(c.tên, c);
  }
  // Cấu trúc: tên -> { trường: Map(tên -> { k, lệch }), cỡ }. Giá trị cấu trúc là số nguyên chỉ chỗ trong vùng chuỗi (cấp
  // chồng dần như chuỗi mới, không trả lại); trường xếp theo thứ tự khai, số thực và số dài 8 byte (vị trí chia hết cho 8),
  // còn lại 4 byte. Gán, đưa vào hàm là đưa chỗ (cùng một cấu trúc, sửa trường ở đâu cũng thấy). Trường kiểu cấu trúc chỉ
  // dùng cấu trúc khai trước nó (chưa có cấu trúc tự trỏ tới mình), nên trường nào cũng luôn có giá trị.
  const cấuTrúc = new Map();
  for (const c of dsHàm.cấuTrúc ?? []) {
    const lỗi = lời => new Error(`Dòng ${c.dòng}: ${c.từ} "${c.tên}" ${lời}`);
    if (cấuTrúc.has(c.tên)) throw lỗi("đã khai báo rồi");
    if (sốThamSố.has(c.tên)) throw lỗi("trùng tên một hàm");
    if (hằng.has(c.tên)) throw lỗi("trùng tên một hằng");
    if (!c.trường.length) throw lỗi("cần ít nhất một trường");
    const trường = new Map(); let lệch = 0;
    for (const f of c.trường) {
      if (trường.has(f.tên)) throw new Error(`Dòng ${f.dòng}: trường "${f.tên}" của "${c.tên}" bị lặp`);
      if (làCT(f.k) && !cấuTrúc.has(tênCT(f.k))) throw new Error(`Dòng ${f.dòng}: trường "${f.tên}" có kiểu "${tênCT(f.k)}" ${tênCT(f.k) === c.tên ? "là chính cấu trúc này; bản này chưa có cấu trúc tự trỏ tới mình" : "khai sau; khai cấu trúc đó trước"}`);
      if (f.k === T32 || f.k === L128 || f.k === L256) throw new Error(`Dòng ${f.dòng}: trường "${f.tên}": bản này chưa có trường ${f.k === T32 ? "số thực 32 bit" : "số lớn"}`);
      const cỡ = f.k === THỰC || f.k === DÀI ? 8 : 4; lệch = Math.ceil(lệch / cỡ) * cỡ;
      trường.set(f.tên, { k: f.k, lệch }); lệch += cỡ;
    }
    cấuTrúc.set(c.tên, { trường, cỡ: Math.ceil(lệch / 4) * 4 });
  }
  const tênKiểu = k => làCT(k) ? `cấu trúc ${tênCT(k)}` : làDS(k) ? `danh sách ${tênKiểu(phầnTửCủa(k))}` : làFN(k) ? `hàm(${kiểuFN(k)[0].map(tênKiểu).join(", ")}) trả ${tênKiểu(kiểuFN(k)[1])}` : k === CHUỖI ? "chuỗi" : k === THỰC ? "số thực" : k === DÀI ? "số dài" : k === T32 ? "số thực 32 bit" : làLớn(k) ? tênKiểuLớn(k) : "số nguyên";
  const lờiTC = k => `${tênKiểu(k)} không dùng trong phép tính, so sánh hay điều kiện${làFN(k) ? "; gọi nó để lấy giá trị, ví dụ f(x)" : `; dùng từng ${làCT(k) ? "trường, ví dụ p.x" : "phần tử, ví dụ ds[0]"}`}`;
  // Hàm làm giá trị: giá trị là số ô trong bảng hàm (ô cấp theo thứ tự hàm được dùng làm giá trị lần đầu). Gọi bằng gọi gián
  // tiếp với chữ ký máy của kiểu hàm; kiểu kiểm khi dịch nên không bao giờ gọi nhầm chữ ký
  const bảngHàm = []; let cóGọiGián = false;
  const kiểuHàmGT = (t, d) => {
    const h = dsHàm.find(x => x.tên === t), ts = h.thamSố;
    if (t === TÊN_CHẠY_THẲNG) throw new Error(`Dòng ${d}: phần chạy thẳng không dùng làm giá trị được`);
    if (ts.some(x => x.mảng)) throw new Error(`Dòng ${d}: hàm "${t}" nhận mảng nên chưa dùng làm giá trị được (đưa danh_sách thay cho mảng)`);
    if (ts.some(x => x.t32 || x.lớn) || h.trảT32 || h.trảLớn) throw new Error(`Dòng ${d}: hàm "${t}" nhận hay trả số thực 32 bit, số lớn nên chưa dùng làm giá trị được`);
    return "fn:" + JSON.stringify([ts.map(x => x.ct ?? (x.thực ? THỰC : x.chuỗi ? CHUỖI : x.dài ? DÀI : NGUYÊN)), kiểuTrả.get(t)]);
  };
  const ôBảng = t => { let k = bảngHàm.indexOf(t); if (k < 0) { k = bảngHàm.length; bảngHàm.push(t); } return k; };
  const máyCủa = k => k === THỰC ? 124 : k === DÀI ? 126 : 127, chữKý = k => { const [ts, kq] = kiểuFN(k); return `${ts.map(máyCủa).join(",")}:${máyCủa(kq)}`; };
  // kiểu cấu trúc trong danh sách (kể cả lồng nhau) phải là cấu trúc có khai (khai trước hay sau đều được: danh sách có thể rỗng)
  const kiểmKiểu = (k, d) => { if (làDS(k)) kiểmKiểu(phầnTửCủa(k), d); else if (làCT(k) && !cấuTrúc.has(tênCT(k))) throw new Error(`Dòng ${d}: chưa có cấu trúc "${tênCT(k)}"`); };
  for (const c of dsHàm.cấuTrúc ?? []) for (const f of c.trường) kiểmKiểu(f.k, f.dòng);
  const mảng = new Map(), cỡPT = lm => lm === NGUYÊN || lm === T32 ? 4 : lm === L128 ? 16 : lm === L256 ? 32 : 8;
  const sốPhầnTử = m => {                            // số phần tử của một khai báo mảng (ngoài hàm hay trong hàm)
    if (typeof m.dài === "object") {                 // số phần tử là tên hằng
      const c = hằng.get(m.dài.hằng);
      if (!c) throw new Error(`Dòng ${m.dòng}: mảng "${m.tên}" cần số phần tử là một số nguyên viết sẵn hay một hằng; chưa có hằng "${m.dài.hằng}"`);
      if (c.thực) throw new Error(`Dòng ${m.dòng}: hằng "${c.tên}" là số thực; số phần tử của mảng "${m.tên}" phải là số nguyên`);
      m.dài = c.số;
    }
    if (!Number.isInteger(m.dài) || m.dài < 1) throw new Error(`Dòng ${m.dòng}: mảng "${m.tên}" cần ít nhất 1 phần tử`);
    if (m.dài > TRANG * TRANG_TỐI_ĐA / cỡPT(m.lm)) throw new Error(`Dòng ${m.dòng}: mảng "${m.tên}" có ${m.dài} phần tử, quá bộ nhớ tối đa 16 MiB`);
    return m.dài;
  };
  for (const m of dsHàm.mảng ?? []) {
    if (mảng.has(m.tên)) throw new Error(`Dòng ${m.dòng}: mảng "${m.tên}" đã khai báo rồi`);
    if (sốThamSố.has(m.tên)) throw new Error(`Dòng ${m.dòng}: "${m.tên}" vừa là tên hàm vừa là tên mảng`);
    if (hằng.has(m.tên)) throw new Error(`Dòng ${m.dòng}: "${m.tên}" vừa là tên hằng vừa là tên mảng`);
    mảng.set(m.tên, { dài: sốPhầnTử(m), nền: null, thực: m.thực, lm: m.lm });
  }
  const nền = tên => mảng.get(tên).nền;
  // Có hàm nhận mảng thì mảng được đưa bằng số thứ tự, và đầu bộ nhớ (vị trí 0) có bảng mảng: mỗi mảng 8 byte
  // [vị trí, số phần tử]. Mảng số nguyên, mảng số thực, mảng số dài đánh số riêng, mỗi loại từ 0 theo thứ tự khai, nên
  // hàm nhận mảng loại này không bao giờ nhận nhầm mảng loại khác. Bảng và bộ nhớ xếp mảng số nguyên trước, rồi mảng số
  // thực, rồi mảng số dài (vị trí chia hết cho 8). Bài không có hàm nhận mảng thì không có bảng; bài không có mảng số thực,
  // số dài thì byte y như trước.
  const LOẠI_MẢNG = [NGUYÊN, THỰC, DÀI, T32, L128, L256], xếp = LOẠI_MẢNG.flatMap(lm => [...mảng.entries()].filter(([, m]) => m.lm === lm));
  const sốMảngLoại = Object.fromEntries(LOẠI_MẢNG.map(lm => [lm, xếp.filter(([, m]) => m.lm === lm).length]));
  const trướcLoại = lm => LOẠI_MẢNG.slice(0, LOẠI_MẢNG.indexOf(lm)).reduce((s, l) => s + sốMảngLoại[l], 0);   // số mảng xếp trước loại lm
  const sốThứTự = new Map(xếp.map(([t, m], k) => [t, k - trướcLoại(m.lm)])), cóBảng = cóThamMảng && mảng.size > 0;
  const tênLoại = lm => ({ [NGUYÊN]: "mảng số nguyên", [THỰC]: "mảng số thực", [DÀI]: "mảng số dài", [T32]: "mảng số thực 32 bit", [L128]: "mảng số lớn 128 bit", [L256]: "mảng số lớn 256 bit" })[lm];
  // Lệnh theo loại phần tử: đọc, ghi một ô; lệnh song song (số làn, cộng, nhân, lấy làn) và phép cộng, nhân thường
  const LỆNH_MẢNG = { [NGUYÊN]: { đọc: 40, lưu: 54, làn: 4, cộng128: 174, nhân128: 181, lấyLàn: 27, cộng: 106, nhân: 108 },
    [THỰC]: { đọc: 43, lưu: 57, làn: 2, cộng128: 240, nhân128: 242, lấyLàn: 33, cộng: 160, nhân: 162 },
    [DÀI]: { đọc: 41, lưu: 55, làn: 2, cộng128: 206, nhân128: 213, lấyLàn: 29, cộng: 124, nhân: 126 },
    [T32]: { đọc: 42, lưu: 56, làn: 4, cộng128: 228, nhân128: 230, lấyLàn: 31, cộng: 146, nhân: 148 } };
  // Chuỗi của cả bài xếp nối tiếp vào bộ nhớ từ vị trí 0, chuỗi giống nhau dùng chung một chỗ
  const chỗChuỗi = new Map(), dsChuỗi = []; let đỉnh = cóBảng ? 8 * mảng.size : 0;   // chuỗi xếp sau bảng mảng
  const xếpByte = (khóa, b, dài) => { if (!chỗChuỗi.has(khóa)) { chỗChuỗi.set(khóa, [đỉnh, dài]); dsChuỗi.push(b); đỉnh += b.length; } return chỗChuỗi.get(khóa); };
  const đặtChuỗi = s => { const b = new TextEncoder().encode(s); return xếpByte("in" + s, b, b.length); };   // chuỗi để in: chỉ có byte
  // Chuỗi là giá trị: [số chữ, số byte] (mỗi số 4 byte) rồi byte UTF-8; giá trị là vị trí đầu. Chữ chuỗi giống nhau dùng chung chỗ
  const bốnByte = x => [x & 255, (x >>> 8) & 255, (x >>> 16) & 255, x >>> 24];
  const đặtChuỗiGT = s => { const b = new TextEncoder().encode(s); return xếpByte("gt" + s, [...bốnByte(Array.from(s).length), ...bốnByte(b.length), ...b], 0)[0]; };
  // Vùng mảng trong hàm (chỉ có khi bài khai mảng trong hàm): nằm sau mảng khai ngoài hàm. Ô đầu vùng (4 byte, ban
  // đầu 0 như mọi ô) giữ số byte đang dùng; đáy là chỗ khung đầu tiên bắt đầu; giới là số byte vùng có. Ba số này chỉ biết
  // khi xếp xong bộ nhớ, nên lệnh dùng chúng ghi trễ.
  let ôVùng = null, đáyVùng = null, giớiVùng = null, khungLớnNhất = 0;
  let dùngVùngChuỗi = false, ôChuỗi = null, đáyChuỗi = null, giớiChuỗi = null;
  // Số lớn: hàm phụ bài cần (khóa "phép:số mảnh") và vị trí ô số lớn (biết khi xếp xong bộ nhớ)
  const cầnPhépLớn = new Set(); let ôLớn = null;
  const cầnHàmChuỗi = new Set(), cầnHàmDS = new Set();                   // hàm phụ chuỗi bài cần: chữ, mã, cắt, tìm
  const cầnÔLớn = () => cầnPhépLớn.size > 0 || dùngÔLớn;
  let dùngÔLớn = false;
  const làLớn = k => k === L128 || k === L256, mảnhCủa = k => k === L128 ? 2 : 4, tênKiểuLớn = k => k === L128 ? "số lớn 128 bit" : "số lớn 256 bit";
  const kiểuLớnBit = bit => bit === 128 ? L128 : L256;   // vùng chuỗi mới (nối chuỗi, chuỗi_số)
  const ra = [];
  for (const h of dsHàm) { try {
    // Phạm vi theo khối: biến khai báo trong { } chỉ sống trong khối đó, khối khác dùng lại tên được
    const phạmVi = [new Map()]; let sốChỗ = 0, tạm = null;   // tạm: biến giữ chỉ số mảng đang kiểm
    const kiểuChỗ = [], cấpChỗ = k => { kiểuChỗ[sốChỗ] = k; return sốChỗ++; };   // mỗi chỗ (tham số, biến) một kiểu số
    // số lớn: 2 hay 4 chỗ số dài liền nhau; chỗ đầu ghi kiểu số lớn (tên biến chỉ tới chỗ đầu), các chỗ sau ghi số dài
    const cấpLớn = k => { const đầu = cấpChỗ(k); for (let j = 1; j < mảnhCủa(k); j++) cấpChỗ(DÀI); return đầu; };
    const thamMảng = new Map();                        // tham số mảng: tên -> chỗ giữ số thứ tự, vị trí đầu, số phần tử
    h.thamSố.forEach(({ tên: t, mảng: làMảng }) => {
      if (phạmVi[0].has(t) || thamMảng.has(t)) throw new Error(`Hàm "${h.tên}": tham số "${t}" bị lặp`);
      if (mảng.has(t)) throw new Error(`Hàm "${h.tên}": tham số "${t}" trùng tên một mảng`);
      if (hằng.has(t)) throw new Error(`Hàm "${h.tên}": tham số "${t}" trùng tên một hằng`);
      const ts = h.thamSố.find(x => x.tên === t);
      if (làMảng) thamMảng.set(t, { st: cấpChỗ(NGUYÊN), thực: ts.thực, lm: ts.lm }); else if (ts.lớn) phạmVi[0].set(t, cấpLớn(kiểuLớnBit(ts.lớn))); else phạmVi[0].set(t, cấpChỗ(ts.ct ? ts.ct : ts.thực ? THỰC : ts.chuỗi ? CHUỖI : ts.dài ? DÀI : ts.t32 ? T32 : NGUYÊN));
    });
    for (const m of thamMảng.values()) { m.nền = cấpChỗ(NGUYÊN); m.dài = cấpChỗ(NGUYÊN); }
    // Thay tên hằng trong thân hàm bằng số của nó (nút tên { tên, dòng } thành nút số { số, thực, dòng })
    const thayHằng = x => {
      if (Array.isArray(x)) return x.map(thayHằng);
      if (!x || typeof x !== "object") return x;
      const khóa = Object.keys(x);
      if (khóa.length === 2 && "tên" in x && "dòng" in x && hằng.has(x.tên)) { const c = hằng.get(x.tên); return { số: c.số, thực: c.thực, thô: c.thô, dòng: x.dòng }; }
      for (const k of khóa) x[k] = thayHằng(x[k]);
      return x;
    };
    if (hằng.size) h.thân = thayHằng(h.thân);
    // Mảng khai trong hàm: mỗi lần gọi hàm (cả gọi đệ quy) có một khung riêng trong vùng mảng trong hàm. Mỗi mảng khai
    // trong thân có chỗ cố định trong khung (độ lệch biết khi dịch, mảng ở khối khác nhau không dùng chung chỗ). Khung
    // cấp khi vào hàm, trả lại ngay trước mỗi lần ra (trả_về, hay chạy hết thân).
    const dsMảngTrong = [];
    const gom = ds => ds.forEach(l => { if ("khaiMảng" in l) dsMảngTrong.push(l.khaiMảng); for (const k of ["có", "không", "thân"]) if (Array.isArray(l[k])) gom(l[k]); });
    gom(h.thân);
    let cỡKhung = 0;
    for (const m of dsMảngTrong) {
      const c = cỡPT(m.lm); sốPhầnTử(m); cỡKhung = Math.ceil(cỡKhung / c) * c; m.lệch = cỡKhung; cỡKhung += c * m.dài;
      if (mảngĐộng) { cỡKhung = Math.ceil(cỡKhung / 4) * 4; m.lệchMô = cỡKhung; cỡKhung += CỠ_MÔ_TẢ; }   // mô tả [vị trí, số phần tử, số kiểm]
    }
    cỡKhung = Math.ceil(cỡKhung / 8) * 8;              // khung kế tiếp vẫn bắt đầu ở chỗ chia hết cho 8
    if (cỡKhung > TRANG * TRANG_TỐI_ĐA) throw new Error(`Hàm "${h.tên}": các mảng khai trong hàm cần ${cỡKhung} byte, quá bộ nhớ tối đa 16 MiB`);
    khungLớnNhất = Math.max(khungLớnNhất, cỡKhung);
    const khung = dsMảngTrong.length ? cấpChỗ(NGUYÊN) : null;   // chỗ giữ vị trí khung của lần gọi này (tính từ đáy vùng)
    let đếmXóa = null, tạmChuỗi = null;                // biến đếm khi xóa mảng về 0; chỗ giữ chuỗi đang in
    const dòng = []; let thụt = 1;
    const viết = s => { const lề = "  ".repeat(thụt); dòng.push(typeof s === "function" ? () => lề + s() : lề + s); };
    const mở = s => { viết(s); thụt++; }, đóng = () => { thụt--; viết(W.hết); };
    const vòng = [];                                   // độ sâu (thụt) của khối ngoài mỗi vòng lặp đang mở, để thoát ra đúng tầng
    const chỉĐọc = new Set();                          // chỗ của biến đếm vòng cho: không gán được
    const tìm = (tên, d) => {
      for (let k = phạmVi.length - 1; k >= 0; k--) if (phạmVi[k].has(tên)) {
        const v = phạmVi[k].get(tên);
        if (typeof v === "object") throw new Error(`Dòng ${d ?? "?"}: "${tên}" là mảng, viết kèm chỉ số: ${tên}[...]`);
        return v;
      }
      if (mảng.has(tên) || thamMảng.has(tên)) throw new Error(`Dòng ${d ?? "?"}: "${tên}" là mảng, viết kèm chỉ số: ${tên}[...]`);
      throw new Error(`Dòng ${d ?? "?"}: ${lờiHàm(h.tên)} chưa có biến "${tên}"`);
    };
    // Tính địa chỉ phần tử tên[chỉ số]: kiểm 0 <= chỉ số < số phần tử (so không dấu nên số âm cũng bị bắt), sai thì báo
    // rồi dừng. Mảng khai ngoài hàm: để chỉ số * cỡ trên ngăn xếp (cỡ phần tử: 4 hay 8 byte), nền là độ lệch của lệnh
    // đọc/lưu ô. Tham số mảng: số phần tử và vị trí đầu lấy từ biến giữ sẵn, để vị trí đầu + chỉ số * cỡ, độ lệch 0.
    // Trả về hàm cho độ lệch (nền biết sau).
    // Mảng khai trong hàm: để vị trí khung + chỉ số * cỡ, độ lệch là đáy vùng + chỗ của mảng trong khung.
    // Mảng khai trong hàm đang thấy được ở chỗ này (khối trong cùng có tên đó là mảng), không thì null
    const mảngTrong = tên => {
      for (let k = phạmVi.length - 1; k >= 0; k--) if (phạmVi[k].has(tên)) { const v = phạmVi[k].get(tên); return typeof v === "object" ? v : null; }
      return null;
    };
    const làMảngThực = tên => (mảngTrong(tên) ?? thamMảng.get(tên) ?? mảng.get(tên)).thực;
    const loạiMảng = tên => (mảngTrong(tên) ?? thamMảng.get(tên) ?? mảng.get(tên)).lm;
    const địaChỉ = (tên, chỉSố, d) => {
      const mt = mảngTrong(tên), tm = mt ? null : thamMảng.get(tên);
      if (!mt && hằng.has(tên)) throw new Error(`Dòng ${d ?? "?"}: "${tên}" là hằng, không phải mảng`);
      if (!mt && !tm && !mảng.has(tên) && phạmVi.some(p => p.has(tên)) && kiểuChỗ[tìm(tên, d)] === CHUỖI)
        throw new Error(`Dòng ${d ?? "?"}: "${tên}" là chuỗi, không dùng [ ]; chữ thứ i: ${từ(...VAI.cắt_chuỗi)}(${tên}, i, i + 1), mã của nó: ${từ(...VAI.mã_chữ)}(${tên}, i)`);
      if (!mt && !tm && !mảng.has(tên)) throw new Error(`Dòng ${d ?? "?"}: không có mảng "${tên}"`);
      tạm ??= cấpChỗ(NGUYÊN);
      cầnNguyên(chỉSố, `Dòng ${d ?? "?"}: chỉ số của mảng "${tên}" là số thực; chỉ số phải là số nguyên (dùng phần_nguyên(...))`);
      const sốPT = tm ? `${W.lấy} ${tm.dài}` : `${W.nạp} ${(mt ?? mảng.get(tên)).dài}`;
      bt(chỉSố); viết(`${W.gánGiữ} ${tạm}`); viết(sốPT); viết(W.lớnHơnBằngKD);
      mở(W.nếuLàm); viết(`${W.lấy} ${tạm}`); viết(sốPT); viết(W.báoNgoàiMảng); viết(W.dừng); đóng();
      const cỡ = cỡPT(loạiMảng(tên));
      if (mt) { viết(`${W.lấy} ${khung}`); viết(`${W.lấy} ${tạm}`); viết(`${W.nạp} ${cỡ}`); viết(W.nhân); viết(W.cộng); return () => đáyVùng + mt.lệch; }
      if (tm) { viết(`${W.lấy} ${tm.nền}`); viết(`${W.lấy} ${tạm}`); viết(`${W.nạp} ${cỡ}`); viết(W.nhân); viết(W.cộng); return () => 0; }
      viết(`${W.lấy} ${tạm}`); viết(`${W.nạp} ${cỡ}`); viết(W.nhân); return () => nền(tên);
    };
    const trongKhối = ds => { phạmVi.push(new Map()); ds.forEach(lệnh); phạmVi.pop(); };
    const trảKhung = () => { if (khung !== null) { viết(`${W.nạp} 0`); viết(`${W.lấy} ${khung}`); viết(() => `${W.lưuÔ} ${ôVùng}`); } };

    // Kiểu của một biểu thức, biết trước khi sinh lệnh (để đổi số nguyên sang số thực đúng chỗ)
    // Chuỗi không dùng trong phép tính: đối của phép tính, hàm toán, và / hoặc / không phải là số
    const khôngChuỗi = (n, ...con) => { const ks = con.map(kiểu); const ct = ks.find(làTC); if (ct) throw new Error(`Dòng ${n.dòng ?? "?"}: ${lờiTC(ct)}`); if (ks.includes(CHUỖI)) throw new Error(`Dòng ${n.dòng ?? "?"}: chuỗi không dùng trong phép tính này (- * / %, ${W.và}, ${W.hoặc}, ${W.khôngCâu}, hàm toán); chuỗi chỉ nối bằng +, so sánh bằng == hay !=, lấy ${W.độDài}`); };
    // Mảng cho lệnh song song: kiểm có mảng tên đó; vị trí đầu (tuyệt đối) và số phần tử để lên ngăn xếp
    const cóMảng = (tên, d, từ) => {
      if (mảngTrong(tên) || thamMảng.has(tên) || mảng.has(tên)) return;
      throw new Error(`Dòng ${d ?? "?"}: ${hằng.has(tên) ? `"${tên}" là hằng, không phải mảng` : `không có mảng "${tên}"`} (${từ} dùng cho mảng)`);
    };
    const nềnMảng = tên => {
      const mt = mảngTrong(tên), tm = mt ? null : thamMảng.get(tên);
      if (mt) { viết(`${W.lấy} ${khung}`); viết(() => `${W.nạp} ${đáyVùng + mt.lệch}`); viết(W.cộng); }
      else if (tm) viết(`${W.lấy} ${tm.nền}`);
      else viết(() => `${W.nạp} ${nền(tên)}`);
    };
    const dàiMảng = tên => { const mt = mảngTrong(tên), tm = mt ? null : thamMảng.get(tên); viết(tm ? `${W.lấy} ${tm.dài}` : `${W.nạp} ${(mt ?? mảng.get(tên)).dài}`); };
    // Một vòng song song rồi một vòng phần dư: i chạy theo bước L (số làn), rồi từng phần tử cho tới n
    const vòngSongSong = (i, n, L, thân) => {
      mở(W.khối); mở(W.lặp);
      viết(`${W.lấy} ${i}`); viết(`${W.nạp} ${L}`); viết(W.cộng); viết(`${W.lấy} ${n}`); viết(W.lớnHơn); viết(`${W.thoátNếu} 1`);
      thân(); viết(`${W.lấy} ${i}`); viết(`${W.nạp} ${L}`); viết(W.cộng); viết(`${W.gán} ${i}`); viết(`${W.thoát} 0`);
      đóng(); đóng();
    };
    const vòngDư = (i, n, thân) => {
      mở(W.khối); mở(W.lặp);
      viết(`${W.lấy} ${i}`); viết(`${W.lấy} ${n}`); viết(từ(1, PHÉP[">="])); viết(`${W.thoátNếu} 1`);
      thân(); viết(`${W.lấy} ${i}`); viết(`${W.nạp} 1`); viết(W.cộng); viết(`${W.gán} ${i}`); viết(`${W.thoát} 0`);
      đóng(); đóng();
    };
    // Vùng chuỗi (chỉ có khi bài nối chuỗi hay dùng chuỗi_số): ô đầu giữ số byte đã dùng; cấp thêm theo kiểu chồng dần,
    // không trả lại. Hết chỗ thì báo rồi dừng. cấpChuỗi: số byte cần ở chỗ cần, vị trí đầu chuỗi mới vào chỗ p
    const cấpChuỗi = (cần, p) => {
      dùngVùngChuỗi = true; const cũ = cấpChỗ(NGUYÊN);
      viết(`${W.nạp} 0`); viết(() => `${W.đọcÔ} ${ôChuỗi}`); viết(`${W.gán} ${cũ}`);
      viết(`${W.lấy} ${cũ}`); viết(`${W.lấy} ${cần}`); viết(W.cộng); viết(() => `${W.nạp} ${giớiChuỗi}`); viết(W.lớnHơn);
      mở(W.nếuLàm); viết(`${W.lấy} ${cần}`); viết(() => `${W.nạp} ${giớiChuỗi}`); viết(W.báoHếtChỗChuỗi); viết(W.dừng); đóng();
      viết(`${W.nạp} 0`); viết(`${W.lấy} ${cũ}`); viết(`${W.lấy} ${cần}`); viết(W.cộng); viết(() => `${W.lưuÔ} ${ôChuỗi}`);
      viết(`${W.lấy} ${cũ}`); viết(() => `${W.nạp} ${đáyChuỗi}`); viết(W.cộng); viết(`${W.gán} ${p}`);
    };
    const cầnTròn = (cần, ...thêm) => { thêm.forEach((t, k) => { viết(`${W.lấy} ${t}`); if (k) viết(W.cộng); }); viết(`${W.nạp} 11`); viết(W.cộng); viết(`${W.nạp} -4`); viết(từ(1, 113)); viết(`${W.gán} ${cần}`); };   // (8 + byte + 3) làm tròn bội 4
    const nốiChuỗi = n => {                            // [số chữ a + số chữ b, byte a + byte b] rồi chép byte a, byte b
      const ta = cấpChỗ(NGUYÊN), tb = cấpChỗ(NGUYÊN), da = cấpChỗ(NGUYÊN), db = cấpChỗ(NGUYÊN), cần = cấpChỗ(NGUYÊN), p = cấpChỗ(NGUYÊN);
      bt(n.trái); viết(`${W.gán} ${ta}`); bt(n.phải); viết(`${W.gán} ${tb}`);
      viết(`${W.lấy} ${ta}`); viết(`${W.đọcÔ} 4`); viết(`${W.gán} ${da}`); viết(`${W.lấy} ${tb}`); viết(`${W.đọcÔ} 4`); viết(`${W.gán} ${db}`);
      cầnTròn(cần, da, db); cấpChuỗi(cần, p);
      viết(`${W.lấy} ${p}`); viết(`${W.lấy} ${ta}`); viết(`${W.đọcÔ} 0`); viết(`${W.lấy} ${tb}`); viết(`${W.đọcÔ} 0`); viết(W.cộng); viết(`${W.lưuÔ} 0`);
      viết(`${W.lấy} ${p}`); viết(`${W.lấy} ${da}`); viết(`${W.lấy} ${db}`); viết(W.cộng); viết(`${W.lưuÔ} 4`);
      viết(`${W.lấy} ${p}`); viết(`${W.nạp} 8`); viết(W.cộng); viết(`${W.lấy} ${ta}`); viết(`${W.nạp} 8`); viết(W.cộng); viết(`${W.lấy} ${da}`); viết(W.chépVùng);
      viết(`${W.lấy} ${p}`); viết(`${W.nạp} 8`); viết(W.cộng); viết(`${W.lấy} ${da}`); viết(W.cộng); viết(`${W.lấy} ${tb}`); viết(`${W.nạp} 8`); viết(W.cộng); viết(`${W.lấy} ${db}`); viết(W.chépVùng);
      viết(`${W.lấy} ${p}`);
    };
    const soChuỗi = n => {                             // bằng nhau khi cùng số byte và từng byte giống nhau
      const ta = cấpChỗ(NGUYÊN), tb = cấpChỗ(NGUYÊN), kq = cấpChỗ(NGUYÊN), dài = cấpChỗ(NGUYÊN), i = cấpChỗ(NGUYÊN);
      bt(n.trái); viết(`${W.gán} ${ta}`); bt(n.phải); viết(`${W.gán} ${tb}`); viết(`${W.nạp} 0`); viết(`${W.gán} ${kq}`);
      viết(`${W.lấy} ${ta}`); viết(`${W.đọcÔ} 4`); viết(`${W.gánGiữ} ${dài}`); viết(`${W.lấy} ${tb}`); viết(`${W.đọcÔ} 4`); viết(W.bằng); mở(W.nếuLàm);
      viết(`${W.nạp} 1`); viết(`${W.gán} ${kq}`); viết(`${W.nạp} 0`); viết(`${W.gán} ${i}`); mở(W.khối); mở(W.lặp);
      viết(`${W.lấy} ${i}`); viết(`${W.lấy} ${dài}`); viết(từ(1, PHÉP[">="])); viết(`${W.thoátNếu} 1`);
      viết(`${W.lấy} ${ta}`); viết(`${W.lấy} ${i}`); viết(W.cộng); viết(`${W.đọcByte} 8`); viết(`${W.lấy} ${tb}`); viết(`${W.lấy} ${i}`); viết(W.cộng); viết(`${W.đọcByte} 8`);
      viết(từ(1, PHÉP["!="])); mở(W.nếuLàm); viết(`${W.nạp} 0`); viết(`${W.gán} ${kq}`); viết(`${W.thoát} 2`); đóng();
      viết(`${W.lấy} ${i}`); viết(`${W.nạp} 1`); viết(W.cộng); viết(`${W.gán} ${i}`); viết(`${W.thoát} 0`); đóng(); đóng(); đóng();
      viết(`${W.lấy} ${kq}`); if (n.op === "!=") viết(W.bằngKhông);
    };
    const chuỗiSố = n => {                             // viết số ra chữ số thập phân: tính trên số không dương (khỏi tràn ở số nhỏ nhất)
      const dài = kiểu(n.chuỗiSố) === DÀI, K = dài ? DÀI : NGUYÊN, nạp = dài ? W.nạpDài : W.nạp;
      const chia = từ(1, dài ? 127 : 109), dư = từ(1, dài ? 129 : 111), trừ = từ(1, dài ? 125 : 107), nhỏHơn = từ(1, dài ? 83 : 72), bằng = từ(1, dài ? 81 : 70);
      const v = cấpChỗ(K), m = cấpChỗ(K), t = cấpChỗ(K), số = cấpChỗ(NGUYÊN), cần = cấpChỗ(NGUYÊN), p = cấpChỗ(NGUYÊN), vt = cấpChỗ(NGUYÊN);
      bt(n.chuỗiSố); viết(`${W.gánGiữ} ${v}`); viết(`${nạp} 0`); viết(nhỏHơn); mở(dài ? W.nếuDài : W.nếu); viết(`${W.lấy} ${v}`); thụt--; mở(W.khôngThì); viết(`${nạp} 0`); viết(`${W.lấy} ${v}`); viết(trừ); đóng(); viết(`${W.gán} ${m}`);
      viết(`${W.lấy} ${v}`); viết(`${nạp} 0`); viết(nhỏHơn); viết(`${W.gán} ${số}`);   // dấu trừ: 1 chữ
      viết(`${W.lấy} ${m}`); viết(`${W.gán} ${t}`); mở(W.khối); mở(W.lặp);          // đếm chữ số: ít nhất 1
      viết(`${W.lấy} ${số}`); viết(`${W.nạp} 1`); viết(W.cộng); viết(`${W.gán} ${số}`); viết(`${W.lấy} ${t}`); viết(`${nạp} 10`); viết(chia); viết(`${W.gánGiữ} ${t}`);
      viết(`${nạp} 0`); viết(bằng); viết(`${W.thoátNếu} 1`); viết(`${W.thoát} 0`); đóng(); đóng();
      cầnTròn(cần, số); cấpChuỗi(cần, p);
      viết(`${W.lấy} ${p}`); viết(`${W.lấy} ${số}`); viết(`${W.lưuÔ} 0`); viết(`${W.lấy} ${p}`); viết(`${W.lấy} ${số}`); viết(`${W.lưuÔ} 4`);
      viết(`${W.lấy} ${v}`); viết(`${nạp} 0`); viết(nhỏHơn); mở(W.nếuLàm); viết(`${W.lấy} ${p}`); viết(`${W.nạp} 45`); viết(`${W.lưuByte} 8`); đóng();
      viết(`${W.lấy} ${p}`); viết(`${W.lấy} ${số}`); viết(W.cộng); viết(`${W.nạp} 7`); viết(W.cộng); viết(`${W.gán} ${vt}`);   // chữ số cuối ở p + 8 + số - 1
      mở(W.khối); mở(W.lặp);
      viết(`${W.lấy} ${vt}`); viết(`${W.nạp} 48`); viết(`${nạp} 0`); viết(`${W.lấy} ${m}`); viết(`${nạp} 10`); viết(dư); viết(trừ); if (dài) viết(W.đổiNguyênDài); viết(W.cộng); viết(`${W.lưuByte} 0`);
      viết(`${W.lấy} ${vt}`); viết(`${W.nạp} 1`); viết(từ(1, PHÉP["-"])); viết(`${W.gán} ${vt}`);
      viết(`${W.lấy} ${m}`); viết(`${nạp} 10`); viết(chia); viết(`${W.gánGiữ} ${m}`); viết(`${nạp} 0`); viết(bằng); viết(`${W.thoátNếu} 1`); viết(`${W.thoát} 0`); đóng(); đóng();
      viết(`${W.lấy} ${p}`);
    };
    // Lấy từng chữ, cắt, tìm: tính đối theo thứ tự rồi gọi hàm phụ (tìm 2 đối thì "từ" là 0)
    const hàmChuỗi = n => {
      n.đối.forEach(x => bt(x)); if (n.chuỗiHàm === "tìm" && n.đối.length === 2) viết(`${W.nạp} 0`);
      cầnHàmChuỗi.add(n.chuỗiHàm); if (n.chuỗiHàm === "chữ" || n.chuỗiHàm === "cắt") dùngVùngChuỗi = true;
      viết(`${W.gọi} ${TÊN_HÀM_CHUỖI[n.chuỗiHàm]}`);
    };
    const ôThứ = (p, i, C) => { viết(`${W.lấy} ${p}`); viết(`${W.lấy} ${i}`); viết(`${W.nạp} ${C}`); viết(W.nhân); viết(W.cộng); };   // p + i * C
    // p.x: p phải là cấu trúc có trường x
    const trườngCủa = n => {
      const k = kiểu(n.của);
      if (!làCT(k)) throw new Error(`Dòng ${n.dòng}: ".${n.trường}" chỉ dùng sau một cấu trúc, còn giá trị trước dấu chấm là ${tênKiểu(k)}`);
      const c = cấuTrúc.get(tênCT(k)), f = c.trường.get(n.trường);
      if (!f) throw new Error(`Dòng ${n.dòng}: cấu trúc "${tênCT(k)}" không có trường "${n.trường}" (có ${[...c.trường.keys()].join(", ")})`);
      return f;
    };
    // chỗ cấu trúc đã ở trên ngăn xếp: tính giá trị (đổi số nguyên sang số thực, số dài nếu cần) rồi lưu vào trường f
    const ghiTrường = (x, f, lời) => {
      if (f.k === THỰC) btThực(x); else if (f.k === DÀI) btDài(x);
      else if (f.k === NGUYÊN) { cầnNguyên(x, `${lời}, còn giá trị là số thực (dùng phần_nguyên(...), hay khai trường là ${W.sốThực})`); bt(x); }
      else { cầnKiểu(x, f.k, lời); bt(x); }
      viết(`${từ(1, f.k === THỰC ? 57 : f.k === DÀI ? 55 : 54)} ${f.lệch}`);
    };
    // Danh sách: ds[i], độ_dài(ds) viết bằng tên biến thì đổi sang dạng chung (đọc theo biểu thức), một lần cho mỗi nút
    const làBiếnDS = t => !(mảngTrong(t) || thamMảng.has(t) || mảng.has(t)) && phạmVi.some(p => p.has(t) && typeof p.get(t) !== "object") && làDS(kiểuChỗ[tìm(t)]);
    const làBiến = t => phạmVi.some(p => p.has(t) && typeof p.get(t) !== "object");
    const chuẩnDS = n => {
      if ("gọi" in n && !sốThamSố.has(n.gọi) && !cấuTrúc.has(n.gọi) && làBiến(n.gọi)) { n.gọiGT = { tên: n.gọi, dòng: n.dòng }; delete n.gọi; }
      else if ("phầnTử" in n && làBiếnDS(n.phầnTử)) { n.phầnTửDS = { tên: n.phầnTử, dòng: n.dòng }; delete n.phầnTử; }
      else if ("độDài" in n && làBiếnDS(n.độDài)) { n.độDàiDS = { tên: n.độDài, dòng: n.dòng }; delete n.độDài; }
      else if ("độDàiChuỗi" in n && làDS(kiểu(n.độDàiChuỗi))) { n.độDàiDS = n.độDàiChuỗi; delete n.độDàiChuỗi; }
    };
    const cỡPhầnTử = k => k === THỰC || k === DÀI ? 8 : 4, đọcPT = k => từ(1, k === THỰC ? 43 : k === DÀI ? 41 : 40), lưuPT = k => từ(1, k === THỰC ? 57 : k === DÀI ? 55 : 54);
    const gọiDS = loại => { cầnHàmDS.add(loại); dùngVùngChuỗi = true; viết(`${W.gọi} ${TÊN_HÀM_DS[loại]}`); };
    const dsCủa = (x, lời) => { const k = kiểu(x); if (!làDS(k)) throw new Error(`${lời}, còn giá trị là ${tênKiểu(k)}`); return phầnTửCủa(k); };
    // tính x theo kiểu phần tử k (đổi số nguyên sang số thực, số dài nếu cần), cất vào chỗ tạm cùng loại máy
    const giữPT = (x, k, lời) => {
      if (k === THỰC) btThực(x); else if (k === DÀI) btDài(x);
      else if (k === NGUYÊN) { cầnNguyên(x, `${lời}, còn giá trị là số thực (dùng phần_nguyên(...))`); bt(x); }
      else { cầnKiểu(x, k, lời); bt(x); }
      const t = cấpChỗ(k === THỰC ? THỰC : k === DÀI ? DÀI : NGUYÊN); viết(`${W.gán} ${t}`); return t;
    };
    const kiểu = n => {
      chuẩnDS(n);
      if ("dsMới" in n) return n.dsMới;
      if ("phầnTửDS" in n) return dsCủa(n.phầnTửDS, `Dòng ${n.dòng}: [ ] sau giá trị này cần một danh sách`);
      if ("lấyCuối" in n) return dsCủa(n.lấyCuối, `Dòng ${n.dòng}: "${n.từ}" nhận một danh sách`);
      if ("độDàiDS" in n) return NGUYÊN;
      if ("gọiGT" in n) { const k = kiểu(n.gọiGT); if (!làFN(k)) throw new Error(`Dòng ${n.dòng}: chỉ gọi được hàm hay giá trị kiểu hàm, còn giá trị này là ${tênKiểu(k)}`); return kiểuFN(k)[1]; }
      if ("số" in n) return n.thực ? THỰC : loạiSốViết(n);
      if ("chuỗiGT" in n) return CHUỖI;
      {                                                // số lớn: những chỗ bản này chưa nhận số lớn thì báo rõ
        const lớn = x => làLớn(kiểu(x)), d = `Dòng ${n.dòng ?? "?"}`;
        if ("đổiLớn" in n) { const k = kiểu(n.đổiLớn), K = kiểuLớnBit(n.bit);
          if (k === THỰC || k === T32 || k === CHUỖI) throw new Error(`${d}: ${n.từ}(...) đổi một số nguyên sang số lớn; giá trị này là ${k === CHUỖI ? "chuỗi" : `${k === T32 ? "số thực 32 bit" : "số thực"} (dùng phần_nguyên(...) trước)`}`);
          return K; }
        if ("chuỗiSố" in n && lớn(n.chuỗiSố)) return CHUỖI;
        if ("đổiT32" in n && lớn(n.đổiT32)) throw new Error(`${d}: bản này chưa đổi số lớn sang số thực 32 bit`);
        if ("đổiDài" in n && n.khôngDấu && lớn(n.đổiDài)) throw new Error(`${d}: ${n.từ}(...) đổi một số nguyên 32 bit; giá trị này là ${tênKiểuLớn(kiểu(n.đổiDài))}`);
        if ("đổiDài" in n && lớn(n.đổiDài)) return DÀI;   // số_dài(số lớn): giữ 64 bit thấp (quay vòng)
        if ("tổngMảng" in n && (mảngTrong(n.tổngMảng) || thamMảng.has(n.tổngMảng) || mảng.has(n.tổngMảng)) && làLớn(loạiMảng(n.tổngMảng))) throw new Error(`${d}: ${n.từ} bản này chưa dùng cho mảng số lớn`);
        if ("toán" in n && n.đối.some(lớn)) {          // hàm toán có đối số lớn
          khôngChuỗi(n, ...n.đối);
          if (n.toán in PHÉP_BIT) throw new Error(`${d}: ${n.từ} chỉ dùng cho số nguyên 32 bit; bản này chưa có phép bit cho số lớn`);
          if (n.toán === "căn_bậc_hai") return THỰC;
          if (n.toán === "lũy_thừa") { if (!lớn(n.đối[0]) || lớn(n.đối[1])) throw new Error(`${d}: số mũ của ${n.từ} phải là số nguyên 32 bit`); return kiểu(n.đối[0]); }
          if (n.toán === "nhỏ_nhất" || n.toán === "lớn_nhất") {
            const ks = n.đối.map(kiểu); if (ks.includes(T32)) throw new Error(`${d}: số lớn chưa tính chung với số thực 32 bit`);
            return ks.includes(THỰC) ? THỰC : ks.includes(L256) ? L256 : L128;
          }
          return kiểu(n.đối[0]);                        // giá_trị_tuyệt_đối, làm_tròn, làm_tròn_lên, làm_tròn_xuống: cùng kiểu
        }
        if ("phầnNguyên" in n && lớn(n.phầnNguyên)) throw new Error(`${d}: bản này chưa đổi số lớn về số nguyên 32 bit (phần_nguyên chỉ dùng cho số thực, số nguyên)`);
        if ("chọn" in n && (lớn(n.có) || lớn(n.không))) throw new Error(`${d}: "${W.nếu}" dùng như giá trị bản này chưa cho ra số lớn; dùng lệnh nếu rồi gán vào một biến số lớn`);
      }
      if ("chuỗiSố" in n) { const k = kiểu(n.chuỗiSố); if (k !== NGUYÊN && k !== DÀI) throw new Error(`Dòng ${n.dòng}: ${n.từ}(...) đổi số nguyên hay số dài ra chuỗi; giá trị này là ${k === THỰC ? "số thực (dùng phần_nguyên(...) trước)" : k === T32 ? "số thực 32 bit (dùng phần_nguyên(...) trước)" : "chuỗi"}`); return CHUỖI; }
      if ("chuỗiHàm" in n) {                         // mã_chữ, tìm_chuỗi ra số nguyên; chữ_từ_mã, cắt_chuỗi ra chuỗi
        const d = `Dòng ${n.dòng}: "${n.từ}"`, [đầu, ...sau] = n.đối;
        if (n.chuỗiHàm === "chữ") cầnNguyên(đầu, `${d}: nhận một mã chữ (số nguyên)`);
        else {
          if (kiểu(đầu) !== CHUỖI) throw new Error(`${d}: đối đầu phải là chuỗi`);
          if (n.chuỗiHàm === "tìm" && kiểu(sau[0]) !== CHUỖI) throw new Error(`${d}: đối thứ hai là chuỗi cần tìm`);
          sau.forEach((x, k) => { if (!(n.chuỗiHàm === "tìm" && k === 0)) cầnNguyên(x, `${d}: vị trí chữ`); });
        }
        return n.chuỗiHàm === "mã" || n.chuỗiHàm === "tìm" ? NGUYÊN : CHUỖI;
      }
      if ("tổngMảng" in n) { cóMảng(n.tổngMảng, n.dòng, n.từ); return loạiMảng(n.tổngMảng); }
      if ("đổiT32" in n) { const k = kiểu(n.đổiT32); if (k === CHUỖI) throw new Error(`Dòng ${n.dòng}: ${n.từ}(...) đổi một số sang số thực 32 bit; giá trị này là chuỗi`); return T32; }
      if ("đổiDài" in n && n.khôngDấu) { const k = kiểu(n.đổiDài); if (k !== NGUYÊN) throw new Error(`Dòng ${n.dòng}: ${n.từ}(...) đổi một số nguyên 32 bit; giá trị này là ${k === THỰC ? "số thực (dùng phần_nguyên(...) trước)" : k === T32 ? "số thực 32 bit (dùng phần_nguyên(...) trước)" : k === DÀI ? "số dài rồi" : "chuỗi"}`); return DÀI; }
      if ("đổiDài" in n) { const k = kiểu(n.đổiDài); if (k !== NGUYÊN && k !== DÀI) throw new Error(`Dòng ${n.dòng}: ${n.từ}(...) đổi một số nguyên sang số dài; giá trị này là ${k === THỰC ? "số thực (dùng phần_nguyên(...) trước)" : k === T32 ? "số thực 32 bit (dùng phần_nguyên(...) trước)" : "chuỗi"}`); return DÀI; }
      if ("toán" in n && n.đối.some(x => kiểu(x) === DÀI)) throw new Error(`Dòng ${n.dòng}: ${n.từ} bản này chưa dùng cho số dài`);
      if ("phầnNguyên" in n && kiểu(n.phầnNguyên) === DÀI) throw new Error(`Dòng ${n.dòng ?? "?"}: bản này chưa đổi số dài sang số nguyên 32 bit (phần_nguyên chỉ dùng cho số thực, số nguyên)`);
      if ("op" in n) { const a = kiểu(n.trái), b = kiểu(n.phải);   // chuỗi: nối bằng +, so sánh bằng == hay !=
        for (const [x, k] of [[n.trái, a], [n.phải, b]]) if (làTC(k)) throw new Error(`Dòng ${n.dòng ?? x.dòng ?? "?"}: ${lờiTC(k)}`);
        if (a === CHUỖI || b === CHUỖI) {
          if (!["+", "==", "!="].includes(n.op)) throw new Error(`Dòng ${n.dòng ?? "?"}: chuỗi chỉ nối bằng + và so sánh bằng == hay != (không có ${n.op} cho chuỗi)`);
          if (a !== b) throw new Error(`Dòng ${n.dòng ?? "?"}: ${n.op === "+" ? "nối" : "so sánh"} chuỗi với số; đổi số ra chuỗi bằng ${W.chuỗiSố}(n) trước`);
          return n.op === "+" ? CHUỖI : NGUYÊN;
        } }
      else if ("âm" in n) khôngChuỗi(n, n.âm); else if ("toán" in n) khôngChuỗi(n, ...n.đối);
      else if ("phầnNguyên" in n) khôngChuỗi(n, n.phầnNguyên); else if ("phủ" in n) khôngChuỗi(n, n.phủ); else if ("logic" in n) khôngChuỗi(n, n.trái, n.phải);
      if ("tên" in n && !làBiến(n.tên) && sốThamSố.has(n.tên)) return kiểuHàmGT(n.tên, n.dòng);   // tên hàm không gọi: hàm làm giá trị
      if ("tên" in n) return kiểuChỗ[tìm(n.tên, n.dòng)];
      if ("âm" in n) return kiểu(n.âm);
      if ("op" in n) { if (SO_SÁNH.has(n.op)) { if (làLớn(kiểu(n.trái)) || làLớn(kiểu(n.phải))) loạiTính(n); return NGUYÊN; } return loạiTính(n); }
      if ("gọi" in n) return cấuTrúc.has(n.gọi) && !sốThamSố.has(n.gọi) ? "ct:" + n.gọi : kiểuTrả.get(n.gọi) ?? NGUYÊN;
      if ("trường" in n) return trườngCủa(n).k;
      if ("nhập" in n) return n.lớn ? kiểuLớnBit(n.lớn) : n.thực ? THỰC : n.dài ? DÀI : NGUYÊN;
      if ("phầnTử" in n) return (mảngTrong(n.phầnTử) || thamMảng.has(n.phầnTử) || mảng.has(n.phầnTử)) ? loạiMảng(n.phầnTử) : NGUYÊN;
      if ("toán" in n && n.toán !== "căn_bậc_hai" && !(n.toán in PHÉP_BIT) && n.đối.some(x => kiểu(x) === T32)) throw new Error(`Dòng ${n.dòng}: ${n.từ} bản này chưa dùng cho số thực 32 bit; gán vào một biến số thực trước (biến y = 0.0 rồi y = x)`);
      if ("toán" in n) return n.toán in PHÉP_BIT ? NGUYÊN : n.toán === "căn_bậc_hai" || (n.toán === "lũy_thừa" ? kiểu(n.đối[0]) === THỰC : n.đối.some(x => kiểu(x) === THỰC)) ? THỰC : NGUYÊN;
      if ("chọn" in n) {
        const a = kiểu(n.có), b = kiểu(n.không);
        if (làTC(a) || làTC(b)) { if (a !== b) throw new Error(`Dòng ${n.dòng ?? "?"}: hai nhánh của "${W.nếu}" phải cùng kiểu (${tênKiểu(a)} và ${tênKiểu(b)})`); return a; }
        if ((a === CHUỖI) !== (b === CHUỖI)) throw new Error(`Dòng ${n.dòng ?? "?"}: hai nhánh của "${W.nếu}" phải cùng là chuỗi, hay cùng là số`);
        return a === CHUỖI ? CHUỖI : hợpKiểu(n.có, n.không);
      }
      return NGUYÊN;                                   // nếu dùng như giá trị, phần_nguyên, độ_dài
    };
    const lờiCầnSố = (lời, cần = "một số") => `${lời.slice(0, lời.indexOf(": "))}: chỗ này cần ${cần}, còn giá trị là chuỗi`;
    const cầnNguyên = (n, lời) => { const k = kiểu(n); if (làTC(k)) throw new Error(`${lời.slice(0, lời.indexOf(": "))}: chỗ này cần một số nguyên, còn giá trị là ${tênKiểu(k)}`); if (k === CHUỖI) throw new Error(lờiCầnSố(lời, "một số nguyên")); if (k === DÀI) throw new Error(`${lời.slice(0, lời.indexOf(": "))}: chỗ này cần một số nguyên 32 bit, còn giá trị là số dài (64 bit)`); if (làLớn(k)) throw new Error(`${lời.slice(0, lời.indexOf(": "))}: chỗ này cần một số nguyên 32 bit, còn giá trị là ${tênKiểuLớn(k)}`); if (k === THỰC || k === T32) throw new Error(lời); };
    // Kiểu khi tính hai vế (phép tính hay hai nhánh của nếu): có số thực 32 bit thì tính bằng số thực 32 bit, trừ khi vế kia là
    // số thực 64 bit không viết sẵn (thì tính bằng số thực 64 bit); số thực viết sẵn đi với số thực 32 bit thì thành số thực 32 bit
    const hợpKiểu = (x, y) => { const a = kiểu(x), b = kiểu(y);
      if (làLớn(a) || làLớn(b)) {                      // số lớn đi với số nguyên, số dài, số lớn: tính bằng số lớn rộng nhất
        if ([a, b].some(k => k === T32)) throw new Error(`Dòng ${x.dòng ?? y.dòng ?? "?"}: số lớn chưa tính chung với số thực 32 bit (gán số lớn vào một biến số thực trước: biến y = 0.0 rồi y = x)`);
        if (a === THỰC || b === THỰC) return THỰC;   // với số thực: số lớn đổi sang số thực gần nhất, tính bằng số thực
        return a === L256 || b === L256 ? L256 : L128;
      }
      if (a === T32 || b === T32) return (a === THỰC && !("số" in x)) || (b === THỰC && !("số" in y)) ? THỰC : T32;
      return a === THỰC || b === THỰC ? THỰC : a === DÀI || b === DÀI ? DÀI : NGUYÊN; };
    const loạiTính = n => hợpKiểu(n.trái, n.phải);
    const lờiT32 = (x, lời) => { const k = kiểu(x); if (k === CHUỖI) throw new Error(`${lời}, còn giá trị đưa vào là chuỗi`); };
    // Số nguyên viết sẵn ngoài khoảng 32 bit là số dài; ngoài khoảng 64 bit thì báo
    const DÀI_NHỎ = -(2n ** 63n), DÀI_LỚN = 2n ** 63n - 1n;
    // Số nguyên viết sẵn lấy kiểu nhỏ nhất vừa nó: số nguyên 32 bit, số dài, số lớn 128 bit, số lớn 256 bit; lớn hơn nữa thì báo
    const GIỚI_LỚN = { [L128]: [-(2n ** 127n), 2n ** 127n - 1n], [L256]: [-(2n ** 255n), 2n ** 255n - 1n] };
    const loạiSốViết = n => {
      if (n.thô === undefined) return NGUYÊN;
      const x = BigInt(n.thô);
      if (x >= -2147483648n && x <= 2147483647n) return NGUYÊN;
      if (x >= DÀI_NHỎ && x <= DÀI_LỚN) return DÀI;
      for (const K of [L128, L256]) if (x >= GIỚI_LỚN[K][0] && x <= GIỚI_LỚN[K][1]) return K;
      throw new Error(`Dòng ${n.dòng ?? "?"}: số ${x} vượt giới hạn số lớn 256 bit (từ ${GIỚI_LỚN[L256][0]} đến ${GIỚI_LỚN[L256][1]})`);
    };
    const làSốDài = n => !n.thực && n.thô !== undefined && loạiSốViết(n) === DÀI;
    const sốDàiViết = n => { const x = BigInt(n.thô ?? n.số); if (x < DÀI_NHỎ || x > DÀI_LỚN) throw new Error(`Dòng ${n.dòng ?? "?"}: số ${x} vượt giới hạn số dài (từ ${DÀI_NHỎ} đến ${DÀI_LỚN})`); return x; };
    // Sinh n là số dài: số nguyên thì đổi sang số dài; số viết sẵn thì nạp thẳng
    const cầnKiểu = (n, K, lời) => { const k = kiểu(n); if (k !== K) throw new Error(`${lời}, còn giá trị là ${tênKiểu(k)}`); };
    const btDài = n => {
      const k = kiểu(n); if (làTC(k)) throw new Error(`Dòng ${n.dòng ?? "?"}: chỗ này cần một số dài, còn giá trị là ${tênKiểu(k)}`);
      if (k === THỰC || k === T32 || k === CHUỖI) throw new Error(`Dòng ${n.dòng ?? "?"}: chỗ này cần một số dài (số nguyên), còn giá trị là ${k === CHUỖI ? "chuỗi" : `${k === T32 ? "số thực 32 bit" : "số thực"} (dùng phần_nguyên(...))`}`);
      if ("số" in n) { viết(`${W.nạpDài} ${sốDàiViết(n)}`); return; }
      if (làLớn(k)) throw new Error(`Dòng ${n.dòng ?? "?"}: chỗ này cần một số dài (64 bit), còn giá trị là ${tênKiểuLớn(k)} (bản này chưa đổi số lớn về số dài)`);
      bt(n); if (k === NGUYÊN) viết(W.đổiDài);
    };
    const cầnChuỗi = (n, lời) => { if (kiểu(n) !== CHUỖI) throw new Error(lời); };
    const sốNguyênViết = n => {
      if (!Number.isInteger(n.số) || n.số < -2147483648 || n.số > 2147483647) throw new Error(`Dòng ${n.dòng ?? "?"}: số ${n.số} vượt giới hạn số nguyên (từ -2147483648 đến 2147483647)`);
      return n.số + 0;                                 // + 0: số nguyên -0 là 0 (số nguyên không có -0), đổi sang số thực ra 0.0
    };
    // Sinh n rồi đổi sang số thực nếu cần; số nguyên viết sẵn thì nạp thẳng thành số thực (2 -> 2.0, đúng y như đổi)
    const btThực = n => {
      if (làTC(kiểu(n))) throw new Error(`Dòng ${n.dòng ?? "?"}: chỗ này cần một số thực, còn giá trị là ${tênKiểu(kiểu(n))}`);
      if (kiểu(n) === CHUỖI) throw new Error(`Dòng ${n.dòng ?? "?"}: chỗ này cần một số thực, còn giá trị là chuỗi`);
      if (làLớn(kiểu(n))) { bt(n); gọiPhépLớn("thực", kiểu(n)); return; }   // số lớn: hàm phụ đổi ra số thực gần nhất
      if ("số" in n && !n.thực) { viết(`${W.nạpThực} ${viếtSốThực(sốNguyênViết(n))}`); return; }
      bt(n); if (kiểu(n) === NGUYÊN) viết(W.đổiThực); else if (kiểu(n) === DÀI) viết(W.đổiThựcDài); else if (kiểu(n) === T32) viết(W.đổiThựcThực32);
    };
    // Sinh n là số thực 32 bit: số viết sẵn thì nạp thẳng (làm tròn về 32 bit); số nguyên, số dài, số thực 64 bit thì đổi
    // (số thực 64 bit làm tròn về số thực 32 bit gần nhất, như số_thực_32(...))
    const btT32 = n => {
      if (làTC(kiểu(n))) throw new Error(`Dòng ${n.dòng ?? "?"}: chỗ này cần một số thực 32 bit, còn giá trị là ${tênKiểu(kiểu(n))}`);
      lờiT32(n, `Dòng ${n.dòng ?? "?"}: chỗ này cần một số thực 32 bit`);
      if (làLớn(kiểu(n))) throw new Error(`Dòng ${n.dòng ?? "?"}: chỗ này cần một số thực 32 bit, còn giá trị là ${tênKiểuLớn(kiểu(n))} (bản này chưa đổi số lớn sang số thực)`);
      if ("số" in n) { const x = n.thực ? n.số : Number(n.thô ?? n.số); if (Number.isFinite(x) && !Number.isFinite(Math.fround(x))) throw new Error(`Dòng ${n.dòng ?? "?"}: số ${n.thô ?? n.số} vượt giới hạn số thực 32 bit (khoảng 3.4e+38)`); viết(`${W.nạpThực32} ${viếtSốThực(Math.fround(x))}`); return; }
      const k = kiểu(n); bt(n); if (k === NGUYÊN) viết(W.đổiThực32); else if (k === DÀI) viết(W.đổiThực32Dài); else if (k === THỰC) viết(W.đổiThực32Thực);
    };
    // Số lớn trên ngăn xếp: 2 hay 4 số dài, mảnh thấp trước. btLớn(n, K) để n trên ngăn xếp ở dạng số lớn K: số nguyên, số
    // dài, số lớn hẹp hơn thì nối thêm mảnh dấu (0 hay -1, lấy từ bit cao nhất); số viết sẵn thì nạp thẳng từng mảnh
    let tạmDấu = null, tạmTrả = null, tạmĐC = null, tạmĐCGhi = null, tạmGiá = null;
    const lấyLớn = (đầu, k) => { for (let j = 0; j < mảnhCủa(k); j++) viết(`${W.lấy} ${đầu + j}`); };
    const gánLớn = (đầu, k) => { for (let j = mảnhCủa(k) - 1; j >= 0; j--) viết(`${W.gán} ${đầu + j}`); };
    const nạpÔLớn = (vị, k) => { for (let j = 0; j < mảnhCủa(k); j++) { viết(`${W.nạp} 0`); viết(() => `${W.đọcÔDài} ${ôLớn + vị + 8 * j}`); } };
    const gọiPhépLớn = (phép, k) => { cầnPhépLớn.add(`${phép}:${mảnhCủa(k)}`); viết(`${W.gọi} ${tênPhépLớn(phép, mảnhCủa(k))}`); };
    const btLớn = (n, K, thu = false) => {            // thu: cho thu số lớn rộng hơn về K (chỉ số_lớn_128(...) viết rõ), giữ mảnh thấp
      const k = kiểu(n), d = `Dòng ${n.dòng ?? "?"}`;
      if (thu && làLớn(k) && mảnhCủa(k) > mảnhCủa(K) && !("số" in n)) { bt(n); for (let j = mảnhCủa(K); j < mảnhCủa(k); j++) viết(W.bỏ); return; }
      if (k === THỰC || k === T32 || k === CHUỖI) throw new Error(`${d}: chỗ này cần một ${tênKiểuLớn(K)} (số nguyên), còn giá trị là ${k === CHUỖI ? "chuỗi" : `${k === T32 ? "số thực 32 bit" : "số thực"} (dùng phần_nguyên(...))`}`);
      if (làLớn(k) && mảnhCủa(k) > mảnhCủa(K) && !("số" in n)) throw new Error(`${d}: chỗ này cần một ${tênKiểuLớn(K)}, còn giá trị là ${tênKiểuLớn(k)} (thu về 128 bit thì viết rõ: ${W.sốLớn128}(...), giữ 128 bit thấp)`);
      if ("số" in n) {
        const x = BigInt(n.thô ?? n.số), [nhỏ, lớn] = GIỚI_LỚN[K];
        if (x < nhỏ || x > lớn) throw new Error(`${d}: số ${x} vượt giới hạn ${tênKiểuLớn(K)} (từ ${nhỏ} đến ${lớn})`);
        for (let j = 0; j < mảnhCủa(K); j++) viết(`${W.nạpDài} ${BigInt.asIntN(64, x >> BigInt(64 * j))}`);
        return;
      }
      bt(n); if (k === NGUYÊN) viết(W.đổiDài);
      const có = làLớn(k) ? mảnhCủa(k) : 1;
      if (có < mảnhCủa(K)) {
        tạmDấu ??= cấpChỗ(DÀI); viết(`${W.gánGiữ} ${tạmDấu}`);
        for (let j = có; j < mảnhCủa(K); j++) { viết(`${W.lấy} ${tạmDấu}`); viết(`${W.nạpDài} 63`); viết(W.dịchPhảiDài); }
      }
    };
    const bt = n => {
      chuẩnDS(n);
      if ("dsMới" in n) {                              // phần đầu 12 byte, toàn 0 (chưa có khối dữ liệu)
        const cần = cấpChỗ(NGUYÊN), p = cấpChỗ(NGUYÊN); viết(`${W.nạp} 12`); viết(`${W.gán} ${cần}`); cấpChuỗi(cần, p);
        for (const o of [0, 4, 8]) { viết(`${W.lấy} ${p}`); viết(`${W.nạp} 0`); viết(`${W.lưuÔ} ${o}`); }
        viết(`${W.lấy} ${p}`); return;
      }
      if ("phầnTửDS" in n) {                           // ds[i]: hàm phụ kiểm chỉ số, trả chỗ của ô
        const k = kiểu(n); cầnNguyên(n.chỉSố, `Dòng ${n.dòng}: chỉ số của danh sách phải là số nguyên`);
        bt(n.phầnTửDS); bt(n.chỉSố); viết(`${W.nạp} ${cỡPhầnTử(k)}`); gọiDS("ô"); viết(`${đọcPT(k)} 0`); return;
      }
      if ("lấyCuối" in n) { const k = kiểu(n); bt(n.lấyCuối); viết(`${W.nạp} ${cỡPhầnTử(k)}`); gọiDS("bỏ"); viết(`${đọcPT(k)} 0`); return; }
      if ("độDàiDS" in n) { dsCủa(n.độDàiDS, `Dòng ${n.dòng}: độ_dài nhận mảng, chuỗi hay danh sách`); bt(n.độDàiDS); viết(`${W.đọcÔ} 0`); return; }
      if ("số" in n) {
        if (n.thực) {
          if (!Number.isFinite(n.số)) throw new Error(`Dòng ${n.dòng ?? "?"}: số thực quá lớn, vượt giới hạn số thực`);
          viết(`${W.nạpThực} ${viếtSốThực(n.số)}`);
        }
        else if (làLớn(kiểu(n))) btLớn(n, kiểu(n));
        else if (làSốDài(n)) viết(`${W.nạpDài} ${sốDàiViết(n)}`);
        else viết(`${W.nạp} ${sốNguyênViết(n)}`);
      }
      else if ("tên" in n && !làBiến(n.tên) && sốThamSố.has(n.tên)) { kiểuHàmGT(n.tên, n.dòng); viết(`${W.nạp} ${ôBảng(n.tên)}`); }
      else if ("gọiGT" in n) {                         // gọi gián tiếp: đối theo kiểu tham số, rồi số ô của hàm, rồi lệnh gọi
        const k = kiểu(n.gọiGT), [ts] = kiểuFN(k);
        if (ts.length !== n.đối.length) throw new Error(`Dòng ${n.dòng}: ${tênKiểu(k)} cần ${ts.length} đối, đưa ${n.đối.length}`);
        n.đối.forEach((x, j) => { const lời = `Dòng ${n.dòng}: đối ${j + 1} là ${tênKiểu(ts[j])}`;
          if (ts[j] === THỰC) btThực(x); else if (ts[j] === DÀI) btDài(x); else if (ts[j] === NGUYÊN) { cầnNguyên(x, `${lời}, còn giá trị là số thực (dùng phần_nguyên(...))`); bt(x); } else { cầnKiểu(x, ts[j], lời); bt(x); } });
        bt(n.gọiGT); viết(`${W.gọiGián} ${chữKý(k)}`); cóGọiGián = true;
      }
      else if ("tên" in n) { const v = tìm(n.tên, n.dòng); if (làLớn(kiểuChỗ[v])) lấyLớn(v, kiểuChỗ[v]); else viết(`${W.lấy} ${v}`); }
      else if ("đổiLớn" in n) btLớn(n.đổiLớn, kiểu(n), true);
      else if ("op" in n && kiểu(n.trái) !== CHUỖI && (làLớn(kiểu(n.trái)) || làLớn(kiểu(n.phải))) && loạiTính(n) !== THỰC) {   // một vế số lớn: hàm phụ số lớn
        const K = loạiTính(n); btLớn(n.trái, K); btLớn(n.phải, K);
        if (SO_SÁNH.has(n.op)) { gọiPhépLớn("so", K); viết(`${W.nạp} 0`); viết(từ(1, PHÉP[n.op])); }   // so ra -1, 0, 1 rồi so với 0
        else { gọiPhépLớn(n.op === "%" ? "/" : n.op, K); viết(W.bỏ); nạpÔLớn(n.op === "%" ? 8 * mảnhCủa(K) : 0, K); }
      }
      else if ("âm" in n && làLớn(kiểu(n.âm))) {        // -x = 0 - x (số nhỏ nhất đổi dấu quay vòng thành chính nó)
        const K = kiểu(n.âm); for (let j = 0; j < mảnhCủa(K); j++) viết(`${W.nạpDài} 0`);
        bt(n.âm); gọiPhépLớn("-", K); viết(W.bỏ); nạpÔLớn(0, K);
      }
      else if ("chuỗiGT" in n) viết(`${W.nạp} ${đặtChuỗiGT(n.chuỗiGT)}`);
      else if ("chuỗiSố" in n && làLớn(kiểu(n.chuỗiSố))) {   // số lớn ra chuỗi: hàm phụ viết chữ số vào ô số lớn, rồi chép ra vùng chuỗi
        const K = kiểu(n.chuỗiSố), vt = cấpChỗ(NGUYÊN), dài = cấpChỗ(NGUYÊN), cần = cấpChỗ(NGUYÊN), p = cấpChỗ(NGUYÊN);
        bt(n.chuỗiSố); gọiPhépLớn("chữ", K); viết(`${W.gánGiữ} ${vt}`); viết(`${W.nạp} -1`); viết(W.nhân); viết(() => `${W.nạp} ${ôLớn + CỠ_Ô_LỚN}`); viết(W.cộng); viết(`${W.gán} ${dài}`);
        cầnTròn(cần, dài); cấpChuỗi(cần, p);
        viết(`${W.lấy} ${p}`); viết(`${W.lấy} ${dài}`); viết(`${W.lưuÔ} 0`); viết(`${W.lấy} ${p}`); viết(`${W.lấy} ${dài}`); viết(`${W.lưuÔ} 4`);
        viết(`${W.lấy} ${p}`); viết(`${W.nạp} 8`); viết(W.cộng); viết(`${W.lấy} ${vt}`); viết(`${W.lấy} ${dài}`); viết(W.chépVùng);
        viết(`${W.lấy} ${p}`);
      }
      else if ("chuỗiSố" in n) { kiểu(n); chuỗiSố(n); }
      else if ("chuỗiHàm" in n) { kiểu(n); hàmChuỗi(n); }
      else if ("op" in n && kiểu(n.trái) === CHUỖI) { kiểu(n); if (n.op === "+") nốiChuỗi(n); else soChuỗi(n); }
      else if ("tổngMảng" in n) {                      // tổng: cộng song song theo làn, gộp các làn, rồi cộng phần dư lần lượt
        const lm = kiểu(n), M = LỆNH_MẢNG[lm], L = M.làn, C = cỡPT(lm);
        const sốPT = cấpChỗ(NGUYÊN), i = cấpChỗ(NGUYÊN), p = cấpChỗ(NGUYÊN), s = cấpChỗ(lm), gom = cấpChỗ(VÉC);
        dàiMảng(n.tổngMảng); viết(`${W.gán} ${sốPT}`); nềnMảng(n.tổngMảng); viết(`${W.gán} ${p}`);
        viết(lm === THỰC ? `${W.nạpThực} 0.0` : lm === DÀI ? `${W.nạpDài} 0` : lm === T32 ? `${W.nạpThực32} 0.0` : `${W.nạp} 0`); viết(`${W.gán} ${s}`); viết(`${W.nạp} 0`); viết(`${W.gán} ${i}`);
        viết(`${W.lấy} ${sốPT}`); viết(`${W.nạp} ${L}`); viết(từ(1, PHÉP[">="])); mở(W.nếuLàm);
        viết(`${W.lấy} ${p}`); viết(`${W.đọcÔ128} 0`); viết(`${W.gán} ${gom}`); viết(`${W.nạp} ${L}`); viết(`${W.gán} ${i}`);
        vòngSongSong(i, sốPT, L, () => { viết(`${W.lấy} ${gom}`); ôThứ(p, i, C); viết(`${W.đọcÔ128} 0`); viết(từ(1, [253, M.cộng128])); viết(`${W.gán} ${gom}`); });
        for (let k = 0; k < L; k++) { viết(`${W.lấy} ${gom}`); viết(`${từ(1, [253, M.lấyLàn])} ${k}`); if (k) viết(từ(1, M.cộng)); }
        viết(`${W.gán} ${s}`); đóng();
        vòngDư(i, sốPT, () => { viết(`${W.lấy} ${s}`); ôThứ(p, i, C); viết(`${từ(1, M.đọc)} 0`); viết(từ(1, M.cộng)); viết(`${W.gán} ${s}`); });
        viết(`${W.lấy} ${s}`);
      }
      else if ("độDàiChuỗi" in n) { cầnChuỗi(n.độDàiChuỗi, `Dòng ${n.dòng}: "${n.từ}" nhận tên một mảng hay một chuỗi`); bt(n.độDàiChuỗi); viết(`${W.đọcÔ} 0`); }
      else if ("nhập" in n && n.lớn) {                // nhập số lớn: máy chủ ghi từng mảnh vào ô số lớn, rồi đọc ra
        const K = kiểuLớnBit(n.lớn); dùngÔLớn = true;
        viết(() => `${W.nạp} ${ôLớn}`); viết(`${W.nạp} ${mảnhCủa(K)}`); viết(W.nhậpSốLớn); nạpÔLớn(0, K);
      }
      else if ("nhập" in n) viết(n.thực ? W.nhậpThực : n.dài ? W.nhậpDài : W.nhập);
      else if ("đổiT32" in n) { kiểu(n); btT32(n.đổiT32); }
      else if ("đổiDài" in n && n.khôngDấu) { kiểu(n); bt(n.đổiDài); viết(W.đổiDàiKhôngDấu); }
      else if ("đổiDài" in n && làLớn(kiểu(n.đổiDài))) { bt(n.đổiDài); for (let j = 1; j < mảnhCủa(kiểu(n.đổiDài)); j++) viết(W.bỏ); }   // giữ mảnh thấp nhất
      else if ("đổiDài" in n) { kiểu(n); btDài(n.đổiDài); }
      else if ("âm" in n) {
        if (kiểu(n.âm) === THỰC) { bt(n.âm); viết(W.đổiDấuThực); }
        else if (kiểu(n.âm) === T32) { bt(n.âm); viết(W.đổiDấuThực32); }
        else if (kiểu(n.âm) === DÀI) { viết(`${W.nạpDài} 0`); bt(n.âm); viết(từ(1, PHÉP_DÀI["-"])); }
        else { viết(`${W.nạp} 0`); bt(n.âm); viết(từ(1, PHÉP["-"])); }
      }
      else if ("phầnNguyên" in n) {                    // số nguyên thì giữ nguyên; số thực: làm tròn xuống rồi đổi sang số nguyên
        bt(n.phầnNguyên);
        if (kiểu(n.phầnNguyên) === THỰC) { viết(W.làmTrònXuống); viết(W.đổiNguyên); }
        else if (kiểu(n.phầnNguyên) === T32) { viết(W.làmTrònXuốngThực32); viết(W.đổiNguyênThực32); }
      }
      else if ("toán" in n && làLớn(kiểu(n))) {        // hàm toán cho ra số lớn
        const K = kiểu(n), [x] = n.đối, N = mảnhCủa(K);
        if (n.toán === "giá_trị_tuyệt_đối") {          // x < 0 thì 0 - x (số nhỏ nhất giữ nguyên, như số nguyên)
          const t = cấpLớn(K); btLớn(x, K); gánLớn(t, K);
          viết(`${W.lấy} ${t + N - 1}`); viết(`${W.nạpDài} 0`); viết(từ(1, PHÉP_DÀI["<"])); mở(W.nếuLàm);
          for (let j = 0; j < N; j++) viết(`${W.nạpDài} 0`); lấyLớn(t, K); gọiPhépLớn("-", K); viết(W.bỏ); nạpÔLớn(0, K); gánLớn(t, K); đóng();
          lấyLớn(t, K);
        }
        else if (n.toán === "nhỏ_nhất" || n.toán === "lớn_nhất") {   // giữ số đang chọn, so với từng đối kế tiếp; mọi đối đều được tính
          const chọn = cấpLớn(K), kế = cấpLớn(K); btLớn(x, K); gánLớn(chọn, K);
          n.đối.slice(1).forEach(y => {
            btLớn(y, K); gánLớn(kế, K); lấyLớn(chọn, K); lấyLớn(kế, K); gọiPhépLớn("so", K); viết(`${W.nạp} 0`);
            viết(từ(1, PHÉP[n.toán === "nhỏ_nhất" ? ">" : "<"])); mở(W.nếuLàm); lấyLớn(kế, K); gánLớn(chọn, K); đóng();
          });
          lấyLớn(chọn, K);
        }
        else if (n.toán === "lũy_thừa") {              // như số nguyên: nhân bình phương, số mũ âm thì cơ số = 1 / cơ số (bỏ phần lẻ)
          const [, mũ] = n.đối; cầnNguyên(mũ, `Dòng ${n.dòng}: số mũ của ${n.từ} phải là số nguyên`);
          const b = cấpLớn(K), kq = cấpLớn(K), e = cấpChỗ(NGUYÊN);
          btLớn(x, K); gánLớn(b, K); bt(mũ); viết(`${W.gán} ${e}`);
          viết(`${W.lấy} ${e}`); viết(`${W.nạp} 0`); viết(từ(1, PHÉP["<"])); mở(W.nếuLàm);
          viết(`${W.nạpDài} 1`); for (let j = 1; j < N; j++) viết(`${W.nạpDài} 0`); lấyLớn(b, K); gọiPhépLớn("/", K); viết(W.bỏ); nạpÔLớn(0, K); gánLớn(b, K); đóng();
          viết(`${W.nạpDài} 1`); for (let j = 1; j < N; j++) viết(`${W.nạpDài} 0`); gánLớn(kq, K);
          const nhân = (đích, v) => { lấyLớn(đích, K); lấyLớn(v, K); gọiPhépLớn("*", K); viết(W.bỏ); nạpÔLớn(0, K); gánLớn(đích, K); };
          mở(W.khối); mở(W.lặp);
          viết(`${W.lấy} ${e}`); viết(W.bằngKhông); viết(`${W.thoátNếu} 1`);
          viết(`${W.lấy} ${e}`); viết(`${W.nạp} 2`); viết(từ(1, PHÉP["%"])); mở(W.nếuLàm); nhân(kq, b); đóng();
          nhân(b, b); viết(`${W.lấy} ${e}`); viết(`${W.nạp} 2`); viết(từ(1, PHÉP["/"])); viết(`${W.gán} ${e}`); viết(`${W.thoát} 0`);
          đóng(); đóng();
          lấyLớn(kq, K);
        }
        else bt(x);                                    // làm_tròn, làm_tròn_lên, làm_tròn_xuống: số nguyên đã tròn, giữ nguyên
      }
      else if ("toán" in n) {
        const [x] = n.đối;
        if (n.toán in PHÉP_BIT) {                      // phép bit: hai số nguyên, đúng một lệnh máy
          n.đối.forEach((y, k) => { cầnNguyên(y, `Dòng ${n.dòng}: ${n.từ} chỉ dùng cho số nguyên; đối ${k + 1} là số thực (dùng phần_nguyên(...))`); bt(y); });
          viết(từ(1, PHÉP_BIT[n.toán]));
        }
        else if (n.toán === "căn_bậc_hai") { btThực(x); viết(W.cănBậcHai); }
        else if (n.toán === "giá_trị_tuyệt_đối") {
          if (kiểu(x) === THỰC) { bt(x); viết(W.giáTrịTuyệtĐốiThực); }
          else {                                       // số nguyên: x < 0 thì 0 - x (tràn thì quay vòng như i32), không thì x
            const t = cấpChỗ(NGUYÊN);
            bt(x); viết(`${W.gánGiữ} ${t}`); viết(`${W.nạp} 0`); viết(từ(1, PHÉP["<"]));
            mở(W.nếu); viết(`${W.nạp} 0`); viết(`${W.lấy} ${t}`); viết(từ(1, PHÉP["-"])); thụt--; mở(W.khôngThì); viết(`${W.lấy} ${t}`); đóng();
          }
        }
        else if (n.toán === "làm_tròn_lên" || n.toán === "làm_tròn_xuống") {   // số nguyên đã tròn: giữ nguyên
          bt(x); if (kiểu(x) === THỰC) viết(n.toán === "làm_tròn_lên" ? W.làmTrònLên : W.làmTrònXuống);
        }
        else if (n.toán === "làm_tròn") {              // kiểu sách: a = |x|, f = làm tròn xuống a; a - f >= 0.5 thì f + 1;
          bt(x);                                       // rồi lấy lại dấu của x. a - f tính đúng không sai số (a < 2^52
          if (kiểu(x) === THỰC) {                      // thì f cùng bậc với a; a >= 2^52 thì a đã tròn, a - f = 0)
            const xs = cấpChỗ(THỰC), a = cấpChỗ(THỰC), f = cấpChỗ(THỰC);
            viết(`${W.gán} ${xs}`); viết(`${W.lấy} ${xs}`); viết(W.giáTrịTuyệtĐốiThực); viết(`${W.gánGiữ} ${a}`);
            viết(W.làmTrònXuống); viết(`${W.gánGiữ} ${f}`); viết(`${W.lấy} ${a}`); viết(`${W.lấy} ${f}`);
            viết(từ(1, PHÉP_THỰC["-"])); viết(`${W.nạpThực} 0.5`); viết(từ(1, PHÉP_THỰC[">="])); viết(W.đổiThực);
            viết(từ(1, PHÉP_THỰC["+"])); viết(`${W.lấy} ${xs}`); viết(W.chépDấu);
          }
        }
        else if (n.toán === "lũy_thừa") {              // nhân bình phương: e chẵn thì b = b * b, e = e / 2; e lẻ thì kq = kq * b trước.
          const [, mũ] = n.đối, thực = kiểu(x) === THỰC;   // e chia 2 theo kiểu bỏ phần lẻ về 0 nên e âm cũng đi về 0, không cần
          cầnNguyên(mũ, `Dòng ${n.dòng}: số mũ của ${n.từ} phải là số nguyên (căn bậc hai thì dùng căn_bậc_hai)`);   // đổi dấu (-2147483648)
          const K = thực ? THỰC : NGUYÊN, b = cấpChỗ(K), e = cấpChỗ(NGUYÊN), kq = cấpChỗ(K), mũGốc = thực ? cấpChỗ(NGUYÊN) : null;
          const nhân = thực ? từ(1, PHÉP_THỰC["*"]) : W.nhân;
          bt(x); viết(`${W.gán} ${b}`); bt(mũ); viết(`${W.gán} ${e}`);
          if (thực) { viết(`${W.lấy} ${e}`); viết(`${W.gán} ${mũGốc}`); viết(`${W.nạpThực} 1.0`); }
          else {                                       // số mũ âm: b = 1 / b (bỏ phần lẻ; b = 0 thì máy báo chia cho 0)
            viết(`${W.lấy} ${e}`); viết(`${W.nạp} 0`); viết(từ(1, PHÉP["<"])); mở(W.nếuLàm);
            viết(`${W.nạp} 1`); viết(`${W.lấy} ${b}`); viết(từ(1, PHÉP["/"])); viết(`${W.gán} ${b}`); đóng();
            viết(`${W.nạp} 1`);
          }
          viết(`${W.gán} ${kq}`);
          mở(W.khối); mở(W.lặp);
          viết(`${W.lấy} ${e}`); viết(W.bằngKhông); viết(`${W.thoátNếu} 1`);
          viết(`${W.lấy} ${e}`); viết(`${W.nạp} 2`); viết(từ(1, PHÉP["%"])); mở(W.nếuLàm);
          viết(`${W.lấy} ${kq}`); viết(`${W.lấy} ${b}`); viết(nhân); viết(`${W.gán} ${kq}`); đóng();
          viết(`${W.lấy} ${b}`); viết(`${W.lấy} ${b}`); viết(nhân); viết(`${W.gán} ${b}`);
          viết(`${W.lấy} ${e}`); viết(`${W.nạp} 2`); viết(từ(1, PHÉP["/"])); viết(`${W.gán} ${e}`); viết(`${W.thoát} 0`);
          đóng(); đóng();
          if (thực) {                                  // số mũ âm: 1 / a^|n|
            viết(`${W.lấy} ${mũGốc}`); viết(`${W.nạp} 0`); viết(từ(1, PHÉP["<"])); mở(W.nếuThực);
            viết(`${W.nạpThực} 1.0`); viết(`${W.lấy} ${kq}`); viết(từ(1, PHÉP_THỰC["/"])); thụt--; mở(W.khôngThì); viết(`${W.lấy} ${kq}`); đóng();
          }
          else viết(`${W.lấy} ${kq}`);
        }
        else if (kiểu(n) === THỰC) {                   // nhỏ_nhất, lớn_nhất có một đối số thực: mọi đối tính bằng số thực
          const phép = n.toán === "nhỏ_nhất" ? W.nhỏNhấtThực : W.lớnNhấtThực;
          n.đối.forEach((y, k) => { btThực(y); if (k) viết(phép); });
        }
        else {                                         // số nguyên: giữ số đang chọn ở chỗ tạm, so với từng đối kế tiếp
          const chọn = cấpChỗ(NGUYÊN), kế = cấpChỗ(NGUYÊN), so = từ(1, PHÉP[n.toán === "nhỏ_nhất" ? "<=" : ">="]);
          bt(x); viết(`${W.gán} ${chọn}`);
          n.đối.slice(1).forEach((y, k) => {
            viết(`${W.lấy} ${chọn}`); bt(y); viết(`${W.gánGiữ} ${kế}`); viết(so);
            mở(W.nếu); viết(`${W.lấy} ${chọn}`); thụt--; mở(W.khôngThì); viết(`${W.lấy} ${kế}`); đóng();
            if (k < n.đối.length - 2) viết(`${W.gán} ${chọn}`);
          });
        }
      }
      else if ("phầnTử" in n && làLớn(kiểu(n))) {      // phần tử số lớn: đọc từng mảnh 8 byte
        const K = kiểu(n), lệch = địaChỉ(n.phầnTử, n.chỉSố, n.dòng); tạmĐC ??= cấpChỗ(NGUYÊN); viết(`${W.gán} ${tạmĐC}`);
        for (let j = 0; j < mảnhCủa(K); j++) { viết(`${W.lấy} ${tạmĐC}`); viết(() => `${W.đọcÔDài} ${lệch() + 8 * j}`); }
      }
      else if ("phầnTử" in n) { const lệch = địaChỉ(n.phầnTử, n.chỉSố, n.dòng), đọc = từ(1, LỆNH_MẢNG[loạiMảng(n.phầnTử)].đọc); viết(() => `${đọc} ${lệch()}`); }
      else if ("độDài" in n) {
        const mt = mảngTrong(n.độDài), tm = thamMảng.get(n.độDài);
        if (mt) viết(`${W.nạp} ${mt.dài}`);
        else if (tm) viết(`${W.lấy} ${tm.dài}`);
        else if (mảng.has(n.độDài)) viết(`${W.nạp} ${mảng.get(n.độDài).dài}`);
        else if (hằng.has(n.độDài)) throw new Error(`Dòng ${n.dòng}: "${n.độDài}" là hằng, không phải mảng (độ_dài chỉ dùng cho mảng hay chuỗi)`);
        else if (phạmVi.some(p => p.has(n.độDài))) {    // biến chuỗi: số chữ ở ô đầu
          const k = tìm(n.độDài, n.dòng);
          if (kiểuChỗ[k] !== CHUỖI) throw new Error(`Dòng ${n.dòng}: "${n.độDài}" là số, không phải mảng hay chuỗi (độ_dài chỉ dùng cho mảng hay chuỗi)`);
          viết(`${W.lấy} ${k}`); viết(`${W.đọcÔ} 0`);
        }
        else throw new Error(`Dòng ${n.dòng}: không có mảng hay chuỗi "${n.độDài}" (độ_dài chỉ dùng cho mảng hay chuỗi)`);
      }
      else if ("gọi" in n && cấuTrúc.has(n.gọi)) {     // Tên(đối, ...): cấp chỗ, ghi từng trường theo thứ tự khai
        const c = cấuTrúc.get(n.gọi), ds = [...c.trường.entries()];
        if (ds.length !== n.đối.length) throw new Error(`Dòng ${n.dòng}: cấu trúc "${n.gọi}" có ${ds.length} trường (${ds.map(([t]) => t).join(", ")}), đưa ${n.đối.length} giá trị`);
        const cần = cấpChỗ(NGUYÊN), p = cấpChỗ(NGUYÊN);
        viết(`${W.nạp} ${c.cỡ}`); viết(`${W.gán} ${cần}`); cấpChuỗi(cần, p);
        ds.forEach(([t, f], k) => { viết(`${W.lấy} ${p}`); ghiTrường(n.đối[k], f, `Dòng ${n.dòng}: trường "${t}" của "${n.gọi}" là ${tênKiểu(f.k)}`); });
        viết(`${W.lấy} ${p}`);
      }
      else if ("trường" in n) { const f = trườngCủa(n); bt(n.của); viết(`${từ(1, f.k === THỰC ? 43 : f.k === DÀI ? 41 : 40)} ${f.lệch}`); }
      else if ("gọi" in n) {
        if (!sốThamSố.has(n.gọi)) throw new Error(`Dòng ${n.dòng}: không có hàm "${n.gọi}"`);
        if (sốThamSố.get(n.gọi) !== n.đối.length) throw new Error(`Dòng ${n.dòng}: hàm "${n.gọi}" cần ${sốThamSố.get(n.gọi)} đối, đưa ${n.đối.length}`);
        const làMảng = thamMảngCủa.get(n.gọi), tênMảng = x => "tên" in x && (mảngTrong(x.tên) || thamMảng.has(x.tên) || mảng.has(x.tên)) ? x.tên : null;
        if (ghi) n.đối.forEach((x, k) => { const ts = thamCủa.get(n.gọi)[k]; if (ts.suy && !tênMảng(x)) ghi.ghi(`${n.gọi}#${k}`, kiểu(x), n.dòng); });
        n.đối.forEach((x, k) => {
          if (làMảng[k]) {
            if (!tênMảng(x)) throw new Error(`Dòng ${n.dòng}: đối ${k + 1} của hàm "${n.gọi}" phải là một mảng (viết tên mảng, ví dụ ${n.gọi}(dãy))`);
            const cần = thamCủa.get(n.gọi)[k].lm, có = loạiMảng(x.tên);
            if (cần !== có) throw new Error(`Dòng ${n.dòng}: đối ${k + 1} của hàm "${n.gọi}" (tham số "${thamCủa.get(n.gọi)[k].tên}") là ${tênLoại(cần)}, còn "${x.tên}" là ${tênLoại(có)}`);
            return;
          }
          if (tênMảng(x)) throw new Error(`Dòng ${n.dòng}: đối ${k + 1} của hàm "${n.gọi}" là số, còn "${x.tên}" là mảng (muốn đưa một phần tử thì viết ${x.tên}[...])`);
          const ts = thamCủa.get(n.gọi)[k];
          if (ts.dài) { const kx = kiểu(x); if (kx === THỰC || kx === T32 || kx === CHUỖI) throw new Error(`Dòng ${n.dòng}: đối ${k + 1} của hàm "${n.gọi}" (tham số "${ts.tên}") là số dài, còn giá trị đưa vào là ${kx === CHUỖI ? "chuỗi" : `${kx === T32 ? "số thực 32 bit" : "số thực"} (dùng phần_nguyên(...))`}`); return; }
          if (ts.t32) { lờiT32(x, `Dòng ${n.dòng}: đối ${k + 1} của hàm "${n.gọi}" (tham số "${ts.tên}") là số thực 32 bit`); return; }
          if (ts.lớn) { const K = kiểuLớnBit(ts.lớn), kx = kiểu(x);
            if (kx === THỰC || kx === T32 || kx === CHUỖI || (làLớn(kx) && mảnhCủa(kx) > mảnhCủa(K) && !("số" in x))) throw new Error(`Dòng ${n.dòng}: đối ${k + 1} của hàm "${n.gọi}" (tham số "${ts.tên}") là ${tênKiểuLớn(K)}, còn giá trị đưa vào là ${kx === CHUỖI ? "chuỗi" : kx === THỰC ? "số thực" : kx === T32 ? "số thực 32 bit" : tênKiểuLớn(kx)}`);
            return; }
          if (ts.ct) { cầnKiểu(x, ts.ct, `Dòng ${n.dòng}: đối ${k + 1} của hàm "${n.gọi}" (tham số "${ts.tên}") là ${tênKiểu(ts.ct)}`); return; }
          if (ts.chuỗi) { cầnChuỗi(x, `Dòng ${n.dòng}: đối ${k + 1} của hàm "${n.gọi}" (tham số "${ts.tên}") là chuỗi, còn giá trị đưa vào là số`); return; }
          if (!ts.thực) cầnNguyên(x, `Dòng ${n.dòng}: đối ${k + 1} của hàm "${n.gọi}" (tham số "${ts.tên}") là số nguyên, còn giá trị đưa vào là số thực (dùng phần_nguyên(...), hay khai ${ts.tên}: ${W.sốThực})`);
        });
        n.đối.forEach((x, k) => {                      // mảng đưa bằng số thứ tự: mảng khai ngoài hàm thì nạp số, tham số mảng thì chuyển tiếp
          if (!làMảng[k]) { const ts = thamCủa.get(n.gọi)[k]; if (ts.lớn) btLớn(x, kiểuLớnBit(ts.lớn)); else if (ts.thực) btThực(x); else if (ts.dài) btDài(x); else if (ts.t32) btT32(x); else bt(x); }
          else if (mảngTrong(x.tên)) {                 // mảng khai trong hàm: đưa -(chỗ của mô tả)
            const mt = mảngTrong(x.tên); viết(`${W.nạp} 0`); viết(`${W.lấy} ${khung}`); viết(từ(1, PHÉP["-"])); viết(() => `${W.nạp} ${đáyVùng + mt.lệchMô}`); viết(từ(1, PHÉP["-"]));
          }
          else if (thamMảng.has(x.tên)) viết(`${W.lấy} ${thamMảng.get(x.tên).st}`);
          else viết(`${W.nạp} ${sốThứTự.get(x.tên)}`);
        });
        viết(`${W.gọi} ${n.gọi}`);
        if (làLớn(kiểuTrả.get(n.gọi)) && !n.bỏKếtQuả) { viết(W.bỏ); nạpÔLớn(0, kiểuTrả.get(n.gọi)); }   // hàm trả số lớn: kết quả ở ô số lớn
      }
      else if ("phủ" in n) { cầnNguyênLogic(n.phủ, n); bt(n.phủ); viết(W.bằngKhông); }
      else if ("logic" in n) {                         // vế sau chỉ tính khi cần: nếu (trái) { ... } không_thì { ... }
        cầnNguyênLogic(n.trái, n, "trước"); cầnNguyênLogic(n.phải, n, "sau");
        bt(n.trái); mở(W.nếu);
        if (n.logic === "và") { btĐúngSai(n.phải); thụt--; mở(W.khôngThì); viết(`${W.nạp} 0`); }
        else { viết(`${W.nạp} 1`); thụt--; mở(W.khôngThì); btĐúngSai(n.phải); }
        đóng();
      }
      else if ("chọn" in n) {
        cầnNguyên(n.chọn, `Dòng ${n.dòng}: điều kiện là số thực; điều kiện phải là phép so sánh hay số nguyên, ví dụ x > 0.0`);
        const nhánh = kiểu(n) === THỰC ? btThực : kiểu(n) === DÀI ? btDài : kiểu(n) === T32 ? btT32 : bt;   // một nhánh số thực (số dài): cả hai nhánh cho ra số thực (số dài)
        bt(n.chọn); mở(kiểu(n) === THỰC ? W.nếuThực : kiểu(n) === DÀI ? W.nếuDài : kiểu(n) === T32 ? W.nếuThực32 : W.nếu); nhánh(n.có); thụt--; mở(W.khôngThì); nhánh(n.không); đóng();
      }
      else if (kiểu(n.trái) === T32 || kiểu(n.phải) === T32) {   // một vế số thực 32 bit
        if (n.op === "%") throw new Error(`Dòng ${n.dòng}: phép % (chia lấy dư) chỉ dùng cho số nguyên`);
        if (loạiTính(n) === THỰC) { btThực(n.trái); btThực(n.phải); viết(từ(1, PHÉP_THỰC[n.op])); }
        else { btT32(n.trái); btT32(n.phải); viết(từ(1, PHÉP_T32[n.op])); }
      }
      else if (kiểu(n.trái) === THỰC || kiểu(n.phải) === THỰC) {   // một vế số thực: cả hai vế tính bằng số thực
        if (n.op === "%") throw new Error(`Dòng ${n.dòng}: phép % (chia lấy dư) chỉ dùng cho số nguyên`);
        btThực(n.trái); btThực(n.phải); viết(từ(1, PHÉP_THỰC[n.op]));
      }
      else if (kiểu(n.trái) === DÀI || kiểu(n.phải) === DÀI) { btDài(n.trái); btDài(n.phải); viết(từ(1, PHÉP_DÀI[n.op])); }   // một vế số dài: cả hai vế số dài
      else { bt(n.trái); bt(n.phải); viết(từ(1, PHÉP[n.op])); }
    };
    // và, hoặc, không chỉ nhận số nguyên và luôn cho ra 1 hoặc 0
    const cầnNguyênLogic = (x, n, vế) => cầnNguyên(x, `Dòng ${n.dòng}: "${n.từ}" chỉ dùng với điều kiện số nguyên; ${vế ? `vế ${vế}` : "giá trị sau nó"} là số thực, viết thành phép so sánh, ví dụ x > 0.0`);
    const làĐúngSai = x => (x.op && SO_SÁNH.has(x.op)) || "logic" in x || "phủ" in x;
    const btĐúngSai = x => { bt(x); if (!làĐúngSai(x)) { viết(W.bằngKhông); viết(W.bằngKhông); } };
    const cầnĐiềuKiện = (n, d) => cầnNguyên(n, `Dòng ${d}: điều kiện là số thực; điều kiện phải là phép so sánh hay số nguyên, ví dụ x > 0.0`);
    // ds[i] = x: chỉ số trước, giá trị sau (cất tạm), rồi lấy chỗ ô (khối dữ liệu có thể vừa dời khi tính giá trị) và ghi
    const gánPTDS = (đích, x, d) => {
      const k = kiểu(đích); cầnNguyên(đích.chỉSố, `Dòng ${d}: chỉ số của danh sách phải là số nguyên`);
      bt(đích.chỉSố); const ti = cấpChỗ(NGUYÊN); viết(`${W.gán} ${ti}`); const t = giữPT(x, k, `Dòng ${d}: danh sách chứa ${tênKiểu(k)}`);
      bt(đích.phầnTửDS); viết(`${W.lấy} ${ti}`); viết(`${W.nạp} ${cỡPhầnTử(k)}`); gọiDS("ô"); viết(`${W.lấy} ${t}`); viết(`${lưuPT(k)} 0`);
    };
    const lệnh = l => {
      if ("khaiBáo" in l) {
        const đây = phạmVi[phạmVi.length - 1];
        if (đây.has(l.khaiBáo)) throw new Error(`Dòng ${l.dòng}: biến "${l.khaiBáo}" đã có trong khối này rồi`);
        if (mảng.has(l.khaiBáo) || thamMảng.has(l.khaiBáo)) throw new Error(`Dòng ${l.dòng}: biến "${l.khaiBáo}" trùng tên một mảng`);
        if (hằng.has(l.khaiBáo)) throw new Error(`Dòng ${l.dòng}: biến "${l.khaiBáo}" trùng tên một hằng`);
        const k = kiểu(l.giáTrị); bt(l.giáTrị);
        if (làLớn(k)) { đây.set(l.khaiBáo, cấpLớn(k)); gánLớn(đây.get(l.khaiBáo), k); }
        else { đây.set(l.khaiBáo, cấpChỗ(k)); viết(`${W.gán} ${đây.get(l.khaiBáo)}`); }
      }
      else if ("gán" in l) {
        if (hằng.has(l.gán)) throw new Error(`Dòng ${l.dòng}: "${l.gán}" là hằng, không gán lại được (cần đổi giá trị thì dùng biến)`);
        const k = tìm(l.gán, l.dòng);
        if (chỉĐọc.has(k)) throw new Error(`Dòng ${l.dòng}: "${l.gán}" là biến đếm của vòng ${W.cho}, không gán được (mỗi vòng tự tăng thêm 1; muốn dừng sớm thì dùng ${W.thoát})`);
        if (làLớn(kiểuChỗ[k])) { btLớn(l.giáTrị, kiểuChỗ[k]); gánLớn(k, kiểuChỗ[k]); return; }
        if (kiểuChỗ[k] === THỰC) btThực(l.giáTrị);
        else if (kiểuChỗ[k] === DÀI) btDài(l.giáTrị);
        else if (kiểuChỗ[k] === T32) btT32(l.giáTrị);
        else if (làTC(kiểuChỗ[k])) { cầnKiểu(l.giáTrị, kiểuChỗ[k], `Dòng ${l.dòng}: biến "${l.gán}" là ${tênKiểu(kiểuChỗ[k])}`); bt(l.giáTrị); }
        else if (kiểuChỗ[k] === CHUỖI) { cầnChuỗi(l.giáTrị, `Dòng ${l.dòng}: biến "${l.gán}" là chuỗi, không gán số được`); bt(l.giáTrị); }
        else { cầnNguyên(l.giáTrị, `Dòng ${l.dòng}: biến "${l.gán}" là số nguyên, không gán số thực được (dùng phần_nguyên(...), hoặc khai báo bằng số thực: biến ${l.gán} = 0.0)`); bt(l.giáTrị); }
        viết(`${W.gán} ${k}`);
      }
      else if ("gánPhầnTử" in l && làBiếnDS(l.gánPhầnTử)) gánPTDS({ phầnTửDS: { tên: l.gánPhầnTử, dòng: l.dòng }, chỉSố: l.chỉSố, dòng: l.dòng }, l.giáTrị, l.dòng);
      else if ("gánPhầnTửDS" in l) gánPTDS(l.gánPhầnTửDS, l.giáTrị, l.dòng);
      else if ("thêmVào" in l) {                       // thêm_vào(ds, x): tính x trước, rồi nới thêm một ô và ghi vào
        const k = dsCủa(l.thêmVào, `Dòng ${l.dòng}: "${l.từ}" cần một danh sách ở đối đầu`), t = giữPT(l.giáTrị, k, `Dòng ${l.dòng}: danh sách chứa ${tênKiểu(k)}`);
        bt(l.thêmVào); viết(`${W.nạp} ${cỡPhầnTử(k)}`); gọiDS("nới"); viết(`${W.lấy} ${t}`); viết(`${lưuPT(k)} 0`);
      }
      else if ("bỏGiáTrị" in l) { bt(l.bỏGiáTrị); viết(W.bỏ); }
      else if ("gánTrường" in l) { const f = trườngCủa(l.gánTrường); bt(l.gánTrường.của); ghiTrường(l.giáTrị, f, `Dòng ${l.dòng}: trường "${l.gánTrường.trường}" là ${tênKiểu(f.k)}`); }
      else if ("gánPhầnTử" in l) {
        const lệch = địaChỉ(l.gánPhầnTử, l.chỉSố, l.dòng), K = loạiMảng(l.gánPhầnTử);
        if (làLớn(K)) {                                // chỉ số trước, giá trị sau; rồi ghi từng mảnh
          tạmĐCGhi ??= cấpChỗ(NGUYÊN); viết(`${W.gán} ${tạmĐCGhi}`); btLớn(l.giáTrị, K);   // giá trị có thể đọc mảng: chỗ giữ riêng
          const cũ = tạmGiá !== null && kiểuChỗ[tạmGiá] === K ? tạmGiá : (tạmGiá = cấpLớn(K)); gánLớn(cũ, K);
          for (let j = 0; j < mảnhCủa(K); j++) { viết(`${W.lấy} ${tạmĐCGhi}`); viết(`${W.lấy} ${cũ + j}`); viết(() => `${từ(1, 55)} ${lệch() + 8 * j}`); }
        }
        else if (làMảngThực(l.gánPhầnTử)) { btThực(l.giáTrị); viết(() => `${W.lưuÔThực} ${lệch()}`); }
        else if (loạiMảng(l.gánPhầnTử) === DÀI) { btDài(l.giáTrị); viết(() => `${W.lưuÔDài} ${lệch()}`); }
        else if (loạiMảng(l.gánPhầnTử) === T32) { btT32(l.giáTrị); viết(() => `${W.lưuÔThực32} ${lệch()}`); }
        else {
          cầnNguyên(l.giáTrị, `Dòng ${l.dòng}: mảng "${l.gánPhầnTử}" chứa số nguyên, không gán số thực được (dùng phần_nguyên(...), hay khai mảng số thực: ${W.mảng} ${l.gánPhầnTử}[...]: ${W.sốThực})`);
          bt(l.giáTrị); viết(() => `${W.lưuÔ} ${lệch()}`);
        }
      }
      else if ("phépMảng" in l) {                      // cộng_mảng / nhân_mảng: ba mảng cùng loại, cùng số phần tử
        const { đích, a, b } = l; [đích, a, b].forEach(t => cóMảng(t, l.dòng, l.từ));
        const lm = loạiMảng(a), M = LỆNH_MẢNG[lm];
        if (làLớn(lm)) throw new Error(`Dòng ${l.dòng}: "${l.từ}" bản này chưa dùng cho mảng số lớn`);
        for (const t of [đích, b]) if (loạiMảng(t) !== lm) throw new Error(`Dòng ${l.dòng}: "${l.từ}" cần ba mảng cùng loại; "${a}" là ${tênLoại(lm)}, còn "${t}" là ${tênLoại(loạiMảng(t))}`);
        const L = M.làn, C = cỡPT(lm), sốPT = cấpChỗ(NGUYÊN), i = cấpChỗ(NGUYÊN), pđ = cấpChỗ(NGUYÊN), pa = cấpChỗ(NGUYÊN), pb = cấpChỗ(NGUYÊN);
        dàiMảng(a); viết(`${W.gán} ${sốPT}`);
        for (const t of [b, đích]) {                    // khác số phần tử thì báo rồi dừng
          dàiMảng(t); viết(`${W.lấy} ${sốPT}`); viết(từ(1, PHÉP["!="])); mở(W.nếuLàm); viết(`${W.lấy} ${sốPT}`); dàiMảng(t); viết(W.báoKhácSốPhầnTử); viết(W.dừng); đóng();
        }
        nềnMảng(đích); viết(`${W.gán} ${pđ}`); nềnMảng(a); viết(`${W.gán} ${pa}`); nềnMảng(b); viết(`${W.gán} ${pb}`); viết(`${W.nạp} 0`); viết(`${W.gán} ${i}`);
        vòngSongSong(i, sốPT, L, () => { ôThứ(pđ, i, C); ôThứ(pa, i, C); viết(`${W.đọcÔ128} 0`); ôThứ(pb, i, C); viết(`${W.đọcÔ128} 0`);
          viết(từ(1, [253, l.phépMảng === "+" ? M.cộng128 : M.nhân128])); viết(`${W.lưuÔ128} 0`); });
        vòngDư(i, sốPT, () => { ôThứ(pđ, i, C); ôThứ(pa, i, C); viết(`${từ(1, M.đọc)} 0`); ôThứ(pb, i, C); viết(`${từ(1, M.đọc)} 0`);
          viết(từ(1, l.phépMảng === "+" ? M.cộng : M.nhân)); viết(`${từ(1, M.lưu)} 0`); });
      }
      else if ("khaiMảng" in l) {                      // mảng khai trong hàm: xóa về 0 mỗi lần chạy tới (từng ô 4 byte), rồi mới có tên
        const m = l.khaiMảng, đây = phạmVi[phạmVi.length - 1];
        if (đây.has(m.tên)) throw new Error(`Dòng ${m.dòng}: "${m.tên}" đã có trong khối này rồi`);
        if (mảng.has(m.tên)) throw new Error(`Dòng ${m.dòng}: mảng "${m.tên}" trùng tên một mảng khai ngoài hàm`);
        if (thamMảng.has(m.tên)) throw new Error(`Dòng ${m.dòng}: mảng "${m.tên}" trùng tên một tham số mảng`);
        if (hằng.has(m.tên)) throw new Error(`Dòng ${m.dòng}: mảng "${m.tên}" trùng tên một hằng`);
        đếmXóa ??= cấpChỗ(NGUYÊN);
        viết(`${W.nạp} 0`); viết(`${W.gán} ${đếmXóa}`); mở(W.khối); mở(W.lặp);
        viết(`${W.lấy} ${đếmXóa}`); viết(`${W.nạp} ${cỡPT(m.lm) * m.dài}`); viết(W.lớnHơnBằngKD); viết(`${W.thoátNếu} 1`);
        viết(`${W.lấy} ${khung}`); viết(`${W.lấy} ${đếmXóa}`); viết(W.cộng); viết(`${W.nạp} 0`); viết(() => `${W.lưuÔ} ${đáyVùng + m.lệch}`);
        viết(`${W.lấy} ${đếmXóa}`); viết(`${W.nạp} 4`); viết(W.cộng); viết(`${W.gán} ${đếmXóa}`); viết(`${W.thoát} 0`);
        đóng(); đóng();
        if (mảngĐộng) {                                 // mô tả: vị trí thật, số phần tử, số kiểm = vị trí ^ số phần tử ^ KIỂM
          const vịTrí = () => { viết(`${W.lấy} ${khung}`); viết(() => `${W.nạp} ${đáyVùng + m.lệch}`); viết(W.cộng); };
          viết(`${W.lấy} ${khung}`); vịTrí(); viết(() => `${W.lưuÔ} ${đáyVùng + m.lệchMô}`);
          viết(`${W.lấy} ${khung}`); viết(`${W.nạp} ${m.dài}`); viết(() => `${W.lưuÔ} ${đáyVùng + m.lệchMô + 4}`);
          viết(`${W.lấy} ${khung}`); vịTrí(); viết(`${W.nạp} ${(m.dài ^ KIỂM[m.lm]) | 0}`); viết(từ(1, 115)); viết(() => `${W.lưuÔ} ${đáyVùng + m.lệchMô + 8}`);
        }
        đây.set(m.tên, m);
      }
      else if ("gọiLệnh" in l) { l.gọiLệnh.bỏKếtQuả = true; bt(l.gọiLệnh); viết(W.bỏ); }   // hàm trả số lớn: không đọc ô số lớn
      else if ("trảVề" in l) {
        if (h.suyTrả && ghi) ghi.ghi(h.tên, kiểu(l.trảVề), l.dòng);
        if (h.trảLớn) {                                // số lớn: ghi từng mảnh vào ô số lớn, trả số nguyên 0
          const K = kiểuLớnBit(h.trảLớn); btLớn(l.trảVề, K);
          tạmTrả ??= cấpLớn(K); gánLớn(tạmTrả, K);
          for (let j = 0; j < mảnhCủa(K); j++) { viết(`${W.nạp} 0`); viết(`${W.lấy} ${tạmTrả + j}`); viết(() => `${từ(1, 55)} ${ôLớn + 8 * j}`); }
          trảKhung(); viết(`${W.nạp} 0`); viết(W.trảVề); return;
        }
        if (h.trảThực) btThực(l.trảVề);
        else if (h.trảDài) btDài(l.trảVề);
        else if (h.trảT32) btT32(l.trảVề);
        else if (h.trảCt) { cầnKiểu(l.trảVề, h.trảCt, `Dòng ${l.dòng}: ${lờiHàm(h.tên)} trả về ${tênKiểu(h.trảCt)}`); bt(l.trảVề); }
        else if (làTC(kiểu(l.trảVề))) throw new Error(`Dòng ${l.dòng}: ${lờiHàm(h.tên)} trả về ${tênKiểu(kiểuTrả.get(h.tên))}, còn giá trị này là ${tênKiểu(kiểu(l.trảVề))}`);
        else if (h.trảChuỗi) { cầnChuỗi(l.trảVề, `Dòng ${l.dòng}: ${lờiHàm(h.tên)} trả về chuỗi, còn giá trị này là số`); bt(l.trảVề); }
        else if (làLớn(kiểu(l.trảVề))) throw new Error(`Dòng ${l.dòng}: ${lờiHàm(h.tên)} trả về số nguyên, còn giá trị này là ${tênKiểuLớn(kiểu(l.trảVề))} (khai hàm trả số lớn: ${W.hàm} ${h.tên}(...): ${kiểu(l.trảVề) === L128 ? W.sốLớn128 : W.sốLớn256} { ... })`);
        else if (kiểu(l.trảVề) === DÀI) throw new Error(`Dòng ${l.dòng}: ${lờiHàm(h.tên)} trả về số nguyên, còn giá trị này là số dài (khai hàm trả số dài: ${W.hàm} ${h.tên}(...): ${W.sốDài} { ... })`);
        else if (kiểu(l.trảVề) === CHUỖI) throw new Error(`Dòng ${l.dòng}: ${lờiHàm(h.tên)} trả về số nguyên, còn giá trị này là chuỗi (khai hàm trả chuỗi: ${W.hàm} ${h.tên}(...): ${W.chuỗi} { ... })`);
        else { cầnNguyên(l.trảVề, `Dòng ${l.dòng}: ${lờiHàm(h.tên)} trả về số nguyên, còn giá trị này là số thực (dùng phần_nguyên(...), hay khai hàm trả số thực: hàm ${h.tên}(...): ${W.sốThực})`); bt(l.trảVề); }
        trảKhung(); viết(W.trảVề);
      }
      else if ("in" in l) {                            // các phần ghi liền nhau; phần cuối kèm xuống dòng
        const phần = [];
        // Nối chuỗi trong in: in từng vế (không cấp chuỗi mới); chữ chuỗi thành phần chữ để gộp với phần cạnh nó
        const trải = p => "op" in p && p.op === "+" && kiểu(p) === CHUỖI ? [...trải(p.trái), ...trải(p.phải)] : "chuỗiGT" in p ? [{ chuỗi: p.chuỗiGT }] : [p];
        for (const p of l.in.flatMap(trải)) {          // gộp các chuỗi đứng cạnh nhau
          if ("chuỗi" in p && phần.length && "chuỗi" in phần[phần.length - 1]) phần[phần.length - 1] = { chuỗi: phần[phần.length - 1].chuỗi + p.chuỗi };
          else phần.push(p);
        }
        phần.forEach((p, k) => {
          const cuối = k === phần.length - 1;
          if ("chuỗi" in p) { const [vt, dài] = đặtChuỗi(p.chuỗi + (cuối ? "\n" : "")); viết(`${W.nạp} ${vt}`); viết(`${W.nạp} ${dài}`); viết(W.ghiChuỗi); }
          else if (làLớn(kiểu(p))) {                    // số lớn: hàm phụ viết chữ số thập phân rồi ghi chuỗi
            bt(p); gọiPhépLớn("in", kiểu(p)); viết(W.bỏ);
            if (cuối) { const [vt, dài] = đặtChuỗi("\n"); viết(`${W.nạp} ${vt}`); viết(`${W.nạp} ${dài}`); viết(W.ghiChuỗi); }
          }
          else if (kiểu(p) === DÀI) {                  // số dài: ghi số, phần cuối thì ghi thêm chuỗi xuống dòng
            bt(p); viết(W.ghiSốDài);
            if (cuối) { const [vt, dài] = đặtChuỗi("\n"); viết(`${W.nạp} ${vt}`); viết(`${W.nạp} ${dài}`); viết(W.ghiChuỗi); }
          }
          else if (làTC(kiểu(p))) throw new Error(`Dòng ${p.dòng ?? "?"}: ${W.in} chưa in được cả ${tênKiểu(kiểu(p))}; in từng ${làCT(kiểu(p)) ? "trường, ví dụ p.x" : "phần tử, ví dụ ds[0]"}`);
          else if (kiểu(p) === CHUỖI) {                // chuỗi là giá trị: ghi_chuỗi(vị trí + 8, số byte)
            tạmChuỗi ??= cấpChỗ(NGUYÊN);
            bt(p); viết(`${W.gánGiữ} ${tạmChuỗi}`); viết(`${W.nạp} 8`); viết(W.cộng); viết(`${W.lấy} ${tạmChuỗi}`); viết(`${W.đọcÔ} 4`); viết(W.ghiChuỗi);
            if (cuối) { const [vt, dài] = đặtChuỗi("\n"); viết(`${W.nạp} ${vt}`); viết(`${W.nạp} ${dài}`); viết(W.ghiChuỗi); }
          }
          else if (kiểu(p) === THỰC || kiểu(p) === T32) {   // số thực: ghi số, phần cuối thì ghi thêm chuỗi xuống dòng
            bt(p); viết(kiểu(p) === T32 ? W.ghiSốThực32 : W.ghiSốThực);
            if (cuối) { const [vt, dài] = đặtChuỗi("\n"); viết(`${W.nạp} ${vt}`); viết(`${W.nạp} ${dài}`); viết(W.ghiChuỗi); }
          }
          else { bt(p); viết(cuối ? W.in : W.ghiSố); }
        });
      }
      else if ("nếu" in l) {
        cầnĐiềuKiện(l.nếu, l.dòng); bt(l.nếu); mở(W.nếuLàm); trongKhối(l.có);
        if (l.không.length) { thụt--; mở(W.khôngThì); trongKhối(l.không); }
        đóng();
      }
      else if ("khi" in l) {                           // khối { lặp { nếu sai thì thoát; thân; quay lại } }
        mở(W.khối); mở(W.lặp);
        cầnĐiềuKiện(l.khi, l.dòng); bt(l.khi); viết(W.bằngKhông); viết(`${W.thoátNếu} 1`);
        vòng.push(thụt - 2); trongKhối(l.thân); vòng.pop(); viết(`${W.thoát} 0`);
        đóng(); đóng();
      }
      else if ("cho" in l) {                           // i = đầu; cuối tính một lần; khối { lặp { i > cuối thì thoát; thân;
        const lờiThực = vế => `Dòng ${l.dòng}: vòng ${l.từ} đếm bằng số nguyên; số ${vế} là số thực (dùng phần_nguyên(...))`;
        cầnNguyên(l.đầu, lờiThực("đầu")); cầnNguyên(l.cuối, lờiThực("cuối"));
        if (mảng.has(l.cho) || thamMảng.has(l.cho)) throw new Error(`Dòng ${l.dòng}: biến đếm "${l.cho}" trùng tên một mảng`);
        if (hằng.has(l.cho)) throw new Error(`Dòng ${l.dòng}: biến đếm "${l.cho}" trùng tên một hằng`);
        const i = cấpChỗ(NGUYÊN), cuối = cấpChỗ(NGUYÊN);  //   i == cuối thì thoát (nên không tràn khi cuối là số lớn nhất); i = i + 1 } }
        bt(l.đầu); viết(`${W.gán} ${i}`); bt(l.cuối); viết(`${W.gán} ${cuối}`);
        mở(W.khối); vòng.push(thụt - 1); mở(W.lặp);
        viết(`${W.lấy} ${i}`); viết(`${W.lấy} ${cuối}`); viết(W.lớnHơn); viết(`${W.thoátNếu} 1`);
        phạmVi.push(new Map([[l.cho, i]])); chỉĐọc.add(i); l.thân.forEach(lệnh); chỉĐọc.delete(i); phạmVi.pop();
        viết(`${W.lấy} ${i}`); viết(`${W.lấy} ${cuối}`); viết(W.bằng); viết(`${W.thoátNếu} 1`);
        viết(`${W.lấy} ${i}`); viết(`${W.nạp} 1`); viết(W.cộng); viết(`${W.gán} ${i}`); viết(`${W.thoát} 0`);
        đóng(); vòng.pop(); đóng();
      }
      else if ("thoátVòng" in l) {                     // ra khỏi vòng lặp gần nhất: thoát tới khối ngoài của vòng đó
        if (!vòng.length) throw new Error(`Dòng ${l.dòng}: "${l.thoátVòng}" chỉ dùng trong vòng lặp (${W.khiCâu}, ${W.cho}), để ra khỏi vòng`);
        viết(`${W.thoát} ${thụt - 1 - vòng[vòng.length - 1]}`);
      }
    };
    // Đầu hàm nhận mảng: kiểm số thứ tự (0 <= st < số mảng loại đó, sai thì báo rồi dừng), rồi tra bảng lấy vị trí đầu,
    // số phần tử. Trong bảng mảng số thực nằm sau mảng số nguyên, mảng số dài sau cả hai, nên độ lệch khi tra cộng thêm
    // 8 * số mảng xếp trước loại đó.
    for (const m of thamMảng.values()) {
      const sốMảng = sốMảngLoại[m.lm], báo = { [NGUYÊN]: W.báoKhôngCóMảng, [THỰC]: W.báoKhôngCóMảngThực, [DÀI]: W.báoKhôngCóMảngDài, [T32]: W.báoKhôngCóMảngThực32, [L128]: [`${W.nạp} 128`, W.báoKhôngCóMảngLớn], [L256]: [`${W.nạp} 256`, W.báoKhôngCóMảngLớn] }[m.lm], lệch = 8 * trướcLoại(m.lm);
      if (mảngĐộng) {                                  // số âm: mảng khai trong hàm của hàm gọi, đọc theo mô tả ở chỗ -st
        const sai = () => { mở(W.nếuLàm); viết(`${W.lấy} ${m.st}`); viết(`${W.nạp} ${sốMảng}`); [].concat(báo).forEach(viết); viết(W.dừng); đóng(); };
        viết(`${W.lấy} ${m.st}`); viết(`${W.nạp} 0`); viết(từ(1, PHÉP["<"])); mở(W.nếuLàm);
        viết(`${W.nạp} 0`); viết(`${W.lấy} ${m.st}`); viết(từ(1, PHÉP["-"])); viết(`${W.gán} ${m.nền}`);
        viết(`${W.lấy} ${m.nền}`); viết(() => `${W.nạp} ${đáyVùng}`); viết(từ(1, PHÉP["-"])); viết(() => `${W.nạp} ${giớiVùng - CỠ_MÔ_TẢ + 1}`); viết(W.lớnHơnBằngKD);
        viết(`${W.lấy} ${m.nền}`); viết(`${W.nạp} 3`); viết(từ(1, 113)); viết(từ(1, 114)); sai();
        viết(`${W.lấy} ${m.nền}`); viết(`${W.đọcÔ} 0`); viết(`${W.lấy} ${m.nền}`); viết(`${W.đọcÔ} 4`); viết(từ(1, 115));
        viết(`${W.nạp} ${KIỂM[m.lm]}`); viết(từ(1, 115)); viết(`${W.lấy} ${m.nền}`); viết(`${W.đọcÔ} 8`); viết(từ(1, PHÉP["!="])); sai();
        viết(`${W.lấy} ${m.nền}`); viết(`${W.đọcÔ} 4`); viết(`${W.gán} ${m.dài}`); viết(`${W.lấy} ${m.nền}`); viết(`${W.đọcÔ} 0`); viết(`${W.gán} ${m.nền}`);
        thụt--; mở(W.khôngThì);
      }
      viết(`${W.lấy} ${m.st}`); viết(`${W.nạp} ${sốMảng}`); viết(W.lớnHơnBằngKD);
      mở(W.nếuLàm); viết(`${W.lấy} ${m.st}`); viết(`${W.nạp} ${sốMảng}`); [].concat(báo).forEach(viết); viết(W.dừng); đóng();
      viết(`${W.lấy} ${m.st}`); viết(`${W.nạp} 8`); viết(W.nhân); viết(`${W.gánGiữ} ${m.nền}`); viết(`${W.đọcÔ} ${lệch + 4}`); viết(`${W.gán} ${m.dài}`);
      viết(`${W.lấy} ${m.nền}`); viết(`${W.đọcÔ} ${lệch}`); viết(`${W.gán} ${m.nền}`);
      if (mảngĐộng) đóng();
    }
    // Vào hàm có mảng khai trong hàm: khung = số byte vùng đang dùng; khung + cỡ khung quá giới thì báo rồi dừng;
    // không thì ghi số byte đang dùng mới. Ra hàm: ghi lại khung (trả lại chỗ, kể cả cho lần gọi đệ quy bên ngoài)
    if (khung !== null) {
      viết(`${W.nạp} 0`); viết(() => `${W.đọcÔ} ${ôVùng}`); viết(`${W.gán} ${khung}`);
      viết(`${W.lấy} ${khung}`); viết(`${W.nạp} ${cỡKhung}`); viết(W.cộng); viết(() => `${W.nạp} ${giớiVùng}`); viết(W.lớnHơn);
      mở(W.nếuLàm); viết(`${W.lấy} ${khung}`); viết(`${W.nạp} ${cỡKhung}`); viết(W.cộng); viết(() => `${W.nạp} ${giớiVùng}`); viết(W.báoHếtChỗMảng); viết(W.dừng); đóng();
      viết(`${W.nạp} 0`); viết(`${W.lấy} ${khung}`); viết(`${W.nạp} ${cỡKhung}`); viết(W.cộng); viết(() => `${W.lưuÔ} ${ôVùng}`);
    }
    h.thân.forEach(lệnh);
    const cuối = h.thân[h.thân.length - 1];
    if ((!cuối || !("trảVề" in cuối)) && h.trảCt) { viết(W.báoChưaTrảVề); viết(W.dừng); }   // hàm trả cấu trúc chạy tới cuối mà chưa trả về
    else if ((!cuối || !("trảVề" in cuối)) && h.trảLớn) {   // hàm số lớn chưa trả về gì: trả số lớn 0
      for (let j = 0; j < h.trảLớn / 64; j++) { viết(`${W.nạp} 0`); viết(`${W.nạpDài} 0`); viết(() => `${từ(1, 55)} ${ôLớn + 8 * j}`); }
      trảKhung(); viết(`${W.nạp} 0`);
    }
    else if (!cuối || !("trảVề" in cuối)) { trảKhung(); viết(h.trảThực ? `${W.nạpThực} ${viếtSốThực(0)}` : h.trảChuỗi ? `${W.nạp} ${đặtChuỗiGT("")}` : h.trảDài ? `${W.nạpDài} 0` : h.trảT32 ? `${W.nạpThực32} 0.0` : `${W.nạp} 0`); }  // chưa trả về gì thì trả 0 (0.0, chuỗi rỗng)
    dòng.push(W.hết);
    // Biến cục bộ: các nhóm liền nhau cùng kiểu, theo thứ tự cấp chỗ (toàn số nguyên thì chỉ một dòng "biến n" như trước)
    const nhóm = [];
    // Tham số trong máy: số lớn chiếm 2 hay 4 tham số số dài; vị trí của tham số thứ k trong máy
    const vịTrí = []; let sốThamMáy = 0;
    for (const t of h.thamSố) { vịTrí.push(sốThamMáy); sốThamMáy += t.lớn ? t.lớn / 64 : 1; }
    for (const k of kiểuChỗ.slice(sốThamMáy).map(k => k === CHUỖI || làTC(k) ? NGUYÊN : làLớn(k) ? DÀI : k)) { const c = nhóm[nhóm.length - 1]; if (c && c[0] === k) c[1]++; else nhóm.push([k, 1]); }
    ra.push(`${W.hàm} ${h.tên} ${sốThamMáy}`,
      ...h.thamSố.flatMap((t, k) => { const v = vịTrí[k]; return t.mảng ? [] : t.lớn ? [...Array(t.lớn / 64).keys()].map(j => `  ${W.thamSốDài} ${v + j}`) : t.thực ? [`  ${W.thamSốThực} ${v}`] : t.dài ? [`  ${W.thamSốDài} ${v}`] : t.t32 ? [`  ${W.thamSốThực32} ${v}`] : []; }), ...(h.trảThực ? [`  ${W.kếtQuảThực}`] : h.trảDài ? [`  ${W.kếtQuảDài}`] : h.trảT32 ? [`  ${W.kếtQuảThực32}`] : []), ...nhóm.map(([k, n]) => `  ${k === THỰC ? W.biếnThực : k === DÀI ? W.biếnDài : k === VÉC ? W.biến128 : k === T32 ? W.biếnThực32 : W.biến} ${n}`), ...dòng);
  } catch (e) { if (!ghi?.dò) throw e; } }
  if (ghi?.dò) return null;                          // lượt dò kiểu: chỉ cần ghi kiểu, không cần lệnh
  // Hàm phụ số lớn bài cần, xếp sau các hàm của bài (thứ tự cố định: theo phép rồi theo số mảnh)
  for (const phép of Object.keys(TÊN_PHÉP_LỚN)) for (const N of [2, 4]) if (cầnPhépLớn.has(`${phép}:${N}`)) ra.push(...sinhPhépLớn(phép, N, từ, () => ôLớn));
  for (const loại of Object.keys(TÊN_HÀM_DS)) if (cầnHàmDS.has(loại)) ra.push(...sinhHàmDS(loại, từ, { ô: () => ôChuỗi, đáy: () => đáyChuỗi, giới: () => giớiChuỗi }));
  for (const loại of Object.keys(TÊN_HÀM_CHUỖI)) if (cầnHàmChuỗi.has(loại)) ra.push(...sinhHàmChuỗi(loại, từ, { ô: () => ôChuỗi, đáy: () => đáyChuỗi, giới: () => giớiChuỗi }));
  // Mảng xếp sau chuỗi: mảng số nguyên trước (nền chia hết cho 4), mảng số thực sau (nền chia hết cho 8);
  // bộ nhớ chưa đủ chỗ thì ghi cỡ bộ nhớ (bài không có mảng: không đổi gì)
  let cuối = Math.ceil(đỉnh / 4) * 4;
  for (const [, m] of xếp) { const c = cỡPT(m.lm); cuối = Math.ceil(cuối / c) * c; m.nền = cuối; cuối += c * m.dài; }
  if (cầnÔLớn()) { ôLớn = Math.ceil(cuối / 8) * 8; cuối = ôLớn + CỠ_Ô_LỚN; }   // ô số lớn sau mảng khai ngoài hàm
  if (cuối > TRANG * TRANG_TỐI_ĐA) throw new Error(`Chuỗi và mảng cần ${cuối} byte, quá bộ nhớ tối đa 16 MiB`);
  // Vùng mảng trong hàm: ô đếm (chia hết cho 8, để 8 byte), rồi các khung. Vùng có ít nhất VÙNG_MẢNG_TRONG byte (đủ cho
  // nhiều lần gọi lồng nhau) và ít nhất một khung lớn nhất, làm tròn lên trang; không quá bộ nhớ tối đa
  if (khungLớnNhất) {
    ôVùng = Math.ceil(cuối / 8) * 8; đáyVùng = ôVùng + 8;
    if (đáyVùng + khungLớnNhất > TRANG * TRANG_TỐI_ĐA) throw new Error(`Chuỗi và mảng cần ${đáyVùng + khungLớnNhất} byte, quá bộ nhớ tối đa 16 MiB`);
    cuối = Math.min(TRANG * TRANG_TỐI_ĐA, Math.ceil((đáyVùng + Math.max(VÙNG_MẢNG_TRONG, khungLớnNhất)) / TRANG) * TRANG);
    giớiVùng = cuối - đáyVùng;
  }
  if (dùngVùngChuỗi) {                                 // vùng chuỗi sau cùng: ô đếm 8 byte, rồi ít nhất 1 MiB, tròn trang, tối đa 16 MiB
    ôChuỗi = Math.ceil(cuối / 8) * 8; đáyChuỗi = ôChuỗi + 8;
    if (đáyChuỗi + 4096 > TRANG * TRANG_TỐI_ĐA) throw new Error(`Chuỗi và mảng cần quá bộ nhớ tối đa 16 MiB, không còn chỗ cho chuỗi mới`);
    // bài có danh sách: vùng chuỗi lấy hết bộ nhớ tối đa (danh sách nới gấp đôi, khối cũ không trả lại)
    cuối = cầnHàmDS.size ? TRANG * TRANG_TỐI_ĐA : Math.min(TRANG * TRANG_TỐI_ĐA, Math.ceil((đáyChuỗi + VÙNG_CHUỖI) / TRANG) * TRANG);
    giớiChuỗi = cuối - đáyChuỗi;
  }
  const cầnTrang = Math.ceil(cuối / TRANG), tựTrang = Math.max(1, Math.ceil(đỉnh / TRANG));
  return [...((mảng.size || khungLớnNhất || dùngVùngChuỗi || cầnÔLớn()) && cầnTrang > tựTrang ? [`${W.bộNhớ} ${cầnTrang}`] : []),
    ...(cóBảng ? [`${W.dữLiệu} ${viếtChuỗi(xếp.flatMap(([, m]) => [m.nền, m.dài]).flatMap(x => [x & 255, (x >>> 8) & 255, (x >>> 16) & 255, x >>> 24]))}`] : []),
    ...dsChuỗi.map(b => `${W.dữLiệu} ${viếtChuỗi([...b])}`),
    ...(bảngHàm.length || cóGọiGián ? [[W.bảngHàm, ...bảngHàm].join(" ")] : []),
    ...ra.map(x => typeof x === "function" ? x() : x)].join("\n");
}

// Hàm nhận hay trả chuỗi: trong máy chuỗi là số chỉ chỗ trong bộ nhớ của bài, nên từ ngoài (chay.js, trang) không gọi thẳng
const chặnGọiNgoài = ast => Object.fromEntries(ast.filter(h => h.trảChuỗi || h.thamSố.some(t => t.chuỗi) || h.trảLớn || h.thamSố.some(t => t.lớn) || h.trảCt || h.thamSố.some(t => t.ct))
  .map(h => [h.tên, `Hàm "${h.tên}" nhận hay trả ${h.trảCt || h.thamSố.some(t => t.ct) ? "cấu trúc" : h.trảChuỗi || h.thamSố.some(t => t.chuỗi) ? "chuỗi" : "số lớn"}; bản này chỉ gọi được hàm đó từ trong bài (gọi trong một hàm khác rồi in kết quả)`]));
// Đi trọn: câu -> từ khóa -> AST -> lệnh chữ -> byte
// Suy kiểu: tham số không ghi kiểu mang kiểu của đối đưa vào ở các chỗ gọi; hàm không ghi kiểu trả về mang kiểu của các
// giá trị sau trả_về. Đoán trước là số nguyên (như cũ), sinh thử, ghi kiểu thấy được, đoán lại tới khi khớp. Bài chỉ dùng
// số nguyên (hay ghi đủ kiểu) khớp ngay lượt đầu nên byte y như trước. Số nguyên lẫn số thực thì lấy số thực; lẫn số dài
// thì lấy số dài; lẫn kiểu khác thì báo lỗi, nhắc ghi rõ kiểu.
const tênKiểuGọn = k => k === NGUYÊN ? "số nguyên" : k === THỰC ? "số thực" : k === CHUỖI ? "chuỗi" : k === DÀI ? "số dài" : k === T32 ? "số thực 32 bit"
  : k === L128 ? "số lớn 128 bit" : k === L256 ? "số lớn 256 bit" : làCT(k) ? `cấu trúc ${tênCT(k)}` : làDS(k) ? `danh sách ${tênKiểuGọn(phầnTửCủa(k))}` : làFN(k) ? "hàm" : String(k);
const gộpKiểu = ds => {                              // ds: [[kiểu, dòng]] -> kiểu, hay { lẫn: [[kiểu, dòng], [kiểu, dòng]] }
  const loại = [...new Set(ds.map(([k]) => k))];
  if (!loại.length) return NGUYÊN;
  if (loại.length === 1) return loại[0];
  if (loại.length === 2 && loại.includes(NGUYÊN) && (loại.includes(THỰC) || loại.includes(DÀI))) return loại.find(k => k !== NGUYÊN);
  const đầu = ds[0];
  return { lẫn: [đầu, ds.find(([k]) => k !== đầu[0])] };
};
const đặtTrả = (h, k) => Object.assign(h, { trảThực: k === THỰC, trảChuỗi: k === CHUỖI, trảDài: k === DÀI, trảT32: k === T32, trảLớn: k === L128 ? 128 : k === L256 ? 256 : 0, trảCt: làTC(k) ? k : null });
const đặtTham = (t, k) => Object.assign(t, { thực: k === THỰC, chuỗi: k === CHUỖI, dài: k === DÀI, t32: k === T32, lớn: k === L128 ? 128 : k === L256 ? 256 : 0, ct: làTC(k) ? k : null });
function sinhSuyKiểu(câu, gói) {
  let đoán = new Map(), dò = false;
  for (let lần = 0; ; lần++) {
    const tk = tách(câu, gói), ast = phânTích(tk, gói), chỗSuy = new Map();
    for (const h of ast) {
      if (h.suyTrả) chỗSuy.set(h.tên, { h });
      h.thamSố.forEach((t, k) => { if (t.suy) chỗSuy.set(`${h.tên}#${k}`, { h, t }); });
    }
    for (const [khóa, c] of chỗSuy) if (đoán.has(khóa)) c.t ? đặtTham(c.t, đoán.get(khóa)) : đặtTrả(c.h, đoán.get(khóa));
    if (!chỗSuy.size) return { tk, ast, hợpNgữ: sinh(ast, gói) };
    const thấy = new Map(), ghi = { dò, ghi: (khóa, k, d) => { if (!thấy.has(khóa)) thấy.set(khóa, []); thấy.get(khóa).push([k, d]); } };
    let hợpNgữ = null, lỗi = null;
    try { hợpNgữ = sinh(ast, gói, ghi); } catch (e) { lỗi = e; }
    let đổi = false, lẫn = null;
    for (const [khóa, ds] of thấy) {
      const k = gộpKiểu(ds);
      if (typeof k === "object") { lẫn ??= [khóa, k.lẫn]; continue; }
      if ((đoán.get(khóa) ?? NGUYÊN) !== k) { đoán.set(khóa, k); đổi = true; }
    }
    if (!đổi && lẫn) {
      const [khóa, [[k1, d1], [k2, d2]]] = lẫn, c = chỗSuy.get(khóa);
      throw new Error(c.t
        ? `Dòng ${d2}: tham số "${c.t.tên}" của hàm "${c.h.tên}" không ghi kiểu nên mang kiểu của đối đưa vào, mà dòng ${d1} đưa ${tênKiểuGọn(k1)}, dòng ${d2} đưa ${tênKiểuGọn(k2)}; ghi rõ kiểu cho tham số, ví dụ ${c.t.tên}: ${tênKiểuGọn(k1) === "chuỗi" || tênKiểuGọn(k2) === "chuỗi" ? "chuỗi" : "số_thực"}`
        : `Dòng ${d2}: hàm "${c.h.tên}" không ghi kiểu trả về nên mang kiểu của giá trị sau trả_về, mà dòng ${d1} trả ${tênKiểuGọn(k1)}, dòng ${d2} trả ${tênKiểuGọn(k2)}; hai lần trả về phải cùng kiểu (hay ghi rõ kiểu sau dấu ")" của hàm)`);
    }
    if (!đổi && !dò && !lỗi) return { tk, ast, hợpNgữ };                // khớp ngay: dùng luôn lượt này
    if (!đổi && dò) { dò = false; continue; }                             // dò xong: sinh thật một lượt
    if (!đổi && lỗi) { if (lần === 0) { dò = true; continue; } throw lỗi; }
    if (lần > 2 * chỗSuy.size + 4) throw lỗi ?? new Error(`Không suy được kiểu cho hàm "${chỗSuy.get([...thấy.keys()][0])?.h.tên}"; ghi rõ kiểu tham số và kiểu trả về`);
    dò = true;
  }
}
function biênDịch(câu, gói) {
  const { tk, ast, hợpNgữ } = sinhSuyKiểu(câu, gói), byte = ghép(hợpNgữ, gói);
  return { tk, ast, hợpNgữ, byte, chặnGọiNgoài: chặnGọiNgoài(ast) };
}

module.exports = { TÊN_CHẠY_THẲNG, VAI, câyTừKhóa, tách, phânTích, sinh, biênDịch };
