export const DEFAULT_CATEGORIES = [
  // Income
  { name: "Gaji", type: "INCOME" as const, icon: "briefcase", color: "#35C99A" },
  { name: "Freelance", type: "INCOME" as const, icon: "laptop", color: "#3478F6" },
  { name: "Uang Saku", type: "INCOME" as const, icon: "gift", color: "#FFB86B" },
  { name: "Bisnis", type: "INCOME" as const, icon: "trending-up", color: "#35C99A" },
  { name: "Hadiah", type: "INCOME" as const, icon: "gift", color: "#FF6B9D" },
  { name: "Investasi", type: "INCOME" as const, icon: "bar-chart-2", color: "#3478F6" },
  { name: "Lainnya (Pemasukan)", type: "INCOME" as const, icon: "plus-circle", color: "#8390A3" },

  // Expense
  { name: "Makanan & Minuman", type: "EXPENSE" as const, icon: "utensils", color: "#FF6B6B" },
  { name: "Transportasi", type: "EXPENSE" as const, icon: "car", color: "#FFB86B" },
  { name: "Belanja", type: "EXPENSE" as const, icon: "shopping-bag", color: "#FF6B9D" },
  { name: "Hiburan", type: "EXPENSE" as const, icon: "film", color: "#9B59B6" },
  { name: "Tagihan & Utilitas", type: "EXPENSE" as const, icon: "zap", color: "#F39C12" },
  { name: "Kesehatan", type: "EXPENSE" as const, icon: "heart", color: "#E74C3C" },
  { name: "Pendidikan", type: "EXPENSE" as const, icon: "book-open", color: "#3478F6" },
  { name: "Pulsa & Internet", type: "EXPENSE" as const, icon: "wifi", color: "#1ABC9C" },
  { name: "Perawatan Diri", type: "EXPENSE" as const, icon: "sparkles", color: "#FF6B9D" },
  { name: "Rumah", type: "EXPENSE" as const, icon: "home", color: "#8E44AD" },
  { name: "Lainnya (Pengeluaran)", type: "EXPENSE" as const, icon: "minus-circle", color: "#8390A3" },
];

export const ACCOUNT_ICONS: Record<string, string> = {
  wallet: "👛",
  bca: "🏦",
  bni: "🏦",
  bri: "🏦",
  mandiri: "🏦",
  gopay: "💚",
  dana: "💙",
  shopeepay: "🧡",
  ovo: "💜",
  cash: "💵",
};

export const ACCOUNT_COLORS = [
  "#3478F6", "#35C99A", "#FFB86B", "#FF6B6B",
  "#9B59B6", "#1ABC9C", "#E74C3C", "#F39C12",
  "#142B4A", "#FF6B9D",
];
