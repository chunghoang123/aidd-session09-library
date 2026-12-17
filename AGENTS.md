# Quy ước cho repo Thư viện sách

## Lệnh
- Kiểm hợp đồng: `npm test`
- Chạy app trên bản sao dữ liệu: `node scripts/try.js books`
- Mượn thử một cuốn: `node scripts/try.js borrow S03 BD05`
- Trả thử một phiếu: `node scripts/try.js return PM004`
- Xem phiếu quá hạn: `node scripts/try.js overdue`
- Tìm sách theo tên hoặc tác giả: `node scripts/try.js search mang`
- Chạy trực tiếp: `node src/app.js books`

## Cấu trúc thư mục
- `src/app.js`: điểm vào dòng lệnh, chứa hàm `run` và khối cách dùng
- `src/store.js`: đọc ghi dữ liệu qua `readData` và `writeData`
- `src/dates.js`: ngày hôm nay qua `today`, cộng ngày và in ngày
- `data/`: dữ liệu thật gồm `data/books.json`, `data/readers.json`, `data/loans.json`
- `scripts/try.js`: chạy app trên bản sao của `data/` với ngày cố định
- `docs/contract.md`: hợp đồng lệnh, kết quả in ra và mã thoát
- `test/contract.test.js`: bộ test hợp đồng, chạy bằng `npm test`

## Quy ước code
- Chỉ đọc ghi dữ liệu qua `readData` và `writeData` trong `src/store.js`, không tự mở tệp JSON
- Ngày hôm nay lấy bằng `today()` trong `src/dates.js`, hạn trả là ngày mượn cộng 14 ngày
- Ngày lưu dạng `YYYY-MM-DD`, in cho người đọc bằng `formatDate`
- Mã sách, mã bạn đọc, mã phiếu so không phân biệt hoa thường, bỏ khoảng trắng hai đầu
- Câu in ra dùng mã viết hoa như trong dữ liệu, câu lỗi in lại chữ người dùng đã bỏ khoảng trắng hai đầu
- Thành công trả các dòng trong `lines` và mã thoát 0, lỗi người dùng trả một dòng trong `errors` và mã thoát 1
- Không gõ lệnh hoặc lệnh lạ thì in khối cách dùng bằng `errors` và mã thoát 1
- Số bản còn là `copies` trừ số phiếu chưa trả, một bạn đọc giữ tối đa 3 cuốn chưa trả

## Không được làm
- Không sửa tay dữ liệu trong `data/`, thử lệnh ghi dữ liệu chỉ qua `scripts/try.js`
- Không sửa `test/contract.test.js` và `docs/contract.md`
- Không cài gói npm, chỉ dùng thư viện có sẵn của Node
- Không tự commit, người làm tự đọc diff và tự commit từng task
- Không đổi kết quả in ra, câu lỗi và mã thoát đã ghi trong `docs/contract.md`
