import { SidebarNav } from "@/components/layout/SidebarNav";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <SidebarNav />
      <main>{children}</main>
    </div>
  );
}