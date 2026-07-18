import Link from "next/link";
import { LogoutButton } from "@/components/layout/LogoutButton";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-5 flex-wrap">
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
            Revisoes
          </Link>
          <Link
            href="/dashboard/calendar"
            className="text-sm text-slate-600 hover:text-indigo-600"
          >
            Calendario
          </Link>
          <Link
            href="/dashboard/library"
            className="text-sm text-slate-600 hover:text-indigo-600"
          >
            Biblioteca
          </Link>
          <Link
            href="/dashboard/stats"
            className="text-sm text-slate-600 hover:text-indigo-600"
          >
            Estatisticas
          </Link>
        </div>
        <LogoutButton />
      </nav>

      <main>{children}</main>
    </div>
  );
}