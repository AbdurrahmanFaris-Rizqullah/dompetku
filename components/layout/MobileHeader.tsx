"use client";

import { usePathname } from "next/navigation";
import { Bell, Banknote } from "lucide-react";

const pageTitles: Record<string, string> = {
  "/": "Overview",
  "/transactions": "Transaksi",
  "/accounts": "Akun Saya",
  "/reports": "Laporan",
  "/budgets": "Anggaran",
  "/savings": "Tabungan",
  "/settings": "Pengaturan",
};

interface Props {
  user: { name?: string | null };
}

export default function MobileHeader({ user }: Props) {
  const pathname = usePathname();
  const title = pageTitles[pathname] ?? "Dompetku";

  return (
    <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-[#E8EDF5] sticky top-0 z-40">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-lg bg-[#142B4A] flex items-center justify-center">
          <Banknote size={15} className="text-white" />
        </div>
        <span className="font-semibold text-[#17243A] text-base">{title}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-full bg-[#3478F6] flex items-center justify-center text-white text-xs font-semibold">
          {user.name?.charAt(0).toUpperCase() ?? "U"}
        </div>
      </div>
    </header>
  );
}
