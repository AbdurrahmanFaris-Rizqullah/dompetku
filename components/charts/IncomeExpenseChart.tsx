"use client";

import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { formatRupiah, formatDateShort } from "@/lib/utils";

interface DataPoint {
  day: string;
  income: number;
  expense: number;
}

interface Props {
  data: DataPoint[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[#E8EDF5] rounded-xl p-3 shadow-lg text-xs">
      <p className="text-[#8390A3] mb-2">{label}</p>
      {payload.map((entry: any) => (
        <div key={entry.dataKey} className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-[#17243A] font-medium">{formatRupiah(entry.value, true)}</span>
        </div>
      ))}
    </div>
  );
};

export default function IncomeExpenseChart({ data }: Props) {
  if (!data || data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-[#8390A3] text-sm">
        Belum ada data bulan ini
      </div>
    );
  }

  const formatted = data.map((d) => ({
    ...d,
    label: formatDateShort(d.day),
  }));

  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={formatted} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#35C99A" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#35C99A" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#F0F4FB" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#8390A3" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: "#8390A3" }} axisLine={false} tickLine={false} tickFormatter={(v) => formatRupiah(v, true)} />
        <Tooltip content={<CustomTooltip />} />
        <Area type="monotone" dataKey="income" stroke="#35C99A" strokeWidth={2} fill="url(#incomeGrad)" name="Pemasukan" dot={false} />
        <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#expenseGrad)" name="Pengeluaran" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}
