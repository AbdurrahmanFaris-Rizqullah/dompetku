"use client";

import { AlertTriangle, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel?: string;
  confirmVariant?: "danger" | "primary";
  isLoading?: boolean;
}

export default function ConfirmationDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Konfirmasi",
  confirmVariant = "danger",
  isLoading,
}: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-[0_20px_60px_-10px_rgba(20,43,74,0.20)] max-w-sm w-full p-6 animate-scale-in">
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 text-[#8390A3] hover:text-[#17243A] hover:bg-[#F6F8FC] rounded-lg">
          <X size={16} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className={cn(
            "w-14 h-14 rounded-2xl flex items-center justify-center mb-4",
            confirmVariant === "danger" ? "bg-red-50" : "bg-[#EAF2FF]"
          )}>
            <AlertTriangle className={cn(
              "w-6 h-6",
              confirmVariant === "danger" ? "text-red-500" : "text-[#3478F6]"
            )} />
          </div>
          <h3 className="text-[#17243A] font-semibold text-base mb-2">{title}</h3>
          <p className="text-[#8390A3] text-sm">{description}</p>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 px-4 rounded-xl border border-[#E8EDF5] text-[#8390A3] text-sm font-medium hover:bg-[#F6F8FC] transition-colors"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            disabled={isLoading}
            className={cn(
              "flex-1 py-2.5 px-4 rounded-xl text-white text-sm font-medium transition-all disabled:opacity-60",
              confirmVariant === "danger"
                ? "bg-red-500 hover:bg-red-600"
                : "bg-[#3478F6] hover:bg-[#2563EB]"
            )}
          >
            {isLoading ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
