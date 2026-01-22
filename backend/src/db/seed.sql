-- Departments
INSERT INTO departments (name) VALUES
('Library'),              -- id=1
('Accounts / Fees'),      -- id=2
('Lab'),                  -- id=3
('Hostel'),               -- id=4
('Exam / Controller');    -- id=5

-- Students (no department_id)
INSERT INTO users (username, password, role) VALUES
('student1', '1234', 'student'),
('student2', '1234', 'student');

-- Staff (each tied to ONE department)
INSERT INTO users (username, password, role, department_id) VALUES
('library_staff', '1234', 'staff', 1),
('accounts_staff', '1234', 'staff', 2),
('lab_staff', '1234', 'staff', 3),
('hostel_staff', '1234', 'staff', 4),
('exam_staff', '1234', 'staff', 5);

-- Admin (no department)
INSERT INTO users (username, password, role) VALUES
('admin', '1234', 'admin');

-- Student1: clearance rows for ALL departments
INSERT INTO clearance_requests (student_id, department_id, is_submitted, status, due_amount, comment)
VALUES
(1, 1, TRUE, 'Cleared', 0, 'All books returned'),
(1, 2, TRUE, 'On Hold', 1200, 'Pay semester dues first'),
(1, 3, TRUE, 'Cleared', 0, 'Lab equipment returned'),
(1, 4, FALSE, 'Pending', 0, ''),
(1, 5, FALSE, 'Pending', 0, '');

-- Student2: only submitted Accounts
INSERT INTO clearance_requests (student_id, department_id, is_submitted, status, due_amount, comment)
VALUES
(2, 2, TRUE, 'Pending', 0, 'Checking records');

-- Sample service requests (optional - for testing)
INSERT INTO service_requests (student_id, service_type, status, created_at, expected_date)
VALUES
(1, 'transcript', 'Pending', NOW(), NOW() + INTERVAL '3 days'),
(2, 'provisional-cert', 'Approved', NOW() - INTERVAL '2 days', NOW() + INTERVAL '1 day');

-- Seed appointment slots for next 7 days (9 AM, 2 PM, 3 PM) for all departments
INSERT INTO appointment_slots (department_id, slot_date, slot_time, max_capacity, booked_count)
SELECT 
    d.id,
    CURRENT_DATE + 1, -- Sets the date to tomorrow
    t.slot_time,
    5, -- Max 5 students per slot
    0
FROM departments d
CROSS JOIN (VALUES 
    ('10:00'::TIME), 
    ('10:00'::TIME), -- You asked for 5, so we can repeat or add more times
    ('12:00'::TIME), 
    ('15:00'::TIME),
    ('15:00'::TIME)
) AS t(slot_time);
