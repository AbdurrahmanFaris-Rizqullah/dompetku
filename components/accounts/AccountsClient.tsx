"use client";

import { useState, useEffect } from "react";
import { Plus, Wallet, Archive, Edit, Trash2, TrendingUp, TrendingDown } from "lucide-react";
import { formatRupiah, getAccountTypeLabel } from "@/lib/utils";
import AccountFormModal from "./AccountFormModal";
import ConfirmationDialog from "@/components/ui/ConfirmationDialog";
import EmptyState from "@/components/ui/EmptyState";
import { CardSkeleton } from "@/components/ui/LoadingSkeleton";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

interface Account {
  id: string; name: string; type: string; color: string; balance: number;
  initialBalance: string; isArchived: boolean; createdAt: string;
}

export default function AccountsClient() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editAccount, setEditAccount] = useState<Account | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAccounts = async () => {
    setLoading(true);
    const res = await fetch("/api/accounts");
    const json = await res.json();
    if (json.success) setAccounts(json.data);
    setLoading(false);
  };

  useEffect(() => { fetchAccounts(); }, []);

  const handleArchive = async (id: string, isArchived: boolean) => {
    const res = await fetch(`/api/accounts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isArchived: !isArchived }),
    });
    if (res.ok) {
      toast.success(isArchived ? "Akun diaktifkan kembali" : "Akun diarsipkan");
      fetchAccounts();
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    const res = await fetch(`/api/accounts/${deleteId}`, { method: "DELETE" });
    const json = await res.json();
    if (res.ok) {
      toast.success("Akun dihapus");
      fetchAccounts();
    } else {
      toast.error(json.error);
    }
    setDeleting(false);
    setDeleteId(null);
  };

  const active = accounts.filter((a) => !a.isArchived);
  const archived = accounts.filter((a) => a.isArchived);
  const totalBalance = active.reduce((sum, a) => sum + a.balance, 0);

  const typeGroups: Record<string, Account[]> = {};
  active.forEach((a) => {
    if (!typeGroups[a.type]) typeGroups[a.type] = [];
    typeGroups[a.type].push(a);
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[#17243A] font-bold text-xl">Akun Saya</h1>
          <p className="text-[#8390A3] text-sm">{active.length} akun aktif</p>
        </div>
        <button
          onClick={() => { setEditAccount(null); setShowModal(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#3478F6] text-white rounded-xl text-sm font-semibold hover:bg-[#2563EB] transition-all shadow-lg shadow-blue-500/20"
        >
          <Plus size={16} />
          Tambah Akun
        </button>
      </div>

      {/* Total Balance */}
      <div className="bg-gradient-to-r from-[#142B4A] to-[#1e3f73] rounded-2xl p-5 text-white">
        <p className="text-white/60 text-sm mb-1">Total Semua Akun</p>
        <p className="text-3xl font-bold">{formatRupiah(totalBalance)}</p>
        <p className="text-white/40 text-xs mt-1">{active.length} akun aktif</p>
      </div>

      {/* Accounts by type */}
      {loading ? (
        <CardSkeleton />
      ) : active.length === 0 ? (
        <EmptyState
          icon={Wallet}
          title="Belum ada akun"
          description="Tambahkan akun pertamamu untuk mulai melacak keuangan"
          action={
            <button onClick={() => setShowModal(true)} className="px-4 py-2 bg-[#3478F6] text-white text-sm font-medium rounded-xl hover:bg-[#2563EB] transition-all">
              Tambah Akun
            </button>
          }
        />
      ) : (
        Object.entries(typeGroups).map(([type, accs]) => (
          <div key={type}>
            <h2 className="text-[#17243A] font-semibold text-sm mb-3">{getAccountTypeLabel(type)}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {accs.map((account) => (
                <div
                  key={account.id}
                  className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5] hover:shadow-[0_4px_16px_rgba(20,43,74,0.10)] transition-all group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: account.color + "20" }}>
                        <Wallet size={16} style={{ color: account.color }} />
                      </div>
                      <div>
                        <p className="text-[#17243A] font-semibold text-sm">{account.name}</p>
                        <p className="text-[#8390A3] text-xs">{getAccountTypeLabel(account.type)}</p>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => { setEditAccount(account); setShowModal(true); }}
                        className="p-1.5 text-[#8390A3] hover:text-[#3478F6] hover:bg-[#EAF2FF] rounded-lg transition-colors"
                      >
                        <Edit size={13} />
                      </button>
                      <button
                        onClick={() => handleArchive(account.id, account.isArchived)}
                        className="p-1.5 text-[#8390A3] hover:text-[#FFB86B] hover:bg-[#FFF5EB] rounded-lg transition-colors"
                        title="Arsipkan"
                      >
                        <Archive size={13} />
                      </button>
                      <button
                        onClick={() => setDeleteId(account.id)}
                        className="p-1.5 text-[#8390A3] hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                  <p className="text-[#17243A] font-bold text-lg">{formatRupiah(account.balance)}</p>
                  <p className="text-[#8390A3] text-xs mt-0.5">
                    Saldo awal: {formatRupiah(Number(account.initialBalance))}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {/* Archived accounts */}
      {archived.length > 0 && (
        <div>
          <button
            onClick={() => setShowArchived(!showArchived)}
            className="flex items-center gap-2 text-[#8390A3] text-sm font-medium hover:text-[#17243A] transition-colors"
          >
            <Archive size={14} />
            Akun Diarsipkan ({archived.length})
          </button>
          {showArchived && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
              {archived.map((account) => (
                <div key={account.id} className="bg-white rounded-xl p-4 border border-[#E8EDF5] opacity-60">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[#17243A] font-medium text-sm">{account.name}</p>
                      <p className="text-[#8390A3] text-xs">{formatRupiah(account.balance)}</p>
                    </div>
                    <button
                      onClick={() => handleArchive(account.id, account.isArchived)}
                      className="text-xs text-[#3478F6] hover:underline"
                    >
                      Aktifkan
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modals */}
      {showModal && (
        <AccountFormModal
          isOpen={showModal}
          onClose={() => { setShowModal(false); setEditAccount(null); }}
          onSuccess={() => { setShowModal(false); setEditAccount(null); fetchAccounts(); }}
          account={editAccount ? {
            id: editAccount.id, name: editAccount.name, type: editAccount.type,
            color: editAccount.color, initialBalance: editAccount.initialBalance,
          } : undefined}
        />
      )}

      <ConfirmationDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Hapus Akun"
        description="Akun hanya dapat dihapus jika tidak memiliki riwayat transaksi. Jika ada riwayat, arsipkan saja."
        confirmLabel="Hapus"
        isLoading={deleting}
      />
    </div>
  );
}
