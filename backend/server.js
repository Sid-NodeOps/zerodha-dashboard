import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

import { initDB } from './db.js';
import holdingsRouter from './routes/holdings.js';
import syncRouter, { runSync } from './routes/sync.js';
import analysisRouter from './routes/analysis.js';
import alertsRouter from './routes/alerts.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = parseInt(process.env.PORT || '3000', 10);

const app = express();

// ── Middleware ────────────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.path} ${res.statusCode} ${ms}ms`);
  });
  next();
});

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: Math.floor(process.uptime()),
    version: '1.0.0'
  });
});

// ── API info ──────────────────────────────────────────────────────────────────
app.get('/api', (req, res) => {
  res.json({
    name: 'ZeroTrack API',
    version: '1.0.0',
    description: 'Zerodha portfolio tracker with industry valuation analysis',
    health: '/health',
    docs: '/docs',
    endpoints: {
      'GET  /api/holdings':         'All portfolio holdings with valuation status',
      'GET  /api/holdings/:symbol': 'Single holding by NSE symbol',
      'POST /api/sync':             'Sync holdings from Zerodha and run analysis',
      'GET  /api/sync':             'Sync history (last 20)',
      'GET  /api/analysis':         'Full industry valuation analysis for all holdings',
      'GET  /api/analysis/summary': 'Overvalued / fairly-valued / undervalued counts',
      'GET  /api/analysis/:symbol': 'Valuation analysis for one stock',
      'GET  /api/alerts':           'All valuation alerts (filter: ?type=SELL&severity=HIGH)',
      'GET  /api/alerts/summary':   'Alert counts by type and severity',
      'GET  /api/alerts/:symbol':   'Alerts for one stock'
    }
  });
});

// ── API Routes ────────────────────────────────────────────────────────────────
app.use('/api/holdings', holdingsRouter);
app.use('/api/sync',     syncRouter);
app.use('/api/analysis', analysisRouter);
app.use('/api/alerts',   alertsRouter);

// ── Docs page ─────────────────────────────────────────────────────────────────
app.get('/docs', (req, res) => {
  res.setHeader('Content-Type', 'text/html');
  res.send(buildDocsHtml());
});

// ── Static frontend (production) ──────────────────────────────────────────────
const distDir = path.join(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  // SPA fallback — any non-API route serves index.html
  app.get(/^(?!\/api|\/health|\/docs).*$/, (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

// ── 404 for unknown API routes ────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { code: 'NOT_FOUND', message: `Cannot ${req.method} ${req.path}` }
  });
});

// ── Global error handler ──────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error('[server] Unhandled error:', err);
  res.status(500).json({
    success: false,
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' }
  });
});

// ── Startup ───────────────────────────────────────────────────────────────────
async function start() {
  try {
    await initDB();
    console.log('[server] Database initialised.');

    // Auto-sync on boot so DB is pre-populated
    console.log('[server] Running initial portfolio sync…');
    try {
      await runSync();
      console.log('[server] Initial sync complete.');
    } catch (syncErr) {
      console.error('[server] Initial sync failed (non-fatal):', syncErr.message);
    }

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`[server] ZeroTrack API listening on http://0.0.0.0:${PORT}`);
      console.log(`[server] Docs → http://0.0.0.0:${PORT}/docs`);
    });

    // ── Graceful shutdown ─────────────────────────────────────────────────────
    const shutdown = (signal) => {
      console.log(`\n[server] ${signal} received — shutting down gracefully…`);
      server.close(() => {
        console.log('[server] HTTP server closed.');
        process.exit(0);
      });
      // Force-exit after 10 s
      setTimeout(() => process.exit(1), 10_000).unref();
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT',  () => shutdown('SIGINT'));

  } catch (err) {
    console.error('[server] Fatal startup error:', err);
    process.exit(1);
  }
}

start();

