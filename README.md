# Atlat Việt

Website tự học Địa lí THCS dành cho học sinh lớp 8, lớp 9 và giáo viên. Bản đồ Việt Nam là lối vào bài học. Máy chủ lưu kết quả và điều phối các lượt chơi trên lớp.

## Chạy ứng dụng

Dùng Node.js 24 trở lên. Từ thư mục dự án, chạy:

```sh
npm ci
npm start
```

Mở http://127.0.0.1:3000. Dùng `npm run dev` để máy chủ tự khởi động lại khi sửa mã. Chạy `npm test` để kiểm tra các luồng nghiệp vụ với cơ sở dữ liệu thử riêng.

Máy chủ tự tạo thư mục `.storage`, tệp cơ sở dữ liệu và mã đăng ký giáo viên trong `.storage/teacher-key.txt`. Có thể sao chép `.env.example` thành `.env` và đặt `TEACHER_KEY` riêng. Giáo viên dùng mã này **một lần khi đăng ký**. Học sinh chọn trực tiếp lớp từ 8/1 đến 8/7 hoặc 9/1 đến 9/8. Mỗi lượt chơi có một **mã phòng sáu chữ số**.

Để cấp quyền quản trị, đặt biến môi trường `ADMIN_LOGINS` thành tên đăng nhập của các tài khoản giáo viên đã đăng ký, phân cách bằng dấu chấm phẩy nếu có nhiều tên. Khi thay đổi trên Vercel, triển khai lại để cấu hình có hiệu lực.

Để tạo tài khoản quản trị độc lập, đặt Secret `PROVISION_ADMIN` chứa JSON gồm `name` và `passwordHash`. Giá trị `passwordHash` gồm salt 16 byte dạng hex, dấu `:` và hàm băm `scrypt` 64 byte dạng hex, dùng chuỗi hex của salt làm đầu vào. Lần đăng nhập đầu tạo tài khoản và lưu quyền trong cơ sở dữ liệu. Sau đó có thể gỡ Secret và triển khai lại.

## Workflow học và dạy

| Người dùng | Thao tác | Kết quả |
| --- | --- | --- |
| Khách | Rê chuột, chạm hoặc dùng bàn phím chọn vùng. | Xem ảnh SGK và tóm tắt từng vùng trong cửa sổ thông tin. |
| Học sinh | Đăng ký bằng tên đăng nhập, mật khẩu, họ tên hiển thị và lớp. | Mở Danh sách bài học, luyện tập và thi thử cả hai khối. Sổ học tập hiển thị tiến độ theo khối và điểm từng lượt đã nộp. |
| Giáo viên | Mở Quản lý lớp trên thanh điều hướng. | Xem danh sách, tiến độ và điểm ở cả 15 lớp. Tìm theo họ tên hoặc tên đăng nhập và chuyển học sinh giữa các lớp. |
| Quản trị viên | Mở Quản lý lớp trên thanh điều hướng. | Quản lý cả 15 lớp, xem danh sách giáo viên và xếp lớp cho học sinh trong mục Chưa xếp lớp. |
| Khách | Chọn Dùng thử với tư cách khách ở Tài khoản, Góc học tập hoặc Phòng học. | Dùng học liệu hai khối, thi thử, xem Sổ học tập của phiên và tổ chức phòng chơi thử. Phiên kéo dài 24 giờ. |
| Học sinh thi thử | Chọn khối và mốc giữa hoặc cuối học kì. Xem phạm vi, làm bài và kiểm tra trước khi nộp. | Làm đề 45 phút. Tên đề và điểm được lưu vào sổ học tập. Khi đang mở đề, giao diện tự nộp lúc hết giờ. |
| Học sinh ôn lại | Mở Sổ học tập sau một số lượt học. | Xem lịch sử và mở lại bài có tỉ lệ sai cao nhất trong các lượt đã nộp. |
| Giáo viên | Chọn khối và bài học, tạo lượt chơi theo đội hoặc cá nhân rồi chiếu QR. Học sinh quét mã hoặc nhập mã phòng, đặt tên và trả lời trên thiết bị riêng. | Máy chủ lấy tối đa mười câu phù hợp từ bài đã chọn. Màn hình giáo viên chiếu đề. Màn hình học sinh hiển thị các ô đáp án. Các câu tự chuyển khi hết giờ. Cuối lượt có bảng điểm và thống kê theo câu. |

