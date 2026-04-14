import { industryBenchmarks } from '../data/industryBenchmarks.js';

/**
 * Analyse a single holding against its industry P/E and P/B benchmarks.
 * @param {object} holding  - must have { industry, pe, pb, name }
 * @returns {{ peStatus, pbStatus, overallStatus, benchmark }}
 */
export function analyseHolding(holding) {
  const benchmark = industryBenchmarks[holding.industry] ?? industryBenchmarks['Default'];

  const pe = Number(holding.pe);
  const pb = Number(holding.pb);

  const peStatus = pe < benchmark.peMin
    ? 'BELOW_RANGE'
    : pe > benchmark.peMax
      ? 'ABOVE_RANGE'
      : 'IN_RANGE';

  const pbStatus = pb < benchmark.pbMin
    ? 'BELOW_RANGE'
    : pb > benchmark.pbMax
      ? 'ABOVE_RANGE'
      : 'IN_RANGE';

  // Determination logic:
  //   Both IN_RANGE            → FAIRLY_VALUED
  //   Either or both ABOVE     → OVERVALUED
  //   Both BELOW               → UNDERVALUED
  let overallStatus = 'FAIRLY_VALUED';
  if (peStatus === 'ABOVE_RANGE' || pbStatus === 'ABOVE_RANGE') {
    overallStatus = 'OVERVALUED';
  } else if (peStatus === 'BELOW_RANGE' && pbStatus === 'BELOW_RANGE') {
    overallStatus = 'UNDERVALUED';
  }

  return { peStatus, pbStatus, overallStatus, benchmark };
}

/**
 * Generate a human-readable alert for a holding based on its valuation analysis.
 * @param {object} holding   - must have { name, pe, pb, industry }
 * @param {object} analysis  - result of analyseHolding()
 * @returns {{ alertType, reason, suggestedAction, severity }}
 */
export function generateAlert(holding, analysis) {
  const { peStatus, pbStatus, overallStatus, benchmark } = analysis;
  const pe = Number(holding.pe);
  const pb = Number(holding.pb);

  let alertType = 'HOLD';
  let reason = '';
  let suggestedAction = '';
  let severity = 'LOW';

  if (overallStatus === 'OVERVALUED') {
    alertType = 'SELL';
    severity = 'HIGH';

    const reasons = [];
    if (peStatus === 'ABOVE_RANGE') {
      reasons.push(
        `P/E ${pe.toFixed(1)} exceeds ${holding.industry} industry max of ${benchmark.peMax}`
      );
    }
    if (pbStatus === 'ABOVE_RANGE') {
      reasons.push(
        `P/B ${pb.toFixed(1)} exceeds ${holding.industry} industry max of ${benchmark.pbMax}`
      );
    }
    reason = reasons.join('; ');
    suggestedAction =
      `Consider booking profits on ${holding.name}. ` +
      `Stock appears overvalued relative to ${holding.industry} peers.`;

  } else if (overallStatus === 'UNDERVALUED') {
    alertType = 'BUY';
    severity = 'MEDIUM';

    const reasons = [];
    if (peStatus === 'BELOW_RANGE') {
      reasons.push(
        `P/E ${pe.toFixed(1)} is below ${holding.industry} industry min of ${benchmark.peMin}`
      );
    }
    if (pbStatus === 'BELOW_RANGE') {
      reasons.push(
        `P/B ${pb.toFixed(1)} is below ${holding.industry} industry min of ${benchmark.pbMin}`
      );
    }
    reason = reasons.join('; ');
    suggestedAction =
      `Consider adding more ${holding.name}. ` +
      `Stock appears undervalued relative to ${holding.industry} peers.`;

  } else {
    alertType = 'HOLD';
    severity = 'LOW';
    reason =
      `P/E ${pe.toFixed(1)} and P/B ${pb.toFixed(1)} are within ` +
      `${holding.industry} industry benchmark range ` +
      `(P/E ${benchmark.peMin}–${benchmark.peMax}, P/B ${benchmark.pbMin}–${benchmark.pbMax}).`;
    suggestedAction = `Hold ${holding.name}. Valuation looks fair relative to industry peers.`;
  }

  return { alertType, reason, suggestedAction, severity };
}
