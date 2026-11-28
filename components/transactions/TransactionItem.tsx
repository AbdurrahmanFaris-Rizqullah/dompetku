"use client";

import { formatRupiah, formatDate } from "@/lib/utils";
import { TrendingUp, TrendingDown, ArrowLeftRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface Transaction {
  id: string;
  type: "INCOME" | "EXPENSE";
  amount: string | number;
  description: string;
  date: string;
  category: { name: string; color: string; icon: string };
  account: { name: string; color: string };
}

interface Props {
  transaction: Transaction;
  showDate?: boolean;
  onClick?: () => void;
}

export default function TransactionItem({ transaction, showDate, onClick }: Props) {
  const isIncome = transaction.type === "INCOME";

  return (
    <div
      className={cn("flex items-center gap-3 px-4 py-3 hover:bg-[#F6F8FC] transition-colors", onClick && "cursor-pointer")}
      onClick={onClick}
    >
      {/* Category icon */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm"
        style={{ backgroundColor: transaction.category.color + "20" }}
      >
        <span style={{ color: transaction.category.color }}>
          {isIncome ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
        </span>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-[#17243A] text-sm font-medium truncate">{transaction.description}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className="text-[#8390A3] text-xs truncate">{transaction.category.name}</span>
          <span className="text-[#E8EDF5] text-xs">•</span>
          <span className="text-[#8390A3] text-xs truncate">{transaction.account.name}</span>
          {showDate && (
            <>
              <span className="text-[#E8EDF5] text-xs">•</span>
              <span className="text-[#8390A3] text-xs">{formatDate(transaction.date, "relative")}</span>
            </>
          )}
        </div>
      </div>

      {/* Amount */}
      <div className="text-right flex-shrink-0">
        <p className={cn("text-sm font-semibold", isIncome ? "text-[#35C99A]" : "text-red-500")}>
          {isIncome ? "+" : "-"}{formatRupiah(Number(transaction.amount), true)}
        </p>
      </div>
    </div>
  );
}
