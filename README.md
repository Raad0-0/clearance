# UIU Clearance System

A university clearance management system with appointment booking.

## Features

- Student clearance tracking
- Department staff dashboard
- Service requests (transcripts, certificates)
- Appointment slot booking
- Admin panel

## Tech Stack

- **Frontend**: Vanilla JS, HTML, CSS (static pages, no build step, no `package.json`)
- **Backend**: Node.js, Express
- **Database**: PostgreSQL

## Setup

### Prerequisites

- Node.js 18+ installed
- PostgreSQL installed and running

### 1. Clone the repository

```bash
git clone https://github.com/Raad0-0/clearance.git
cd clearance
```

### 2. Backend setup

```bash
cd backend
npm install
```

Create `backend/.env`:

```
DATABASE_URL=postgres://user:password@localhost:5432/clearance_system
PORT=3000
```

### 3. Database setup

Connect to PostgreSQL:

```bash
psql -U postgres
```

Run in `psql` (from the repository root):

```sql
CREATE DATABASE clearance_system;
\c clearance_system
\i backend/src/db/schema.sql
\i backend/src/db/seed.sql
\q
```

The schema and seed files live at `backend/src/db/schema.sql` and `backend/src/db/seed.sql` — not `backend/db/`. There is also an `npm run db:reset` script in `backend/package.json` (it runs `src/db/reset.js`).

### 4. Start the backend

```bash
cd backend
npm run dev
```

The backend runs on http://localhost:3000. Note: `backend/package.json` has no `start` script, so `npm start` will not work — use `npm run dev` (nodemon, `src/server.js`).

### 5. Start the frontend

The frontend is static HTML/JS in `frontend/public/`. Serve that folder with any static server, for example from the `frontend` directory:

```bash
npx live-server public --port=5173
```

Then open `login.html`. There is no `index.html` in `frontend/public/` — the entry pages are `login.html`, `student.html`, `staff.html`, `admin.html`, and `examController.html`.

## Default accounts (seeded by `backend/src/db/seed.sql`)

Students — `student1` / `1234`, `student2` / `1234`

Staff — `library_staff` / `1234`, `accounts_staff` / `1234`, `lab_staff` / `1234`, `hostel_staff` / `1234`, `exam_staff` / `1234`

Admin — `admin` / `1234`

## Project structure

```
clearance/
├── backend/
│   ├── src/
│   │   ├── app.js
│   │   ├── server.js          # Listens on port 3000
│   │   ├── db/
│   │   │   ├── pool.js
│   │   │   ├── reset.js
│   │   │   ├── schema.sql
│   │   │   └── seed.sql
│   │   ├── middleware/
│   │   ├── routes/
│   │   │   ├── admin.routes.js
│   │   │   ├── appointments.js
│   │   │   ├── auth.routes.js
│   │   │   ├── examControllerServices.js
│   │   │   ├── services.js
│   │   │   ├── staff.routes.js
│   │   │   ├── student.routes.js
│   │   │   └── studentServiceRequests.js
│   │   ├── tokenStore.js
│   │   ├── seedMock.js
│   │   └── utils/
│   └── package.json
├── frontend/
│   └── public/
│       ├── admin.html
│       ├── examController.html
│       ├── login.html
│       ├── staff.html
│       ├── student.html
│       ├── css/
│       └── js/
│           ├── api.js
│           ├── auth.js
│           ├── components/
│           └── pages/
└── README.md
```

## API endpoints

Auth — `POST /api/auth/login`, `GET /api/auth/me`

Student — `GET /api/student/clearance-status`, `POST /api/student/clearance-requests`, `GET /api/services/requests`, `POST /api/services/requests`

Staff — `GET /api/staff/clearance-requests`, `PATCH /api/staff/clearance-requests/:id`

Appointments — `GET /api/appointments/available`, `POST /api/appointments/book`, `GET /api/appointments/my-appointments`, `DELETE /api/appointments/:id`

## Contributing

Fork the repository, create a feature branch (`git checkout -b feature/amazing-feature`), commit your changes, push to the branch, and open a pull request.

## License

This project is for educational purposes.
