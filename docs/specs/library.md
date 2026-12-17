# Thư viện sách: mượn, trả, quá hạn và tìm sách

Người duyệt: Hoang Van Chung · Trạng thái: đã duyệt

## User story

Là chị Ngọc phụ trách thư viện câu lạc bộ, mình muốn mượn trả và xem quá hạn đúng quy định, đồng thời tìm sách theo tên hoặc tác giả, để trả lời ngay các bạn cuốn đó còn bản hay hết bản.

## Tiêu chí chấp nhận

1. `node scripts/try.js books` in ra `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, mã thoát 0.
2. `node scripts/try.js borrow S03 BD05` in ra `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0.
3. `node scripts/try.js borrow S03 BD05 + books` in ra `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, mã thoát 0.
4. `node scripts/try.js borrow s03 bd05` in ra `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0.
5. `node scripts/try.js borrow S99 BD01` in ra `Không có sách S99`, mã thoát 1.
6. `node scripts/try.js borrow s99 bd01` in ra `Không có sách s99`, mã thoát 1.
7. `node scripts/try.js borrow S01 BD09` in ra `Không có bạn đọc BD09`, mã thoát 1.
8. `node scripts/try.js borrow S05 BD04` in ra `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1.
9. `node scripts/try.js borrow S03 BD03` in ra `BD03 đang mượn 3 cuốn, không mượn thêm được`, mã thoát 1.
10. `node scripts/try.js borrow S02 BD05` in ra `Sách S02 đã hết bản`, mã thoát 1.
11. `node scripts/try.js borrow S01` in ra `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, mã thoát 1.
12. `node scripts/try.js borrow S02 BD05 + books` in ra `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, mã thoát 0.
13. `node scripts/try.js return PM004` in ra `Đã trả phiếu PM004: S03 của BD03`, mã thoát 0.
14. `node scripts/try.js return PM003` in ra `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, mã thoát 0.
15. `node scripts/try.js return pm004` in ra `Đã trả phiếu PM004: S03 của BD03`, mã thoát 0.
16. `node scripts/try.js return PM001` in ra `Phiếu PM001 đã trả ngày 02/12/2026`, mã thoát 1.
17. `node scripts/try.js return PM999` in ra `Không có phiếu PM999`, mã thoát 1.
18. `node scripts/try.js return` in ra `Cách dùng: node src/app.js return <mã phiếu>`, mã thoát 1.
19. `node scripts/try.js overdue` in ra `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, mã thoát 0.
20. `node scripts/try.js return PM003 + return PM009 + overdue` in ra `Không có phiếu quá hạn`, mã thoát 0.
21. `node scripts/try.js search mang` in ra `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, mã thoát 0.
22. `node scripts/try.js search hung` in ra `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã thoát 0.
23. `node scripts/try.js search JAVASCRIPT` in ra `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã thoát 0.
24. `node scripts/try.js search web` in ra `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, mã thoát 0.
25. `node scripts/try.js search xyz123` in ra `Không tìm thấy sách nào khớp "xyz123"`, mã thoát 0.
26. `node scripts/try.js search` in ra `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1.

## Ngoài phạm vi

- Thêm, sửa tên hay xóa đầu sách bằng lệnh, chị Ngọc tự sửa tệp dữ liệu khi cần thêm sách mới.
- Phân trang, sắp xếp nâng cao hay đếm tổng số kết quả tìm kiếm.
- Phân loại theo chủ đề riêng, vì dữ liệu sách hiện chỉ có tên và tác giả.
- Mượn nhiều cuốn trong một lệnh hay trả nhiều phiếu trong một lệnh.

## Các cách đã cân nhắc

- Lệnh `search` tìm theo tên và tác giả, bỏ dấu và không phân biệt hoa thường, in kèm số bản còn như lệnh `books`.
- Lệnh riêng theo chủ đề bị loại vì dữ liệu không có trường chủ đề, người dùng phải tự đoán nhãn chủ đề.
- Chỉ tìm đúng tên sách bị loại vì các bạn hay hỏi theo tác giả và gõ không dấu.
