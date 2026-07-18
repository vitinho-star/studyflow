"use client";

import { useRouter } from "next/navigation";
import { toggleReviewCompleted } from "@/server/actions/reviews";

export function ReviewCheckButton({ reviewId }: { reviewId: string }) {
  const router = useRouter();

  async function handleClick() {
    await toggleReviewCompleted(reviewId);
    router.refresh();
  }

  return (
    <input
      type="checkbox"
      onChange={handleClick}
      className="w-4 h-4 accent-indigo-600"
    />
  );
}