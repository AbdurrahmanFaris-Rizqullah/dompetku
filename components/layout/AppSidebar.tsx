"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  BarChart3,
  Target,
  PiggyBank,
  Settings,
  LogOut,
  Banknote,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Transaksi", href: "/transactions", icon: ArrowLeftRight },
  { label: "Akun Saya", href: "/accounts", icon: Wallet },
  { label: "Laporan", href: "/reports", icon: BarChart3 },
  { label: "Anggaran", href: "/budgets", icon: Target },
  { label: "Tabungan", href: "/savings", icon: PiggyBank },
  { label: "Pengaturan", href: "/settings", icon: Settings },
];

interface Props {
  user: { name?: string | null; email?: string | null; image?: string | null };
}

export default function AppSidebar({ user }: Props) {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <aside className="hidden md:flex flex-col w-64 bg-[#142B4A] min-h-screen">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#3478F6] flex items-center justify-center shadow-lg">
            <Banknote className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="text-white font-bold text-lg tracking-tight">Dompetku</span>
            <p className="text-white/40 text-xs">Kelola keuanganmu</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium group transition-all",
              isActive(href)
                ? "bg-[#3478F6] text-white shadow-lg shadow-blue-500/20"
                : "text-white/60 hover:bg-white/8 hover:text-white"
            )}
          >
            <Icon className={cn("w-4.5 h-4.5 flex-shrink-0", isActive(href) ? "text-white" : "text-white/50 group-hover:text-white/80")} size={18} />
            <span className="flex-1">{label}</span>
            {isActive(href) && <ChevronRight size={14} className="text-white/60" />}
          </Link>
        ))}
      </nav>

      {/* User profile */}
      <div className="px-3 pb-4 border-t border-white/10 pt-4">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-white/5">
          <div className="w-8 h-8 rounded-full bg-[#3478F6] flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
            {user.name?.charAt(0).toUpperCase() ?? "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-sm font-medium truncate">{user.name ?? "Pengguna"}</p>
            <p className="text-white/40 text-xs truncate">{user.email}</p>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="p-1.5 text-white/40 hover:text-white/80 rounded-lg hover:bg-white/10 transition-colors"
            title="Keluar"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
