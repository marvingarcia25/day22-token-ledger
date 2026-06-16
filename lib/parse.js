// Parse the "By Command" table from `rtk gain` text output.
// Row: ` 1.  <command>      <count>  <saved>   <avg%>   <time>  <bar>`
const ROW_RE = /^\s*(\d+)\.\s+(.+?)\s+(\d+)\s+(\d+)\s+([\d.]+)%\s+([\d.]+)(ms|s)\b/;

export function parseCommandsTable(text) {
  const rows = [];
  for (const line of String(text).split('\n')) {
    const m = ROW_RE.exec(line);
    if (!m) continue;
    const time = parseFloat(m[6]);
    rows.push({
      rank: Number(m[1]),
      command: m[2].trim(),
      count: Number(m[3]),
      saved: Number(m[4]),
      avgPct: parseFloat(m[5]),
      timeMs: m[7] === 's' ? Math.round(time * 1000) : Math.round(time),
    });
  }
  return rows;
}

// Convert "120.0M" / "44K" / "1.2B" to a number of tokens.
function suffixToNumber(str) {
  const m = /^([\d.]+)\s*([KMB]?)$/.exec(str.trim());
  if (!m) return null;
  const n = parseFloat(m[1]);
  const mult = { '': 1, K: 1e3, M: 1e6, B: 1e9 }[m[2]];
  return Math.round(n * mult);
}

// Parse the "Monthly Quota Analysis" block from `rtk gain --quota` text.
export function parseQuotaBlock(text) {
  const s = String(text);
  const tierM = /Subscription tier:\s*(.+?)\s*\(\$(\d+(?:\.\d+)?)\/mo\)/.exec(s);
  const quotaM = /Estimated monthly quota:\s*([\d.]+[KMB]?)/.exec(s);
  const savedM = /Tokens saved \(lifetime\):\s*([\d.,]+[KMB]?)/.exec(s);
  const preservedM = /Quota preserved:\s*([\d.]+)%/.exec(s);

  const monthlyQuotaTokens = quotaM ? suffixToNumber(quotaM[1]) : null;
  const tokensSaved = savedM ? suffixToNumber(savedM[1].replace(/,/g, '')) : null;
  const tierPriceUsd = tierM ? parseFloat(tierM[2]) : null;
  const estimatedValueUsd =
    monthlyQuotaTokens && tokensSaved != null && tierPriceUsd != null
      ? (tokensSaved / monthlyQuotaTokens) * tierPriceUsd
      : null;

  return {
    tier: tierM ? tierM[1] : null,
    tierPriceUsd,
    monthlyQuota: quotaM ? quotaM[1] : null,
    monthlyQuotaTokens,
    tokensSaved,
    quotaPreservedPct: preservedM ? parseFloat(preservedM[1]) : null,
    estimatedValueUsd,
  };
}
