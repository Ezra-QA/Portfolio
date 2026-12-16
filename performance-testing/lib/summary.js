import { ENDPOINTS } from './config.js';

const fmt = (ms) => (ms === undefined ? '–' : `${Math.round(ms)} ms`);
const pct = (rate) => `${(rate * 100).toFixed(2)}%`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function collectThresholds(metrics) {
  const rows = [];
  for (const [metric, m] of Object.entries(metrics)) {
    for (const [rule, result] of Object.entries(m.thresholds || {})) {
      rows.push({ metric, rule, ok: result.ok });
    }
  }
  return rows;
}

function collectChecks(group, out = []) {
  for (const c of group.checks || []) out.push(c);
  for (const g of group.groups || []) collectChecks(g, out);
  return out;
}

function endpointRows(metrics) {
  return ENDPOINTS.map((name) => ({ name, v: metrics[`http_req_duration{name:${name}}`]?.values })).filter(
    (r) => r.v,
  );
}

function text(name, data, thresholds, checks) {
  const m = data.metrics;
  const d = m.http_req_duration.values;
  const lines = [
    '',
    `=== ${name} — restful-booker ===`,
    `requests: ${m.http_reqs.values.count} (${m.http_reqs.values.rate.toFixed(1)}/s)   ` +
      `failed: ${pct(m.http_req_failed.values.rate)}   max VUs: ${m.vus_max?.values.max ?? '–'}`,
    `latency: avg ${fmt(d.avg)}  med ${fmt(d.med)}  p95 ${fmt(d['p(95)'])}  p99 ${fmt(d['p(99)'])}  max ${fmt(d.max)}`,
    '',
    'thresholds:',
    ...thresholds.map((t) => `  ${t.ok ? '✓' : '✗'} ${t.metric}: ${t.rule}`),
    '',
    'checks:',
    ...checks.map((c) => `  ${c.fails === 0 ? '✓' : '✗'} ${c.name} (${c.passes}/${c.passes + c.fails})`),
    '',
  ];
  return lines.join('\n');
}

function html(name, data, thresholds, checks) {
  const m = data.metrics;
  const d = m.http_req_duration.values;
  const allOk = thresholds.every((t) => t.ok);
  const row = (cells) => `<tr>${cells.map((c) => `<td>${c}</td>`).join('')}</tr>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>k6 ${esc(name)} report</title>
<style>
:root{--bg:#fff;--fg:#1d2433;--muted:#5b6477;--line:#e3e6ec;--ok:#1a7f37;--bad:#cf222e;--card:#f6f8fa}
@media (prefers-color-scheme:dark){:root{--bg:#0d1117;--fg:#e6edf3;--muted:#9aa4b2;--line:#30363d;--ok:#3fb950;--bad:#f85149;--card:#161b22}}
body{margin:0;background:var(--bg);color:var(--fg);font:15px/1.5 system-ui,-apple-system,Segoe UI,sans-serif}
main{max-width:960px;margin:0 auto;padding:24px 16px}
h1{margin:0 0 4px;font-size:24px} h2{font-size:18px;margin:28px 0 8px} p.meta{color:var(--muted);margin:0}
.verdict{display:inline-block;margin-top:12px;padding:4px 12px;border-radius:999px;font-weight:600;color:#fff;background:${allOk ? 'var(--ok)' : 'var(--bad)'}}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:16px}
.card{background:var(--card);border:1px solid var(--line);border-radius:8px;padding:12px}
.card b{display:block;font-size:22px;font-variant-numeric:tabular-nums} .card span{color:var(--muted);font-size:13px}
.scroll{overflow-x:auto} table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}
th,td{text-align:left;padding:6px 10px;border-bottom:1px solid var(--line);white-space:nowrap} th{color:var(--muted);font-weight:600}
.ok{color:var(--ok);font-weight:600} .bad{color:var(--bad);font-weight:600}
</style></head><body><main>
<h1>k6 ${esc(name)} test — restful-booker</h1>
<p class="meta">${esc(new Date().toISOString())} · ${esc(data.options?.summaryTimeUnit ?? '')}k6 handleSummary report</p>
<span class="verdict">${allOk ? 'All thresholds passed' : 'Threshold(s) failed'}</span>
<div class="cards">
<div class="card"><b>${m.http_reqs.values.count}</b><span>requests (${m.http_reqs.values.rate.toFixed(1)}/s)</span></div>
<div class="card"><b>${pct(m.http_req_failed.values.rate)}</b><span>failed requests</span></div>
<div class="card"><b>${fmt(d['p(95)'])}</b><span>p95 latency</span></div>
<div class="card"><b>${fmt(d.med)}</b><span>median latency</span></div>
<div class="card"><b>${m.vus_max?.values.max ?? '–'}</b><span>max VUs</span></div>
</div>
<h2>Thresholds</h2><div class="scroll"><table><tr><th>Metric</th><th>Rule</th><th>Result</th></tr>
${thresholds.map((t) => row([esc(t.metric), esc(t.rule), `<span class="${t.ok ? 'ok' : 'bad'}">${t.ok ? 'pass' : 'fail'}</span>`])).join('\n')}
</table></div>
<h2>Latency by endpoint</h2><div class="scroll"><table><tr><th>Endpoint</th><th>avg</th><th>median</th><th>p95</th><th>p99</th><th>max</th></tr>
${row(['<b>All requests</b>', fmt(d.avg), fmt(d.med), fmt(d['p(95)']), fmt(d['p(99)']), fmt(d.max)])}
${endpointRows(m).map((r) => row([esc(r.name), fmt(r.v.avg), fmt(r.v.med), fmt(r.v['p(95)']), fmt(r.v['p(99)']), fmt(r.v.max)])).join('\n')}
</table></div>
<h2>Checks</h2><div class="scroll"><table><tr><th>Check</th><th>Passed</th><th>Failed</th></tr>
${checks.map((c) => row([esc(c.name), c.passes, `<span class="${c.fails ? 'bad' : ''}">${c.fails}</span>`])).join('\n')}
</table></div>
</main></body></html>`;
}

/** Returns a handleSummary() that writes text, JSON and HTML reports to results/. */
export function summaryFor(name) {
  return (data) => {
    const thresholds = collectThresholds(data.metrics);
    const checks = collectChecks(data.root_group);
    return {
      stdout: text(name, data, thresholds, checks),
      // setup_data holds the auth token; keep it out of saved reports
      [`results/${name}-summary.json`]: JSON.stringify({ ...data, setup_data: undefined }, null, 2),
      [`results/${name}-summary.html`]: html(name, data, thresholds, checks),
    };
  };
}
