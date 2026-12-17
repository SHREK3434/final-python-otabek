// All library rules. No page code and no database code here.
const LOAN_DAYS = 14;
const MAX_LOANS = 3;
const FINE_PER_DAY = 10;
const BLOCK_OVER = 50;

// Dates are strings like "2026-12-17"
function addDays(date, days) {
  const d = new Date(date + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function dueDate(borrowedOn) {
  return addDays(borrowedOn, LOAN_DAYS);
}

function daysLate(loan, today) {
  const end = loan.returned_on || today;
  return Math.max(0, Math.round((new Date(end) - new Date(loan.due_on)) / 86400000));
}

function isOverdue(loan, today) {
  return !loan.returned_on && daysLate(loan, today) > 0;
}

function loanFine(loan, today) {
  return Math.max(0, daysLate(loan, today) * FINE_PER_DAY - (loan.paid || 0));
}

function memberFines(memberId, loans, today) {
  return loans
    .filter(l => l.member_id === memberId)
    .reduce((sum, l) => sum + loanFine(l, today), 0);
}

function freeCopies(book, loans) {
  return book.copies - loans.filter(l => l.book_id === book.id && !l.returned_on).length;
}

function canBorrow(member, book, loans, today) {
  if (!member) return { ok: false, reason: "Choose a member." };
  if (!book) return { ok: false, reason: "Choose a book." };
  const fines = memberFines(member.id, loans, today);
  if (fines > BLOCK_OVER)
    return { ok: false, reason: `${member.name} is blocked: fines ${fines} (limit ${BLOCK_OVER}).` };
  const active = loans.filter(l => l.member_id === member.id && !l.returned_on).length;
  if (active >= MAX_LOANS)
    return { ok: false, reason: `${member.name} already has ${MAX_LOANS} loans.` };
  if (freeCopies(book, loans) <= 0)
    return { ok: false, reason: `No free copy of "${book.title}".` };
  return { ok: true, reason: "" };
}

function searchBooks(books, query) {
  const q = query.trim().toLowerCase();
  return books.filter(b =>
    b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
}