Học sinh từng thuộc lớp 8/8 xuất hiện ở mục Chưa xếp lớp của quản trị viên và giữ bài đã nộp cùng điểm số. Các em có thể mở Tài khoản để chọn lớp hiện tại hoặc nhờ quản trị viên xếp lớp.

Quản lý lớp có báo cáo 7, 30 hoặc 90 ngày cho từng lớp và từng học sinh. Danh sách học sinh ưu tiên hiển thị học sinh đủ cả hai cột điểm luyện tập và thi lên đầu, kèm số lượt và điểm luyện tập trung bình. Lượt mở trang được ghi từ lúc tính năng hoạt động khi học sinh đăng nhập. Báo cáo tính luyện tập và thi thử đã nộp theo ngày giờ Việt Nam. Thống kê lớp dựa trên danh sách học sinh hiện tại.

### Phạm vi thi thử

Các mốc theo Phụ lục III của Trường THCS Nguyễn Du, năm học 2026–2027. Đề cuối kì ôn trong học kì tương ứng và ưu tiên phần học sau giữa kì. Phân bổ 12 câu trắc nghiệm từ ngân hàng là cấu trúc luyện tập của Atlat Việt.

| Mốc kiểm tra | Địa lí 8 | Địa lí 9 |
| --- | --- | --- |
| Giữa kì I · Tuần 9 | Bài 1–5 | Bài 1–6 |
| Cuối kì I · Tuần 18 | Bài 1–8 | Bài 1–13. Ngân hàng chưa có câu riêng cho Bài 10 Dịch vụ. |
| Giữa kì II · Tuần 26 | Bài 9 và phần mở đầu về đa dạng sinh vật của Bài 10 | Bài 14–18 |
| Cuối kì II · Tuần 35 | Bài 9–12 và Chủ đề 2 về Biển Đông | Bài 14–21 và Chủ đề 2 về văn minh châu thổ |

Lớp 9 có thêm đề mẫu giữa kì I, giữ nguyên phần trắc nghiệm từ tài liệu gốc. Bài 14 và Bài 19 của lớp 9 bắt đầu sau buổi kiểm tra ở tuần 18 và tuần 26 tương ứng.

## Thiết kế giao diện và nội dung

Danh sách bài học chia theo mục lục phần Địa lí và Chủ đề chung của hai bộ SGK. Lớp 8 có 12 bài và 2 chủ đề chung. Lớp 9 có 21 bài và 3 chủ đề chung. Mỗi mục mở một sơ đồ tư duy riêng với nhánh màu và các ý nhỏ hiện trong cùng một khung. Bài 10 lớp 9 bắt đầu ở trang 152.

Trang chủ đặt bản đồ nổi Việt Nam trên nền ảnh Vịnh Hạ Long. Rê chuột, chạm hoặc dùng bàn phím trên bản đồ để xem tên và ảnh SGK của từng vùng. Nút Khám phá bản đồ mở trang bản đồ riêng. Ba dải giới thiệu Bản đồ, Góc học tập và Phòng học có nền toàn chiều ngang. Trên màn hình rộng, ảnh chính hòa vào một lớp ảnh nền cùng tông để hạn chế phóng lớn. Nội dung hiện dần khi cuộn đến từng mục. Các biểu tượng trang trí trong ô tính năng được cắt hiển thị từ hai ảnh gốc trong `public/decor`. Ảnh Wikimedia Commons của các địa danh nằm trong `public/atlas/places`, kèm tên tác giả, nguồn và thông tin giấy phép trong `public/map-place-media.js`.

