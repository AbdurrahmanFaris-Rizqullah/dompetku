"use client";

import { useState, useEffect } from "react";
import { TrendingUp, TrendingDown, Eye, EyeOff, Plus, ArrowLeftRight, Wallet, RefreshCw } from "lucide-react";
import { formatRupiah, formatDate, percentageChange, formatDateShort } from "@/lib/utils";
import { DashboardSkeleton } from "@/components/ui/LoadingSkeleton";
import TransactionItem from "@/components/transactions/TransactionItem";
import IncomeExpenseChart from "@/components/charts/IncomeExpenseChart";
import CategoryChart from "@/components/charts/CategoryChart";
import TransactionModal from "@/components/transactions/TransactionModal";
import AccountFormModal from "@/components/accounts/AccountFormModal";
import EmptyState from "@/components/ui/EmptyState";
import Link from "next/link";

interface DashboardData {
  totalBalance: number;
  thisMonthIncome: number;
  thisMonthExpense: number;
  prevMonthIncome: number;
  prevMonthExpense: number;
  accounts: Account[];
  recentTransactions: Transaction[];
  categoryExpenses: { category: Category; amount: number }[];
  dailyData: { day: string; income: number; expense: number }[];
}

interface Account {
  id: string; name: string; type: string; color: string; balance: number; isArchived: boolean;
}
interface Category {
  id: string; name: string; color: string; icon: string;
}
interface Transaction {
  id: string; type: string; amount: string; description: string; date: string;
  category: Category; account: Account;
}

