# UIU Clearance System

A university clearance management system with appointment booking.

## Features
- Student clearance tracking
- Department staff dashboard
- Service requests (transcripts, certificates)
- Appointment slot booking
- Admin panel

## Tech Stack
- **Frontend**: Vanilla JS, HTML, CSS
- **Backend**: Node.js, Express
- **Database**: PostgreSQL

---

## Setup Instructions

### Prerequisites
- Node.js 18+ installed
- PostgreSQL installed and running

### 1. Clone Repository
```bash
git clone https://github.com/YOUR_USERNAME/clearance-system.git
cd clearance-system
2. Backend Setup
bash
cd backend
npm install
Create backend/.env:

text
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/clearance_system
PORT=3000
3. Database Setup
Connect to PostgreSQL:

bash
psql -U postgres
Run in psql:

sql
CREATE DATABASE clearance_system;
\c clearance_system
\i db/schema.sql
\i db/seed.sql
\q
Or use pgAdmin and run:

backend/db/schema.sql

backend/db/seed.sql

4. Start Backend
bash
cd backend
npm start
Backend runs on http://localhost:3000

5. Start Frontend
bash
cd frontend
# If you have live-server:
npx live-server public --port=5173

# Or use VS Code Live Server extension
# Right-click on frontend/public/index.html → "Open with Live Server"
Frontend runs on http://localhost:5500

Default Accounts
Students
Username: student1 / Password: 1234

Username: student2 / Password: 1234

Staff
Library: library_staff / 1234

Accounts: accounts_staff / 1234

Lab: lab_staff / 1234

Hostel: hostel_staff / 1234

Exam: exam_staff / 1234

Admin
Username: admin / Password: 1234

Project Structure
text
clearance-system/
├── backend/
│   ├── src/
│   │   ├── db/
│   │   │   └── pool.js
│   │   ├── middleware/
│   │   │   └── requireAuth.js
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── student.routes.js
│   │   │   ├── staff.routes.js
│   │   │   ├── services.js
│   │   │   └── appointments.js
│   │   ├── tokenStore.js
│   │   └── app.js
│   ├── db/
│   │   ├── schema.sql
│   │   └── seed.sql
│   └── package.json
├── frontend/
│   └── public/
│       ├── css/
│       │   └── main.css
│       ├── js/
│       │   ├── pages/
│       │   │   ├── student/
│       │   │   │   ├── booking.js
│       │   │   │   ├── clearance.js
│       │   │   │   ├── dashboard.js
│       │   │   │   ├── services.js
│       │   │   │   └── index.js
│       │   │   ├── staff.js
│       │   │   └── admin.js
│       │   ├── components/
│       │   │   ├── navbar.js
│       │   │   └── sidebar.js
│       │   └── auth.js
│       ├── index.html
│       ├── login.html
│       ├── student.html
│       ├── staff.html
│       └── admin.html
└── README.md
API Endpoints
Auth
POST /api/auth/login - Login

GET /api/auth/me - Get current user

Student
GET /api/student/clearance-status - Get clearance status

POST /api/student/clearance-requests - Submit clearance

GET /api/services/requests - Get service requests

POST /api/services/requests - Create service request

Staff
GET /api/staff/clearance-requests - Get pending clearances

PATCH /api/staff/clearance-requests/:id - Update clearance

Appointments
GET /api/appointments/available - Get available slots

POST /api/appointments/book - Book appointment

GET /api/appointments/my-appointments - Get my appointments

DELETE /api/appointments/:id - Cancel appointment

Contributing
Fork the repository

Create a feature branch (git checkout -b feature/amazing-feature)

Commit your changes (git commit -m 'Add amazing feature')

Push to the branch (git push origin feature/amazing-feature)

Open a Pull Request

Team
Your Name

Teammate 1

Teammate 2

License
This project is for educational purposes.

text

***

## **Step 2: Upload to GitHub**

### **A. Initialize Git**

```bash
cd Clearance
git init
git add .
git commit -m "Initial commit - UIU Clearance System"