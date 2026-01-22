const departments = [
  { id: 1, name: "Library" },
  { id: 2, name: "Accounts / Fees" },
  { id: 3, name: "Lab" },
  { id: 4, name: "Hostel" },
  { id: 5, name: "Exam / Controller" }
];

const users = [
  { id: 101, username: "student1", password: "1234", role: "student", departmentId: null },
  { id: 102, username: "student2", password: "1234", role: "student", departmentId: null },

  { id: 201, username: "library_staff", password: "1234", role: "staff", departmentId: 1 },
  { id: 202, username: "accounts_staff", password: "1234", role: "staff", departmentId: 2 },
  { id: 203, username: "lab_staff", password: "1234", role: "staff", departmentId: 3 }
];

const clearanceRequests = [
  { studentId: 101, departmentId: 1, status: "Pending", dueAmount: 0, comment: "" },
  { studentId: 101, departmentId: 2, status: "On Hold", dueAmount: 1200, comment: "Pay semester dues" },
  { studentId: 101, departmentId: 3, status: "Cleared", dueAmount: 0, comment: "Returned all equipment" },
  { studentId: 101, departmentId: 4, status: "Pending", dueAmount: 0, comment: "" },
  { studentId: 101, departmentId: 5, status: "Pending", dueAmount: 0, comment: "" }
];

module.exports = { departments, users, clearanceRequests };
