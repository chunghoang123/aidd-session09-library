// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData } = require('./store');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
];

// Chuẩn hóa mã người dùng gõ: bỏ khoảng trắng hai đầu, viết hoa.
function normalizeCode(value) {
  return String(value ?? '').trim().toUpperCase();
}

// Tìm phần tử theo mã, không phân biệt hoa thường.
function findByCode(list, value) {
  const code = normalizeCode(value);
  return list.find((item) => normalizeCode(item.code) === code);
}

// Số bản còn của một sách: tổng số bản trừ số phiếu chưa trả của sách đó.
function availableCopies(book, loans) {
  return book.copies - loans.filter((loan) => loan.book === book.code && !loan.return_date).length;
}

// Một dòng sách theo khuôn hợp đồng, kèm số bản còn.
function formatBookLine(book, loans) {
  return `${book.code} | ${book.name} | ${book.author} | còn ${availableCopies(book, loans)}/${book.copies}`;
}

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
function run(params) {
  const [command] = params;
  if (command === 'books') {
    const books = readData('books');
    const loans = readData('loans');
    return { code: 0, lines: books.map((book) => formatBookLine(book, loans)) };
  }
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
