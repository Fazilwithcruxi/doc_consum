const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// ── GET /api/medicines/search?q=paracetamol ────────────────────────────────
// Public endpoint — no auth required
router.get('/search', async (req, res) => {
  const { q = '', limit = 20, offset = 0 } = req.query;

  if (!q || q.trim().length < 2) {
    return res.status(400).json({ error: 'Query must be at least 2 characters' });
  }

  try {
    const result = await db.query(
      `SELECT id, product_name, manufacturer, composition, type,
              prescription_required, mrp, pack_size
       FROM medicines
       WHERE product_name ILIKE $1
          OR composition  ILIKE $1
       ORDER BY
         CASE WHEN product_name ILIKE $2 THEN 0 ELSE 1 END,
         product_name
       LIMIT $3 OFFSET $4`,
      [`%${q}%`, `${q}%`, parseInt(limit), parseInt(offset)]
    );
    res.json({ results: result.rows, count: result.rows.length });
  } catch (err) {
    console.error('Medicine search error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

// ── GET /api/medicines/:id ─────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM medicines WHERE id = $1', [req.params.id]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// ── GET /api/medicines ─────────────────────────────────────────────────────
// Paginated listing (protected)
router.get('/', authenticate, async (req, res) => {
  const { limit = 50, offset = 0 } = req.query;
  try {
    const result = await db.query(
      `SELECT id, product_name, manufacturer, mrp, pack_size
       FROM medicines ORDER BY product_name LIMIT $1 OFFSET $2`,
      [parseInt(limit), parseInt(offset)]
    );
    const count = await db.query('SELECT COUNT(*) FROM medicines');
    res.json({ results: result.rows, total: parseInt(count.rows[0].count) });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
