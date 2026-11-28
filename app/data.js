// data.js — KasRumah seed data: categories, budgets, bills, goals and a realistic
// November 2026 month for an Indonesian family in Depok (two earners, one child).
// All figures in rupiah. This file is content only; store.js owns persistence.

export const CATEGORIES = [
  { id: "gaji", label: "Gaji & tunjangan", kind: "income", color: "#0e7c66" },
  { id: "usaha", label: "Usaha sampingan", kind: "income", color: "#2a9d8f" },
  { id: "makan", label: "Makan & dapur", kind: "expense", color: "#e4572e" },
  { id: "belanja", label: "Belanja rumah", kind: "expense", color: "#f2b33d" },
  { id: "transport", label: "Transport & bensin", kind: "expense", color: "#457b9d" },
  { id: "tagihan", label: "Listrik, air & internet", kind: "expense", color: "#6d597a" },
  { id: "pendidikan", label: "Pendidikan anak", kind: "expense", color: "#1d3557" },
  { id: "kesehatan", label: "Kesehatan", kind: "expense", color: "#b56576" },
  { id: "hiburan", label: "Hiburan & makan di luar", kind: "expense", color: "#e88ca0" },
  { id: "tabungan", label: "Tabungan & investasi", kind: "expense", color: "#0e7c66" },
  { id: "lainnya", label: "Lainnya", kind: "expense", color: "#8a8d93" },
];

export const MONTHLY_BUDGETS = [
  { category: "makan", limit: 2800000 },
  { category: "belanja", limit: 1200000 },
  { category: "transport", limit: 900000 },
  { category: "tagihan", limit: 1150000 },
  { category: "pendidikan", limit: 850000 },
  { category: "kesehatan", limit: 600000 },
  { category: "hiburan", limit: 700000 },
  { category: "tabungan", limit: 2000000 },
  { category: "lainnya", limit: 500000 },
];

export const SEED_TRANSACTIONS = [
  { id: "t01", type: "income", category: "gaji", note: "Gaji Ayah — November", amount: 8500000, date: "2026-11-01", member: "Ayah" },
  { id: "t02", type: "income", category: "gaji", note: "Gaji Ibu — November", amount: 3650000, date: "2026-11-01", member: "Ibu" },
  { id: "t03", type: "income", category: "usaha", note: "Jualan kue titip warung", amount: 700000, date: "2026-11-14", member: "Ibu" },
  { id: "t04", type: "expense", category: "makan", note: "Belanja pasar & beras 10 kg", amount: 685000, date: "2026-11-02", member: "Ibu" },
  { id: "t05", type: "expense", category: "makan", note: "Sayur, ayam & bumbu mingguan", amount: 412000, date: "2026-11-09", member: "Ibu" },
  { id: "t06", type: "expense", category: "makan", note: "Belanja bulanan minimarket", amount: 538000, date: "2026-11-16", member: "Bersama" },
  { id: "t07", type: "expense", category: "makan", note: "Gas LPG 3 kg + galon air", amount: 118000, date: "2026-11-20", member: "Ayah" },
  { id: "t08", type: "expense", category: "belanja", note: "Sabun, deterjen & perlengkapan mandi", amount: 286000, date: "2026-11-03", member: "Ibu" },
  { id: "t09", type: "expense", category: "belanja", note: "Lampu, baterai & perbaikan keran", amount: 174000, date: "2026-11-18", member: "Ayah" },
  { id: "t10", type: "expense", category: "transport", note: "Bensin motor sebulan", amount: 320000, date: "2026-11-05", member: "Ayah" },
  { id: "t11", type: "expense", category: "transport", note: "KRL & ojek online Ibu", amount: 268000, date: "2026-11-12", member: "Ibu" },
  { id: "t12", type: "expense", category: "transport", note: "Servis motor & ganti oli", amount: 215000, date: "2026-11-22", member: "Ayah" },
  { id: "t13", type: "expense", category: "tagihan", note: "Listrik token PLN", amount: 452000, date: "2026-11-04", member: "Bersama" },
  { id: "t14", type: "expense", category: "tagihan", note: "PDAM & iuran RT", amount: 189000, date: "2026-11-06", member: "Bersama" },
  { id: "t15", type: "expense", category: "tagihan", note: "Internet rumah + pulsa", amount: 378000, date: "2026-11-07", member: "Bersama" },
  { id: "t16", type: "expense", category: "pendidikan", note: "SPP SD bulan November", amount: 550000, date: "2026-11-08", member: "Anak" },
  { id: "t17", type: "expense", category: "pendidikan", note: "Les matematika & buku", amount: 275000, date: "2026-11-15", member: "Anak" },
  { id: "t18", type: "expense", category: "kesehatan", note: "Periksa gigi anak", amount: 250000, date: "2026-11-11", member: "Anak" },
  { id: "t19", type: "expense", category: "kesehatan", note: "Vitamin & obat keluarga", amount: 132000, date: "2026-11-19", member: "Bersama" },
  { id: "t20", type: "expense", category: "hiburan", note: "Makan bakso keluarga hari Minggu", amount: 185000, date: "2026-11-17", member: "Bersama" },
  { id: "t21", type: "expense", category: "hiburan", note: "Nonton & jajan anak", amount: 210000, date: "2026-11-23", member: "Bersama" },
  { id: "t22", type: "expense", category: "tabungan", note: "Setor dana darurat", amount: 1500000, date: "2026-11-02", member: "Bersama" },
  { id: "t23", type: "expense", category: "tabungan", note: "Tabungan liburan keluarga", amount: 500000, date: "2026-11-02", member: "Bersama" },
  { id: "t24", type: "expense", category: "lainnya", note: "Arisan RT & kondangan tetangga", amount: 300000, date: "2026-11-21", member: "Ibu" },
];

