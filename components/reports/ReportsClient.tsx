"use client";

import { useState, useEffect } from "react";
import { Download, TrendingUp, TrendingDown, Minus, ChevronLeft, ChevronRight } from "lucide-react";
import { formatRupiah, getMonthName } from "@/lib/utils";
import MonthlyBarChart from "@/components/charts/MonthlyBarChart";
import CategoryChart from "@/components/charts/CategoryChart";
import { Skeleton } from "@/components/ui/LoadingSkeleton";
import toast from "react-hot-toast";
import { cn } from "@/lib/utils";

type ReportType = "monthly" | "yearly";

export default function ReportsClient() {
  const [reportType, setReportType] = useState<ReportType>("monthly");
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchReport = async () => {
    setLoading(true);
    const params = new URLSearchParams({ type: reportType, month: String(month), year: String(year) });
    const res = await fetch(`/api/reports?${params}`);
    const json = await res.json();
    if (json.success) setData(json.data);
    setLoading(false);
  };

  useEffect(() => { fetchReport(); }, [reportType, month, year]);

  const handleExport = async () => {
    const dateRange = reportType === "monthly"
      ? { startDate: `${year}-${String(month).padStart(2,"0")}-01`, endDate: `${year}-${String(month).padStart(2,"0")}-31` }
      : { startDate: `${year}-01-01`, endDate: `${year}-12-31` };
    const params = new URLSearchParams(dateRange);
    const res = await fetch(`/api/reports/export?${params}`);
    if (!res.ok) { toast.error("Gagal mengekspor"); return; }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dompetku-laporan-${year}${reportType === "monthly" ? `-${String(month).padStart(2,"0")}` : ""}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Laporan berhasil diunduh!");
  };

  const prevPeriod = () => {
    if (reportType === "monthly") {
      if (month === 1) { setMonth(12); setYear((y) => y - 1); } else setMonth((m) => m - 1);
    } else setYear((y) => y - 1);
  };

  const nextPeriod = () => {
    if (reportType === "monthly") {
      if (month === 12) { setMonth(1); setYear((y) => y + 1); } else setMonth((m) => m + 1);
    } else setYear((y) => y + 1);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-[#17243A] font-bold text-xl">Laporan Keuangan</h1>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-3 py-2 border border-[#E8EDF5] text-[#17243A] rounded-xl text-sm font-medium hover:bg-[#F6F8FC] transition-colors"
        >
          <Download size={15} />
          <span className="hidden sm:block">Ekspor CSV</span>
        </button>
      </div>

      {/* Controls */}
      <div className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5] flex flex-wrap items-center gap-4">
        {/* Type toggle */}
        <div className="flex gap-1 p-1 bg-[#F6F8FC] rounded-xl">
          {(["monthly", "yearly"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setReportType(t)}
              className={cn(
                "px-4 py-1.5 rounded-lg text-sm font-medium transition-all",
                reportType === t ? "bg-white shadow-sm text-[#17243A]" : "text-[#8390A3]"
              )}
            >
              {t === "monthly" ? "Bulanan" : "Tahunan"}
            </button>
          ))}
        </div>

        {/* Period nav */}
        <div className="flex items-center gap-2">
          <button onClick={prevPeriod} className="p-1.5 rounded-lg border border-[#E8EDF5] hover:bg-[#F6F8FC] transition-colors">
            <ChevronLeft size={15} />
          </button>
          <span className="text-[#17243A] font-semibold text-sm min-w-[120px] text-center">
            {reportType === "monthly" ? `${getMonthName(month)} ${year}` : `Tahun ${year}`}
          </span>
          <button onClick={nextPeriod} className="p-1.5 rounded-lg border border-[#E8EDF5] hover:bg-[#F6F8FC] transition-colors">
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Summary cards */}
      {loading ? (
        <div className="grid grid-cols-3 gap-3">
          {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Pemasukan", value: data?.income ?? data?.totalIncome, color: "text-[#35C99A]", bg: "bg-[#E5F8F1]", icon: TrendingUp },
            { label: "Pengeluaran", value: data?.expense ?? data?.totalExpense, color: "text-red-500", bg: "bg-red-50", icon: TrendingDown },
            { label: "Tabungan Bersih", value: (data?.savings ?? data?.annualSavings) ?? 0, color: "text-[#3478F6]", bg: "bg-[#EAF2FF]", icon: Minus },
          ].map(({ label, value, color, bg, icon: Icon }) => (
            <div key={label} className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5]">
              <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center mb-2", bg)}>
                <Icon size={15} className={color} />
              </div>
              <p className="text-[#8390A3] text-xs">{label}</p>
              <p className={cn("font-bold text-base mt-0.5", color)}>{formatRupiah(value ?? 0, true)}</p>
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5]">
          <h3 className="text-[#17243A] font-semibold text-sm mb-4">
            {reportType === "yearly" ? "Tren Bulanan" : "Aktivitas Harian"}
          </h3>
          {!loading && data && (
            reportType === "yearly"
              ? <MonthlyBarChart data={data.monthlyData ?? []} />
              : <MonthlyBarChart data={data.monthlyData ?? [{ month, income: data.income, expense: data.expense }]} />
          )}
        </div>

        <div className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5]">
          <h3 className="text-[#17243A] font-semibold text-sm mb-4">Pengeluaran per Kategori</h3>
          {!loading && <CategoryChart data={data?.categoryBreakdown ?? []} />}
        </div>
      </div>

      {/* Yearly highlights */}
      {reportType === "yearly" && !loading && data && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5]">
            <p className="text-[#8390A3] text-xs mb-1">Bulan Pemasukan Tertinggi</p>
            <p className="text-[#17243A] font-bold">{getMonthName(data.highestIncomeMonth?.month)}</p>
            <p className="text-[#35C99A] font-semibold text-sm">{formatRupiah(data.highestIncomeMonth?.income ?? 0)}</p>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5]">
            <p className="text-[#8390A3] text-xs mb-1">Bulan Pengeluaran Tertinggi</p>
            <p className="text-[#17243A] font-bold">{getMonthName(data.highestExpenseMonth?.month)}</p>
            <p className="text-red-500 font-semibold text-sm">{formatRupiah(data.highestExpenseMonth?.expense ?? 0)}</p>
          </div>
        </div>
      )}

      {/* Monthly comparison */}
      {reportType === "monthly" && !loading && data && (
        <div className="bg-white rounded-xl p-4 shadow-[0_1px_3px_rgba(20,43,74,0.06)] border border-[#E8EDF5]">
          <h3 className="text-[#17243A] font-semibold text-sm mb-3">Perbandingan Bulan Lalu</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-[#8390A3] text-xs">Pemasukan bulan lalu</p>
              <p className="text-[#17243A] font-semibold text-sm">{formatRupiah(data.prevIncome)}</p>
            </div>
            <div>
              <p className="text-[#8390A3] text-xs">Pengeluaran bulan lalu</p>
              <p className="text-[#17243A] font-semibold text-sm">{formatRupiah(data.prevExpense)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
