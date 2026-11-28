"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Banknote, Eye, EyeOff, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { registerSchema } from "@/lib/validations";
import type { z } from "zod";

type RegisterForm = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();

      if (!res.ok) {
        toast.error(json.error ?? "Pendaftaran gagal");
        return;
      }

      toast.success("Akun berhasil dibuat! Silakan masuk.");
      router.push("/login");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 rounded-2xl bg-[#142B4A] flex items-center justify-center mb-4 shadow-lg">
          <Banknote className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-[#17243A] font-bold text-2xl">Buat akun baru</h1>
        <p className="text-[#8390A3] text-sm mt-1">Mulai kelola keuanganmu dengan Dompetku</p>
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl shadow-[0_4px_16px_0_rgba(20,43,74,0.10)] p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-[#17243A] mb-1.5">Nama Lengkap</label>
            <input
              {...register("name")}
              type="text"
              autoComplete="name"
              placeholder="Ahmad Faris"
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all"
            />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-[#17243A] mb-1.5">Email</label>
            <input
              {...register("email")}
              type="email"
              autoComplete="email"
              placeholder="kamu@email.com"
              className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all"
            />
            {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-[#17243A] mb-1.5">Password</label>
            <div className="relative">
              <input
                {...register("password")}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Min. 8 karakter"
                className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6] focus:bg-white transition-all pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8390A3] hover:text-[#17243A]"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 px-4 bg-[#3478F6] hover:bg-[#2563EB] text-white font-semibold rounded-xl text-sm transition-all shadow-lg shadow-blue-500/20 disabled:opacity-60 flex items-center justify-center gap-2"
          >
            {isLoading && <Loader2 size={16} className="animate-spin" />}
            {isLoading ? "Mendaftar..." : "Daftar Sekarang"}
          </button>
        </form>
      </div>

      <p className="text-center text-sm text-[#8390A3] mt-6">
        Sudah punya akun?{" "}
        <Link href="/login" className="text-[#3478F6] font-medium hover:underline">
          Masuk
        </Link>
      </p>
    </div>
  );
}
