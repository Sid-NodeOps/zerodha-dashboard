import { Router } from 'express';
import { randomUUID } from 'crypto';
import { query } from '../db.js';
import { fetchZerodhaHoldings } from '../services/zerodha.js';
import { analyseHolding, generateAlert } from '../services/valuationEngine.js';

const router = Router();

/**
 * Core sync logic — exported so server.js can call it on startup.
 */
export async function runSync() {
  const startMs = Date.now();
  console.log('[sync] Starting portfolio sync…');

  const rawHoldings = await fetchZerodhaHoldings();

  // ── Clear existing data ───────────────────────────────────────────────────
  await query('DELETE FROM alerts');
  await query('DELETE FROM analysis_results');
  await query('DELETE FROM holdings');

  const syncedAt = new Date().toISOString();
  const newAlerts = [];

  for (const h of rawHoldings) {
    // ── Derived financials ──────────────────────────────────────────────────
    const currentValue = h.qty * h.ltp;
    const pnl = currentValue - h.qty * h.avgBuyPrice;
    const pnlPercent = ((h.ltp - h.avgBuyPrice) / h.avgBuyPrice) * 100;

    // ── Valuation analysis ──────────────────────────────────────────────────
    const analysis = analyseHolding(h);
    const holdingId = randomUUID();

    // ── Insert holding ──────────────────────────────────────────────────────
    await query(
      `INSERT INTO holdings
         (id, symbol, name, industry, qty, avg_buy_price, ltp,
          current_value, pnl, pnl_percent, pe, pb, valuation_status, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,NOW())`,
      [
        holdingId,
        h.symbol,
        h.name,
        h.industry,
        h.qty,
        h.avgBuyPrice,
        h.ltp,
        currentValue,
        pnl,
        pnlPercent,
        h.pe ?? null,
        h.pb ?? null,
        analysis.overallStatus
      ]
    );

    // ── Insert analysis result ──────────────────────────────────────────────
    await query(
      `INSERT INTO analysis_results
         (id, holding_id, symbol, name, industry, pe, pb,
          industry_pe_min, industry_pe_max, industry_pb_min, industry_pb_max,
          pe_status, pb_status, overall_status, analysed_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,NOW())`,
      [
        randomUUID(),
        holdingId,
        h.symbol,
        h.name,
        h.industry,
        h.pe ?? null,
        h.pb ?? null,
        analysis.benchmark.peMin,
        analysis.benchmark.peMax,
        analysis.benchmark.pbMin,
        analysis.benchmark.pbMax,
        analysis.peStatus,
        analysis.pbStatus,
        analysis.overallStatus
      ]
    );

    // ── Generate & collect alert ────────────────────────────────────────────
    const alert = generateAlert(h, analysis);
    newAlerts.push({ ...alert, symbol: h.symbol, name: h.name });
  }

  // ── Insert all alerts ─────────────────────────────────────────────────────
  for (const a of newAlerts) {
    await query(
      `INSERT INTO alerts (id, symbol, name, alert_type, reason, suggested_action, severity, created_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,NOW())`,
      [
        randomUUID(),
        a.symbol,
        a.name,
        a.alertType,
        a.reason,
        a.suggestedAction,
        a.severity
      ]
    );
  }

  // ── Record sync history ───────────────────────────────────────────────────
  await query(
    `INSERT INTO sync_history (id, synced_at, holdings_count, status)
     VALUES ($1, NOW(), $2, $3)`,
    [randomUUID(), rawHoldings.length, 'SUCCESS']
  );

  const elapsedMs = Date.now() - startMs;
  console.log(
    `[sync] Done — ${rawHoldings.length} holdings synced in ${elapsedMs}ms`
  );

  return {
    syncedAt,
    holdingsCount: rawHoldings.length,
    message: `Successfully synced ${rawHoldings.length} holdings from Zerodha.`,
    processingMs: elapsedMs
  };
}

// POST /api/sync
router.post('/', async (req, res) => {
  try {
    const result = await runSync();
    return res.json({
      success: true,
      data: result,
      meta: { processingMs: result.processingMs }
    });
  } catch (err) {
    console.error('[sync] POST error:', err.message);

    // Attempt to record failure in sync_history
    try {
      await query(
        `INSERT INTO sync_history (id, synced_at, holdings_count, status)
         VALUES ($1, NOW(), 0, 'FAILED')`,
        [randomUUID()]
      );
    } catch (_) { /* best-effort */ }

    return res.status(500).json({
      success: false,
      error: { code: 'SYNC_FAILED', message: err.message || 'Portfolio sync failed.' }
    });
  }
});

// GET /api/sync — return sync history
router.get('/', async (req, res) => {
  try {
    const { rows } = await query(
      'SELECT * FROM sync_history ORDER BY synced_at DESC LIMIT 20'
    );
    return res.json({
      success: true,
      data: rows.map(r => ({
        id: r.id,
        syncedAt: r.synced_at,
        holdingsCount: Number(r.holdings_count),
        status: r.status
      })),
      meta: { count: rows.length }
    });
  } catch (err) {
    console.error('[sync] GET history error:', err.message);
    return res.status(500).json({
      success: false,
      error: { code: 'DB_ERROR', message: 'Failed to fetch sync history.' }
    });
  }
});

export default router;
