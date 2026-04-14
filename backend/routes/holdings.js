import { Router } from 'express';
import { query } from '../db.js';

const router = Router();

// Map snake_case DB row to camelCase API shape
function rowToHolding(row) {
  return {
    id: row.id,
    symbol: row.symbol,
    name: row.name,
    industry: row.industry,
    qty: Number(row.qty),
    avgBuyPrice: Number(row.avg_buy_price),
    ltp: Number(row.ltp),
    currentValue: Number(row.current_value),
    pnl: Number(row.pnl),
    pnlPercent: Number(row.pnl_percent),
    pe: row.pe !== null ? Number(row.pe) : null,
    pb: row.pb !== null ? Number(row.pb) : null,
    valuationStatus: row.valuation_status,
    updatedAt: row.updated_at
  };
}

// GET /api/holdings — return all holdings
router.get('/', async (req, res) => {
  try {
    const { rows } = await query(
      'SELECT * FROM holdings ORDER BY symbol ASC'
    );
    return res.json({
      success: true,
      data: rows.map(rowToHolding),
      meta: { count: rows.length }
    });
  } catch (err) {
    console.error('[holdings] GET error:', err.message);
    return res.status(500).json({
      success: false,
      error: { code: 'DB_ERROR', message: 'Failed to fetch holdings.' }
    });
  }
});

// GET /api/holdings/:symbol — single holding by symbol
router.get('/:symbol', async (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  try {
    const { rows } = await query(
      'SELECT * FROM holdings WHERE symbol = $1',
      [symbol]
    );
    if (!rows.length) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: `Holding ${symbol} not found.` }
      });
    }
    return res.json({ success: true, data: rowToHolding(rows[0]) });
  } catch (err) {
    console.error('[holdings] GET /:symbol error:', err.message);
    return res.status(500).json({
      success: false,
      error: { code: 'DB_ERROR', message: 'Failed to fetch holding.' }
    });
  }
});

export default router;
