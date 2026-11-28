"use client";

import { useState, useEffect } from "react";
import { Loader2, TrendingUp, TrendingDown, ArrowLeftRight } from "lucide-react";
import Modal from "@/components/ui/Modal";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

interface Account {
  id: string; name: string; type: string; balance: number;
}
interface Category {
  id: string; name: string; type: string; color: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  defaultType?: "INCOME" | "EXPENSE" | "TRANSFER";
  transaction?: {
    id: string; type: string; amount: string; description: string; notes?: string;
    date: string; accountId: string; categoryId: string; paymentMethod: string;
  };
}

const PAYMENT_METHODS = [
  { value: "CASH", label: "Tunai" },
  { value: "BANK_TRANSFER", label: "Transfer Bank" },
  { value: "DEBIT_CARD", label: "Kartu Debit" },
  { value: "QRIS", label: "QRIS" },
  { value: "EWALLET", label: "Dompet Digital" },
  { value: "OTHER", label: "Lainnya" },
];

export default function TransactionModal({ isOpen, onClose, onSuccess, defaultType = "EXPENSE", transaction }: Props) {
  const [type, setType] = useState<"INCOME" | "EXPENSE" | "TRANSFER">(defaultType);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);

  const [form, setForm] = useState({
    amount: transaction?.amount ?? "",
    description: transaction?.description ?? "",
    notes: transaction?.notes ?? "",
    accountId: transaction?.accountId ?? "",
    toAccountId: "",
    categoryId: transaction?.categoryId ?? "",
    paymentMethod: transaction?.paymentMethod ?? "CASH",
    date: transaction?.date ? transaction.date.split("T")[0] : new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    if (!isOpen) return;
    const fetchData = async () => {
      setIsFetching(true);
      const [accRes, catRes] = await Promise.all([
        fetch("/api/accounts"),
        fetch(`/api/categories?type=${type === "TRANSFER" ? "EXPENSE" : type}`),
      ]);
      const [accJson, catJson] = await Promise.all([accRes.json(), catRes.json()]);
      if (accJson.success) setAccounts(accJson.data.filter((a: Account & { isArchived: boolean }) => !a.isArchived));
      if (catJson.success) setCategories(catJson.data);
      setIsFetching(false);
    };
    fetchData();
  }, [isOpen, type]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      let url = "/api/transactions";
      let body: Record<string, unknown> = {
        type,
        amount: form.amount,
        description: form.description || `${type === "INCOME" ? "Pemasukan" : "Pengeluaran"}`,
        notes: form.notes || undefined,
        accountId: form.accountId,
        categoryId: form.categoryId,
        paymentMethod: form.paymentMethod,
        date: form.date,
      };

      if (type === "TRANSFER") {
        url = "/api/transfers";
        body = {
          fromAccountId: form.accountId,
          toAccountId: form.toAccountId,
          amount: form.amount,
          description: form.description || "Transfer",
          date: form.date,
        };
      }

      const method = transaction ? "PATCH" : "POST";
      const finalUrl = transaction && type !== "TRANSFER" ? `/api/transactions/${transaction.id}` : url;

      const res = await fetch(finalUrl, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const json = await res.json();
      if (!res.ok) { toast.error(json.error ?? "Gagal menyimpan"); return; }

      toast.success(transaction ? "Transaksi diperbarui!" : "Transaksi berhasil disimpan!");
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={transaction ? "Edit Transaksi" : "Tambah Transaksi"}
      size="md"
    >
      {/* Type selector */}
      {!transaction && (
        <div className="flex gap-2 mb-5 p-1 bg-[#F6F8FC] rounded-xl">
          {([
            { value: "EXPENSE", label: "Pengeluaran", icon: TrendingDown, color: "text-red-500" },
            { value: "INCOME", label: "Pemasukan", icon: TrendingUp, color: "text-[#35C99A]" },
            { value: "TRANSFER", label: "Transfer", icon: ArrowLeftRight, color: "text-[#3478F6]" },
          ] as const).map(({ value, label, icon: Icon, color }) => (
            <button
              key={value}
              type="button"
              onClick={() => setType(value)}
              className={cn(
                "flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all",
                type === value ? "bg-white shadow-sm text-[#17243A]" : "text-[#8390A3] hover:text-[#17243A]"
              )}
            >
              <Icon size={13} className={type === value ? color : ""} />
              {label}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Amount */}
        <div>
          <label className="block text-xs font-medium text-[#17243A] mb-1.5">Jumlah (Rp)</label>
          <input
            type="number"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            placeholder="0"
            required
            className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] font-semibold placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all"
          />
        </div>

        {/* From Account */}
        <div>
          <label className="block text-xs font-medium text-[#17243A] mb-1.5">
            {type === "TRANSFER" ? "Dari Akun" : "Akun"}
          </label>
          <select
            value={form.accountId}
            onChange={(e) => setForm({ ...form, accountId: e.target.value })}
            required
            className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all"
          >
            <option value="">Pilih akun...</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>{acc.name}</option>
            ))}
          </select>
        </div>

        {/* To Account (Transfer) */}
        {type === "TRANSFER" && (
          <div>
            <label className="block text-xs font-medium text-[#17243A] mb-1.5">Ke Akun</label>
            <select
              value={form.toAccountId}
              onChange={(e) => setForm({ ...form, toAccountId: e.target.value })}
              required
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all"
            >
              <option value="">Pilih akun tujuan...</option>
              {accounts.filter((a) => a.id !== form.accountId).map((acc) => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Category (not for transfers) */}
        {type !== "TRANSFER" && (
          <div>
            <label className="block text-xs font-medium text-[#17243A] mb-1.5">Kategori</label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              required
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all"
            >
              <option value="">Pilih kategori...</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Payment Method */}
        {type !== "TRANSFER" && (
          <div>
            <label className="block text-xs font-medium text-[#17243A] mb-1.5">Metode Pembayaran</label>
            <select
              value={form.paymentMethod}
              onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all"
            >
              {PAYMENT_METHODS.map((m) => (
                <option key={m.value} value={m.value}>{m.label}</option>
              ))}
            </select>
          </div>
        )}

        {/* Description */}
        <div>
          <label className="block text-xs font-medium text-[#17243A] mb-1.5">Keterangan</label>
          <input
            type="text"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Contoh: Makan siang di warteg"
            className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all"
          />
        </div>

        {/* Date */}
        <div>
          <label className="block text-xs font-medium text-[#17243A] mb-1.5">Tanggal</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            required
            className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-medium text-[#17243A] mb-1.5">Catatan (opsional)</label>
          <textarea
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Catatan tambahan..."
            rows={2}
            className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 px-4 bg-[#3478F6] hover:bg-[#2563EB] text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-blue-500/20 disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {isLoading && <Loader2 size={15} className="animate-spin" />}
          {isLoading ? "Menyimpan..." : (transaction ? "Simpan Perubahan" : "Simpan Transaksi")}
        </button>
      </form>
    </Modal>
  );
}
