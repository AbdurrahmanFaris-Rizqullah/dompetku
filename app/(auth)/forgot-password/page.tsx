"use client";

import { Banknote, ArrowLeft, Mail } from "lucide-react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  return (
    <div className="animate-fade-in">
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-[#142B4A] flex items-center justify-center mb-4 shadow-lg">
          <Banknote className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-[#17243A] font-bold text-2xl">Lupa Password</h1>
        <p className="text-[#8390A3] text-sm mt-1 text-center">
          Hubungi admin untuk reset password akun kamu
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-[0_4px_16px_0_rgba(20,43,74,0.10)] p-6">
        <div className="flex flex-col items-center text-center py-4">
          <div className="w-12 h-12 rounded-2xl bg-[#EAF2FF] flex items-center justify-center mb-4">
            <Mail className="w-5 h-5 text-[#3478F6]" />
          </div>
          <p className="text-[#8390A3] text-sm">
            Fitur reset password via email akan segera tersedia. Untuk sementara, hubungi administrator untuk bantuan.
          </p>
        </div>
      </div>

      <div className="mt-6 text-center">
        <Link href="/login" className="inline-flex items-center gap-2 text-sm text-[#3478F6] hover:underline">
          <ArrowLeft size={14} />
          Kembali ke halaman masuk
        </Link>
      </div>
    </div>
  );
}
