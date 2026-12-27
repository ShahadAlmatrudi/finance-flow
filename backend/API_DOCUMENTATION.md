# FinanceFlow API

Base URL when running locally: `http://localhost:3000/api`

Except for signup and the two logins, every request needs `Authorization: Bearer <token>`. The server takes the user from the token, so `userId` is never sent. Errors are returned as `{ "message": "..." }`.

## Account

| Method | Endpoint | Body |
|---|---|---|
| POST | /auth/signup | fullname, email, password |
| POST | /auth/login | email, password |
| GET | /users/me | |
| PUT | /users/me | fullname, email |
| PUT | /users/profile | age, country, occupation, salaryRange, ... |
| PUT | /users/settings | budgetAlerts, goalReminders |
| PUT | /users/password | currentPassword, newPassword. Returns a new token and logs out other devices |
| POST, GET | /questionnaire | goal, tracking, difficulty, help, categories |

## Money

| Method | Endpoint | Body |
|---|---|---|
| GET, POST | /cards | cardName, cardNumber (last 4 digits), balance, primary |
| PUT, DELETE | /cards/:id | cardName, balance, primary |
| GET, PUT | /cash | balance |
| GET, POST | /transactions | type, amount, description, category, date (YYYY-MM-DD), source (card or cash), cardId |
| POST | /transactions/import | source, cardId, updateBalance, rows (up to 500). Rows already saved are skipped |
| DELETE | /transactions/:id | |
| GET | /budget | Spent amounts come from this month's transactions |
| POST | /budget/categories | name, limit |
| PUT, DELETE | /budget/categories/:id | limit |
| GET, POST | /plans | goal fields and categories |
| PUT, DELETE | /plans/:id | |
| POST | /plans/:id/savings | amount, negative to take money out |
| GET | /dashboard/summary | |
| GET | /analytics/summary | |
| GET | /notifications | |
| PUT | /notifications/read | ids, read |

## Admin

These need an admin token from `/admin/login`.

| Method | Endpoint | Body |
|---|---|---|
| POST | /admin/login | email, password |
| GET | /admin/overview | |
| GET | /admin/users | |
| PUT | /admin/users/:id/status | status (active or suspended) |
| DELETE | /admin/users/:id | Deletes the user and all their data |
| GET | /admin/transactions | The newest 500 |
| GET | /admin/categories | |
| GET | /admin/reports | Last 12 months |
| GET, PUT | /admin/settings | allowSignups |
| PUT | /admin/password | currentPassword, newPassword. Returns a new token and ends other admin sessions |
