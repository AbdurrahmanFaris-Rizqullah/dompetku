import { Metadata } from "next";
import BudgetsClient from "@/components/budgets/BudgetsClient";

export const metadata: Metadata = { title: "Anggaran" };

export default function BudgetsPage() {
  return <BudgetsClient />;
}
