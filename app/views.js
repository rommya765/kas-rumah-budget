// views.js — KasRumah page renderers: dashboard, transactions, budgets, goals.
// Every view reads the live state, so adding a transaction updates all figures.

import { CATEGORIES, UPCOMING_BILLS, MONTHLY_HISTORY, HOUSEHOLD_TIPS } from "./data.js";
import { formatRupiah, formatDateId, percent, escapeHtml } from "./format.js";
import { donutChart, monthlyBars } from "./charts.js";
import { summarise } from "./store.js";

export function categoryLabel(id) {
  const cat = CATEGORIES.find((c) => c.id === id);
  return cat ? cat.label : id;
}

function budgetRows(state, summary) {
  return state.budgets.map((b) => {
    const spent = summary.byCategory[b.category] || 0;
    const pct = percent(spent, b.limit);
    const left = b.limit - spent;
    const tone = spent > b.limit ? "over" : pct >= 80 ? "warn" : "ok";
    return { ...b, spent, pct, left, tone, label: categoryLabel(b.category) };
  });
}

export function budgetHealthMessage(rows) {
  const spendRows = rows.filter((r) => r.category !== "tabungan");
  const over = spendRows.filter((r) => r.tone === "over");
  const warn = spendRows.filter((r) => r.tone === "warn");
  if (over.length) return "Perhatian: " + over.map((r) => r.label).join(", ") + " sudah melewati batas bulan ini. Alihkan belanja berikutnya ke pos yang masih hijau.";
  if (warn.length) return "Hampir penuh: " + warn.map((r) => r.label).join(", ") + " sudah di atas 80%. Sisakan ruang sampai tanggal 30.";
  return "Semua pos anggaran masih hijau bulan ini. Pertahankan ritme belanja mingguan seperti sekarang.";
}

export function dashboardView(state) {
  const s = summarise(state.transactions);
  const savingRate = s.income ? Math.round((s.balance / s.income) * 100) : 0;
  const rows = budgetRows(state, s);
  const needs = rows.filter((r) => ["makan", "tagihan", "pendidikan", "transport"].includes(r.category)).reduce((a, r) => a + r.spent, 0);
  const wants = rows.filter((r) => ["hiburan", "belanja"].includes(r.category)).reduce((a, r) => a + r.spent, 0);
  const saved = s.byCategory["tabungan"] || 0;
  const recent = state.transactions.slice(0, 6).map(txRow).join("");
  const bills = UPCOMING_BILLS.map((b) => `<li><div><strong>${b.name}</strong><small>Jatuh tempo ${formatDateId(b.due)} · ${b.status}</small></div><b>${formatRupiah(b.amount)}</b></li>`).join("");
  const goalLines = state.goals.map((g) => {
    const p = percent(g.saved, g.target);
    return `<div class="budget-line"><div class="budget-head"><span>${escapeHtml(g.name)}</span><span>${formatRupiah(g.saved)} / ${formatRupiah(g.target)}</span></div>
    <div class="bar-track"><div class="bar-fill ok" style="width:${p}%"></div></div>
    <small>${p}% terkumpul · sisa ${formatRupiah(g.target - g.saved)} lagi</small></div>`;
  }).join("");
  const topBudgets = rows.slice(0, 5).map((r) => `
    <div class="budget-line"><div class="budget-head"><span>${r.label}</span><span>${formatRupiah(r.spent)} / ${formatRupiah(r.limit)}</span></div>
    <div class="bar-track"><div class="bar-fill ${r.tone}" style="width:${r.pct}%"></div></div>
    <small class="${r.tone}-text">${r.left >= 0 ? "Sisa " + formatRupiah(r.left) : "Lewat " + formatRupiah(-r.left)} · ${r.pct}% terpakai</small></div>`).join("");
  return `
  <section class="hero">
    <div><p class="hero-kicker">November 2026 · Keluarga di Depok</p>
    <h1>Uang keluarga bulan ini terkendali.</h1>
    <p>Masuk ${formatRupiah(s.income)}, keluar ${formatRupiah(s.expense)}, tersisa <strong>${formatRupiah(s.balance)}</strong>. Rasio tabungan ${savingRate}% — di atas target sehat 20%.</p></div>
    <div class="hero-actions"><a class="btn btn-light" href="#/transaksi">Lihat transaksi</a><a class="btn btn-outline-light" href="#/anggaran">Cek anggaran</a></div>
  </section>
  <section class="stat-grid" aria-label="Ringkasan bulan ini">
    <article class="stat"><small>Pemasukan</small><strong class="income">${formatRupiah(s.income)}</strong><span>2 gaji + usaha kue</span></article>
    <article class="stat"><small>Pengeluaran</small><strong class="expense">${formatRupiah(s.expense)}</strong><span>${state.transactions.filter((t) => t.type === "expense").length} transaksi tercatat</span></article>
    <article class="stat"><small>Sisa bulan ini</small><strong>${formatRupiah(s.balance)}</strong><span>Bisa dialihkan ke dana darurat</span></article>
    <article class="stat"><small>Rasio tabungan</small><strong>${savingRate}%</strong><span>Target keluarga: 20%</span></article>
  </section>
  <section class="card health"><h2>Cek kesehatan anggaran</h2><p>${budgetHealthMessage(rows)}</p></section>
  <section class="card"><h2>Target tabungan</h2>${goalLines}<a class="textlink" href="#/target">Kelola target dan tambah setoran</a></section>
  <section class="grid-2">
    <article class="card"><h2>Pengeluaran per kategori</h2>${donutChart(s.byCategory, CATEGORIES, s.expense)}</article>
    <article class="card"><h2>Anggaran teratas</h2>${topBudgets}<a class="textlink" href="#/anggaran">Semua anggaran dan sisa per kategori</a></article>
  </section>
  <section class="grid-2">
    <article class="card"><h2>6 bulan terakhir</h2>${monthlyBars(MONTHLY_HISTORY, s.expense)}
      <p class="muted">Aturan 50/30/20 bulan ini — kebutuhan ${formatRupiah(needs)}, keinginan ${formatRupiah(wants)}, tabungan ${formatRupiah(saved)}.</p></article>
    <article class="card"><h2>Tagihan berikutnya</h2><ul class="bill-list">${bills}</ul>
      <p class="muted">Total tagihan awal Desember: ${formatRupiah(UPCOMING_BILLS.reduce((a, b) => a + b.amount, 0))}. Sudah disiapkan dari sisa bulan ini.</p></article>
  </section>
  <section class="card"><h2>Transaksi terbaru</h2><div class="tx-list">${recent}</div><a class="textlink" href="#/transaksi">Kelola, cari, edit dan hapus transaksi</a></section>`;
}

