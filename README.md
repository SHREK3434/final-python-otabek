# Library Tracker

Final exam project by Otabek Isakov.

**Live app:** PASTE_LIVE_LINK

## My card
- Project: 3. Library Tracker
- Theme: Minimal Light (white, blue)
- Data: Programming books
- Rule: Fine 10 per day, a member with fines over 50 is blocked

## Features
- Add books and members
- Search books by title or author
- Borrow and return, due date after 14 days
- Max 3 loans per member, no loan without a free copy
- Overdue loans in red, fines calculated automatically
- Fines can be paid after the book is returned

## Run
Run `schema.sql` in the Supabase SQL Editor, then put the Project URL and anon key into `app.js`.
Open `tests.html` to run the 5 self-tests.

## Concept map
| Idea | Where in code |
|---|---|
| Functions for business rules | `logic.js`: `canBorrow`, `loanFine` |
| Array `filter` and `reduce` | `logic.js`: `memberFines` |
| Dates | `logic.js`: `addDays`, `daysLate` |
| async/await | `app.js`: `load`, `run` |
| Parallel requests (`Promise.all`) | `app.js`: `load` |
| Error handling (`try/catch`) | `app.js`: `run` |
| DOM manipulation | `app.js`: `render`, `row` |
| Events | `app.js`: `onsubmit`, `oninput` |
| Database and RLS | `schema.sql` |

## AI log
AI used: Claude
1. Prompt: (paste your real prompt)
2. Prompt: (paste your real prompt)
3. Prompt: (paste your real prompt)

AI mistake: (write one thing the AI got wrong and how you fixed it)
