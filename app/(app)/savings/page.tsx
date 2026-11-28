import { Metadata } from "next";
import SavingsClient from "@/components/savings/SavingsClient";

export const metadata: Metadata = { title: "Tabungan" };

export default function SavingsPage() {
  return <SavingsClient />;
}
