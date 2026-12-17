// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, formatDate, daysBetween } = require('./dates');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả, không cần dấu',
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

// Mã phiếu mới: số lớn nhất đang có cộng 1, viết đủ 3 chữ số.
function nextLoanCode(loans) {
  const max = loans.reduce((m, loan) => {
    const match = String(loan.code).match(/(\d+)$/);
    return match ? Math.max(m, Number(match[1])) : m;
  }, 0);
  return `PM${String(max + 1).padStart(3, '0')}`;
}

// Lệnh borrow: kiểm lỗi theo thứ tự hợp đồng, gặp lỗi đầu tiên thì dừng, dữ liệu giữ nguyên.
function handleBorrow(params) {
  const [bookInput, readerInput] = params.slice(1);
  if (!bookInput || !readerInput || !String(bookInput).trim() || !String(readerInput).trim()) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }
  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');
  const book = findByCode(books, bookInput);
  if (!book) return { code: 1, errors: [`Không có sách ${String(bookInput).trim()}`] };
  const reader = findByCode(readers, readerInput);
  if (!reader) return { code: 1, errors: [`Không có bạn đọc ${String(readerInput).trim()}`] };

  const todayStr = today();
  const readerLoans = loans.filter((loan) => loan.reader === reader.code && !loan.return_date);
  if (readerLoans.some((loan) => loan.due_date < todayStr)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (readerLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn ${readerLoans.length} cuốn, không mượn thêm được`] };
  }
  if (availableCopies(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const code = nextLoanCode(loans);
  const dueDate = addDays(todayStr, 14);
  loans.push({
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: todayStr,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);
  return { code: 0, lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`] };
}

// Lệnh return: kiểm lỗi theo thứ tự hợp đồng, trả trễ thì thêm số ngày trễ.
function handleReturn(params) {
  const [loanInput] = params.slice(1);
  if (!loanInput || !String(loanInput).trim()) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }
  const loans = readData('loans');
  const loan = findByCode(loans, loanInput);
  if (!loan) return { code: 1, errors: [`Không có phiếu ${String(loanInput).trim()}`] };
  if (loan.return_date) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }
  const todayStr = today();
  loan.return_date = todayStr;
  writeData('loans', loans);
  const lateDays = daysBetween(loan.due_date, todayStr);
  const lateText = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateText}`] };
}

// Lệnh overdue: phiếu chưa trả có hạn trước hôm nay, hạn sớm trước, cùng hạn theo mã phiếu.
function handleOverdue() {
  const loans = readData('loans');
  const todayStr = today();
  const overdueLoans = loans
    .filter((loan) => !loan.return_date && loan.due_date < todayStr)
    .sort((a, b) => {
      if (a.due_date !== b.due_date) return a.due_date < b.due_date ? -1 : 1;
      return a.code < b.code ? -1 : a.code > b.code ? 1 : 0;
    });
  if (!overdueLoans.length) return { code: 0, lines: ['Không có phiếu quá hạn'] };
  return {
    code: 0,
    lines: overdueLoans.map(
      (loan) => `${loan.code} | ${loan.book} | ${loan.reader} | hạn ${formatDate(loan.due_date)} | trễ ${daysBetween(loan.due_date, todayStr)} ngày`,
    ),
  };
}

// Bỏ dấu tiếng Việt để tìm không dấu: đổi đ thành d, viết thường, gộp khoảng trắng.
function normalizeForSearch(value) {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

// Lệnh search: nối các tham số thành từ khóa, tìm trong tên và tác giả, in kèm số bản còn như lệnh books.
function handleSearch(params) {
  const keywordRaw = params.slice(1).join(' ').trim().replace(/\s+/g, ' ');
  if (!keywordRaw) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }
  const keyword = normalizeForSearch(keywordRaw);
  const books = readData('books');
  const loans = readData('loans');
  const matched = books.filter(
    (book) => normalizeForSearch(book.name).includes(keyword) || normalizeForSearch(book.author).includes(keyword),
  );
  if (!matched.length) {
    return { code: 0, lines: [`Không tìm thấy sách nào khớp "${keywordRaw}"`] };
  }
  return { code: 0, lines: matched.map((book) => formatBookLine(book, loans)) };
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
  if (command === 'borrow') return handleBorrow(params);
  if (command === 'return') return handleReturn(params);
  if (command === 'overdue') return handleOverdue();
  if (command === 'search') return handleSearch(params);
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
