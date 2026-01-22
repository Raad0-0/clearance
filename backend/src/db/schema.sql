-- Drop everything in reverse order
DROP INDEX IF EXISTS idx_appointments_student;
DROP INDEX IF EXISTS idx_appointments_dept;
DROP INDEX IF EXISTS idx_appointment_slots_dept;
DROP INDEX IF EXISTS idx_service_requests_student_status;
DROP INDEX IF EXISTS idx_clearance_requests_student;
DROP INDEX IF EXISTS idx_clearance_requests_dept;

DROP TABLE IF EXISTS appointments CASCADE;
DROP TABLE IF EXISTS appointment_slots CASCADE;
DROP TABLE IF EXISTS service_requests CASCADE;
DROP TABLE IF EXISTS clearance_requests CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS departments CASCADE;

-- Departments (staff belong to exactly one)
CREATE TABLE departments (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE
);

-- Users: students (no dept) or staff (one dept) or admin
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student', 'staff', 'admin')),
  department_id INT NULL REFERENCES departments(id),
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Clearance requests: unique per student+dept
CREATE TABLE clearance_requests (
  id SERIAL PRIMARY KEY,
  student_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  department_id INT NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  
  is_submitted BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL CHECK (status IN ('Pending', 'On Hold', 'Cleared')),
  due_amount NUMERIC(10,2) NOT NULL DEFAULT 0,
  comment TEXT NOT NULL DEFAULT '',
  document_url TEXT,
  
  updated_by INT NULL REFERENCES users(id),
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW(),
  
  CONSTRAINT uq_student_department UNIQUE(student_id, department_id)
);

-- Service requests: students request documents from exam controller
CREATE TABLE service_requests (
  id SERIAL PRIMARY KEY,
  student_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  service_type TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Pending', 'Approved', 'Rejected', 'Cancelled')) DEFAULT 'Pending',
  comment TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  expected_date TIMESTAMP,
  approved_at TIMESTAMP,
  approved_by INT NULL REFERENCES users(id)
);

-- Appointment slots (created by staff/admin)
CREATE TABLE appointment_slots (
  id SERIAL PRIMARY KEY,
  department_id INT NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  slot_date DATE NOT NULL,
  slot_time TIME NOT NULL,
  max_capacity INT NOT NULL DEFAULT 5,
  booked_count INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_dept_date_time UNIQUE(department_id, slot_date, slot_time)
);

-- Student appointments
CREATE TABLE appointments (
  id SERIAL PRIMARY KEY,
  student_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  department_id INT NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
  slot_id INT NOT NULL REFERENCES appointment_slots(id) ON DELETE CASCADE,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  purpose TEXT,
  status TEXT NOT NULL CHECK (status IN ('Confirmed', 'Cancelled', 'Completed')) DEFAULT 'Confirmed',
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_student_slot UNIQUE(student_id, slot_id)
);

-- Indexes
CREATE INDEX idx_service_requests_student_status ON service_requests(student_id, status);
CREATE INDEX idx_clearance_requests_student ON clearance_requests(student_id);
CREATE INDEX idx_clearance_requests_dept ON clearance_requests(department_id);
CREATE INDEX idx_appointments_student ON appointments(student_id);
CREATE INDEX idx_appointments_dept ON appointments(department_id);
CREATE INDEX idx_appointment_slots_dept ON appointment_slots(department_id, slot_date);
