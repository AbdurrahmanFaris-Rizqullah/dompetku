"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { ACCOUNT_COLORS } from "@/lib/default-data";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  account?: {
    id: string; name: string; type: string; color: string; initialBalance: string;
  };
}

const ACCOUNT_TYPES = [
  { value: "CASH", label: "Tunai" },
  { value: "BANK", label: "Bank" },
  { value: "EWALLET", label: "Dompet Digital" },
  { value: "OTHER", label: "Lainnya" },
];

export default function AccountFormModal({ isOpen, onClose, onSuccess, account }: Props) {
  const [form, setForm] = useState({
    name: account?.name ?? "",
    type: account?.type ?? "CASH",
    initialBalance: account?.initialBalance ?? "0",
    color: account?.color ?? "#3478F6",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const url = account ? `/api/accounts/${account.id}` : "/api/accounts";
      const method = account ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) { toast.error(json.error ?? "Gagal menyimpan akun"); return; }
      toast.success(account ? "Akun diperbarui!" : "Akun berhasil dibuat!");
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={account ? "Edit Akun" : "Tambah Akun Baru"} size="sm">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#17243A] mb-1.5">Nama Akun</label>
          <input
            type="text"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Contoh: BCA, GoPay, Dompet"
            required
            className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#17243A] mb-1.5">Jenis Akun</label>
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all"
          >
            {ACCOUNT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-[#17243A] mb-1.5">Saldo Awal (Rp)</label>
          <input
            type="number"
            value={form.initialBalance}
            onChange={(e) => setForm({ ...form, initialBalance: e.target.value })}
            placeholder="0"
            min="0"
            className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] font-semibold placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-[#17243A] mb-2">Warna</label>
          <div className="flex gap-2 flex-wrap">
            {ACCOUNT_COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setForm({ ...form, color })}
                className="w-7 h-7 rounded-full transition-transform hover:scale-110"
                style={{
                  backgroundColor: color,
                  outline: form.color === color ? `3px solid ${color}` : "none",
                  outlineOffset: "2px",
                }}
              />
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 px-4 bg-[#3478F6] hover:bg-[#2563EB] text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-blue-500/20 disabled:opacity-60 flex items-center justify-center gap-2"
        >
          {isLoading && <Loader2 size={15} className="animate-spin" />}
          {isLoading ? "Menyimpan..." : (account ? "Simpan Perubahan" : "Buat Akun")}
        </button>
      </form>
    </Modal>
  );
}
