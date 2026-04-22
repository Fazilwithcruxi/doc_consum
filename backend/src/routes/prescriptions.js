const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate); // all prescription routes require auth

// ── GET /api/prescriptions ────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM prescriptions WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/prescriptions ────────────────────────────────────────────────
router.post('/', async (req, res) => {
  const { file_name, notes } = req.body;
  try {
    const result = await db.query(
      `INSERT INTO prescriptions (user_id, file_name, status, notes)
       VALUES ($1, $2, 'pending', $3)
       RETURNING *`,
      [req.user.id, file_name || 'prescription.pdf', notes || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── GET /api/prescriptions/:id ─────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM prescriptions WHERE id = $1 AND user_id = $2`,
      [req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
