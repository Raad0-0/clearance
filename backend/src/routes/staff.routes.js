const { Router } = require("express");
const { pool } = require("../db/pool");
const { requireRole } = require("../middleware/requireAuth");

const router = Router();


// Get staff dashboard stats
router.get("/dashboard-stats", requireRole("staff"), async (req, res) => {
  const departmentId = req.user.departmentId;

  if (!departmentId) {
    return res.status(400).json({ error: "Staff has no department assigned" });
  }

  try {
    // Get counts for different statuses
    const statsQ = `
      SELECT 
        COUNT(*) FILTER (WHERE status = 'Pending' AND is_submitted = TRUE) as pending,
        COUNT(*) FILTER (WHERE status = 'Cleared') as cleared_today,
        COUNT(*) FILTER (WHERE status = 'On Hold') as on_hold
      FROM clearance_requests
      WHERE department_id = $1
        AND updated_at::date = CURRENT_DATE
    `;
    const { rows: [stats] } = await pool.query(statsQ, [departmentId]);

    res.json({ 
      success: true, 
      data: {
        pending: parseInt(stats.pending) || 0,
        clearedToday: parseInt(stats.cleared_today) || 0,
        rejected: parseInt(stats.on_hold) || 0
      }
    });
  } catch (err) {
    console.error("Dashboard stats error:", err);
    res.status(500).json({ error: err.message });
  }
});


// Staff sees ALL clearance requests for their department
router.get("/requests", requireRole("staff"), async (req, res) => {
  const staffDeptId = req.user.departmentId;

  const q = `
    SELECT 
      cr.id,
      u.username AS student_name,
      cr.status,
      cr.due_amount AS "dueAmount",
      cr.comment,
      cr.is_submitted AS "isSubmitted",
      cr.updated_at,  -- <--- CHANGED: use updated_at (exists in schema)
      u.created_at AS student_created_at  -- <--- from users table
    FROM clearance_requests cr
    JOIN users u ON u.id = cr.student_id
    WHERE cr.department_id = $1
    ORDER BY cr.updated_at DESC
  `;

  const { rows } = await pool.query(q, [staffDeptId]);
  res.json({ items: rows });
});


// Staff updates status + due_amount + comment
router.patch("/requests/:requestId", requireRole("staff"), async (req, res) => {
  const staffDeptId = req.user.departmentId;
  const requestId = Number(req.params.requestId);
  const { status, dueAmount, comment } = req.body;

  // Match YOUR schema exactly
  if (!['Pending', 'On Hold', 'Cleared'].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }

  // Verify this request belongs to staff's dept
  const checkQ = `
    SELECT 1 FROM clearance_requests cr 
    WHERE cr.id = $1 AND cr.department_id = $2
  `;
  const { rows: [check] } = await pool.query(checkQ, [requestId, staffDeptId]);
  if (!check) {
    return res.status(403).json({ message: "Not authorized" });
  }

  const updateQ = `
    UPDATE clearance_requests 
    SET status = $1, due_amount = $2, comment = $3, updated_at = NOW()
    WHERE id = $4
    RETURNING id
  `;
  await pool.query(updateQ, [status, dueAmount || 0, comment || '', requestId]);

  res.json({ message: "Updated" });
});


// Get pending clearance requests for staff's department
router.get("/clearance-requests", requireRole("staff"), async (req, res) => {
  const departmentId = req.user.departmentId;

  if (!departmentId) {
    return res.status(400).json({ error: "Staff has no department assigned" });
  }

  try {
    const q = `
      SELECT 
        cr.id,
        cr.student_id as "studentId",
        u.username as "studentName",
        cr.status,
        cr.due_amount as "dueAmount",
        cr.comment,
        cr.document_url as "documentUrl",
        cr.is_submitted as "isSubmitted",
        cr.created_at as "createdAt",
        cr.updated_at as "updatedAt"
      FROM clearance_requests cr
      JOIN users u ON u.id = cr.student_id
      WHERE cr.department_id = $1
        AND cr.is_submitted = TRUE
      ORDER BY 
        CASE cr.status 
          WHEN 'Pending' THEN 1 
          WHEN 'On Hold' THEN 2 
          WHEN 'Cleared' THEN 3 
        END,
        cr.updated_at DESC
    `;
    const { rows } = await pool.query(q, [departmentId]);

    // Debug: Check what's being returned
    console.log('Clearance requests for dept', departmentId, ':', rows);

    res.json({ success: true, data: rows });
  } catch (err) {
    console.error("Get clearance requests error:", err);
    res.status(500).json({ error: err.message });
  }
});



// Update clearance request status
router.patch("/clearance-requests/:id", requireRole("staff"), async (req, res) => {
  const requestId = Number(req.params.id);
  const { status, dueAmount, comment } = req.body;
  const staffId = req.user.id;
  const departmentId = req.user.departmentId;

  if (!['Pending', 'On Hold', 'Cleared'].includes(status)) {
    return res.status(400).json({ error: 'Invalid status' });
  }

  try {
    // Verify request belongs to staff's department
    const checkQ = `
      SELECT department_id FROM clearance_requests WHERE id = $1
    `;
    const { rows: [request] } = await pool.query(checkQ, [requestId]);

    if (!request || request.department_id !== departmentId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Update request
    const updateQ = `
      UPDATE clearance_requests
      SET status = $1,
          due_amount = $2,
          comment = $3,
          updated_by = $4,
          updated_at = NOW()
      WHERE id = $5
      RETURNING *
    `;
    await pool.query(updateQ, [status, dueAmount || 0, comment || '', staffId, requestId]);

    res.json({ success: true, message: 'Clearance updated' });
  } catch (err) {
    console.error("Update clearance error:", err);
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
