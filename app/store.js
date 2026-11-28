// store.js — KasRumah persistence: localStorage CRUD for transactions and goals.
// Data never leaves the browser. Export/import JSON lives here too.

import { SEED_TRANSACTIONS, SEED_GOALS, MONTHLY_BUDGETS } from "./data.js";

const STORAGE_KEY = "kasrumah-v1";

function seedState() {
  return {
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    budgets: MONTHLY_BUDGETS.map((b) => ({ ...b })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals)) return seedState();
    return parsed;
  } catch {
    return seedState();
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(STORAGE_KEY);
  return seedState();
}

export function addTransaction(state, tx) {
  const item = { ...tx, id: "t" + Date.now().toString(36) + Math.floor(Math.random() * 999) };
  state.transactions.unshift(item);
  saveState(state);
  return item;
}

export function updateTransaction(state, id, tx) {
  const idx = state.transactions.findIndex((t) => t.id === id);
  if (idx >= 0) state.transactions[idx] = { ...state.transactions[idx], ...tx };
  saveState(state);
}

export function deleteTransaction(state, id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState(state);
}

export function addGoalSaving(state, goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (goal) goal.saved = Math.min(goal.target, goal.saved + amount);
  saveState(state);
  return goal;
}

export function setBudgetLimit(state, category, limit) {
  const row = state.budgets.find((b) => b.category === category);
  if (row) row.limit = limit;
  saveState(state);
}

export function exportJson(state) {
  return JSON.stringify(state, null, 2);
}

export function importJson(text) {
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.goals) || !Array.isArray(parsed.budgets)) {
    throw new Error("Format file tidak dikenal");
  }
  return parsed;
}

export function summarise(transactions) {
  let income = 0;
  let expense = 0;
  const byCategory = {};
  for (const t of transactions) {
    if (t.type === "income") income += t.amount;
    else {
      expense += t.amount;
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    }
  }
  return { income, expense, balance: income - expense, byCategory };
}
