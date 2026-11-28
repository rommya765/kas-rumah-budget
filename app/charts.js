// charts.js — KasRumah charts drawn as inline SVG from live data (no library).
// Donut: share of spending per category. Bars: income vs expense per month.

export function donutChart(byCategory, categories, total) {
  const size = 220;
  const radius = 84;
  const stroke = 30;
  const centre = size / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  let segments = "";
  let legend = "";
  const entries = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);
  for (const [catId, amount] of entries) {
    const cat = categories.find((c) => c.id === catId);
    if (!cat || !total) continue;
    const frac = amount / total;
    const dash = frac * circumference;
    segments += `<circle cx="${centre}" cy="${centre}" r="${radius}" fill="none" stroke="${cat.color}" stroke-width="${stroke}" stroke-dasharray="${dash.toFixed(1)} ${(circumference - dash).toFixed(1)}" stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 ${centre} ${centre})"></circle>`;
    offset += dash;
    legend += `<li><span class="dot" style="background:${cat.color}"></span>${cat.label}<strong>${Math.round(frac * 100)}%</strong></li>`;
  }
  return `<div class="chart-flex"><svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="Grafik donat pengeluaran per kategori">${segments}<text x="${centre}" y="${centre - 6}" text-anchor="middle" class="donut-total">Total keluar</text><text x="${centre}" y="${centre + 18}" text-anchor="middle" class="donut-value">${entries.length} kategori</text></svg><ul class="legend">${legend}</ul></div>`;
}

export function monthlyBars(history, currentExpense) {
  const rows = history.map((h) => ({ ...h }));
  if (rows.length) rows[rows.length - 1].expense = currentExpense;
  const max = Math.max(...rows.map((r) => Math.max(r.income, r.expense)), 1);
  const width = 520;
  const height = 190;
  const gap = 14;
  const barW = Math.floor((width - gap * (rows.length + 1)) / (rows.length * 2));
  let bars = "";
  rows.forEach((r, i) => {
    const x0 = gap + i * (barW * 2 + gap);
    const hi = Math.round((r.income / max) * (height - 42));
    const he = Math.round((r.expense / max) * (height - 42));
    bars += `<rect x="${x0}" y="${height - 24 - hi}" width="${barW}" height="${hi}" rx="4" fill="#0e7c66"></rect>`;
    bars += `<rect x="${x0 + barW + 3}" y="${height - 24 - he}" width="${barW}" height="${he}" rx="4" fill="#e4572e"></rect>`;
    bars += `<text x="${x0 + barW}" y="${height - 6}" text-anchor="middle" class="bar-label">${r.month.split(" ")[0]}</text>`;
  });
  return `<svg viewBox="0 0 ${width} ${height}" class="bars" role="img" aria-label="Grafik batang pemasukan dan pengeluaran 6 bulan terakhir">${bars}</svg><p class="chart-key"><span class="dot" style="background:#0e7c66"></span> Pemasukan &nbsp; <span class="dot" style="background:#e4572e"></span> Pengeluaran</p>`;
}
