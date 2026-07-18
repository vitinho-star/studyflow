import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { EventForm } from "@/components/features/calendar/EventForm";
import { EventBadge } from "@/components/features/calendar/EventBadge";
import { getMonthGrid, formatDateKey } from "@/lib/date-utils";

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; month?: string }>;
}) {
  const params = await searchParams;
  const session = await auth();
  const userId = session!.user!.id;

  const now = new Date();
  const year = params.year ? parseInt(params.year) : now.getFullYear();
  const month = params.month ? parseInt(params.month) : now.getMonth();

  const gridDays = getMonthGrid(year, month);
  const gridStart = gridDays[0];
  const gridEnd = gridDays[gridDays.length - 1];

  const [events, tasks, reviews] = await Promise.all([
    prisma.calendarEvent.findMany({
      where: { userId, date: { gte: gridStart, lte: gridEnd } },
    }),
    prisma.task.findMany({
      where: {
        userId,
        dueDate: { gte: gridStart, lte: gridEnd, not: null },
      },
    }),
    prisma.review.findMany({
      where: {
        content: { subject: { objective: { userId } } },
        scheduledDate: { gte: gridStart, lte: gridEnd },
        isCompleted: false,
      },
      include: { content: true },
    }),
  ]);

  const eventsByDay = new Map<string, typeof events>();
  for (const event of events) {
    const key = formatDateKey(new Date(event.date));
    if (!eventsByDay.has(key)) eventsByDay.set(key, []);
    eventsByDay.get(key)!.push(event);
  }

  const tasksByDay = new Map<string, typeof tasks>();
  for (const task of tasks) {
    if (!task.dueDate) continue;
    const key = formatDateKey(new Date(task.dueDate));
    if (!tasksByDay.has(key)) tasksByDay.set(key, []);
    tasksByDay.get(key)!.push(task);
  }

  const reviewsByDay = new Map<string, typeof reviews>();
  for (const review of reviews) {
    const key = formatDateKey(new Date(review.scheduledDate));
    if (!reviewsByDay.has(key)) reviewsByDay.set(key, []);
    reviewsByDay.get(key)!.push(review);
  }

  let prevMonth = month - 1;
  let prevYear = year;
  if (prevMonth < 0) {
    prevMonth = 11;
    prevYear -= 1;
  }
  let nextMonth = month + 1;
  let nextYear = year;
  if (nextMonth > 11) {
    nextMonth = 0;
    nextYear += 1;
  }

  const todayKey = formatDateKey(now);

  return (
    <div className="p-4 sm:p-8 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Calendário</h1>

      <div className="mb-6">
        <EventForm />
      </div>

      <div className="flex items-center justify-between mb-4">
        <Link
          href={`/dashboard/calendar?year=${prevYear}&month=${prevMonth}`}
          className="text-sm text-slate-500 hover:text-indigo-600"
        >
          ← Anterior
        </Link>
        <h2 className="font-semibold text-slate-800">
          {MONTH_NAMES[month]} {year}
        </h2>
        <Link
          href={`/dashboard/calendar?year=${nextYear}&month=${nextMonth}`}
          className="text-sm text-slate-500 hover:text-indigo-600"
        >
          Próximo →
        </Link>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500 mb-1">
        {WEEKDAYS.map((day) => (
          <div key={day}>{day}</div>
        ))}
      </div>

      <div className="overflow-x-auto">
        <div className="grid grid-cols-7 gap-1 min-w-[500px]">
          {gridDays.map((day) => {
            const key = formatDateKey(day);
            const isCurrentMonth = day.getMonth() === month;
            const isToday = key === todayKey;

            const dayEvents = eventsByDay.get(key) ?? [];
            const dayTasks = tasksByDay.get(key) ?? [];
            const dayReviews = reviewsByDay.get(key) ?? [];

            return (
              <div
                key={key}
                className={`min-h-[60px] sm:min-h-[90px] border rounded p-0.5 sm:p-1 ${
                  isCurrentMonth
                    ? "bg-white border-slate-200"
                    : "bg-slate-50 border-slate-100"
                } ${isToday ? "ring-2 ring-indigo-500" : ""}`}
              >
                <div
                  className={`text-xs mb-1 ${
                    isCurrentMonth ? "text-slate-700" : "text-slate-300"
                  } ${isToday ? "font-bold text-indigo-600" : ""}`}
                >
                  {day.getDate()}
                </div>

                <div className="space-y-0.5">
                  {dayEvents.map((event) => (
                    <EventBadge
                      key={event.id}
                      id={event.id}
                      title={event.title}
                      type={event.type}
                    />
                  ))}

                  {dayTasks.map((task) => (
                    <Link
                      key={task.id}
                      href="/dashboard/tasks"
                      className="block text-[11px] px-1.5 py-0.5 rounded bg-purple-100 text-purple-700 truncate"
                      title={task.title}
                    >
                      ✓ {task.title}
                    </Link>
                  ))}

                  {dayReviews.map((review) => (
                    <Link
                      key={review.id}
                      href={`/dashboard/contents/${review.contentId}`}
                      className="block text-[11px] px-1.5 py-0.5 rounded bg-green-100 text-green-700 truncate"
                      title={review.content.title}
                    >
                      ↻ {review.content.title}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}