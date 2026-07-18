"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  createReview,
  toggleReviewCompleted,
  deleteReview,
} from "@/server/actions/reviews";

type Review = {
  id: string;
  scheduledDate: Date;
  isCompleted: boolean;
};

export function ReviewList({
  contentId,
  reviews,
}: {
  contentId: string;
  reviews: Review[];
}) {
  const router = useRouter();
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!date) return;

    setLoading(true);
    await createReview({ scheduledDate: date, contentId });
    setDate("");
    setLoading(false);
    router.refresh();
  }

  async function handleToggle(reviewId: string) {
    await toggleReviewCompleted(reviewId);
    router.refresh();
  }

  async function handleDelete(reviewId: string) {
    await deleteReview(reviewId);
    router.refresh();
  }

  return (
    <div>
      <div className="space-y-2 mb-4">
        {reviews.length === 0 && (
          <p className="text-slate-500 text-sm">
            Nenhuma revisão agendada ainda.
          </p>
        )}

        {reviews.map((review) => {
          const isLate =
            !review.isCompleted && new Date(review.scheduledDate) < new Date();

          return (
            <div
              key={review.id}
              className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg px-4 py-3"
            >
              <input
                type="checkbox"
                checked={review.isCompleted}
                onChange={() => handleToggle(review.id)}
                className="w-4 h-4 accent-indigo-600"
              />
              <span
                className={`flex-1 text-sm ${
                  review.isCompleted
                    ? "line-through text-slate-400"
                    : isLate
                      ? "text-red-600 font-medium"
                      : "text-slate-700"
                }`}
              >
                {new Date(review.scheduledDate).toLocaleDateString("pt-BR")}
                {isLate && !review.isCompleted && " (atrasada)"}
              </span>
              <button
                onClick={() => handleDelete(review.id)}
                className="text-slate-300 hover:text-red-600 text-xs"
              >
                remover
              </button>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-slate-800 text-white rounded px-4 py-2 text-sm font-medium hover:bg-slate-900 disabled:opacity-50"
        >
          + Agendar
        </button>
      </form>
    </div>
  );
}