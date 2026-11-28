"use client";

import { useState } from "react";
import { User, Lock, Loader2, Eye, EyeOff, LogOut, ChevronRight } from "lucide-react";
import toast from "react-hot-toast";
import { signOut } from "next-auth/react";
import { cn } from "@/lib/utils";

export default function SettingsClient() {
  const [activeTab, setActiveTab] = useState<"profile" | "password">("profile");

  // Profile
  const [name, setName] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // Password
  const [passwords, setPasswords] = useState({ current: "", new: "", confirm: "" });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    const res = await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });
    const json = await res.json();
    if (res.ok) toast.success("Profil diperbarui!");
    else toast.error(json.error ?? "Gagal memperbarui profil");
    setSavingProfile(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.new !== passwords.confirm) {
      toast.error("Password baru tidak cocok");
      return;
    }
    setSavingPassword(true);
    const res = await fetch("/api/user/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword: passwords.current, newPassword: passwords.new }),
    });
    const json = await res.json();
    if (res.ok) {
      toast.success("Password berhasil diubah!");
      setPasswords({ current: "", new: "", confirm: "" });
    } else {
      toast.error(json.error ?? "Gagal mengubah password");
    }
    setSavingPassword(false);
  };

  return (
    <div className="max-w-lg space-y-5 animate-fade-in">
      <div>
        <h1 className="text-[#17243A] font-bold text-xl">Pengaturan</h1>
        <p className="text-[#8390A3] text-sm">Kelola profil dan preferensi akun</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-[#F6F8FC] rounded-xl w-fit">
        {([
          { value: "profile", label: "Profil", icon: User },
          { value: "password", label: "Password", icon: Lock },
        ] as const).map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setActiveTab(value)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all",
              activeTab === value ? "bg-white shadow-sm text-[#17243A]" : "text-[#8390A3] hover:text-[#17243A]"
            )}
          >
            <Icon size={14} />
            {label}
          </button>
        ))}
      </div>

      {activeTab === "profile" && (
        <div className="bg-white rounded-xl p-5 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5]">
          <h2 className="text-[#17243A] font-semibold text-sm mb-4">Informasi Profil</h2>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#17243A] mb-1.5">Nama Lengkap</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nama kamu"
                required
                className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6]"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="w-full py-3 bg-[#3478F6] text-white font-semibold rounded-xl text-sm hover:bg-[#2563EB] disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {savingProfile && <Loader2 size={15} className="animate-spin" />}
              {savingProfile ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
          </form>
        </div>
      )}

      {activeTab === "password" && (
        <div className="bg-white rounded-xl p-5 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5]">
          <h2 className="text-[#17243A] font-semibold text-sm mb-4">Ubah Password</h2>
          <form onSubmit={handleChangePassword} className="space-y-4">
            {[
              { key: "current", label: "Password Saat Ini", show: showCurrent, toggle: () => setShowCurrent(!showCurrent) },
              { key: "new", label: "Password Baru", show: showNew, toggle: () => setShowNew(!showNew) },
              { key: "confirm", label: "Konfirmasi Password Baru", show: showNew, toggle: () => {} },
            ].map(({ key, label, show, toggle }) => (
              <div key={key}>
                <label className="block text-xs font-medium text-[#17243A] mb-1.5">{label}</label>
                <div className="relative">
                  <input
                    type={show ? "text" : "password"}
                    value={passwords[key as keyof typeof passwords]}
                    onChange={(e) => setPasswords({ ...passwords, [key]: e.target.value })}
                    placeholder="••••••••"
                    required
                    className="w-full px-4 py-3 bg-[#F6F8FC] border border-[#E8EDF5] rounded-xl text-sm text-[#17243A] placeholder-[#8390A3] focus:outline-none focus:border-[#3478F6] pr-11"
                  />
                  {key !== "confirm" && (
                    <button type="button" onClick={toggle}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#8390A3] hover:text-[#17243A]">
                      {show ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  )}
                </div>
              </div>
            ))}
            <button
              type="submit"
              disabled={savingPassword}
              className="w-full py-3 bg-[#3478F6] text-white font-semibold rounded-xl text-sm hover:bg-[#2563EB] disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {savingPassword && <Loader2 size={15} className="animate-spin" />}
              {savingPassword ? "Mengubah..." : "Ubah Password"}
            </button>
          </form>
        </div>
      )}

      {/* Danger zone */}
      <div className="bg-white rounded-xl border border-[#E8EDF5] shadow-[0_1px_3px_rgba(20,43,74,0.06)] overflow-hidden">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center justify-between px-5 py-4 hover:bg-red-50 transition-colors group"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center group-hover:bg-red-100">
              <LogOut size={15} className="text-red-500" />
            </div>
            <div className="text-left">
              <p className="text-[#17243A] font-medium text-sm">Keluar</p>
              <p className="text-[#8390A3] text-xs">Keluar dari akun Dompetku</p>
            </div>
          </div>
          <ChevronRight size={15} className="text-[#8390A3]" />
        </button>
      </div>
    </div>
  );
}
