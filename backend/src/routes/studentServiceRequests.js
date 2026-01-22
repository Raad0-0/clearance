const { Router } = require("express");
const { pool } = require("../db/pool");
const { requireRole } = require("../middleware/requireAuth");
const { generateServicePDF } = require("../utils/pdfGenerator");  // ← ADD THIS

const router = Router();

// Get student's service requests + clearance status
router.get("/service-requests", requireRole("student"), async (req, res) => {
  const studentId = req.user.id;

  try {
    // Check if ALL departments are cleared
    const clearanceQ = `
      SELECT COUNT(*) as total, 
             COUNT(CASE WHEN status = 'Cleared' THEN 1 END) as cleared
      FROM clearance_requests
      WHERE student_id = $1
    `;
    const { rows: [clearanceStatus] } = await pool.query(clearanceQ, [studentId]);
    
    const clearanceComplete = clearanceStatus.total > 0 && 
                             clearanceStatus.cleared === clearanceStatus.total;

    // Get service requests
    const requestsQ = `
      SELECT id, service_type as "serviceType", status, 
             created_at as "createdAt", expected_date as "expectedDate", comment
      FROM service_requests
      WHERE student_id = $1
      ORDER BY created_at DESC
    `;
    const { rows: requests } = await pool.query(requestsQ, [studentId]);

    res.json({ 
      success: true, 
      data: requests,
      clearanceComplete
    });
  } catch (err) {
    console.error("Get service requests error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Submit a service request
router.post("/request-service", requireRole("student"), async (req, res) => {
  const studentId = req.user.id;
  const { serviceId } = req.body;

  try {
    // Check clearance completion
    const clearanceQ = `
      SELECT COUNT(*) as total, 
             COUNT(CASE WHEN status = 'Cleared' THEN 1 END) as cleared
      FROM clearance_requests
      WHERE student_id = $1
    `;
    const { rows: [clearanceStatus] } = await pool.query(clearanceQ, [studentId]);

    if (clearanceStatus.total === 0 || clearanceStatus.cleared !== clearanceStatus.total) {
      return res.status(400).json({ 
        error: 'Complete clearance from all departments first' 
      });
    }

    // Create service request
    const insertQ = `
      INSERT INTO service_requests 
        (student_id, service_type, status, created_at, expected_date)
      VALUES ($1, $2, 'Pending', NOW(), NOW() + INTERVAL '3 days')
      RETURNING id
    `;
    const { rows: [newRequest] } = await pool.query(insertQ, [studentId, serviceId]);

    res.json({ 
      success: true, 
      message: 'Service request submitted to Exam Controller',
      requestId: newRequest.id
    });
  } catch (err) {
    console.error("Request service error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Cancel pending request
router.post("/cancel-request/:requestId", requireRole("student"), async (req, res) => {
  const studentId = req.user.id;
  const requestId = Number(req.params.requestId);

  try {
    const cancelQ = `
      UPDATE service_requests 
      SET status = 'Cancelled'
      WHERE id = $1 AND student_id = $2 AND status = 'Pending'
      RETURNING id
    `;
    const { rows } = await pool.query(cancelQ, [requestId, studentId]);

    if (rows.length === 0) {
      return res.status(400).json({ error: 'Cannot cancel this request' });
    }

    res.json({ success: true, message: 'Request cancelled' });
  } catch (err) {
    console.error("Cancel request error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Download approved PDF (ONLY ONE ROUTE - REMOVED DUPLICATE)
router.get("/download-pdf/:requestId", requireRole("student"), async (req, res) => {
  const studentId = req.user.id;
  const requestId = Number(req.params.requestId);

  try {
    // Verify request exists and is approved
    const q = `
      SELECT sr.*, u.username, u.id
      FROM service_requests sr
      JOIN users u ON sr.student_id = u.id
      WHERE sr.id = $1 AND sr.student_id = $2 AND sr.status = 'Approved'
    `;
    const { rows } = await pool.query(q, [requestId, studentId]);

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Request not found or not approved' });
    }

    const request = rows[0];

    // Generate PDF
    const pdfBuffer = await generateServicePDF(
      requestId,
      request.service_type,
      { username: request.username, id: request.id }
    );

    // Set headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Length', pdfBuffer.length);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="Certificate_${request.service_type}_${studentId}.pdf"`
    );

    // Send PDF buffer
    res.send(pdfBuffer);

  } catch (err) {
    console.error("Download PDF error:", err);
    
    // Don't send JSON if headers already sent
    if (!res.headersSent) {
      res.status(500).json({ error: 'PDF generation failed: ' + err.message });
    }
  }
});

module.exports = router;
