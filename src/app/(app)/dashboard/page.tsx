import type { Metadata } from "next";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { TopBar } from "@/components/shell/TopBar";

export const metadata: Metadata = {
  title: "Portfolio",
};

export default function DashboardPage() {
  return (
    <>
      <TopBar parent="Dashboard" current="Portfolio" />
      <div className="flex flex-1">
        <Dashboard />
      </div>
    </>
  );
}
