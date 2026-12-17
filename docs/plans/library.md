# Kế hoạch làm Thư viện sách

**Spec:** `docs/specs/library.md`

Mục tiêu: làm 4 lệnh hợp đồng books, borrow, return, overdue và lệnh mới search trong `src/app.js`, giữ nguyên dữ liệu thật trong `data/`.

Công nghệ: Node thuần, CommonJS, không cài gói npm. Đọc ghi qua `readData`, `writeData` của `src/store.js`; ngày hôm nay qua `today()` của `src/dates.js`.

## Ràng buộc chung

- Câu in ra, câu lỗi và mã thoát theo đúng `docs/contract.md` và spec đã duyệt.
- Thử lệnh ghi dữ liệu chỉ bằng `node scripts/try.js ...`, không sửa tay `data/`.
- Mỗi task chỉ sửa `src/app.js`, riêng Task 5 sửa thêm `AGENTS.md`.
- Bước cuối mỗi task là dừng để mình đọc diff, không có bước commit trong plan.

### Task 1: lệnh books và số bản còn

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`
- Produces: `availableCopies`, `formatBookLine`, `normalizeCode`, `findByCode`

- [ ] **Step 1:** Thêm `normalizeCode` bỏ khoảng trắng hai đầu và viết hoa mã, `findByCode` tìm phần tử theo mã đã chuẩn hóa.
- [ ] **Step 2:** Thêm `availableCopies` tính `copies` trừ số phiếu chưa trả của sách, `formatBookLine` in một dòng sách theo đúng khuôn hợp đồng.
- [ ] **Step 3:** Trong `run` xử lý lệnh `books`, các lệnh còn lại vẫn trả khối cách dùng như khung ban đầu.

Run: `node scripts/try.js books`
Expected: in ra `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` và `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, mã thoát 0

- [ ] **Step cuối:** Dừng tại đây để mình đọc diff, không commit trong task này.

### Task 2: lệnh borrow tạo phiếu mượn

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `availableCopies`, `normalizeCode`, `findByCode`, `readData`, `writeData`, `today`, `addDays`, `formatDate`
- Produces: `nextLoanCode`, `handleBorrow`

- [ ] **Step 1:** Thêm `nextLoanCode` lấy số lớn nhất trong các mã phiếu hiện có cộng 1, viết đủ 3 chữ số.
- [ ] **Step 2:** Thêm `handleBorrow` kiểm lần lượt thiếu tham số, không có sách, không có bạn đọc, quá hạn, đã giữ 3 cuốn, hết bản, rồi mới thêm phiếu và ghi `loans`.
- [ ] **Step 3:** Nối lệnh `borrow` trong `run` vào `handleBorrow`.

Run: `node scripts/try.js borrow S03 BD05`
Expected: in ra `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0

Run: `node scripts/try.js borrow S03 BD05 + books`
Expected: in ra `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` và `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 1/3`, mã thoát 0

Run: `node scripts/try.js borrow s03 bd05`
Expected: in ra `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0

Run: `node scripts/try.js borrow S99 BD01`
Expected: in ra `Không có sách S99`, mã thoát 1

Run: `node scripts/try.js borrow s99 bd01`
Expected: in ra `Không có sách s99`, mã thoát 1

Run: `node scripts/try.js borrow S01 BD09`
Expected: in ra `Không có bạn đọc BD09`, mã thoát 1

