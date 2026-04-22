const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();
router.use(authenticate);

// ── GET /api/orders  (patient's own orders) ───────────────────────────────
router.get('/', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT o.*, p.file_name AS prescription_file
       FROM orders o
       LEFT JOIN prescriptions p ON o.prescription_id = p.id
       WHERE o.user_id = $1
       ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── POST /api/orders ──────────────────────────────────────────────────────
router.post('/', async (req, res) => {
  const {
    prescription_id,
    medicine_name,
    quantity,
    mrp_price,
    given_price,
    delivery_fee = 49.00,
    payment_mode,
    delivery_addr,
  } = req.body;

  if (!medicine_name || !payment_mode) {
    return res.status(400).json({ error: 'medicine_name and payment_mode are required' });
  }

  const total_amount = parseFloat(given_price || mrp_price || 0) + parseFloat(delivery_fee);

  try {
    const result = await db.query(
      `INSERT INTO orders
         (user_id, prescription_id, medicine_name, quantity,
          mrp_price, given_price, delivery_fee, total_amount,
          payment_mode, delivery_addr, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'confirmed')
       RETURNING *`,
      [
        req.user.id, prescription_id || null, medicine_name, quantity || null,
        mrp_price || null, given_price || null, delivery_fee, total_amount,
        payment_mode, delivery_addr || null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── GET /api/orders/stats ─────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const result = await db.query(
      `SELECT
         COUNT(*) AS total_orders,
         COUNT(*) FILTER (WHERE status IN ('confirmed','dispatched')) AS active_orders,
         COALESCE(SUM(mrp_price - given_price), 0) AS total_saved
       FROM orders WHERE user_id = $1`,
      [req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
