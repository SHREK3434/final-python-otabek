create table books (
  id bigint generated always as identity primary key,
  title text not null,
  author text not null,
  copies int not null check (copies > 0)
);

create table members (
  id bigint generated always as identity primary key,
  name text not null
);

create table loans (
  id bigint generated always as identity primary key,
  book_id bigint not null references books(id),
  member_id bigint not null references members(id),
  borrowed_on date not null,
  due_on date not null,
  returned_on date,
  paid int not null default 0 check (paid >= 0)
);

alter table books enable row level security;
alter table members enable row level security;
alter table loans enable row level security;

grant select, insert on books, members, loans to anon;
grant update on loans to anon;

create policy "read books" on books for select to anon using (true);
create policy "add books" on books for insert to anon with check (true);
create policy "read members" on members for select to anon using (true);
create policy "add members" on members for insert to anon with check (true);
create policy "read loans" on loans for select to anon using (true);
create policy "add loans" on loans for insert to anon with check (true);
create policy "update loans" on loans for update to anon using (true) with check (true);

-- Sample data: programming books
insert into books (title, author, copies) values
  ('Clean Code', 'Robert C. Martin', 3),
  ('Eloquent JavaScript', 'Marijn Haverbeke', 2),
  ('Python Crash Course', 'Eric Matthes', 2),
  ('The Pragmatic Programmer', 'Andrew Hunt and David Thomas', 1),
  ('Grokking Algorithms', 'Aditya Bhargava', 2);

insert into members (name) values ('Aizada'), ('Bekzat'), ('Daniyar');

-- One normal loan, one slightly overdue (fine 30), one badly overdue (fine 80, blocked)
insert into loans (book_id, member_id, borrowed_on, due_on) values
  (1, 1, current_date - 2, current_date + 12),
  (2, 2, current_date - 17, current_date - 3),
  (3, 3, current_date - 22, current_date - 8);
