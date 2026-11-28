"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from "recharts";
import { formatRupiah, getMonthName } from "@/lib/utils";

interface MonthData {
  month: number;
  income: number;
  expense: number;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-[#E8EDF5] rounded-xl p-3 shadow-lg text-xs">
      <p className="text-[#8390A3] mb-2">{label}</p>
      {payload.map((entry: any) => (
        <div key={entry.dataKey} className="flex items-center gap-2 mb-1">
          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-[#8390A3]">{entry.name}:</span>
          <span className="text-[#17243A] font-medium">{formatRupiah(entry.value, true)}</span>
        </div>
      ))}
    </div>
  );
};

export default function MonthlyBarChart({ data }: { data: MonthData[] }) {
  const formatted = data.map((d) => ({
    ...d,
    label: getMonthName(d.month).slice(0, 3),
  }));

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={formatted} margin={{ top: 4, right: 4, left: -20, bottom: 0 }} barSize={10} barGap={2}>
        <CartesianGrid strokeDasharray="3 3" stroke="#F0F4FB" vertical={false} />
        <XAxis dataKey="label" tick={{ fontSize: 10, fill: "#8390A3" }} axisLine={false} tickLine={false} />
        <YAxis tick={{ fontSize: 10, fill: "#8390A3" }} axisLine={false} tickLine={false} tickFormatter={(v) => formatRupiah(v, true)} />
        <Tooltip content={<CustomTooltip />} />
        <Bar dataKey="income" fill="#35C99A" name="Pemasukan" radius={[3, 3, 0, 0]} />
        <Bar dataKey="expense" fill="#ef4444" name="Pengeluaran" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
