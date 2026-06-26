# Loan Management System (LMS)

A full-stack Loan Management System built with the MERN stack (MongoDB, Express, React/Next.js, Node.js) and TypeScript.

## Features

### Borrower Portal
- User registration & login
- Multi-step loan application:
  - Personal details with BRE eligibility check
  - Salary slip upload (PDF/JPG/PNG, max 5MB)
  - Loan configuration with live interest calculation
- View application history and status

### Operations Dashboard
- **Sales Module** — View registered leads and applicants
- **Sanction Module** — Approve or reject loan applications
- **Disbursement Module** — Disburse sanctioned loans
- **Collection Module** — Track active loans, record payments, view closed loans

### Business Rules Engine (BRE)
- Age validation (21-60 years)
- Employment mode check (salaried only)
- Minimum salary requirement (₹25,000/month)
- PAN format validation

### Loan Parameters
- Amount: ₹50,000 — ₹5,00,000
- Tenure: 30 — 365 days
- Interest Rate: 12% per annum (simple interest)

## Tech Stack

| Layer     | Technology                         |
|-----------|------------------------------------|
| Frontend  | Next.js 14, React 18, TypeScript, Tailwind CSS |
| Backend   | Node.js, Express, TypeScript       |
| Database  | MongoDB with Mongoose              |
| Auth      | JWT + bcrypt                       |
| File Upload | Multer                           |

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone the repository
```bash
git clone <repo-url>
cd LMS
```

### 2. Backend Setup
```bash
cd backend
cp .env.example .env  # Edit with your MongoDB URI and JWT secret
npm install
npm run seed          # Creates initial test users
npm run dev           # Starts backend on port 5000
```

### 3. Frontend Setup
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev           # Starts frontend on port 3000
```

### 4. Access the App
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## Seed Users (for testing)

| Role          | Email                    | Password   |
|---------------|--------------------------|------------|
| Admin         | admin@lms.com            | admin123   |
| Sales         | sales@lms.com            | sales123   |
| Sanction      | sanction@lms.com         | sanction123|
| Disbursement  | disbursement@lms.com     | disburse123|
| Collection    | collection@lms.com       | collect123 |
| Borrower      | borrower@lms.com         | borrower123|

## Project Structure

```
LMS/
├── backend/
│   ├── src/
│   │   ├── config/       # DB and Multer config
│   │   ├── controllers/  # Route handlers
│   │   ├── middleware/   # Auth & RBAC
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # Express routers
│   │   ├── utils/        # BRE, loan calculator
│   │   ├── seed.ts       # Database seeder
│   │   └── server.ts     # App entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── app/          # Next.js App Router pages
│   │   ├── components/   # Shared components
│   │   ├── context/      # Auth context
│   │   └── lib/          # API utilities
│   └── package.json
└── README.md
```

## API Endpoints

### Auth
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get current user

### Applications
- `POST /api/applications/check-eligibility` — BRE check
- `POST /api/applications/calculate` — Loan calculation
- `POST /api/applications/apply` — Submit application (multipart)
- `GET /api/applications/my-applications` — List user's applications

### Dashboard
- `GET /api/dashboard/sales` — Sales leads
- `GET /api/dashboard/sanction` — Sanction queue
- `PATCH /api/dashboard/sanction/:id` — Approve/reject
- `GET /api/dashboard/disbursement` — Disbursement queue
- `PATCH /api/dashboard/disbursement/:id` — Disburse
- `GET /api/dashboard/collection` — Collection data
- `POST /api/dashboard/collection/:id/payment` — Record payment

## Future Enchancements
- Adding Bank details (Can integrate with Stripe/Razorpay)
- Borrower Upload the UPI ScreenShot or Inbuilt payment system
- Adding Email/SMS notifications
- Adding Chat/Support system


