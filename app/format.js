// format.js — rupiah and date formatting for KasRumah (id-ID, no external libs).

export function formatRupiah(value) {
  const n = Math.round(Number(value) || 0);
  return "Rp" + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function formatRupiahShort(value) {
  const n = Number(value) || 0;
  if (Math.abs(n) >= 1000000) return "Rp" + (n / 1000000).toFixed(n % 1000000 === 0 ? 0 : 1).replace(".", ",") + " jt";
  if (Math.abs(n) >= 1000) return "Rp" + Math.round(n / 1000) + " rb";
  return formatRupiah(n);
}

export function formatDateId(iso) {
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
  const parts = String(iso).split("-");
  if (parts.length !== 3) return iso;
  return Number(parts[2]) + " " + months[Number(parts[1]) - 1] + " " + parts[0];
}

export function percent(part, whole) {
  if (!whole) return 0;
  return Math.min(100, Math.round((part / whole) * 100));
}

export function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
