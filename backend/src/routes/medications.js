const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// ── GET /api/medications ─ active medications for logged-in patient ────────
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM medications WHERE user_id = $1 ORDER BY created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/medications ─────────────────────────────────────────────────
router.post('/', async (req, res) => {
  const { prescription_id, medicine_name, dosage, frequency, duration, side_effects } = req.body;
  if (!medicine_name) {
    return res.status(400).json({ error: 'medicine_name is required' });
  }
  try {
    const result = await db.query(
      `INSERT INTO medications
         (user_id, prescription_id, medicine_name, dosage, frequency, duration, side_effects)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [req.user.id, prescription_id || null, medicine_name, dosage, frequency, duration, side_effects]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ── PATCH /api/medications/:id ─ toggle active status ─────────────────────
router.patch('/:id', async (req, res) => {
  const { is_active } = req.body;
  try {
    const result = await db.query(
      `UPDATE medications SET is_active = $1
       WHERE id = $2 AND user_id = $3 RETURNING *`,
      [is_active, req.params.id, req.user.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
