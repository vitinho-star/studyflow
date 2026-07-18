import Link from "next/link";
import { LogoutButton } from "@/components/layout/LogoutButton";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-bold text-indigo-600">StudyFlow</span>
          <Link
            href="/dashboard"
            className="text-sm text-slate-600 hover:text-indigo-600"
          >
            Dashboard
          </Link>
          <Link
            href="/dashboard/objectives"
            className="text-sm text-slate-600 hover:text-indigo-600"
          >
            Objetivos
          </Link>
          <Link
            href="/dashboard/tasks"
            className="text-sm text-slate-600 hover:text-indigo-600"
          >
            Tarefas
          </Link>
          <Link
            href="/dashboard/reviews"
            className="text-sm text-slate-600 hover:text-indigo-600"
          >
            Revisões
          </Link>
          <Link
            href="/dashboard/calendar"
            className="text-sm text-slate-600 hover:text-indigo-600"
          >
            Calendário
          </Link>
        </div>
        <LogoutButton />
      </nav>

      <main>{children}</main>
    </div>
  );
}