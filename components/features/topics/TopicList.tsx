"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createTopic, toggleTopic, deleteTopic } from "@/server/actions/topics";

type Topic = {
  id: string;
  title: string;
  isCompleted: boolean;
};

export function TopicList({
  contentId,
  topics,
}: {
  contentId: string;
  topics: Topic[];
}) {
  const router = useRouter();
  const [newTitle, setNewTitle] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setLoading(true);
    await createTopic({ title: newTitle, contentId });
    setNewTitle("");
    setLoading(false);
    router.refresh();
  }

  async function handleToggle(topicId: string) {
    await toggleTopic(topicId);
    router.refresh();
  }

  async function handleDelete(topicId: string) {
    await deleteTopic(topicId);
    router.refresh();
  }

  return (
    <div>
      <div className="space-y-2 mb-4">
        {topics.length === 0 && (
          <p className="text-slate-500 text-sm">
            Nenhum tópico ainda. Adicione os passos deste conteúdo abaixo.
          </p>
        )}

        {topics.map((topic) => (
          <div
            key={topic.id}
            className="flex items-center gap-3 bg-white border border-slate-200 rounded-lg px-4 py-3"
          >
            <input
              type="checkbox"
              checked={topic.isCompleted}
              onChange={() => handleToggle(topic.id)}
              className="w-4 h-4 accent-indigo-600"
            />
            <span
              className={`flex-1 text-sm ${
                topic.isCompleted
                  ? "line-through text-slate-400"
                  : "text-slate-700"
              }`}
            >
              {topic.title}
            </span>
            <button
              onClick={() => handleDelete(topic.id)}
              className="text-slate-300 hover:text-red-600 text-xs"
            >
              remover
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Ex: Definição, Exercícios 1-10..."
          className="flex-1 border border-slate-300 rounded px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-slate-800 text-white rounded px-4 py-2 text-sm font-medium hover:bg-slate-900 disabled:opacity-50"
        >
          + Tópico
        </button>
      </form>
    </div>
  );
}