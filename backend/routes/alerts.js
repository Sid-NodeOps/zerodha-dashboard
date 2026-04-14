import { Router } from 'express';
import { query } from '../db.js';

const router = Router();

// Map snake_case DB row to camelCase API shape
function rowToAlert(row) {
  return {
    id: row.id,
    symbol: row.symbol,
    name: row.name,
    alertType: row.alert_type,
    reason: row.reason,
    suggestedAction: row.suggested_action,
    severity: row.severity,
    createdAt: row.created_at
  };
}

// GET /api/alerts — all alerts, most recent first
router.get('/', async (req, res) => {
  try {
    // Optional ?type=SELL|BUY|HOLD filter
    const { type, severity } = req.query;

    let sql = 'SELECT * FROM alerts';
    const params = [];
    const conditions = [];

    if (type) {
      conditions.push(`alert_type = $${params.length + 1}`);
      params.push(type.toUpperCase());
    }
    if (severity) {
      conditions.push(`severity = $${params.length + 1}`);
      params.push(severity.toUpperCase());
    }
    if (conditions.length) sql += ' WHERE ' + conditions.join(' AND ');
    sql += ' ORDER BY created_at DESC';

    const { rows } = await query(sql, params);

    return res.json({
      success: true,
      data: rows.map(rowToAlert),
      meta: { count: rows.length }
    });
  } catch (err) {
    console.error('[alerts] GET error:', err.message);
    return res.status(500).json({
      success: false,
      error: { code: 'DB_ERROR', message: 'Failed to fetch alerts.' }
    });
  }
});

// GET /api/alerts/summary — count by alert type and severity
router.get('/summary', async (req, res) => {
  try {
    const { rows } = await query('SELECT alert_type, severity FROM alerts');

    const byType = { SELL: 0, BUY: 0, HOLD: 0 };
    const bySeverity = { HIGH: 0, MEDIUM: 0, LOW: 0 };

    for (const r of rows) {
      if (r.alert_type in byType) byType[r.alert_type]++;
      if (r.severity in bySeverity) bySeverity[r.severity]++;
    }

    return res.json({
      success: true,
      data: {
        total: rows.length,
        byType,
        bySeverity
      }
    });
  } catch (err) {
    console.error('[alerts] GET /summary error:', err.message);
    return res.status(500).json({
      success: false,
      error: { code: 'DB_ERROR', message: 'Failed to fetch alerts summary.' }
    });
  }
});

// GET /api/alerts/:symbol — alerts for a specific stock
router.get('/:symbol', async (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  try {
    const { rows } = await query(
      'SELECT * FROM alerts WHERE symbol = $1 ORDER BY created_at DESC',
      [symbol]
    );
    return res.json({
      success: true,
      data: rows.map(rowToAlert),
      meta: { count: rows.length }
    });
  } catch (err) {
    console.error('[alerts] GET /:symbol error:', err.message);
    return res.status(500).json({
      success: false,
      error: { code: 'DB_ERROR', message: 'Failed to fetch alerts for symbol.' }
    });
  }
});

export default router;
