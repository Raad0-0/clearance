const { Router } = require("express");
const { pool } = require("../db/pool");
const { requireRole } = require("../middleware/requireAuth");

const router = Router();

// Get all pending service requests (Exam Controller only)
router.get("/pending-requests", requireRole("staff"), async (req, res) => {
  // Check if staff is from Exam/Controller department
  const staffDeptId = req.user.departmentId;
  
  // Assuming Exam/Controller is dept id = 5 (from your seed data)
  // Adjust this based on your actual department setup
  const examDeptId = 5;

  if (staffDeptId !== examDeptId) {
    return res.status(403).json({ 
      error: 'Only Exam Controller staff can access service requests' 
    });
  }

  try {
    const requestsQ = `
      SELECT 
        sr.id, 
        sr.service_type as "serviceType", 
        sr.status, 
        sr.created_at as "createdAt",
        sr.expected_date as "expectedDate",
        sr.comment,
        u.username as "studentName",
        u.id as "studentId"
      FROM service_requests sr
      JOIN users u ON sr.student_id = u.id
      WHERE sr.status IN ('Pending', 'Approved', 'Rejected')
      ORDER BY 
        CASE sr.status 
          WHEN 'Pending' THEN 1 
          WHEN 'Approved' THEN 2 
          WHEN 'Rejected' THEN 3 
        END,
        sr.created_at ASC
    `;
    const { rows } = await pool.query(requestsQ);

    res.json({ success: true, data: rows });
  } catch (err) {
    console.error("Get pending requests error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Approve/Reject service request
router.post("/review-request/:requestId", requireRole("staff"), async (req, res) => {
  const staffDeptId = req.user.departmentId;
  const examDeptId = 5; // Adjust based on your setup

  if (staffDeptId !== examDeptId) {
    return res.status(403).json({ 
      error: 'Only Exam Controller staff can review requests' 
    });
  }

  const requestId = Number(req.params.requestId);
  const { action, comment } = req.body; // action: 'approve' or 'reject'
  const staffId = req.user.id;

  try {
    const status = action === 'approve' ? 'Approved' : 'Rejected';

    const updateQ = `
      UPDATE service_requests 
      SET 
        status = $1, 
        comment = $2,
        approved_at = NOW(),
        approved_by = $3
      WHERE id = $4 AND status = 'Pending'
      RETURNING id
    `;
    const { rows } = await pool.query(updateQ, [
      status, 
      comment || null, 
      staffId, 
      requestId
    ]);

    if (rows.length === 0) {
      return res.status(400).json({ error: 'Request not found or already processed' });
    }

    res.json({ 
      success: true, 
      message: `Request ${status}` 
    });
  } catch (err) {
    console.error("Review request error:", err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
