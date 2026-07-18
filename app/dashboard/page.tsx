import { auth } from "@/auth";

export default async function DashboardPage() {
  const session = await auth();

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold">
        Bem-vindo, {session?.user?.name}! 🎉
      </h1>
      <p className="text-slate-500">
        Isso confirma que a autenticação está funcionando.
      </p>
    </div>
  );
}