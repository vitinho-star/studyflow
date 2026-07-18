import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import { StatusSelector } from "@/components/features/contents/StatusSelector";
import { TopicList } from "@/components/features/topics/TopicList";
import { StoppedNoteBox } from "@/components/features/contents/StoppedNoteBox";
import { DeleteContentButton } from "@/components/features/contents/DeleteContentButton";
import { NoteList } from "@/components/features/notes/NoteList";
import { ReviewList } from "@/components/features/reviews/ReviewList";
import { PdfUploadForm } from "@/components/features/library/PdfUploadForm";
import { LinkForm } from "@/components/features/library/LinkForm";
import { LibraryItemList } from "@/components/features/library/LibraryItemList";

export default async function ContentDetailPage({
  params,
}: {
  params: Promise<{ contentId: string }>;
}) {
  const { contentId } = await params;
  const session = await auth();

  const content = await prisma.content.findUnique({
    where: { id: contentId },
    include: {
      subject: { include: { objective: true } },
      topics: { orderBy: { order: "asc" } },
      notes: { orderBy: { createdAt: "desc" } },
      reviews: { orderBy: { scheduledDate: "asc" } },
      libraryItems: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!content || content.subject.objective.userId !== session!.user!.id) {
    notFound();
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <Link
        href={`/dashboard/subjects/${content.subjectId}`}
        className="text-sm text-slate-500 hover:text-indigo-600"
      >
        ← {content.subject.name}
      </Link>

      <h1 className="text-2xl font-bold text-slate-800 mt-1 mb-4">
        {content.title}
      </h1>

      <StatusSelector contentId={content.id} currentStatus={content.status} />

      <div className="mt-4">
        <DeleteContentButton
          contentId={content.id}
          subjectId={content.subjectId}
        />
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-3">
          Tópicos (Onde Parei)
        </h2>
        <TopicList contentId={content.id} topics={content.topics} />
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-3">
          Observação livre
        </h2>
        <StoppedNoteBox
          contentId={content.id}
          initialValue={content.stoppedNote ?? ""}
        />
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-3">
          Revisões programadas
        </h2>
        <ReviewList contentId={content.id} reviews={content.reviews} />
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-3">
          Biblioteca
        </h2>
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <PdfUploadForm contentId={content.id} />
          <LinkForm contentId={content.id} />
        </div>
        <LibraryItemList items={content.libraryItems} />
      </div>

      <div className="mt-8">
        <h2 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-3">
          Anotações
        </h2>
        <NoteList contentId={content.id} notes={content.notes} />
      </div>
    </div>
  );
}