import { Metadata } from "next";
import AccountsClient from "@/components/accounts/AccountsClient";

export const metadata: Metadata = { title: "Akun Saya" };

export default function AccountsPage() {
  return <AccountsClient />;
}
