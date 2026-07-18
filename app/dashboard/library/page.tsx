import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { PdfUploadForm } from "@/components/features/library/PdfUploadForm";
import { LinkForm } from "@/components/features/library/LinkForm";
import { LibraryItemList } from "@/components/features/library/LibraryItemList";

export default async function LibraryPage() {
  const session = await auth();
  const userId = session!.user!.id;

  const items = await prisma.libraryItem.findMany({
    where: { userId },
    include: { content: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Biblioteca</h1>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <PdfUploadForm />
        <LinkForm />
      </div>

      <LibraryItemList items={items} />
    </div>
  );
}