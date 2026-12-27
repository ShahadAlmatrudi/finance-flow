# FinanceFlow

A web app that shows where your money goes: budgets, transactions and saving goals in one place.

**Live site:** https://finance-flow-dusky-eta.vercel.app

The free server sleeps when nobody visits, so the first login can take about a minute.

## Features

- Add income and expenses by hand, or import a bank statement as CSV (Arabic and English headers)
- Monthly category limits that fill up from your transactions
- Card and cash balances that follow your transactions
- Saving goals with progress
- Budget alerts, goal reminders and monthly analytics
- Admin area: users, usage reports and site settings

## Built with

React, Vite, Node.js, Express, MongoDB and JWT authentication.

## Run it on your computer

You need Node.js 22 and a MongoDB database, for example a free MongoDB Atlas cluster.

```bash
git clone https://github.com/ShahadAlmatrudi/finance-flow.git
```

Backend:

```bash
cd finance-flow/backend
npm install
cp .env.example .env   # then fill in the values
npm run create-admin   # optional, uses ADMIN_EMAIL and ADMIN_PASSWORD from .env
npm start
```

Frontend, in a second terminal:

```bash
cd finance-flow/frontend
npm install
cp .env.example .env
npm run dev
```

Then open http://localhost:5173

`npm test` in `frontend` checks the CSV reader. `npm test` in `backend` needs a throwaway local MongoDB, never a real one:

```bash
docker run -d --rm -p 127.0.0.1:27018:27017 mongo:8
```
The endpoints are listed in [backend/API_DOCUMENTATION.md](backend/API_DOCUMENTATION.md).

## Upgrading an older database

Earlier versions saved full card numbers. Run `npm run mask-cards` in `backend` once to keep only the last 4 digits. This cannot be undone.

## Team

- User area: Ola Alhodar and Shahad Almatrudi
- Admin area: Mashael Alghamdi and Dhai Alsubaie

## Prototype

- Admin panel: https://balsamiq.cloud/swxk4nn/pmlzhte
- User area: https://balsamiq.cloud/swxk4nn/p97z6se
