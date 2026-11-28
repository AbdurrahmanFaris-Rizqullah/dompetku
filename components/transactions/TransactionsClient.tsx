"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Search, Filter, ArrowLeftRight, Trash2, Edit, ChevronDown } from "lucide-react";
import { formatRupiah, formatDate } from "@/lib/utils";
import TransactionItem from "./TransactionItem";
import TransactionModal from "./TransactionModal";
import ConfirmationDialog from "@/components/ui/ConfirmationDialog";
import EmptyState from "@/components/ui/EmptyState";
import { TransactionSkeleton } from "@/components/ui/LoadingSkeleton";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

interface Transaction {
  id: string; type: "INCOME" | "EXPENSE"; amount: string; description: string;
  date: string; paymentMethod: string; notes?: string;
  category: { id: string; name: string; color: string; icon: string };
  account: { id: string; name: string; color: string };
}

const DATE_FILTERS = [
  { label: "Hari ini", value: "today" },
  { label: "Kemarin", value: "yesterday" },
  { label: "7 Hari", value: "7days" },
  { label: "Bulan ini", value: "thisMonth" },
  { label: "Bulan lalu", value: "lastMonth" },
  { label: "Tahun ini", value: "thisYear" },
];

function getDateRange(filter: string): { startDate?: string; endDate?: string } {
  const now = new Date();
  const today = now.toISOString().split("T")[0];
  switch (filter) {
    case "today":
      return { startDate: today, endDate: today };
    case "yesterday": {
      const y = new Date(now); y.setDate(y.getDate() - 1);
      const d = y.toISOString().split("T")[0];
      return { startDate: d, endDate: d };
    }
    case "7days": {
      const s = new Date(now); s.setDate(s.getDate() - 7);
      return { startDate: s.toISOString().split("T")[0], endDate: today };
    }
    case "thisMonth":
      return { startDate: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`, endDate: today };
    case "lastMonth": {
      const lm = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lme = new Date(now.getFullYear(), now.getMonth(), 0);
      return { startDate: lm.toISOString().split("T")[0], endDate: lme.toISOString().split("T")[0] };
    }
    case "thisYear":
      return { startDate: `${now.getFullYear()}-01-01`, endDate: today };
    default:
      return {};
  }
}

export default function TransactionsClient() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [dateFilter, setDateFilter] = useState("thisMonth");
  const [typeFilter, setTypeFilter] = useState("");
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [editTx, setEditTx] = useState<Transaction | null>(null);
  const [deleteTx, setDeleteTx] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    const { startDate, endDate } = getDateRange(dateFilter);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (typeFilter) params.set("type", typeFilter);
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate);
    params.set("limit", "100");

    const res = await fetch(`/api/transactions?${params}`);
    const json = await res.json();
    if (json.success) {
      setTransactions(json.data.transactions);
      setTotal(json.data.total);
    }
    setLoading(false);
  }, [search, dateFilter, typeFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchTransactions, 300);
    return () => clearTimeout(timer);
  }, [fetchTransactions]);

  const handleDelete = async () => {
    if (!deleteTx) return;
    setDeleting(true);
    const res = await fetch(`/api/transactions/${deleteTx}`, { method: "DELETE" });
    const json = await res.json();
    if (res.ok) {
      toast.success("Transaksi dihapus");
      fetchTransactions();
    } else {
      toast.error(json.error);
    }
    setDeleting(false);
    setDeleteTx(null);
  };

  // Group by date
  const grouped = transactions.reduce<Record<string, Transaction[]>>((acc, tx) => {
    const day = tx.date.split("T")[0];
    if (!acc[day]) acc[day] = [];
    acc[day].push(tx);
    return acc;
  }, {});

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[#17243A] font-bold text-xl">Transaksi</h1>
          <p className="text-[#8390A3] text-sm">{total} transaksi ditemukan</p>
        </div>
        <button
          onClick={() => { setEditTx(null); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#3478F6] text-white rounded-xl text-sm font-semibold hover:bg-[#2563EB] transition-all shadow-lg shadow-blue-500/20"
        >
          <Plus size={16} />
          <span className="hidden sm:block">Tambah</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-xl p-3 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5] space-y-3">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8390A3]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari transaksi..."
            className="w-full pl-9 pr-4 py-2.5 bg-[#F6F8FC] rounded-lg text-sm text-[#17243A] placeholder-[#8390A3] focus:outline-none border border-transparent focus:border-[#3478F6] transition-all"
          />
        </div>

        {/* Date filter chips */}
        <div className="flex gap-2 overflow-x-auto pb-0.5">
          {DATE_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => setDateFilter(f.value)}
              className={cn(
                "flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                dateFilter === f.value
                  ? "bg-[#3478F6] text-white"
                  : "bg-[#F6F8FC] text-[#8390A3] hover:bg-[#EAF2FF] hover:text-[#3478F6]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Type filter */}
        <div className="flex gap-2">
          {[
            { value: "", label: "Semua" },
            { value: "INCOME", label: "Pemasukan" },
            { value: "EXPENSE", label: "Pengeluaran" },
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setTypeFilter(f.value)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
                typeFilter === f.value
                  ? "bg-[#17243A] text-white"
                  : "bg-[#F6F8FC] text-[#8390A3] hover:bg-[#EAF2FF]"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction list */}
      {loading ? (
        <TransactionSkeleton />
      ) : Object.keys(grouped).length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="Tidak ada transaksi"
          description="Belum ada transaksi pada periode ini"
          action={
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 bg-[#3478F6] text-white text-sm font-medium rounded-xl hover:bg-[#2563EB] transition-all"
            >
              Tambah Transaksi
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped)
            .sort(([a], [b]) => b.localeCompare(a))
            .map(([day, txs]) => {
              const dayTotal = txs.reduce((sum, tx) => {
                return sum + (tx.type === "INCOME" ? Number(tx.amount) : -Number(tx.amount));
              }, 0);
              return (
                <div key={day} className="bg-white rounded-xl shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5] overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2.5 bg-[#F6F8FC] border-b border-[#E8EDF5]">
                    <span className="text-[#17243A] text-xs font-semibold">{formatDate(day, "long")}</span>
                    <span className={cn("text-xs font-semibold", dayTotal >= 0 ? "text-[#35C99A]" : "text-red-500")}>
                      {dayTotal >= 0 ? "+" : ""}{formatRupiah(dayTotal, true)}
                    </span>
                  </div>
                  {txs.map((tx) => (
                    <div key={tx.id} className="group relative">
                      <TransactionItem transaction={tx} />
                      {/* Action buttons on hover */}
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 hidden group-hover:flex gap-1">
                        <button
                          onClick={() => { setEditTx(tx); setShowModal(true); }}
                          className="p-1.5 bg-white border border-[#E8EDF5] rounded-lg text-[#8390A3] hover:text-[#3478F6] shadow-sm"
                        >
                          <Edit size={12} />
                        </button>
                        <button
                          onClick={() => setDeleteTx(tx.id)}
                          className="p-1.5 bg-white border border-[#E8EDF5] rounded-lg text-[#8390A3] hover:text-red-500 shadow-sm"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              );
            })}
        </div>
      )}

      {/* Modals */}
      {showModal && (
        <TransactionModal
          isOpen={showModal}
          onClose={() => { setShowModal(false); setEditTx(null); }}
          onSuccess={() => { setShowModal(false); setEditTx(null); fetchTransactions(); }}
          defaultType="EXPENSE"
          transaction={editTx ? {
            id: editTx.id, type: editTx.type as "INCOME" | "EXPENSE", amount: editTx.amount,
            description: editTx.description, notes: editTx.notes, date: editTx.date,
            accountId: editTx.account.id, categoryId: editTx.category.id, paymentMethod: editTx.paymentMethod,
          } : undefined}
        />
      )}

      <ConfirmationDialog
        isOpen={!!deleteTx}
        onClose={() => setDeleteTx(null)}
        onConfirm={handleDelete}
        title="Hapus Transaksi"
        description="Transaksi ini akan dihapus permanen dan saldo akun akan disesuaikan."
        confirmLabel="Hapus"
        isLoading={deleting}
      />
    </div>
  );
}
