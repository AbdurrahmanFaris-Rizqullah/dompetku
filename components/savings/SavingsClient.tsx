"use client";

import { useState, useEffect } from "react";
import { Plus, PiggyBank, Trash2, Check, Calendar, Loader2 } from "lucide-react";
import { formatRupiah, formatDate } from "@/lib/utils";
import Modal from "@/components/ui/Modal";
import ConfirmationDialog from "@/components/ui/ConfirmationDialog";
import EmptyState from "@/components/ui/EmptyState";
import { CardSkeleton } from "@/components/ui/LoadingSkeleton";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";
import { ACCOUNT_COLORS } from "@/lib/default-data";

interface SavingsGoal {
  id: string; name: string; targetAmount: string; currentAmount: string;
  targetDate?: string; icon: string; color: string; isCompleted: boolean; createdAt: string;
  contributions: { id: string; amount: string; date: string; notes?: string }[];
}

export default function SavingsClient() {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showContributeModal, setShowContributeModal] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [createForm, setCreateForm] = useState({ name: "", targetAmount: "", targetDate: "", color: "#35C99A" });
  const [contribForm, setContribForm] = useState({ amount: "", notes: "", date: new Date().toISOString().split("T")[0] });
  const [saving, setSaving] = useState(false);

  const fetchGoals = async () => {
    setLoading(true);
    const res = await fetch("/api/savings");
    const json = await res.json();
    if (json.success) setGoals(json.data);
    setLoading(false);
  };

  useEffect(() => { fetchGoals(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/savings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(createForm),
    });
    const json = await res.json();
    if (res.ok) {
      toast.success("Target tabungan dibuat!");
      setShowCreateModal(false);
      setCreateForm({ name: "", targetAmount: "", targetDate: "", color: "#35C99A" });
      fetchGoals();
    } else {
      toast.error(json.error);
    }
    setSaving(false);
  };

  const handleContribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showContributeModal) return;
    setSaving(true);
    const res = await fetch(`/api/savings/${showContributeModal}/contribute`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(contribForm),
    });
    const json = await res.json();
    if (res.ok) {
      toast.success("Kontribusi berhasil!");
      setShowContributeModal(null);
      setContribForm({ amount: "", notes: "", date: new Date().toISOString().split("T")[0] });
      fetchGoals();
    } else {
      toast.error(json.error);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    const res = await fetch(`/api/savings/${deleteId}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Target tabungan dihapus");
      fetchGoals();
    }
    setDeleting(false);
    setDeleteId(null);
  };

  const totalSaved = goals.reduce((s, g) => s + Number(g.currentAmount), 0);
  const totalTarget = goals.reduce((s, g) => s + Number(g.targetAmount), 0);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[#17243A] font-bold text-xl">Target Tabungan</h1>
          <p className="text-[#8390A3] text-sm">{goals.filter((g) => !g.isCompleted).length} target aktif</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#3478F6] text-white rounded-xl text-sm font-semibold hover:bg-[#2563EB] transition-all shadow-lg shadow-blue-500/20"
        >
          <Plus size={16} />
          Buat Target
        </button>
      </div>

      {/* Total overview */}
      {goals.length > 0 && (
        <div className="bg-gradient-to-r from-[#35C99A] to-[#2ab585] rounded-2xl p-5 text-white">
          <p className="text-white/70 text-sm mb-1">Total Tabungan</p>
          <p className="text-3xl font-bold">{formatRupiah(totalSaved)}</p>
          <p className="text-white/60 text-xs mt-1">dari target {formatRupiah(totalTarget, true)}</p>
          <div className="w-full bg-white/20 rounded-full h-1.5 mt-3">
            <div
              className="h-1.5 rounded-full bg-white transition-all"
              style={{ width: `${Math.min((totalSaved / totalTarget) * 100, 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Goals grid */}
      {loading ? (
        <CardSkeleton />
      ) : goals.length === 0 ? (
        <EmptyState
          icon={PiggyBank}
          title="Belum ada target tabungan"
          description="Buat target tabungan untuk memotivasi kamu menabung lebih konsisten"
          action={
            <button onClick={() => setShowCreateModal(true)} className="px-4 py-2 bg-[#3478F6] text-white text-sm font-medium rounded-xl hover:bg-[#2563EB] transition-all">
              Buat Target
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {goals.map((goal) => {
            const current = Number(goal.currentAmount);
            const target = Number(goal.targetAmount);
            const pct = target > 0 ? Math.min(Math.round((current / target) * 100), 100) : 0;
            return (
              <div
                key={goal.id}
                className={cn(
                  "bg-white rounded-xl p-5 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border transition-all hover:shadow-[0_4px_16px_rgba(20,43,74,0.10)]",
                  goal.isCompleted ? "border-[#35C99A]/30 bg-[#E5F8F1]/30" : "border-[#E8EDF5]"
                )}
              >
                {/* Goal header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                      style={{ backgroundColor: goal.color + "20" }}
                    >
                      🐷
                    </div>
                    <div>
                      <p className="text-[#17243A] font-semibold text-sm">{goal.name}</p>
                      {goal.targetDate && (
                        <div className="flex items-center gap-1 mt-0.5">
                          <Calendar size={10} className="text-[#8390A3]" />
                          <span className="text-[#8390A3] text-xs">{formatDate(goal.targetDate)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {goal.isCompleted && <Check size={14} className="text-[#35C99A]" />}
                    <button onClick={() => setDeleteId(goal.id)} className="p-1 text-[#8390A3] hover:text-red-500">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {/* Progress */}
                <div className="mb-3">
                  <div className="flex justify-between mb-1">
                    <span className="text-[#17243A] font-bold text-base">{formatRupiah(current, true)}</span>
                    <span className="text-[#8390A3] text-xs">{pct}%</span>
                  </div>
                  <div className="w-full bg-[#F6F8FC] rounded-full h-2">
                    <div
                      className="h-2 rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: goal.color }}
                    />
                  </div>
                  <p className="text-[#8390A3] text-xs mt-1">Target: {formatRupiah(target, true)}</p>
                </div>

                {!goal.isCompleted && (
                  <button
                    onClick={() => setShowContributeModal(goal.id)}
                    className="w-full py-2 rounded-xl text-sm font-medium transition-all border"
                    style={{ borderColor: goal.color + "60", color: goal.color, backgroundColor: goal.color + "10" }}
                  >
                    + Tambah Tabungan
                  </button>
                )}
                {goal.isCompleted && (
                  <div className="text-center py-1">
                    <span className="text-[#35C99A] text-sm font-medium">🎉 Target tercapai!</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Create Goal Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Buat Target Tabungan" size="sm">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#17243A] mb-1.5">Nama Target</label>
            <input type="text" value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })}
              placeholder="Contoh: Dana Darurat, Laptop Baru" required
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#17243A] mb-1.5">Target Jumlah (Rp)</label>
            <input type="number" value={createForm.targetAmount} onChange={(e) => setCreateForm({ ...createForm, targetAmount: e.target.value })}
              placeholder="0" required min="1"
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] font-semibold placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#17243A] mb-1.5">Target Tanggal (opsional)</label>
            <input type="date" value={createForm.targetDate} onChange={(e) => setCreateForm({ ...createForm, targetDate: e.target.value })}
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] focus:outline-none focus:border-[#3478F6]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#17243A] mb-2">Warna</label>
            <div className="flex gap-2 flex-wrap">
              {ACCOUNT_COLORS.map((color) => (
                <button key={color} type="button" onClick={() => setCreateForm({ ...createForm, color })}
                  className="w-7 h-7 rounded-full transition-transform hover:scale-110"
                  style={{ backgroundColor: color, outline: createForm.color === color ? `3px solid ${color}` : "none", outlineOffset: "2px" }} />
              ))}
            </div>
          </div>
          <button type="submit" disabled={saving}
            className="w-full py-3 bg-[#3478F6] text-white font-semibold rounded-xl text-sm hover:bg-[#2563EB] disabled:opacity-60 flex items-center justify-center gap-2">
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Menyimpan..." : "Buat Target"}
          </button>
        </form>
      </Modal>

      {/* Contribute Modal */}
      <Modal isOpen={!!showContributeModal} onClose={() => setShowContributeModal(null)} title="Tambah Tabungan" size="sm">
        <form onSubmit={handleContribute} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#17243A] mb-1.5">Jumlah (Rp)</label>
            <input type="number" value={contribForm.amount} onChange={(e) => setContribForm({ ...contribForm, amount: e.target.value })}
              placeholder="0" required min="1"
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] font-semibold placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#17243A] mb-1.5">Tanggal</label>
            <input type="date" value={contribForm.date} onChange={(e) => setContribForm({ ...contribForm, date: e.target.value })} required
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] focus:outline-none focus:border-[#3478F6]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#17243A] mb-1.5">Catatan (opsional)</label>
            <input type="text" value={contribForm.notes} onChange={(e) => setContribForm({ ...contribForm, notes: e.target.value })}
              placeholder="Dari mana tabungan ini?"
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6]" />
          </div>
          <button type="submit" disabled={saving}
            className="w-full py-3 bg-[#35C99A] text-white font-semibold rounded-xl text-sm hover:bg-[#2ab585] disabled:opacity-60 flex items-center justify-center gap-2">
            {saving && <Loader2 size={15} className="animate-spin" />}
            {saving ? "Menyimpan..." : "Tambah Tabungan"}
          </button>
        </form>
      </Modal>

      <ConfirmationDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Hapus Target Tabungan"
        description="Target tabungan dan semua riwayat kontribusinya akan dihapus permanen."
        confirmLabel="Hapus"
        isLoading={deleting}
      />
    </div>
  );
}
