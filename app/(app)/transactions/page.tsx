import { Metadata } from "next";
import TransactionsClient from "@/components/transactions/TransactionsClient";

export const metadata: Metadata = { title: "Transaksi" };

export default function TransactionsPage() {
  return <TransactionsClient />;
}