function txRow(t) {
  const sign = t.type === "income" ? "+" : "−";
  const cls = t.type === "income" ? "income" : "expense";
  return `<div class="tx-row"><div class="tx-main"><strong>${escapeHtml(t.note)}</strong><small>${categoryLabel(t.category)} · ${formatDateId(t.date)} · ${escapeHtml(t.member)}</small></div>
  <b class="${cls}">${sign} ${formatRupiah(t.amount)}</b>
  <span class="tx-actions"><button type="button" class="mini" data-edit="${t.id}">Edit</button><button type="button" class="mini danger" data-delete="${t.id}">Hapus</button></span></div>`;
}

export function transactionsView(state, filterText) {
  const q = (filterText || "").toLowerCase();
  const list = state.transactions.filter((t) => !q || t.note.toLowerCase().includes(q) || categoryLabel(t.category).toLowerCase().includes(q));
  const s = summarise(state.transactions);
  return `
  <section class="page-head"><h1>Transaksi</h1><p>Semua pemasukan dan pengeluaran keluarga. Tambah, edit, atau hapus — ringkasan di seluruh situs langsung berubah.</p></section>
  <section class="toolbar card">
    <label class="search">Cari transaksi <input id="tx-search" type="search" placeholder="cth. bensin, SPP, pasar" value="${escapeHtml(filterText || "")}"></label>
    <div class="toolbar-btns">
      <button class="btn btn-primary" id="add-tx" type="button">+ Tambah transaksi</button>
      <button class="btn btn-ghost" id="export-btn" type="button">Ekspor JSON</button>
      <label class="btn btn-ghost file-btn">Impor JSON <input id="import-file" type="file" accept="application/json" hidden></label>
      <button class="btn btn-ghost" id="reset-btn" type="button">Muat ulang contoh</button>
    </div>
    <p class="muted" id="io-msg" role="status"></p>
  </section>
  <section class="stat-grid small">
    <article class="stat"><small>Total masuk</small><strong class="income">${formatRupiah(s.income)}</strong></article>
    <article class="stat"><small>Total keluar</small><strong class="expense">${formatRupiah(s.expense)}</strong></article>
    <article class="stat"><small>Saldo berjalan</small><strong>${formatRupiah(s.balance)}</strong></article>
  </section>
  <section class="card"><h2>${list.length} transaksi ${q ? "ditemukan" : "bulan November 2026"}</h2><div class="tx-list">${list.map(txRow).join("") || "<p>Belum ada transaksi yang cocok. Coba kata kunci lain atau tambah transaksi baru.</p>"}</div></section>`;
}

