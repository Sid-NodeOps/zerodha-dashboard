import { Router } from 'express';
import { query } from '../db.js';

const router = Router();

// Map snake_case DB row to camelCase API shape
function rowToAnalysis(row) {
  return {
    id: row.id,
    holdingId: row.holding_id,
    symbol: row.symbol,
    name: row.name,
    industry: row.industry,
    pe: row.pe !== null ? Number(row.pe) : null,
    pb: row.pb !== null ? Number(row.pb) : null,
    industryPeMin: Number(row.industry_pe_min),
    industryPeMax: Number(row.industry_pe_max),
    industryPbMin: Number(row.industry_pb_min),
    industryPbMax: Number(row.industry_pb_max),
    peStatus: row.pe_status,
    pbStatus: row.pb_status,
    overallStatus: row.overall_status,
    analysedAt: row.analysed_at
  };
}

// GET /api/analysis — all analysis results
router.get('/', async (req, res) => {
  try {
    const { rows } = await query(
      'SELECT * FROM analysis_results ORDER BY symbol ASC'
    );
    return res.json({
      success: true,
      data: rows.map(rowToAnalysis),
      meta: { count: rows.length }
    });
  } catch (err) {
    console.error('[analysis] GET error:', err.message);
    return res.status(500).json({
      success: false,
      error: { code: 'DB_ERROR', message: 'Failed to fetch analysis results.' }
    });
  }
});

// GET /api/analysis/summary — aggregate breakdown by overall_status
router.get('/summary', async (req, res) => {
  try {
    const { rows: all } = await query('SELECT overall_status FROM analysis_results');

    const counts = { OVERVALUED: 0, FAIRLY_VALUED: 0, UNDERVALUED: 0 };
    for (const r of all) {
      const key = r.overall_status;
      if (key in counts) counts[key]++;
    }

    return res.json({
      success: true,
      data: {
        total: all.length,
        overvalued: counts.OVERVALUED,
        fairlyValued: counts.FAIRLY_VALUED,
        undervalued: counts.UNDERVALUED
      }
    });
  } catch (err) {
    console.error('[analysis] GET /summary error:', err.message);
    return res.status(500).json({
      success: false,
      error: { code: 'DB_ERROR', message: 'Failed to fetch analysis summary.' }
    });
  }
});

// GET /api/analysis/:symbol — analysis for a specific stock
router.get('/:symbol', async (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  try {
    const { rows } = await query(
      'SELECT * FROM analysis_results WHERE symbol = $1',
      [symbol]
    );
    if (!rows.length) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: `No analysis found for symbol ${symbol}.` }
      });
    }
    return res.json({ success: true, data: rowToAnalysis(rows[0]) });
  } catch (err) {
    console.error('[analysis] GET /:symbol error:', err.message);
    return res.status(500).json({
      success: false,
      error: { code: 'DB_ERROR', message: 'Failed to fetch analysis.' }
    });
  }
});

export default router;
