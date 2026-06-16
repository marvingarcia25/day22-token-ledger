let trendChart, commandsChart;

function source() {
  return document.getElementById('demoToggle').checked ? 'demo' : 'live';
}

async function getJson(path) {
  const res = await fetch(`${path}?source=${source()}`);
  return res.json();
}

function fmt(n) { return Number(n).toLocaleString(); }

async function renderOverview() {
  const { data, error } = await getJson('/api/overview');
  const note = document.getElementById('overviewNote');
  const kpis = document.getElementById('kpis');
  if (error || !data || !data.summary) {
    kpis.innerHTML = ''; note.textContent = error || 'No data yet — keep using RTK.';
    if (trendChart) trendChart.destroy();
    return;
  }
  note.textContent = '';
  const s = data.summary;
  kpis.innerHTML = `
    <div class="kpi"><div class="val">${fmt(s.total_saved)}</div><div class="lbl">tokens saved</div></div>
    <div class="kpi"><div class="val">${s.avg_savings_pct.toFixed(1)}%</div><div class="lbl">efficiency</div></div>
    <div class="kpi"><div class="val">${fmt(s.total_commands)}</div><div class="lbl">commands</div></div>
    <div class="kpi"><div class="val">${(s.total_time_ms/1000).toFixed(1)}s</div><div class="lbl">exec time</div></div>`;
  const daily = data.daily || [];
  if (trendChart) trendChart.destroy();
  trendChart = new Chart(document.getElementById('trendChart'), {
    type: 'line',
    data: { labels: daily.map(d => d.date),
      datasets: [{ label: 'Tokens saved', data: daily.map(d => d.saved_tokens),
        borderColor: '#37d39b', backgroundColor: 'rgba(55,211,155,.15)', fill: true, tension: .3 }] },
    options: { plugins: { legend: { display: false } } },
  });
}

async function renderCommands() {
  const { data, error } = await getJson('/api/commands');
  const note = document.getElementById('commandsNote');
  if (error || !data || data.length === 0) {
    note.textContent = error || 'No command data yet — keep using RTK.';
    if (commandsChart) commandsChart.destroy();
    return;
  }
  note.textContent = '';
  if (commandsChart) commandsChart.destroy();
  commandsChart = new Chart(document.getElementById('commandsChart'), {
    type: 'bar',
    data: { labels: data.map(c => c.command),
      datasets: [{ label: 'Tokens saved', data: data.map(c => c.saved), backgroundColor: '#5b8cff' }] },
    options: { indexAxis: 'y', plugins: { legend: { display: false } } },
  });
}

async function renderQuota() {
  const { data, error } = await getJson('/api/quota');
  const block = document.getElementById('quotaBlock');
  const note = document.getElementById('quotaNote');
  if (error || !data || data.tokensSaved == null) {
    block.innerHTML = ''; note.textContent = error || 'No quota data yet — keep using RTK.';
    return;
  }
  note.textContent = '';
  block.innerHTML = `
    <div class="row"><span>Subscription tier</span><strong>${data.tier} ($${data.tierPriceUsd}/mo)</strong></div>
    <div class="row"><span>Estimated monthly quota</span><strong>${data.monthlyQuota}</strong></div>
    <div class="row"><span>Tokens saved</span><strong>${fmt(data.tokensSaved)}</strong></div>
    <div class="row"><span>Quota preserved</span><strong>${data.quotaPreservedPct}%</strong></div>
    <div class="row"><span>Est. value</span><strong>$${(data.estimatedValueUsd || 0).toFixed(2)}</strong></div>`;
}

async function renderDiscover() {
  const { data, error } = await getJson('/api/discover');
  const tbody = document.querySelector('#discoverTable tbody');
  const note = document.getElementById('discoverNote');
  const rows = data && data.supported ? data.supported : [];
  if (error || rows.length === 0) {
    tbody.innerHTML = '';
    note.textContent = error || 'No missed savings found — you are using RTK well.';
    return;
  }
  note.textContent = `${data.sessions_scanned} sessions scanned`;
  tbody.innerHTML = rows.map(r => `
    <tr><td><code>${r.suggestion || r.command}</code></td>
        <td>${r.count ? r.count + '×' : ''}</td>
        <td>${r.est_saved ? '~' + fmt(r.est_saved) : ''}</td></tr>`).join('');
}

async function renderAll() {
  await Promise.all([renderOverview(), renderCommands(), renderQuota(), renderDiscover()]);
}

document.getElementById('demoToggle').addEventListener('change', renderAll);
renderAll();
