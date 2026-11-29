// main.js — KasRumah router and interaction wiring.
// Hash routes: #/ dashboard, #/transaksi, #/anggaran, #/target, #/laporan.
// The transaction dialog, search, budget limits, goal top-ups, export/import
// and reset all mutate the shared state from store.js and re-render.

import { CATEGORIES } from "./data.js";
import { loadState, saveState, resetState, addTransaction, updateTransaction, deleteTransaction, addGoalSaving, setBudgetLimit, exportJson, importJson } from "./store.js";
import { dashboardView, transactionsView, budgetsView, goalsView, reportView } from "./views.js";

let state = loadState();
let searchText = "";
let editingId = null;

const app = document.getElementById("app");
const dialog = document.getElementById("tx-dialog");
const form = document.getElementById("tx-form");

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, "");
  if (hash.startsWith("transaksi")) return "transaksi";
  if (hash.startsWith("anggaran")) return "anggaran";
  if (hash.startsWith("target")) return "target";
  if (hash.startsWith("laporan")) return "laporan";
  return "dashboard";
}

function render() {
  const route = currentRoute();
  document.querySelectorAll("[data-nav]").forEach((a) => {
    a.classList.toggle("active", a.dataset.nav === route);
  });
  if (route === "transaksi") app.innerHTML = transactionsView(state, searchText);
  else if (route === "anggaran") app.innerHTML = budgetsView(state);
  else if (route === "target") app.innerHTML = goalsView(state);
  else if (route === "laporan") app.innerHTML = reportView(state);
  else app.innerHTML = dashboardView(state);
  wireView();
}

function fillCategoryOptions(selected) {
  const select = document.getElementById("f-category");
  select.innerHTML = CATEGORIES.map((c) => `<option value="${c.id}" ${c.id === selected ? "selected" : ""}>${c.label}</option>`).join("");
}

function openDialog(tx) {
  editingId = tx ? tx.id : null;
  document.getElementById("tx-form-title").textContent = tx ? "Edit transaksi" : "Catat transaksi";
  document.getElementById("f-type").value = tx ? tx.type : "expense";
  document.getElementById("f-note").value = tx ? tx.note : "";
  document.getElementById("f-amount").value = tx ? tx.amount : "";
  document.getElementById("f-date").value = tx ? tx.date : "2026-11-28";
  document.getElementById("f-member").value = tx ? tx.member : "Bersama";
  document.getElementById("tx-msg").textContent = "";
  fillCategoryOptions(tx ? tx.category : "makan");
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function closeDialog() {
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

function wireView() {
  const search = document.getElementById("tx-search");
  if (search) {
    search.addEventListener("input", () => {
      searchText = search.value;
      const pos = search.selectionStart;
      render();
      const again = document.getElementById("tx-search");
      if (again) { again.focus(); again.setSelectionRange(pos, pos); }
    });
  }
  const addBtn = document.getElementById("add-tx");
  if (addBtn) addBtn.addEventListener("click", () => openDialog(null));

  app.querySelectorAll("[data-edit]").forEach((btn) => btn.addEventListener("click", () => {
    const tx = state.transactions.find((t) => t.id === btn.dataset.edit);
    if (tx) openDialog(tx);
  }));
  app.querySelectorAll("[data-delete]").forEach((btn) => btn.addEventListener("click", () => {
    deleteTransaction(state, btn.dataset.delete);
    render();
  }));
  app.querySelectorAll("[data-budget-save]").forEach((btn) => btn.addEventListener("click", () => {
    const input = app.querySelector(`[data-budget-input="${btn.dataset.budgetSave}"]`);
    const value = Number(input && input.value);
    if (value > 0) { setBudgetLimit(state, btn.dataset.budgetSave, value); render(); }
  }));
  app.querySelectorAll("[data-goal-add]").forEach((btn) => btn.addEventListener("click", () => {
    const input = app.querySelector(`[data-goal-input="${btn.dataset.goalAdd}"]`);
    const value = Number(input && input.value);
    if (value >= 1000) { addGoalSaving(state, btn.dataset.goalAdd, value); render(); }
  }));

  const exportBtn = document.getElementById("export-btn");
  if (exportBtn) exportBtn.addEventListener("click", () => {
    const blob = new Blob([exportJson(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "kasrumah-data.json"; a.click();
    URL.revokeObjectURL(url);
    const msg = document.getElementById("io-msg");
    if (msg) msg.textContent = "Data diekspor ke kasrumah-data.json — simpan sebagai cadangan.";
  });
  const importFile = document.getElementById("import-file");
  if (importFile) importFile.addEventListener("change", async () => {
    const file = importFile.files[0];
    if (!file) return;
    try {
      state = importJson(await file.text());
      saveState(state);
      render();
    } catch {
      const msg = document.getElementById("io-msg");
      if (msg) msg.textContent = "Impor gagal: file bukan cadangan KasRumah yang valid.";
    }
  });
  const printBtn = document.getElementById("print-report");
  if (printBtn) printBtn.addEventListener("click", () => window.print());
  const resetBtn = document.getElementById("reset-btn");
  if (resetBtn) resetBtn.addEventListener("click", () => { state = resetState(); searchText = ""; render(); });
}

document.getElementById("quick-add").addEventListener("click", () => openDialog(null));
document.getElementById("tx-cancel").addEventListener("click", closeDialog);
document.getElementById("f-type").addEventListener("change", (e) => {
  const kind = e.target.value === "income" ? "income" : "expense";
  fillCategoryOptions(kind === "income" ? "gaji" : "makan");
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const tx = {
    type: document.getElementById("f-type").value,
    note: document.getElementById("f-note").value.trim(),
    category: document.getElementById("f-category").value,
    amount: Number(document.getElementById("f-amount").value),
    date: document.getElementById("f-date").value,
    member: document.getElementById("f-member").value,
  };
  if (!tx.note || !(tx.amount > 0) || !tx.date) {
    document.getElementById("tx-msg").textContent = "Isi keterangan, jumlah di atas 0, dan tanggal dulu ya.";
    return;
  }
  if (editingId) updateTransaction(state, editingId, tx);
  else addTransaction(state, tx);
  closeDialog();
  if (currentRoute() !== "transaksi") location.hash = "#/transaksi";
  render();
});

window.addEventListener("hashchange", render);
render();
