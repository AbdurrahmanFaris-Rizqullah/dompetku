import { Metadata } from "next";
import DashboardClient from "@/components/dashboard/DashboardClient";

export const metadata: Metadata = { title: "Overview" };

export default function DashboardPage() {
  return <DashboardClient />;
}
