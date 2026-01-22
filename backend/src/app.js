const express = require("express");
const cors = require("cors");
// const helmet = require("helmet");
const path = require("path");

const authRoutes = require("./routes/auth.routes");
const studentRoutes = require("./routes/student.routes");
const staffRoutes = require("./routes/staff.routes");
const adminRoutes = require("./routes/admin.routes");
const servicesRoutes = require("./routes/services");
const studentServiceRequestsRoutes = require("./routes/studentServiceRequests");
const examControllerServicesRoutes = require("./routes/examControllerServices");
const appointmentRoutes = require("./routes/appointments");
const app = express();

app.use(cors({
  origin: ["http://127.0.0.1:5500", "http://localhost:5500"],
  credentials: true
}));

app.use(express.json());

// app.use(helmet({
//   contentSecurityPolicy: false
// }));

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/student", studentServiceRequestsRoutes);  // Student service actions
app.use("/api/staff", staffRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/services", servicesRoutes);  // List services (public)
app.use("/api/exam-controller", examControllerServicesRoutes);  // Exam controller actions
app.use('/api/appointments', appointmentRoutes);
module.exports = { app };
