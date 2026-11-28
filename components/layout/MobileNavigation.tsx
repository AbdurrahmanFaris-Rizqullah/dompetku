"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, ArrowLeftRight, Wallet, BarChart3, PiggyBank } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Transaksi", href: "/transactions", icon: ArrowLeftRight },
  { label: "Akun", href: "/accounts", icon: Wallet },
  { label: "Laporan", href: "/reports", icon: BarChart3 },
  { label: "Tabungan", href: "/savings", icon: PiggyBank },
];

export default function MobileNavigation() {
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white border-t border-[#E8EDF5] safe-area-inset-bottom">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map(({ label, href, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl min-w-0 flex-1",
              isActive(href) ? "text-[#3478F6]" : "text-[#8390A3]"
            )}
          >
            <div className={cn(
              "w-6 h-6 flex items-center justify-center rounded-lg transition-all",
              isActive(href) && "bg-[#EAF2FF]"
            )}>
              <Icon size={18} />
            </div>
            <span className="text-[10px] font-medium truncate">{label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