export default function DashboardClient() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showBalance, setShowBalance] = useState(true);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [transactionType, setTransactionType] = useState<"INCOME" | "EXPENSE" | "TRANSFER">("EXPENSE");
  const [showAccountModal, setShowAccountModal] = useState(false);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/dashboard");
      const json = await res.json();
      if (json.success) setData(json.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboard(); }, []);

  if (loading) return <DashboardSkeleton />;

  const incomeChange = percentageChange(data?.thisMonthIncome ?? 0, data?.prevMonthIncome ?? 0);
  const expenseChange = percentageChange(data?.thisMonthExpense ?? 0, data?.prevMonthExpense ?? 0);

  const openTransaction = (type: "INCOME" | "EXPENSE" | "TRANSFER") => {
    setTransactionType(type);
    setShowTransactionModal(true);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Main Balance Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#142B4A] via-[#1a3560] to-[#1e3f73] p-6 text-white shadow-[0_8px_32px_rgba(20,43,74,0.25)]">
        {/* Decorative circles */}
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/5 pointer-events-none" />

        <div className="relative">
          <div className="flex items-center justify-between mb-1">
            <span className="text-white/60 text-sm font-medium">Total Saldo</span>
            <button
              onClick={() => setShowBalance(!showBalance)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
            >
              {showBalance ? <Eye size={14} /> : <EyeOff size={14} />}
            </button>
          </div>
          <div className="text-3xl font-bold tracking-tight mb-4">
            {showBalance ? formatRupiah(data?.totalBalance ?? 0) : "••••••••"}
          </div>

          {/* Income/Expense row */}
          <div className="flex gap-4">
            <div className="flex-1 bg-white/10 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <div className="w-5 h-5 rounded-full bg-[#35C99A]/20 flex items-center justify-center">
                  <TrendingUp size={10} className="text-[#35C99A]" />
                </div>
                <span className="text-white/60 text-xs">Pemasukan</span>
              </div>
              <p className="text-white font-semibold text-sm">
                {showBalance ? formatRupiah(data?.thisMonthIncome ?? 0, true) : "••••"}
              </p>
              {incomeChange !== 0 && (
                <p className={`text-xs mt-0.5 ${incomeChange > 0 ? "text-[#35C99A]" : "text-red-400"}`}>
                  {incomeChange > 0 ? "▲" : "▼"} {Math.abs(incomeChange)}%
                </p>
              )}
            </div>
            <div className="flex-1 bg-white/10 rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <div className="w-5 h-5 rounded-full bg-red-500/20 flex items-center justify-center">
                  <TrendingDown size={10} className="text-red-400" />
                </div>
                <span className="text-white/60 text-xs">Pengeluaran</span>
              </div>
              <p className="text-white font-semibold text-sm">
                {showBalance ? formatRupiah(data?.thisMonthExpense ?? 0, true) : "••••"}
              </p>
              {expenseChange !== 0 && (
                <p className={`text-xs mt-0.5 ${expenseChange < 0 ? "text-[#35C99A]" : "text-red-400"}`}>
                  {expenseChange > 0 ? "▲" : "▼"} {Math.abs(expenseChange)}%
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Pemasukan", icon: TrendingUp, color: "bg-[#E5F8F1] text-[#35C99A]", action: () => openTransaction("INCOME") },
          { label: "Pengeluaran", icon: TrendingDown, color: "bg-red-50 text-red-500", action: () => openTransaction("EXPENSE") },
          { label: "Transfer", icon: ArrowLeftRight, color: "bg-[#EAF2FF] text-[#3478F6]", action: () => openTransaction("TRANSFER") },
          { label: "Akun Baru", icon: Plus, color: "bg-[#FFF5EB] text-[#FFB86B]", action: () => setShowAccountModal(true) },
        ].map(({ label, icon: Icon, color, action }) => (
          <button
            key={label}
            onClick={action}
            className="flex flex-col items-center gap-2 p-3 bg-white rounded-xl shadow-[0_1px_3px_rgba(20,43,74,0.06)] hover:shadow-[0_4px_16px_rgba(20,43,74,0.10)] hover:-translate-y-0.5 transition-all"
          >
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color}`}>
              <Icon size={18} />
            </div>
            <span className="text-[#17243A] text-xs font-medium text-center leading-tight">{label}</span>
          </button>
        ))}
      </div>

      {/* Account Cards */}
      {data?.accounts && data.accounts.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[#17243A] font-semibold">Akun Saya</h2>
            <Link href="/accounts" className="text-[#3478F6] text-sm font-medium hover:underline">Lihat semua</Link>
          </div>
          <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-hide">
            {data.accounts.slice(0, 5).map((account) => (
              <div
                key={account.id}
                className="flex-shrink-0 bg-white rounded-xl p-4 min-w-[140px] shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5]"
              >
                <div className="w-8 h-8 rounded-lg mb-3 flex items-center justify-center" style={{ backgroundColor: account.color + "20" }}>
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: account.color }} />
                </div>
                <p className="text-[#8390A3] text-xs mb-0.5">{account.name}</p>
                <p className="text-[#17243A] font-semibold text-sm">{showBalance ? formatRupiah(account.balance, true) : "••••"}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5]">
          <h3 className="text-[#17243A] font-semibold text-sm mb-4">Pemasukan vs Pengeluaran</h3>
          <IncomeExpenseChart data={data?.dailyData ?? []} />
        </div>
        <div className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5]">
          <h3 className="text-[#17243A] font-semibold text-sm mb-4">Pengeluaran per Kategori</h3>
          <CategoryChart data={data?.categoryExpenses ?? []} />
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-xl shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[#E8EDF5]">
          <h2 className="text-[#17243A] font-semibold text-sm">Transaksi Terbaru</h2>
          <Link href="/transactions" className="text-[#3478F6] text-xs font-medium hover:underline">Lihat semua</Link>
        </div>
        {data?.recentTransactions && data.recentTransactions.length > 0 ? (
          <div className="divide-y divide-[#F6F8FC]">
            {data.recentTransactions.map((tx) => (
              <TransactionItem key={tx.id} transaction={tx as any} showDate />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={ArrowLeftRight}
            title="Belum ada transaksi"
            description="Mulai catat pemasukan atau pengeluaranmu"
          />
        )}
      </div>

      {/* Modals */}
      {showTransactionModal && (
        <TransactionModal
          isOpen={showTransactionModal}
          onClose={() => setShowTransactionModal(false)}
          defaultType={transactionType}
          onSuccess={() => { setShowTransactionModal(false); fetchDashboard(); }}
        />
      )}
      {showAccountModal && (
        <AccountFormModal
          isOpen={showAccountModal}
          onClose={() => setShowAccountModal(false)}
          onSuccess={() => { setShowAccountModal(false); fetchDashboard(); }}
        />
      )}
    </div>
  );
}