Run: `node scripts/try.js borrow S05 BD04`
Expected: in ra `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1

Run: `node scripts/try.js borrow S03 BD03`
Expected: in ra `BD03 đang mượn 3 cuốn, không mượn thêm được`, mã thoát 1

Run: `node scripts/try.js borrow S02 BD05`
Expected: in ra `Sách S02 đã hết bản`, mã thoát 1

Run: `node scripts/try.js borrow S01`
Expected: in ra `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>`, mã thoát 1

Run: `node scripts/try.js borrow S02 BD05 + books`
Expected: in ra `Sách S02 đã hết bản` và `S02 | Cấu trúc dữ liệu và giải thuật | Lê Minh Châu | còn 0/1`, mã thoát 0

- [ ] **Step cuối:** Dừng tại đây để mình đọc diff, không commit trong task này.

### Task 3: lệnh return trả sách

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `normalizeCode`, `findByCode`, `readData`, `writeData`, `today`, `formatDate`, `daysBetween`
- Produces: `handleReturn`

- [ ] **Step 1:** Thêm `handleReturn` kiểm thiếu mã phiếu, không có phiếu, phiếu đã trả theo đúng thứ tự hợp đồng.
- [ ] **Step 2:** Khi hợp lệ ghi `return_date` là hôm nay, in dòng đã trả, thêm hậu tố trễ số ngày khi hôm nay sau hạn trả.
- [ ] **Step 3:** Nối lệnh `return` trong `run` vào `handleReturn`.

Run: `node scripts/try.js return PM004`
Expected: in ra `Đã trả phiếu PM004: S03 của BD03`, mã thoát 0

Run: `node scripts/try.js return PM003`
Expected: in ra `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, mã thoát 0

Run: `node scripts/try.js return pm004`
Expected: in ra `Đã trả phiếu PM004: S03 của BD03`, mã thoát 0

Run: `node scripts/try.js return PM001`
Expected: in ra `Phiếu PM001 đã trả ngày 02/12/2026`, mã thoát 1

Run: `node scripts/try.js return PM999`
Expected: in ra `Không có phiếu PM999`, mã thoát 1

Run: `node scripts/try.js return`
Expected: in ra `Cách dùng: node src/app.js return <mã phiếu>`, mã thoát 1

- [ ] **Step cuối:** Dừng tại đây để mình đọc diff, không commit trong task này.

### Task 4: lệnh overdue phiếu quá hạn

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `today`, `formatDate`, `daysBetween`
- Produces: `handleOverdue`

- [ ] **Step 1:** Thêm `handleOverdue` lọc phiếu chưa trả có hạn trả trước hôm nay, sắp xếp hạn sớm trước rồi theo mã phiếu.
- [ ] **Step 2:** In mỗi phiếu một dòng kèm số ngày trễ, không có phiếu nào thì in câu không có phiếu quá hạn.
- [ ] **Step 3:** Nối lệnh `overdue` trong `run` vào `handleOverdue`.

Run: `node scripts/try.js overdue`
Expected: in ra `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, mã thoát 0

Run: `node scripts/try.js return PM003 + return PM009 + overdue`
Expected: in ra `Không có phiếu quá hạn`, mã thoát 0

- [ ] **Step cuối:** Dừng tại đây để mình đọc diff, không commit trong task này.

### Task 5: lệnh search tìm sách không dấu

**Files:**
- Modify: `src/app.js`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `formatBookLine`, `readData`, `normalizeCode`
- Produces: `normalizeForSearch`, `handleSearch`

- [ ] **Step 1:** Thêm `normalizeForSearch` bỏ dấu tiếng Việt, đổi đ thành d, viết thường và gộp khoảng trắng.
- [ ] **Step 2:** Thêm `handleSearch` nối các tham số thành từ khóa, tìm trong tên và tác giả đã chuẩn hóa, in các sách khớp theo thứ tự dữ liệu kèm số bản còn; không khớp in một dòng không tìm thấy sách nào khớp từ khóa đã gõ.
- [ ] **Step 3:** Thêm một dòng lệnh `search` vào khối cách dùng trong `src/app.js` và thêm lệnh chạy `search` vào mục Lệnh của `AGENTS.md`.

Run: `node scripts/try.js search mang`
Expected: in ra `S03 | Mạng máy tính nhập môn | Trần Quốc Bảo | còn 2/3`, mã thoát 0

Run: `node scripts/try.js search hung`
Expected: in ra `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã thoát 0

Run: `node scripts/try.js search JAVASCRIPT`
Expected: in ra `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã thoát 0

Run: `node scripts/try.js search web`
Expected: in ra `S07 | Thiết kế giao diện web | Hoàng Mai Phương | còn 0/1`, mã thoát 0

Run: `node scripts/try.js search xyz123`
Expected: in ra `Không tìm thấy sách nào khớp "xyz123"`, mã thoát 0

Run: `node scripts/try.js search`
Expected: in ra `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1

- [ ] **Step cuối:** Dừng tại đây để mình đọc diff, không commit trong task này.
