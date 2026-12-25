# FinanceFlow

## Live Application

Frontend:  
https://finance-flow-five-wine.vercel.app/

Backend API:  
https://finance-flow-7fk1.onrender.com

---

## Project Description

FinanceFlow is a full-stack web-based financial management application designed to help users track income and expenses, manage budgets, and plan future financial goals.

The system provides a simple and interactive interface that allows users to:
- Record and manage financial transactions  
- Track spending and income  
- Create and manage budgets  
- Set financial goals and plans  
- Manage cards and cash balances  
- Receive insights based on financial activity  

The goal of FinanceFlow is to make personal finance organized, clear, and easy to manage.

---

## Setup and Installation

### 1. Clone the repository
```bash
git clone https://github.com/ShahadAlmatrudi/finance-flow.git
```

### 2. Backend
```bash
cd finance-flow/backend
npm install
cp .env.example .env   # then fill in MONGO_URI and JWT_SECRET
npm run create-admin   # optional, needs ADMIN_EMAIL and ADMIN_PASSWORD in .env
npm start
```

### 3. Frontend
```bash
cd finance-flow/frontend
npm install
cp .env.example .env   # points the site at your local backend
npm run dev
```

### 4. Open the application
http://localhost:5173/

---

## Usage Instructions

### 1. Landing Page
- Users start on the landing page  
- Can navigate to Login or Sign Up  

### 2. Authentication
- Create a new account (Sign Up)  
- Log in to access the system  

### 3. Questionnaire & Profile Setup
- Enter financial preferences and personal details  
- Customize user financial behavior  

### 4. Plan Setup
- Create financial goals  
- Define saving targets and deadlines  
- Add budget categories and limits  

### 5. Cards & Cash Management
- Add multiple cards (Visa, Mastercard, Mada)  
- Set a primary card  
- Manage available cash balance  

### 6. Transactions
- Add income or expense transactions  
- Select category and payment method  

The system automatically updates:
- Card balances  
- Cash balance  
- Category spending  

### 7. Dashboard & Analytics
- View financial summary:
  - Total income  
  - Total expenses  
  - Remaining balance  
- Analyze spending behavior  

---

## Example Usage

Example transaction:

- Title: Grocery Shopping  
- Type: Expense  
- Amount: 150 SAR  
- Category: Food  
- Payment Method: Cash  

Result:
- Cash balance decreases  
- Category spending increases  

---

## API Endpoints (Sample)

- POST /api/auth/signup  
- POST /api/auth/login  
- GET /api/users/me  
- PUT /api/users/me  
- POST /api/cards  
- GET /api/cards  
- PUT /api/cash  
- POST /api/transactions/import-pdf  
- GET /api/transactions  
- DELETE /api/transactions/:id  

---

## Demo Account

Email: demo@financeflow.com  
Password: 123456  

---

## Technologies Used

### Frontend
- React.js  
- Vite  
- JavaScript (ES6)  
- HTML & CSS  

### Backend
- Node.js  
- Express.js  
- MongoDB Atlas  
- JWT Authentication  

### Deployment
- Vercel (Frontend)  
- Render (Backend)  

---

## Team Members and Roles

### Guest & Regular User
- Ola Alhodar  
- Shahad Almatrudi  

Responsibilities:
- User authentication (Login / Sign Up)  
- Questionnaire and profile setup  
- Financial planning (goals and budgets)  
- Transactions system  
- Cards & cash management  
- Dashboard and analytics  
- Frontend logic and UI  

---

### Admin User
- Mashael Alghamdi  
- Dhai Alsubaie  

Responsibilities:
- Admin dashboard  
- User management system  
- Admin interface components  
- System monitoring features  

---

## Known Issues

- PDF import is simulated (prototype only)
- Admin pages show sample data and are not connected to the API yet  
- Some UI pages may still rely on localStorage  
- Minor responsiveness issues on smaller screens  

---

## Future Improvements

- Improve backend performance and scalability  
- Enhance API security and validation  
- Add real-time data synchronization  
- Improve mobile responsiveness  
- Add advanced analytics and charts  

---

## Wireframes

User & Guest:  
https://balsamiq.cloud/swxk4nn/p97z6se  

Admin Panel:  
https://balsamiq.cloud/swxk4nn/pmlzhte  

---

## Notes
<<<<<<< HEAD
- All data is currently stored using localStorage  
- This project focuses on frontend functionality and user experience

## Admin Module

The admin module provides backend APIs for managing and monitoring the FinanceFlow system.

### Features
- Admin login authentication
- View all users
- View all transactions
- View budget categories
- Generate basic admin reports

### Admin API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | /api/admin/login | Admin login |
| GET | /api/admin/users | View all users |
| GET | /api/admin/transactions | View all transactions |
| GET | /api/admin/categories | View all categories |
| GET | /api/admin/reports | View report summary |

### Environment Variables

Create a `.env` file inside the backend folder:

```env
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
## Testing Screenshots

### Admin Login
![Login](backend/screenshots/admin-login.png)

### Users
![Users](backend/screenshots/admin-users.png)

### Transactions
![Transactions](backend/screenshots/admin-transactions.png)

### Categories
![Categories](backend/screenshots/admin-categories.png)

### Reports
![Reports](backend/screenshots/admin-reports.png)
=======

- Data is stored using MongoDB Atlas via a deployed backend API  
- Environment variables (.env) are used for sensitive data and are not included in the repositor
>>>>>>> ola-student2-backend
