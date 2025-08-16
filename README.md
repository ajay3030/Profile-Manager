# Profile Manager Pro

🔐 A secure, full-stack profile management application with **real-time audit trail functionality**, built using **Express.js** and **Next.js**. This app enables users to create, view, and update their profiles while maintaining complete transparency through automatic change logging and analytics.

🎯 Ideal for environments requiring accountability, traceability, and data integrity — such as HR systems, admin panels, or compliance-sensitive applications.

---

## 🎯 Features

✅ **User Profile Management**
- Create, view, and edit user profiles  
- Real-time form validation (email format, required fields)  

✅ **Audit Trail with Field-Level Diffs**
- Automatically logs every change (field, old value, new value, timestamp)  
- Chronological timeline view of all modifications  
- Immutable and traceable history  

✅ **Analytics Dashboard**
- Displays real-time summary stats:
  - Total users
  - Users updated in the last 24 hours
  - Most active user (by number of edits)
- Powered by a Next.js API route that aggregates data from Express

✅ **Dual Backend Architecture**
- **Express.js**: Core API server handling CRUD and audit logging
- **Next.js API Routes**: Analytics layer (`/api/users/summary`) fetching data from Express

✅ **Frontend Dashboard**
- Responsive UI built with React + Next.js
- Navigate between users, edit profiles, and view audit history
- Clean, intuitive interface with loading and error states

✅ **Input Validation & Security**
- Client-side and server-side validation
- Sanitizes input and prevents invalid submissions
- Structured error handling and feedback

---

## 🛠️ Tech Stack

| Layer | Technology |
|------|------------|
| **Backend (API)** | Node.js, Express.js |
| **Frontend + SSR** | Next.js, React |
| **State Management** | React Hooks (`useState`, `useEffect`) |
| **Styling** | Inline CSS (for demo clarity) |
| **Data Storage** | In-memory (JavaScript objects) — *no database required* |
| **API Communication** | Fetch API (Next.js → Express) |

> 🔒 Note: This is a **demo/prototype** using in-memory storage. For production, you can integrate a database (MongoDB, PostgreSQL, etc.).

## ▶️ How to Run Locally

### 1. Clone the repository
```bash
git clone https://github.com/your-username/profile-manager-pro.git
cd profile-manager-pro

### 2. Install Dependencies

# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install

### Terminal 1: Start Express backend

cd backend
node server.js
# Express runs on http://localhost:5000

### Start Next.js frontend

cd frontend
npm run dev
# Next.js runs on http://localhost:3000

Open the app
👉 Visit: http://localhost:3000

