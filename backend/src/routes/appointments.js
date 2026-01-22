const express = require('express');
const router = express.Router();
const { pool } = require('../db/pool');  // ADD DESTRUCTURING { pool }
const { requireAuth } = require('../middleware/requireAuth');

// Get all available slots
router.get('/available', requireAuth, async (req, res) => {
  console.log('📍 /available called, user:', req.user);
  
  try {
    console.log('Querying appointment_slots...');
    
    const slots = await pool.query(
      `SELECT 
         s.id,
         s.department_id,
         d.name as department_name,
         s.slot_date,
         s.slot_time,
         s.max_capacity,
         s.booked_count,
         (s.max_capacity - s.booked_count) as available_seats
       FROM appointment_slots s
       JOIN departments d ON s.department_id = d.id
       WHERE s.slot_date >= CURRENT_DATE
         AND s.booked_count < s.max_capacity
       ORDER BY d.name, s.slot_date, s.slot_time`
    );

    console.log('✅ Query successful, rows:', slots.rows.length);
    res.json(slots.rows);
    
  } catch (err) {
    console.error('❌ ERROR in /available:', err);
    res.status(500).json({ error: err.message });
  }
});

// Book appointment
router.post('/book', requireAuth, async (req, res) => {
  const { slotId, purpose } = req.body;
  const studentId = req.user.id;

  try {
    await pool.query('BEGIN');

    const slot = await pool.query(
      `SELECT * FROM appointment_slots WHERE id = $1 FOR UPDATE`,
      [slotId]
    );

    if (slot.rows.length === 0) {
      await pool.query('ROLLBACK');
      return res.status(404).json({ error: 'Slot not found' });
    }

    const slotData = slot.rows[0];

    if (slotData.booked_count >= slotData.max_capacity) {
      await pool.query('ROLLBACK');
      return res.status(400).json({ error: 'Slot is full' });
    }

    const existing = await pool.query(
      `SELECT * FROM appointments WHERE student_id = $1 AND slot_id = $2`,
      [studentId, slotId]
    );

    if (existing.rows.length > 0) {
      await pool.query('ROLLBACK');
      return res.status(400).json({ error: 'Already booked' });
    }

    const appointment = await pool.query(
      `INSERT INTO appointments 
       (student_id, department_id, slot_id, appointment_date, appointment_time, purpose, status)
       VALUES ($1, $2, $3, $4, $5, $6, 'Confirmed')
       RETURNING *`,
      [studentId, slotData.department_id, slotId, slotData.slot_date, slotData.slot_time, purpose || '']
    );

    await pool.query(
      `UPDATE appointment_slots SET booked_count = booked_count + 1 WHERE id = $1`,
      [slotId]
    );

    await pool.query('COMMIT');
    res.json({ message: 'Appointment booked', appointment: appointment.rows[0] });

  } catch (err) {
    await pool.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

// Get my appointments
router.get('/my-appointments', requireAuth, async (req, res) => {
  try {
    const appointments = await pool.query(
      `SELECT 
         a.*,
         d.name as department_name
       FROM appointments a
       JOIN departments d ON a.department_id = d.id
       WHERE a.student_id = $1
       ORDER BY a.appointment_date DESC, a.appointment_time DESC`,
      [req.user.id]
    );

    res.json(appointments.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cancel appointment
router.delete('/:id', requireAuth, async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query('BEGIN');

    const appointment = await pool.query(
      `SELECT * FROM appointments WHERE id = $1 AND student_id = $2 FOR UPDATE`,
      [id, req.user.id]
    );

    if (appointment.rows.length === 0) {
      await pool.query('ROLLBACK');
      return res.status(404).json({ error: 'Not found' });
    }

    const appt = appointment.rows[0];

    await pool.query(`DELETE FROM appointments WHERE id = $1`, [id]);

    await pool.query(
      `UPDATE appointment_slots SET booked_count = booked_count - 1 WHERE id = $1`,
      [appt.slot_id]
    );

    await pool.query('COMMIT');
    res.json({ message: 'Cancelled' });

  } catch (err) {
    await pool.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
