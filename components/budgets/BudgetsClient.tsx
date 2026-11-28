"use client";

import { useState, useEffect } from "react";
import { Plus, Target, Trash2, AlertTriangle, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { formatRupiah, getMonthName } from "@/lib/utils";
import Modal from "@/components/ui/Modal";
import ConfirmationDialog from "@/components/ui/ConfirmationDialog";
import EmptyState from "@/components/ui/EmptyState";
import { CardSkeleton } from "@/components/ui/LoadingSkeleton";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

interface Budget {
  id: string; amount: string; spent: number; remaining: number; percentage: number; month: number; year: number;
  category: { id: string; name: string; color: string; icon: string };
}
interface Category {
  id: string; name: string; color: string;
}

export default function BudgetsClient() {
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [form, setForm] = useState({ categoryId: "", amount: "" });
  const [saving, setSaving] = useState(false);

  const fetchBudgets = async () => {
    setLoading(true);
    const [budgetRes, catRes] = await Promise.all([
      fetch(`/api/budgets?month=${month}&year=${year}`),
      fetch("/api/categories?type=EXPENSE"),
    ]);
    const [budgetJson, catJson] = await Promise.all([budgetRes.json(), catRes.json()]);
    if (budgetJson.success) setBudgets(budgetJson.data);
    if (catJson.success) setCategories(catJson.data);
    setLoading(false);
  };

  useEffect(() => { fetchBudgets(); }, [month, year]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/budgets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, month, year }),
    });
    const json = await res.json();
    if (res.ok) {
      toast.success("Anggaran disimpan!");
      setShowModal(false);
      setForm({ categoryId: "", amount: "" });
      fetchBudgets();
    } else {
      toast.error(json.error);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    const res = await fetch(`/api/budgets/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Anggaran dihapus");
      fetchBudgets();
    }
    setDeleting(false);
    setDeleteId(null);
  };

  const totalBudget = budgets.reduce((s, b) => s + Number(b.amount), 0);
  const totalSpent = budgets.reduce((s, b) => s + b.spent, 0);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-[#17243A] font-bold text-xl">Anggaran</h1>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#3478F6] text-white rounded-xl text-sm font-semibold hover:bg-[#2563EB] transition-all shadow-lg shadow-blue-500/20"
        >
          <Plus size={16} />
          Buat Anggaran
        </button>
      </div>

      {/* Period selector */}
      <div className="flex items-center gap-3 bg-white rounded-xl p-3 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5] w-fit">
        <button onClick={() => { if (month === 1) { setMonth(12); setYear((y) => y - 1); } else setMonth((m) => m - 1); }}
          className="p-1.5 rounded-lg border border-[#E8EDF5] hover:bg-[#F6F8FC]">
          <ChevronLeft size={14} />
        </button>
        <span className="text-[#17243A] font-semibold text-sm min-w-[120px] text-center">{getMonthName(month)} {year}</span>
        <button onClick={() => { if (month === 12) { setMonth(1); setYear((y) => y + 1); } else setMonth((m) => m + 1); }}
          className="p-1.5 rounded-lg border border-[#E8EDF5] hover:bg-[#F6F8FC]">
          <ChevronRight size={14} />
        </button>
      </div>

      {/* Overview */}
      {budgets.length > 0 && (
        <div className="bg-gradient-to-r from-[#142B4A] to-[#1e3f73] rounded-2xl p-5 text-white">
          <div className="flex justify-between mb-3">
            <div>
              <p className="text-white/60 text-xs">Total Anggaran</p>
              <p className="text-white font-bold text-lg">{formatRupiah(totalBudget, true)}</p>
            </div>
            <div className="text-right">
              <p className="text-white/60 text-xs">Sudah Dipakai</p>
              <p className="text-white font-bold text-lg">{formatRupiah(totalSpent, true)}</p>
            </div>
          </div>
          <div className="w-full bg-white/20 rounded-full h-2">
            <div
              className={cn("h-2 rounded-full transition-all", totalSpent > totalBudget ? "bg-red-400" : "bg-[#35C99A]")}
              style={{ width: `${Math.min((totalSpent / totalBudget) * 100, 100)}%` }}
            />
          </div>
          <p className="text-white/60 text-xs mt-1">
            {formatRupiah(Math.max(totalBudget - totalSpent, 0), true)} tersisa
          </p>
        </div>
      )}

      {/* Budget list */}
      {loading ? (
        <CardSkeleton />
      ) : budgets.length === 0 ? (
        <EmptyState
          icon={Target}
          title="Belum ada anggaran"
          description={`Buat anggaran untuk ${getMonthName(month)} ${year} untuk mengontrol pengeluaranmu`}
          action={
            <button onClick={() => setShowModal(true)} className="px-4 py-2 bg-[#3478F6] text-white text-sm font-medium rounded-xl hover:bg-[#2563EB] transition-all">
              Buat Anggaran
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {budgets.map((budget) => {
            const pct = budget.percentage;
            const isOver = pct >= 100;
            const isWarning = pct >= 80 && !isOver;
            return (
              <div
                key={budget.id}
                className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5]"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: budget.category.color + "20" }}>
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: budget.category.color }} />
                    </div>
                    <div>
                      <p className="text-[#17243A] font-semibold text-sm">{budget.category.name}</p>
                      <p className="text-[#8390A3] text-xs">{formatRupiah(budget.spent, true)} / {formatRupiah(Number(budget.amount), true)}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {(isOver || isWarning) && (
                      <AlertTriangle size={14} className={isOver ? "text-red-500" : "text-[#FFB86B]"} />
                    )}
                    <button onClick={() => setDeleteId(budget.id)} className="p-1 text-[#8390A3] hover:text-red-500 transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-[#F6F8FC] rounded-full h-2 mb-2">
                  <div
                    className={cn(
                      "h-2 rounded-full transition-all",
                      isOver ? "bg-red-500" : isWarning ? "bg-[#FFB86B]" : "bg-[#35C99A]"
                    )}
                    style={{ width: `${Math.min(pct, 100)}%` }}
                  />
                </div>

                <div className="flex justify-between">
                  <span className={cn("text-xs font-medium", isOver ? "text-red-500" : isWarning ? "text-[#FFB86B]" : "text-[#35C99A]")}>
                    {pct}% {isOver ? "— Melebihi anggaran!" : isWarning ? "— Hampir habis" : "terpakai"}
                  </span>
                  <span className="text-[#8390A3] text-xs">{formatRupiah(Math.max(budget.remaining, 0), true)} sisa</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Budget Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={`Anggaran ${getMonthName(month)} ${year}`} size="sm">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#17243A] mb-1.5">Kategori Pengeluaran</label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              required
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] focus:outline-none focus:border-[#3478F6]"
            >
              <option value="">Pilih kategori...</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#17243A] mb-1.5">Batas Anggaran (Rp)</label>
            <input
              type="number"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="0"
              required
              min="1"
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] font-semibold placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6]"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 bg-[#3478F6] text-white font-semibold rounded-xl text-sm hover:bg-[#2563EB] disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Menyimpan..." : "Simpan Anggaran"}
          </button>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Hapus Anggaran"
        description="Anggaran ini akan dihapus. Riwayat transaksi tidak terpengaruh."
        confirmLabel="Hapus"
        isLoading={deleting}
      />
    </div>
  );
}
