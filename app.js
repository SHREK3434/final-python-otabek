// Paste your values from Supabase. Use ONLY the anon (public) key.
const SUPABASE_URL = "https://mghodgqgcitdnrxldtmn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_8zzlMr_H_k1-Vb6HGtMp0Q_ZQlWd6wy";

let db, books = [], members = [], loans = [];
const $ = id => document.getElementById(id);

function today() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function show(message, type = "") {
  $("status").textContent = message;
  $("status").className = type;
}

async function load() {
  const results = await Promise.all([
    db.from("books").select("*").order("title"),
    db.from("members").select("*").order("name"),
    db.from("loans").select("*").order("due_on"),
  ]);
  for (const r of results) if (r.error) throw r.error;
  [books, members, loans] = results.map(r => r.data);
  render();
}

function row(text, button, red = false) {
  const li = document.createElement("li");
  const span = document.createElement("span");
  span.textContent = text;
  li.append(span);
  if (red) li.className = "overdue";
  if (button) {
    const b = document.createElement("button");
    b.textContent = button.label;
    b.onclick = button.action;
    li.append(b);
  }
  return li;
}

function fill(id, rows, emptyText) {
  if (!rows.length) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = emptyText;
    rows = [li];
  }
  $(id).replaceChildren(...rows);
}

function options(id, items, label) {
  const select = $(id), old = select.value;
  select.replaceChildren(new Option("Choose...", ""),
    ...items.map(x => new Option(label(x), x.id)));
  if (items.some(x => String(x.id) === old)) select.value = old;
}

function renderBooks() {
  fill("books", searchBooks(books, $("search").value).map(b =>
    row(`${b.title} by ${b.author} (${freeCopies(b, loans)} of ${b.copies} free)`)),
    "No books found.");
}

function render() {
  const now = today();
  renderBooks();
  options("loan-book", books, b => `${b.title} (${freeCopies(b, loans)} free)`);
  options("loan-member", members, m => m.name);

  fill("loans", loans.filter(l => !l.returned_on).map(l => {
    const book = books.find(b => b.id === l.book_id);
    const member = members.find(m => m.id === l.member_id);
    const late = isOverdue(l, now);
    let text = `${book?.title} - ${member?.name}, due ${l.due_on}`;
    if (late) text += ` | OVERDUE ${daysLate(l, now)} days, fine ${loanFine(l, now)}`;
    return row(text, { label: "Return", action: () => returnLoan(l) }, late);
  }), "No active loans.");

  fill("members", members.map(m => {
    const fines = memberFines(m.id, loans, now);
    const payable = loans.filter(l => l.member_id === m.id && l.returned_on && loanFine(l, now) > 0);
    return row(`${m.name} | fines: ${fines}${fines > BLOCK_OVER ? " | BLOCKED" : ""}`,
      payable.length ? { label: "Pay fines", action: () => payFines(payable) } : null,
      fines > BLOCK_OVER);
  }), "No members yet.");
}

async function run(work, success) {
  const buttons = document.querySelectorAll("button");
  buttons.forEach(b => b.disabled = true);
  show("Loading...");
  try {
    await work();
    await load();
    show(success, "success");
  } catch (e) {
    show("Error: " + e.message, "error");
  } finally {
    document.querySelectorAll("button").forEach(b => b.disabled = false);
  }
}

async function check(query) {
  const { error } = await query;
  if (error) throw error;
}

function returnLoan(loan) {
  run(() => check(db.from("loans").update({ returned_on: today() }).eq("id", loan.id)),
    "Book returned.");
}

function payFines(list) {
  run(async () => {
    for (const l of list)
      await check(db.from("loans")
        .update({ paid: daysLate(l, today()) * FINE_PER_DAY }).eq("id", l.id));
  }, "Fines paid.");
}

$("search").oninput = renderBooks;

$("loan-form").onsubmit = e => {
  e.preventDefault();
  run(async () => {
    await load(); // check the rules against fresh data
    const member = members.find(m => m.id === Number($("loan-member").value));
    const book = books.find(b => b.id === Number($("loan-book").value));
    const result = canBorrow(member, book, loans, today());
    if (!result.ok) throw new Error(result.reason);
    await check(db.from("loans").insert({
      book_id: book.id, member_id: member.id,
      borrowed_on: today(), due_on: dueDate(today()),
    }));
  }, "Book borrowed.");
};

$("book-form").onsubmit = e => {
  e.preventDefault();
  run(async () => {
    const title = $("book-title").value.trim(), author = $("book-author").value.trim();
    if (!title || !author) throw new Error("Title and author cannot be empty.");
    await check(db.from("books").insert({ title, author, copies: Number($("book-copies").value) }));
    e.target.reset();
  }, "Book added.");
};

$("member-form").onsubmit = e => {
  e.preventDefault();
  run(async () => {
    const name = $("member-name").value.trim();
    if (!name) throw new Error("Name cannot be empty.");
    await check(db.from("members").insert({ name }));
    e.target.reset();
  }, "Member added.");
};

if (SUPABASE_URL.startsWith("PASTE")) {
  show("Database not connected yet: paste your Supabase URL and anon key into app.js.", "error");
} else if (!window.supabase) {
  show("Error: could not load the Supabase library. Check your internet.", "error");
} else {
  db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  run(load, "");
}