// ── Docs HTML ─────────────────────────────────────────────────────────────────
function buildDocsHtml() {
  return /* html */ `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ZeroTrack API Docs</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0d1117; color: #c9d1d9; line-height: 1.6;
    }
    header {
      background: linear-gradient(135deg, #161b22 0%, #1f2937 100%);
      border-bottom: 1px solid #30363d;
      padding: 2rem 3rem;
    }
    header h1 { font-size: 2rem; color: #f0a500; font-weight: 700; letter-spacing: -0.5px; }
    header p  { color: #8b949e; margin-top: 0.4rem; font-size: 1rem; }
    .badge {
      display: inline-block; padding: 0.2rem 0.6rem; border-radius: 999px;
      font-size: 0.75rem; font-weight: 600; margin-left: 0.5rem;
      background: #1f6feb33; color: #58a6ff; border: 1px solid #1f6feb55;
    }
    main { max-width: 960px; margin: 0 auto; padding: 2rem 1.5rem 4rem; }
    h2 { color: #e6edf3; font-size: 1.4rem; margin: 2.5rem 0 1rem; border-bottom: 1px solid #21262d; padding-bottom: 0.5rem; }
    h3 { color: #e6edf3; font-size: 1rem; margin-bottom: 0.4rem; font-weight: 600; }
    .endpoint {
      background: #161b22; border: 1px solid #30363d; border-radius: 10px;
      margin-bottom: 1.5rem; overflow: hidden;
    }
    .endpoint-header {
      display: flex; align-items: center; gap: 1rem;
      padding: 1rem 1.25rem; background: #1c2128; cursor: default;
    }
    .method {
      font-family: monospace; font-size: 0.8rem; font-weight: 700;
      padding: 0.25rem 0.55rem; border-radius: 5px; letter-spacing: 0.5px; min-width: 50px;
      text-align: center;
    }
    .GET  { background: #0d4429; color: #3fb950; border: 1px solid #238636; }
    .POST { background: #2a1f00; color: #f0a500; border: 1px solid #7d5a00; }
    .endpoint-path { font-family: monospace; color: #58a6ff; font-size: 0.95rem; }
    .endpoint-desc { color: #8b949e; font-size: 0.88rem; margin-left: auto; }
    .endpoint-body { padding: 1.25rem; }
    pre {
      background: #0d1117; border: 1px solid #21262d; border-radius: 7px;
      padding: 1rem 1.1rem; overflow-x: auto; font-size: 0.82rem;
      font-family: 'JetBrains Mono', 'Fira Code', monospace; color: #e6edf3;
      margin-top: 0.5rem; line-height: 1.5;
    }
    .label { font-size: 0.75rem; text-transform: uppercase; color: #8b949e;
             letter-spacing: 0.8px; font-weight: 600; margin-bottom: 0.3rem; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
    @media (max-width: 640px) { .grid { grid-template-columns: 1fr; } header { padding: 1.5rem; } }
    .pill { display: inline-block; padding: 0.15rem 0.5rem; border-radius: 5px;
            font-size: 0.75rem; font-weight: 600; margin-right: 0.3rem; }
    .pill-green  { background:#0d4429; color:#3fb950; }
    .pill-red    { background:#3d1818; color:#f85149; }
    .pill-yellow { background:#2a1f00; color:#f0a500; }
    .toc { background: #161b22; border: 1px solid #30363d; border-radius: 10px;
           padding: 1.25rem 1.5rem; margin-bottom: 2rem; }
    .toc a { color: #58a6ff; text-decoration: none; font-size: 0.9rem; display: block;
             padding: 0.2rem 0; }
    .toc a:hover { text-decoration: underline; }
    .note { background: #132032; border: 1px solid #1f6feb44; border-radius: 7px;
            padding: 0.75rem 1rem; margin-top: 0.75rem; font-size: 0.85rem; color: #8b949e; }
  </style>
</head>
<body>
<header>
  <h1>📈 ZeroTrack API <span class="badge">v1.0.0</span></h1>
  <p>Zerodha portfolio tracker with real-time industry valuation analysis &amp; alerts</p>
</header>
<main>

  <h2>Quick Start</h2>
  <div class="toc">
    <a href="#holdings">📊 GET /api/holdings</a>
    <a href="#sync">🔄 POST /api/sync</a>
    <a href="#analysis">🔬 GET /api/analysis</a>
    <a href="#alerts">🔔 GET /api/alerts</a>
  </div>

  <!-- HOLDINGS -->
  <h2 id="holdings">Holdings</h2>

  <div class="endpoint">
    <div class="endpoint-header">
      <span class="method GET">GET</span>
      <span class="endpoint-path">/api/holdings</span>
      <span class="endpoint-desc">All portfolio holdings</span>
    </div>
    <div class="endpoint-body">
      <div class="label">curl example</div>
      <pre>curl http://localhost:3000/api/holdings</pre>
      <div class="label" style="margin-top:1rem">Response</div>
      <pre>{
  "success": true,
  "data": [
    {
      "id": "d47c3a2b-...",
      "symbol": "INFY",
      "name": "Infosys Ltd",
      "industry": "Information Technology",
      "qty": 50,
      "avgBuyPrice": 1420.50,
      "ltp": 1654.30,
      "currentValue": 82715.00,
      "pnl": 11690.00,
      "pnlPercent": 16.46,
      "pe": 24.8,
      "pb": 7.2,
      "valuationStatus": "FAIRLY_VALUED",
      "updatedAt": "2026-04-14T10:00:00.000Z"
    }
  ],
  "meta": { "count": 12 }
}</pre>
    </div>
  </div>

  <div class="endpoint">
    <div class="endpoint-header">
      <span class="method GET">GET</span>
      <span class="endpoint-path">/api/holdings/:symbol</span>
      <span class="endpoint-desc">Single holding by NSE symbol</span>
    </div>
    <div class="endpoint-body">
      <div class="label">curl example</div>
      <pre>curl http://localhost:3000/api/holdings/RELIANCE</pre>
    </div>
  </div>

  <!-- SYNC -->
  <h2 id="sync">Sync</h2>

  <div class="endpoint">
    <div class="endpoint-header">
      <span class="method POST">POST</span>
      <span class="endpoint-path">/api/sync</span>
      <span class="endpoint-desc">Sync from Zerodha &amp; refresh analysis</span>
    </div>
    <div class="endpoint-body">
      <div class="label">curl example</div>
      <pre>curl -X POST http://localhost:3000/api/sync</pre>
      <div class="label" style="margin-top:1rem">Response</div>
      <pre>{
  "success": true,
  "data": {
    "syncedAt": "2026-04-14T10:05:00.000Z",
    "holdingsCount": 12,
    "message": "Successfully synced 12 holdings from Zerodha.",
    "processingMs": 832
  },
  "meta": { "processingMs": 832 }
}</pre>
      <div class="note">
        ℹ️ Auto-runs on server startup so the DB is pre-populated. Also refreshes
        <code>analysis_results</code> and <code>alerts</code> tables atomically.
      </div>
    </div>
  </div>

  <div class="endpoint">
    <div class="endpoint-header">
      <span class="method GET">GET</span>
      <span class="endpoint-path">/api/sync</span>
      <span class="endpoint-desc">Sync history (last 20)</span>
    </div>
    <div class="endpoint-body">
      <div class="label">curl example</div>
      <pre>curl http://localhost:3000/api/sync</pre>
    </div>
  </div>

  <!-- ANALYSIS -->
  <h2 id="analysis">Valuation Analysis</h2>

  <div class="endpoint">
    <div class="endpoint-header">
      <span class="method GET">GET</span>
      <span class="endpoint-path">/api/analysis</span>
      <span class="endpoint-desc">Full industry P/E &amp; P/B analysis for all holdings</span>
    </div>
    <div class="endpoint-body">
      <div class="label">curl example</div>
      <pre>curl http://localhost:3000/api/analysis</pre>
      <div class="label" style="margin-top:1rem">Response</div>
      <pre>{
  "success": true,
  "data": [
    {
      "id": "...",
      "holdingId": "...",
      "symbol": "TITAN",
      "name": "Titan Company Ltd",
      "industry": "Consumer Goods",
      "pe": 88.4,
      "pb": 24.6,
      "industryPeMin": 30,
      "industryPeMax": 70,
      "industryPbMin": 8,
      "industryPbMax": 20,
      "peStatus": "ABOVE_RANGE",
      "pbStatus": "ABOVE_RANGE",
      "overallStatus": "OVERVALUED",
      "analysedAt": "2026-04-14T10:05:00.000Z"
    }
  ],
  "meta": { "count": 12 }
}</pre>
      <div class="note">
        <strong>overallStatus</strong> values:
        <span class="pill pill-green">FAIRLY_VALUED</span>
        <span class="pill pill-red">OVERVALUED</span>
        <span class="pill pill-yellow">UNDERVALUED</span>
      </div>
    </div>
  </div>

  <div class="endpoint">
    <div class="endpoint-header">
      <span class="method GET">GET</span>
      <span class="endpoint-path">/api/analysis/summary</span>
      <span class="endpoint-desc">Aggregate breakdown counts</span>
    </div>
    <div class="endpoint-body">
      <div class="label">curl example</div>
      <pre>curl http://localhost:3000/api/analysis/summary</pre>
      <div class="label" style="margin-top:1rem">Response</div>
      <pre>{
  "success": true,
  "data": {
    "total": 12,
    "overvalued": 4,
    "fairlyValued": 7,
    "undervalued": 1
  }
}</pre>
    </div>
  </div>

  <!-- ALERTS -->
  <h2 id="alerts">Alerts</h2>

  <div class="endpoint">
    <div class="endpoint-header">
      <span class="method GET">GET</span>
      <span class="endpoint-path">/api/alerts</span>
      <span class="endpoint-desc">All valuation alerts (most recent first)</span>
    </div>
    <div class="endpoint-body">
      <div class="label">curl example</div>
      <pre># All alerts
curl http://localhost:3000/api/alerts

# Filter — only high-severity SELL signals
curl "http://localhost:3000/api/alerts?type=SELL&amp;severity=HIGH"</pre>
      <div class="label" style="margin-top:1rem">Response</div>
      <pre>{
  "success": true,
  "data": [
    {
      "id": "...",
      "symbol": "TITAN",
      "name": "Titan Company Ltd",
      "alertType": "SELL",
      "reason": "P/E 88.4 exceeds Consumer Goods industry max of 70; P/B 24.6 exceeds industry max of 20",
      "suggestedAction": "Consider booking profits on Titan Company Ltd. Stock appears overvalued relative to Consumer Goods peers.",
      "severity": "HIGH",
      "createdAt": "2026-04-14T10:05:00.000Z"
    }
  ],
  "meta": { "count": 12 }
}</pre>
      <div class="note">
        <strong>Query params:</strong> <code>?type=SELL|BUY|HOLD</code> &amp; <code>?severity=HIGH|MEDIUM|LOW</code>
      </div>
    </div>
  </div>

  <div class="endpoint">
    <div class="endpoint-header">
      <span class="method GET">GET</span>
      <span class="endpoint-path">/api/alerts/summary</span>
      <span class="endpoint-desc">Alert counts by type and severity</span>
    </div>
    <div class="endpoint-body">
      <div class="label">curl example</div>
      <pre>curl http://localhost:3000/api/alerts/summary</pre>
      <div class="label" style="margin-top:1rem">Response</div>
      <pre>{
  "success": true,
  "data": {
    "total": 12,
    "byType":     { "SELL": 4, "BUY": 1, "HOLD": 7 },
    "bySeverity": { "HIGH": 4, "MEDIUM": 1, "LOW": 7 }
  }
}</pre>
    </div>
  </div>

  <div class="endpoint">
    <div class="endpoint-header">
      <span class="method GET">GET</span>
      <span class="endpoint-path">/api/alerts/:symbol</span>
      <span class="endpoint-desc">Alerts for a specific stock</span>
    </div>
    <div class="endpoint-body">
      <div class="label">curl example</div>
      <pre>curl http://localhost:3000/api/alerts/RELIANCE</pre>
    </div>
  </div>

</main>
</body>
</html>`;
}
