import { Metadata } from "next";
import ReportsClient from "@/components/reports/ReportsClient";

export const metadata: Metadata = { title: "Laporan" };

export default function ReportsPage() {
  return <ReportsClient />;
}