Các lớp nền bổ sung dùng ảnh Đà Lạt từ bộ ảnh được cung cấp, bản đồ lịch sử trong *Scottish Geographical Magazine* (1886) và ảnh lớp học của Thúy Quỳnh Ngô. [Bản đồ lịch sử](https://commons.wikimedia.org/wiki/File:Indochina_map_1886.jpg) · [Ảnh lớp học](https://www.pexels.com/photo/empty-classroom-with-sunlight-streaming-through-windows-30105084/) · [Giấy phép Pexels](https://www.pexels.com/license/)

Trang Bản đồ dùng các tờ trích từ bản chỉnh sửa 2025 của *Atlat Địa lí Việt Nam*, NXB Đại học Quốc gia Hà Nội. Có bản đồ hành chính 34 tỉnh/thành và các chuyên đề về biển, tự nhiên, dân số, kinh tế, giao thông và vùng. Bản đồ hành chính, biển đảo và các miền tự nhiên trình bày đủ hai trang gốc trong cùng một khung xem. Có thể cuộn, vuốt, thu phóng và mở ảnh đầy đủ. Bản đồ nổi Việt Nam cung cấp các lớp sáu vùng, 34 tỉnh/thành và 63 tỉnh/thành. Thông tin vùng xuất hiện bên phải. Rê chuột, dùng bàn phím hoặc chạm vào dấu địa danh để mở thẻ ảnh ngay trên bản đồ. Các màn hình dùng Be Vietnam Pro cho chữ nội dung và Lora cho tiêu đề.

Câu trả lời ngắn hiển thị đơn vị cạnh ô nhập. Với vĩ độ, học sinh điền số độ và số phút vào hai ô. Máy chủ chấp nhận dấu phẩy hoặc dấu chấm thập phân.

| Học liệu | Phạm vi |
| --- | --- |
| Địa lí 8 | 340 câu luyện tập từ bộ DOCX, gồm 12 bài và 2 chủ đề chung |
| Địa lí 9 | 460 câu luyện tập từ bộ DOCX, gồm 20 bài và 1 chủ đề chung, cùng 12 câu khách quan trong đề giữa kì I |
| Tư liệu câu hỏi | Bảng và ngữ liệu từ bộ câu hỏi. Hình, bản đồ và bảng được dẫn chiếu bổ sung từ SGK tương ứng. |

Ngân hàng luyện tập giữ nguyên câu dẫn, các phương án hoặc nhận định, dạng câu, tư liệu và yêu cầu làm tròn trong hai bộ DOCX. Các nhãn mức độ trong tài liệu được hiển thị riêng. Mỗi câu dẫn lại bài, phần và số câu trong file gốc. Bài 10, Chủ đề 1 và Chủ đề 3 lớp 9 chưa có câu luyện tập trong bộ DOCX. Câu 25 phần III Bài 1 lớp 9 yêu cầu viết công thức và được tự đối chiếu với đáp án gốc. Hai câu cuối của chủ đề châu thổ lớp 9 thiếu khóa trong DOCX. Đáp án được tính từ số liệu đề bài và có lời giải.

**Quy ước thi thử.** Lớp 9 có lựa chọn giữa kì I theo phần khách quan của đề mẫu và đề ôn tổng hợp cả năm. Lớp 8 có đề ôn tổng hợp. Mỗi đề gồm 8 câu nhiều lựa chọn, 2 câu đúng sai mỗi câu 4 ý và 2 câu trả lời ngắn. Điểm lần lượt là 0,5 điểm mỗi câu nhiều lựa chọn, 0,25 điểm mỗi ý đúng sai và 0,5 điểm mỗi câu trả lời ngắn. Kết quả hiển thị điểm khách quan trên 7 và điểm quy đổi trên 10. Đề gốc còn 3 điểm tự luận.

  - Câu I.6 chấm D theo nội dung ứng dụng công nghệ cao trong SGK 9 trang 131. Khóa PDF ghi B.
  - Câu III.2 có kết quả tính được là 18,9601%, làm tròn thành 19,0%. Website cũng chấp nhận 18,9% theo hướng dẫn chấm của đề mẫu.

## Backend và cơ sở dữ liệu

Máy chủ Node.js phục vụ giao diện và API cùng nguồn. Đáp án nằm trong ngân hàng JSON phía máy chủ. Khi tạo lượt học, máy chủ lưu bản chụp bộ câu hỏi. Khi nộp, máy chủ kiểm tra quyền sở hữu và thời hạn rồi chấm điểm. Nộp lại cùng lượt trả về kết quả đã lưu. Trong lúc chơi, trình duyệt đồng bộ trạng thái phòng khoảng mỗi giây. Máy chủ lưu thời điểm mở câu và từ chối câu trả lời đến sau hạn.

SQLite phù hợp với một máy chủ thử nghiệm cho trường vì có giao dịch, lưu được lịch sử qua các lần khởi động và triển khai cùng ứng dụng. Học liệu dùng JSON để dễ duyệt thay đổi trong Git. Dữ liệu phát sinh nằm trong các bảng sau.

| Bảng | Trách nhiệm |
| --- | --- |
| `users`, `sessions` | Tài khoản học sinh và giáo viên, quan hệ lớp, phiên đăng nhập có hạn. Mật khẩu dùng scrypt với salt riêng. Cookie phiên là HttpOnly. |
| `attempts` | Khối, chế độ, bài, đề, thời hạn và kết quả từng lượt. Dùng để lập báo cáo và gợi ý ôn lại. |
| `rooms`, `players`, `responses` | Phòng, người chơi, đội và đáp án theo câu. Ràng buộc duy nhất ngăn tính điểm trùng. |

Điểm vào chính là `server.js`. `rooms.js` điều phối lớp học, `learning.js` lấy đề và chấm điểm, `storage.js` khởi tạo SQLite. Hai tệp `content/grade8.json` và `content/grade9.json` chứa bài học và câu hỏi. `public/` chứa giao diện cùng tư liệu trình duyệt được phép tải.

## Dùng QR với điện thoại và đưa lên máy chủ

Trong phòng chờ của giáo viên, mã QR nằm cạnh mã phòng. Học sinh quét mã để mở thẳng màn hình nhập tên tham gia. Mã phòng vẫn có thể nhập bằng tay.

Phòng đang chờ hoặc đang chơi hết hạn sau 30 phút không có chủ phòng hay người chơi kết nối. Hệ thống tự dọn phòng hết hạn và dữ liệu trả lời của lượt bỏ dở. Phòng đã kết thúc vẫn giữ kết quả.

Thời gian cơ bản theo ba mức biết, hiểu, vận dụng lần lượt là 15, 25 và 35 giây. Câu trả lời ngắn thêm 5 giây, câu đúng sai thêm 10 giây. Câu có bảng, ngữ cảnh hoặc ảnh thêm 10 giây để đọc. Câu đúng ghi từ 500 đến 1.000 điểm tùy tốc độ. Câu sai hoặc bỏ qua ghi 0 điểm.

Để chơi qua Wi-Fi lớp học, cấu hình `HOST=0.0.0.0` và `PUBLIC_ORIGIN=http://<IP-máy-giáo-viên>:3000` trong `.env`, khởi động lại rồi mở chính địa chỉ mạng LAN đó trên máy chiếu. Điện thoại cần truy cập được cùng địa chỉ. Địa chỉ 127.0.0.1 trên điện thoại chỉ về bản thân điện thoại.

Để học ở nhà, chạy ứng dụng trên một máy chủ Node với thư mục lưu trữ bền vững, cấu hình tên miền HTTPS và đặt `PUBLIC_ORIGIN` thành địa chỉ đó. Có thể đổi `DATA_DIR`, `HOST` và `PORT` theo môi trường. Khi sao lưu bằng cách sao chép tệp, dừng ứng dụng trước rồi sao lưu cả thư mục dữ liệu. GitHub lưu mã nguồn. GitHub Pages chỉ phục vụ tệp tĩnh nên luồng đăng nhập, chấm bài và phòng chơi cần một dịch vụ chạy Node riêng.

## Triển khai trên Render

1. Tạo một **Web Service** từ kho `kien-ngtt196/the-geography-app`. Chọn nhánh `main`, môi trường Node và giữ thư mục gốc mặc định.
2. Đặt **Build Command** là `npm ci` và **Start Command** là `npm start`. Chọn gói hỗ trợ đĩa lưu trữ bền vững. Gắn đĩa tại `/var/data` trong phần **Advanced**.
3. Thêm các biến môi trường dưới đây. Render cấp `PORT` cho dịch vụ. Sau khi biết địa chỉ HTTPS thực tế, cập nhật `PUBLIC_ORIGIN` theo địa chỉ đó, bỏ dấu gạch chéo cuối và triển khai lại.

| Biến môi trường | Giá trị |
| --- | --- |
| `NODE_VERSION` | `24.22.1` |
| `HOST` | `0.0.0.0` |
| `DATA_DIR` | `/var/data` |
| `PUBLIC_ORIGIN` | Địa chỉ HTTPS thực của dịch vụ |
| `TEACHER_KEY` | Mã bí mật do bạn đặt để đăng ký giáo viên |

Ứng dụng tự tạo `/var/data/atlas.sqlite` và các bảng trong lần khởi động đầu tiên. Tài khoản thử trên máy phát triển nằm trong cơ sở dữ liệu cục bộ. Trên bản triển khai mới, đăng ký giáo viên bằng `TEACHER_KEY`, tạo phòng và quét QR bằng điện thoại để kiểm tra địa chỉ đã cấu hình. [Web Services](https://render.com/docs/web-services) · [Persistent Disks](https://render.com/docs/disks) · [Node.js trên Render](https://render.com/docs/node-version)

## Triển khai trên Vercel với Neon

1. Import kho `kien-ngtt196/the-geography-app` từ GitHub vào Vercel. Trong **Settings → Environments → Production → Branch Tracking**, chọn `main`. Dự án dùng Node.js 24 và cấu hình có sẵn trong `vercel.json`.
2. Tạo một cơ sở dữ liệu Neon riêng cho Atlat Việt. Kết nối qua [Neon Marketplace](https://vercel.com/marketplace/neon) hoặc đặt chuỗi kết nối **pooled** vào biến `DATABASE_URL` của môi trường Production. Ứng dụng cũng đọc `POSTGRES_URL` nếu tích hợp cung cấp biến này.
3. Thêm `TEACHER_KEY` với giá trị bí mật tự chọn. Nếu dùng một tên miền cố định cho QR, đặt `PUBLIC_ORIGIN` thành địa chỉ HTTPS của tên miền đó, bỏ dấu `/` cuối. Khi không đặt biến này, QR dùng địa chỉ HTTPS đang truy cập trên Vercel.
4. Triển khai lại rồi mở `/api/health`. Kết quả `{"ok":true}` xác nhận backend truy cập được cơ sở dữ liệu. Lần gọi đầu tiên tự tạo các bảng. Đăng ký tài khoản giáo viên, tạo phòng rồi quét QR để kiểm tra.

Neon lưu tài khoản, tiến độ và phòng chơi riêng của Atlat Việt. Các tài khoản và điểm trong SQLite cục bộ không tự chuyển sang Neon. Ở máy phát triển, chạy `npm start` với `DATABASE_URL` trống để tiếp tục dùng SQLite. Có thể chạy bộ kiểm tra với một PostgreSQL thử nghiệm độc lập bằng `ATLAS_TEST_DATABASE_URL`. [Nhánh production trên Vercel](https://vercel.com/docs/git#production-branch) · [Postgres trên Vercel](https://vercel.com/docs/postgres)

## Kiểm tra trước khi thử với lớp

Kiểm thử tự động tạo tài khoản giả, đăng nhập lại, đối chiếu đáp án, quyền xem kết quả, gợi ý học, QR và một lượt chơi 10 câu. Giáo viên có thể nghiệm thu trên lớp bằng cách cho hai điện thoại vào cùng phòng, trả lời khác nhau rồi so bảng điểm và thống kê từng câu. Bản thử đã được kiểm tra trên máy phát triển. Việc quét mã trên điện thoại thật và tải đồng thời của cả lớp cần kiểm tra trên mạng sẽ dùng khi dạy.