export function budgetsView(state) {
  const s = summarise(state.transactions);
  const rows = budgetRows(state, s);
  const cards = rows.map((r) => `
    <article class="card budget-card"><div class="budget-head"><h2>${r.label}</h2><span class="pill ${r.tone}">${r.pct}%</span></div>
    <div class="bar-track big"><div class="bar-fill ${r.tone}" style="width:${r.pct}%"></div></div>
    <p>Terpakai <strong>${formatRupiah(r.spent)}</strong> dari ${formatRupiah(r.limit)}.<br>
    <span class="${r.tone}-text">${r.left >= 0 ? "Masih aman — sisa " + formatRupiah(r.left) + " sampai akhir bulan." : "Sudah lewat " + formatRupiah(-r.left) + " — kurangi pos ini minggu ini."}</span></p>
    <label class="limit-edit">Ubah batas (Rp) <span><input type="number" min="0" step="50000" value="${r.limit}" data-budget-input="${r.category}"><button type="button" class="mini" data-budget-save="${r.category}">Simpan</button></span></label>
    </article>`).join("");
  const tips = HOUSEHOLD_TIPS.map((t) => `<article class="card tip"><h3>${t.title}</h3><p>${t.body}</p></article>`).join("");
  return `
  <section class="page-head"><h1>Anggaran per kategori</h1><p>Batas bulanan seperti amplop: hijau aman, kuning mulai 80%, merah bila lewat. Ubah batas langsung di kartunya — indikator sisa ikut berubah.</p></section>
  <section class="stat-grid small">
    <article class="stat"><small>Total batas semua pos</small><strong>${formatRupiah(rows.reduce((a, r) => a + r.limit, 0))}</strong></article>
    <article class="stat"><small>Total terpakai</small><strong class="expense">${formatRupiah(rows.reduce((a, r) => a + r.spent, 0))}</strong></article>
    <article class="stat"><small>Total sisa amplop</small><strong>${formatRupiah(rows.reduce((a, r) => a + Math.max(0, r.left), 0))}</strong></article>
  </section>
  <section class="budget-grid">${cards}</section>
  <section class="page-head"><h2>Cara keluarga ini menjaga anggaran</h2></section>
  <section class="budget-grid">${tips}</section>`;
}

