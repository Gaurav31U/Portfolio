export function computeMonteCarloMetrics(inside, total) {
  if (!total || total <= 0) {
    return {
      hasSamples: false,
      sharePct: null,
      shareText: null,
      pi: null,
      piLongText: '—',
      piShortText: '—',
      stdDevText: '—',
    };
  }
  const ratio = inside / total;
  const sharePct = ratio * 100;
  const pi = ratio * 4;
  const stdDev = Math.sqrt((ratio * (1 - ratio)) / total);
  return {
    hasSamples: true,
    sharePct,
    shareText: sharePct.toFixed(1),
    pi,
    piLongText: pi.toFixed(6),
    piShortText: Number(pi.toFixed(4)).toString(),
    stdDevText: stdDev.toFixed(6),
  };
}
