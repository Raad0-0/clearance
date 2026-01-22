const { Router } = require("express");
const { pool } = require("../db/pool");
const { requireRole } = require("../middleware/requireAuth");

const router = Router();

// Departments dropdown
router.get("/departments", requireRole("admin"), async (req, res) => {
  const { rows } = await pool.query("SELECT id, name FROM departments ORDER BY name");
  res.json({ items: rows });
});

// Users table
router.get("/users", requireRole("admin"), async (req, res) => {
  const q = `
    SELECT u.id, u.username, u.role, u.department_id, u.created_at,
           d.name AS department_name
    FROM users u LEFT JOIN departments d ON d.id = u.department_id
    ORDER BY u.role, u.username
  `;
  const { rows } = await pool.query(q);
  res.json({ items: rows });
});

router.post("/users", requireRole("admin"), async (req, res) => {
  const { username, password, role, departmentId } = req.body;
  const q = `
    INSERT INTO users (username, password, role, department_id)
    VALUES ($1, $2, $3, $4) RETURNING id, username, role, department_id
  `;
  const { rows } = await pool.query(q, [username, password, role, departmentId || null]);
  res.json({ message: "User created", user: rows[0] });
});

router.delete("/users/:userId", requireRole("admin"), async (req, res) => {
  const userId = Number(req.params.userId);
  const currentUserId = req.user.id;
  
  if (userId === currentUserId) {
    return res.status(403).json({ message: "Cannot delete self" });
  }
  
  const { rowCount } = await pool.query(
    "DELETE FROM users WHERE id = $1 AND role != 'admin'", 
    [userId]
  );
  
  if (rowCount === 0) {
    return res.status(404).json({ message: "User not found or protected" });
  }
  
  res.json({ message: "User deleted" });
});

// Analytics summary
router.get("/analytics", requireRole("admin"), async (req, res) => {
  const stats = await pool.query(`
    SELECT 
      (SELECT COUNT(*) FROM users WHERE role = 'student') as total_students,
      (SELECT COUNT(*) FROM users WHERE role = 'staff') as total_staff,
      (SELECT COUNT(*) FROM clearance_requests) as total_requests,
      (SELECT COUNT(*) FROM clearance_requests WHERE status = 'Pending') as pending_requests,
      (SELECT COUNT(*) FROM clearance_requests WHERE status = 'On Hold') as on_hold_requests,
      (SELECT COUNT(*) FROM clearance_requests WHERE status = 'Cleared') as cleared_requests
  `);
  
  res.json(stats.rows[0]);
});


// Status breakdown by department
router.get("/analytics/status", requireRole("admin"), async (req, res) => {
  const { rows } = await pool.query(`
    SELECT 
      d.name as department,
      COUNT(*) FILTER (WHERE cr.status = 'Pending') as pending,
      COUNT(*) FILTER (WHERE cr.status = 'On Hold') as on_hold,
      COUNT(*) FILTER (WHERE cr.status = 'Cleared') as cleared,
      COUNT(*) as total
    FROM departments d
    LEFT JOIN clearance_requests cr ON d.id = cr.department_id
    GROUP BY d.id, d.name
    ORDER BY d.name
  `);
  res.json({ items: rows });
});

module.exports = router;