export function reportView(state) {
  const s = summarise(state.transactions);
  const savingRate = s.income ? Math.round((s.balance / s.income) * 100) : 0;
  const rows = budgetRows(state, s);
  const catRows = rows.map((r) => `
    <div class="budget-line"><div class="budget-head"><span>${r.label}</span><span>${formatRupiah(r.spent)} dari ${formatRupiah(r.limit)}</span></div>
    <div class="bar-track"><div class="bar-fill ${r.tone}" style="width:${r.pct}%"></div></div>
    <small class="${r.tone}-text">${r.left >= 0 ? "Sisa " + formatRupiah(r.left) : "Lewat " + formatRupiah(-r.left)} · ${r.pct}% dari batas</small></div>`).join("");
  const needs = rows.filter((r) => ["makan", "tagihan", "pendidikan", "transport"].includes(r.category)).reduce((a, r) => a + r.spent, 0);
  const wants = rows.filter((r) => ["hiburan", "belanja"].includes(r.category)).reduce((a, r) => a + r.spent, 0);
  const saved = s.byCategory["tabungan"] || 0;
  const pctOf = (v) => (s.income ? Math.round((v / s.income) * 100) : 0);
  const rule = [
    { name: "Kebutuhan (target ≤50%)", value: needs, tone: pctOf(needs) <= 50 ? "ok" : "over" },
    { name: "Keinginan (target ≤30%)", value: wants, tone: pctOf(wants) <= 30 ? "ok" : "over" },
    { name: "Tabungan (target ≥20%)", value: saved, tone: pctOf(saved) >= 20 ? "ok" : "warn" },
  ].map((r) => `
    <div class="budget-line"><div class="budget-head"><span>${r.name}</span><span>${formatRupiah(r.value)} · ${pctOf(r.value)}% dari pemasukan</span></div>
    <div class="bar-track"><div class="bar-fill ${r.tone}" style="width:${Math.min(100, pctOf(r.value))}%"></div></div></div>`).join("");
  const history = MONTHLY_HISTORY.map((m) => `<div class="budget-line"><div class="budget-head"><span>${m.month}</span><span>Masuk ${formatRupiah(m.income)} · Keluar ${formatRupiah(m.expense)} · Sisa ${formatRupiah(m.income - m.expense)}</span></div></div>`).join("");
  const biggest = state.transactions.filter((t) => t.type === "expense").slice().sort((a, b) => b.amount - a.amount).slice(0, 5).map(txRow).join("");
  return `
  <section class="page-head"><h1>Laporan bulan November 2026</h1><p>Ringkasan resmi keluarga untuk dibagikan atau dicetak: realisasi per kategori melawan batasnya, uji aturan 50/30/20, tren enam bulan, dan pengeluaran terbesar. Semua angka dihitung langsung dari transaksi yang tercatat.</p></section>
  <section class="stat-grid">
    <article class="stat"><small>Pemasukan</small><strong class="income">${formatRupiah(s.income)}</strong><span>${state.transactions.filter((t) => t.type === "income").length} pemasukan</span></article>
    <article class="stat"><small>Pengeluaran</small><strong class="expense">${formatRupiah(s.expense)}</strong><span>${state.transactions.filter((t) => t.type === "expense").length} pengeluaran</span></article>
    <article class="stat"><small>Sisa</small><strong>${formatRupiah(s.balance)}</strong><span>Rasio tabungan ${savingRate}%</span></article>
    <article class="stat"><small>Tagihan awal Desember</small><strong>${formatRupiah(UPCOMING_BILLS.reduce((a, b) => a + b.amount, 0))}</strong><span>${UPCOMING_BILLS.length} tagihan terjadwal</span></article>
  </section>
  <section class="card"><h2>Realisasi per kategori</h2>${catRows}</section>
  <section class="grid-2">
    <article class="card"><h2>Uji aturan 50/30/20</h2>${rule}<p class="muted">Keluarga lolos bulan ini: kebutuhan ${pctOf(needs)}%, keinginan ${pctOf(wants)}%, tabungan ${pctOf(saved)}% dari pemasukan.</p></article>
    <article class="card"><h2>Tren enam bulan</h2>${history}<p class="muted">November berjalan: masuk ${formatRupiah(s.income)}, keluar ${formatRupiah(s.expense)}.</p></article>
  </section>
  <section class="card"><h2>Lima pengeluaran terbesar</h2><div class="tx-list">${biggest}</div></section>
  <section class="card"><h2>Kesimpulan keluarga</h2><p>${budgetHealthMessage(rows)} Sisa ${formatRupiah(s.balance)} diarahkan dulu ke Dana darurat (target Rp30.000.000), sisanya ke Liburan Yogyakarta. Laporan ini dibuat dari data lokal di browser — tidak ada data yang dikirim ke mana pun.</p>
  <button class="btn btn-primary" id="print-report" type="button">Cetak / simpan PDF laporan</button></section>`;
}

export function goalsView(state) {
  const cards = state.goals.map((g) => {
    const pct = percent(g.saved, g.target);
    return `<article class="card goal-card"><div class="budget-head"><h2>${escapeHtml(g.name)}</h2><span class="pill ok">${pct}%</span></div>
    <div class="bar-track big"><div class="bar-fill ok" style="width:${pct}%"></div></div>
    <p>Terkumpul <strong>${formatRupiah(g.saved)}</strong> dari target ${formatRupiah(g.target)}.<br>Sisa ${formatRupiah(g.target - g.saved)} lagi.</p>
    <p class="muted">${escapeHtml(g.note)}</p>
    <div class="goal-add"><input type="number" min="10000" step="10000" placeholder="Tambah tabungan (Rp)" data-goal-input="${g.id}"><button type="button" class="btn btn-primary btn-small" data-goal-add="${g.id}">+ Tambah</button></div>
    </article>`;
  }).join("");
  const totalSaved = state.goals.reduce((a, g) => a + g.saved, 0);
  const totalTarget = state.goals.reduce((a, g) => a + g.target, 0);
  return `
  <section class="page-head"><h1>Target tabungan</h1><p>Empat tujuan keluarga berjalan bersamaan. Total terkumpul ${formatRupiah(totalSaved)} dari ${formatRupiah(totalTarget)} — tambah setoran di kartu mana pun dan progresnya langsung naik.</p></section>
  <section class="budget-grid">${cards}</section>
  <section class="card"><h2>Urutan prioritas keluarga</h2>
  <ol class="priority"><li><strong>Dana darurat dulu</strong> — sampai 6 bulan pengeluaran, sebelum liburan dan renovasi dipercepat.</li>
  <li><strong>Otomatis di hari gajian</strong> — setor tanggal 2 setiap bulan, sebelum belanja apa pun.</li>
  <li><strong>Satu target selesai, satu dibuka</strong> — laptop Ibu selesai, barulah target berikutnya ditambah.</li></ol></section>`;
}
