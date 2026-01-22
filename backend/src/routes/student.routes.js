const { Router } = require("express");
const { pool } = require("../db/pool");
const { requireRole } = require("../middleware/requireAuth");  // use this everywhere
const { upload } = require("../middleware/fileUpload");


const router = Router();

router.get("/dashboard", requireRole("student"), async (req, res) => {
  const studentId = req.user.id;  // <--- req.user, not req.session.user
  // ... rest of dashboard logic
});

router.get("/clearance", requireRole("student"), async (req, res) => {
  const studentId = req.user.id;  // <--- req.user.id, not req.session.user.id

  const q = `
    SELECT
      d.id AS "departmentId",
      d.name AS "departmentName",
      COALESCE(cr.is_submitted, FALSE) AS "isSubmitted",
      cr.status AS status,
      COALESCE(cr.due_amount, 0) AS "dueAmount",
      COALESCE(cr.comment, '') AS comment
    FROM departments d
    LEFT JOIN clearance_requests cr
      ON cr.department_id = d.id AND cr.student_id = $1
    ORDER BY d.id ASC
  `;

  const { rows } = await pool.query(q, [studentId]);
  res.json({ items: rows });
});

router.post("/submit/:departmentId", requireRole("student"), async (req, res) => {
  const studentId = req.user.id;  // <--- req.user.id
  const departmentId = Number(req.params.departmentId);

  if (!Number.isInteger(departmentId)) {
    return res.status(400).json({ message: "Invalid departmentId" });
  }

  const q = `
    INSERT INTO clearance_requests (student_id, department_id, is_submitted, status)
    VALUES ($1, $2, TRUE, 'Pending')
    ON CONFLICT (student_id, department_id)
    DO UPDATE SET
      is_submitted = TRUE,
      status = 'Pending',
      updated_at = NOW()
    RETURNING
      id,
      student_id AS "studentId",
      department_id AS "departmentId",
      is_submitted AS "isSubmitted",
      status,
      due_amount AS "dueAmount",
      comment
  `;

  const { rows } = await pool.query(q, [studentId, departmentId]);
  res.json({ message: "Submitted", item: rows[0] });
});


// Get clearance status for current student
router.get("/clearance-status", requireRole("student"), async (req, res) => {
  const studentId = req.user.id;

  try {
    const q = `
      SELECT 
        cr.id,
        cr.department_id as "departmentId",
        d.name as "departmentName",
        cr.is_submitted as "isSubmitted",
        cr.status,
        cr.due_amount as "dueAmount",
        cr.comment,
        cr.document_url as "documentUrl",
        cr.updated_at as "updatedAt"
      FROM clearance_requests cr
      JOIN departments d ON d.id = cr.department_id
      WHERE cr.student_id = $1
      ORDER BY d.id
    `;
    const { rows } = await pool.query(q, [studentId]);

    res.json({ success: true, data: rows });
  } catch (err) {
    console.error("Get clearance status error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Submit clearance request with optional document
router.post(
  "/submit-clearance/:departmentId",
  requireRole("student"),
  upload.single('document'),
  async (req, res) => {
    const studentId = req.user.id;
    const departmentId = Number(req.params.departmentId);
    const documentUrl = req.file ? `/uploads/${req.file.filename}` : null;

    try {
      // Check if clearance request exists
      const checkQ = `
        SELECT id, status FROM clearance_requests
        WHERE student_id = $1 AND department_id = $2
      `;
      const { rows: existing } = await pool.query(checkQ, [studentId, departmentId]);

      if (existing.length > 0) {
        // Update existing request
        const updateQ = `
          UPDATE clearance_requests
          SET is_submitted = TRUE,
              status = 'Pending',
              document_url = COALESCE($1, document_url),
              updated_at = NOW()
          WHERE student_id = $2 AND department_id = $3
          RETURNING *
        `;
        await pool.query(updateQ, [documentUrl, studentId, departmentId]);
      } else {
        // Insert new request - EXPLICIT CAST for due_amount
        const insertQ = `
          INSERT INTO clearance_requests 
            (student_id, department_id, is_submitted, status, due_amount, document_url)
          VALUES ($1, $2, TRUE, 'Pending', 0::numeric, $3)
          RETURNING *
        `;
        await pool.query(insertQ, [studentId, departmentId, documentUrl]);
      }

      res.json({ 
        success: true, 
        message: 'Clearance request submitted',
        documentUrl
      });
    } catch (err) {
      console.error("Submit clearance error:", err);
      res.status(500).json({ error: err.message });
    }
  }
);


module.exports = router;