export const UPCOMING_BILLS = [
  { name: "SPP SD — Desember", due: "2026-12-05", amount: 550000, status: "Belum dibayar" },
  { name: "Listrik token PLN", due: "2026-12-04", amount: 450000, status: "Disiapkan" },
  { name: "Internet rumah", due: "2026-12-07", amount: 299000, status: "Belum dibayar" },
  { name: "Cicilan motor", due: "2026-12-10", amount: 785000, status: "Otomatis dari gaji" },
];

export const SEED_GOALS = [
  { id: "g1", name: "Dana darurat 6 bulan", target: 30000000, saved: 18500000, note: "Target aman: 6 × pengeluaran bulanan. Sudah 62% — jangan dipakai kecuali darurat sungguhan." },
  { id: "g2", name: "Liburan keluarga ke Yogyakarta", target: 6000000, saved: 3400000, note: "Kereta, 3 malam penginapan, kuliner Malioboro. Rencana berangkat Juni 2027." },
  { id: "g3", name: "Laptop untuk Ibu bekerja", target: 7500000, saved: 2100000, note: "Menabung Rp500 ribu per bulan dari usaha kue. Perkiraan tercapai Agustus 2027." },
  { id: "g4", name: "Renovasi dapur", target: 12000000, saved: 4800000, note: "Ganti keran bocor sudah selesai; berikutnya meja dapur dan exhaust fan." },
];

export const MONTHLY_HISTORY = [
  { month: "Jun 2026", income: 12150000, expense: 8940000 },
  { month: "Jul 2026", income: 12150000, expense: 9320000 },
  { month: "Agu 2026", income: 12850000, expense: 9875000 },
  { month: "Sep 2026", income: 12150000, expense: 8760000 },
  { month: "Okt 2026", income: 12400000, expense: 9045000 },
  { month: "Nov 2026", income: 12850000, expense: 0 },
];

export const HOUSEHOLD_TIPS = [
  { title: "Aturan 50/30/20 versi keluarga", body: "50% kebutuhan (makan, tagihan, SPP), 30% keinginan (hiburan, makan di luar), 20% tabungan. Bulan ini KasRumah menghitungnya otomatis di ringkasan." },
  { title: "Belanja pasar seminggu sekali", body: "Daftar belanja dari menu mingguan memangkas belanja impulsif. Keluarga ini menghemat sekitar Rp380 ribu per bulan sejak memakai daftar." },
  { title: "Amplop digital per kategori", body: "Anggaran per kategori di KasRumah bekerja seperti amplop: bar berubah kuning di 80% dan merah bila lewat. Berhenti sebelum merah." },
  { title: "Sisihkan di hari gajian", body: "Tabungan disetor tanggal 2, bukan dari sisa akhir bulan. Dari sisa biasanya tidak ada sisa." },
];
