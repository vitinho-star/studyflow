import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { ReviewCheckButton } from "@/components/features/reviews/ReviewCheckButton";

export default async function ReviewsPage() {
  const session = await auth();
  const userId = session!.user!.id;

  const reviews = await prisma.review.findMany({
    where: {
      isCompleted: false,
      content: { subject: { objective: { userId } } },
    },
    include: {
      content: { include: { subject: true } },
    },
    orderBy: { scheduledDate: "asc" },
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-1">
        Minhas Revisões
      </h1>
      <p className="text-slate-500 mb-6">
        Revisões pendentes, ordenadas por data
      </p>

      {reviews.length === 0 && (
        <p className="text-slate-500 text-sm">
          Nenhuma revisão pendente. 🎉
        </p>
      )}

      <div className="space-y-2">
        {reviews.map((review) => {
          const reviewDate = new Date(review.scheduledDate);
          reviewDate.setHours(0, 0, 0, 0);
          const isLate = reviewDate < today;
          const isToday = reviewDate.getTime() === today.getTime();

          return (
            <div
              key={review.id}
              className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg px-4 py-3"
            >
              <ReviewCheckButton reviewId={review.id} />

              <div className="flex-1 min-w-0">
                <Link
                  href={`/dashboard/contents/${review.contentId}`}
                  className="text-sm font-medium text-slate-800 hover:text-indigo-600"
                >
                  {review.content.title}
                </Link>
                <p className="text-xs text-slate-500">
                  {review.content.subject.name}
                </p>
              </div>

              <span
                className={`text-xs font-medium px-2 py-1 rounded-full ${
                  isLate
                    ? "bg-red-100 text-red-700"
                    : isToday
                      ? "bg-amber-100 text-amber-700"
                      : "bg-slate-100 text-slate-600"
                }`}
              >
                {isLate
                  ? "Atrasada"
                  : isToday
                    ? "Hoje"
                    : new Date(review.scheduledDate).toLocaleDateString(
                        "pt-BR"
                      )}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}