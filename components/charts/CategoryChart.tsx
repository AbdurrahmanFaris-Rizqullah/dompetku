"use client";

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { formatRupiah } from "@/lib/utils";

interface CategoryExpense {
  category: { id: string; name: string; color: string } | null;
  amount: number;
}

const FALLBACK_COLORS = ["#3478F6", "#35C99A", "#FFB86B", "#ef4444", "#9B59B6", "#1ABC9C"];

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  const { name, value } = payload[0];
  return (
    <div className="bg-white border border-[#E8EDF5] rounded-xl p-3 shadow-lg text-xs">
      <p className="text-[#17243A] font-medium">{name}</p>
      <p className="text-[#8390A3]">{formatRupiah(value)}</p>
    </div>
  );
};

export default function CategoryChart({ data }: { data: CategoryExpense[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-[#8390A3] text-sm">
        Belum ada data pengeluaran
      </div>
    );
  }

  const chartData = data.map((d, i) => ({
    name: d.category?.name ?? "Lainnya",
    value: d.amount,
    color: d.category?.color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length],
  }));

  return (
    <div className="flex items-center gap-4">
      <ResponsiveContainer width={140} height={140}>
        <PieChart>
          <Pie data={chartData} cx="50%" cy="50%" innerRadius={40} outerRadius={60} paddingAngle={3} dataKey="value">
            {chartData.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex-1 space-y-2 min-w-0">
        {chartData.slice(0, 5).map((item) => (
          <div key={item.name} className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
            <span className="text-[#17243A] text-xs flex-1 truncate">{item.name}</span>
            <span className="text-[#8390A3] text-xs">{formatRupiah(item.value, true)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
