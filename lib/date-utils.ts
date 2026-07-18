// lib/date-utils.ts

// Formata uma data como "YYYY-MM-DD" usando o fuso LOCAL,
// diferente de toISOString() que usa UTC e pode "voltar um dia".
export function formatDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Gera a grade completa de um mês (6 semanas, sempre começando no domingo),
// incluindo dias do mês anterior/seguinte pra preencher a grade direitinho.
export function getMonthGrid(year: number, month: number): Date[] {
  const firstDayOfMonth = new Date(year, month, 1);
  const startWeekday = firstDayOfMonth.getDay(); // 0 = domingo

  const gridStart = new Date(year, month, 1 - startWeekday);

  const days: Date[] = [];
  for (let i = 0; i < 42; i++) {
    // 6 semanas x 7 dias
    const day = new Date(gridStart);
    day.setDate(gridStart.getDate() + i);
    days.push(day);
  }
  return days;
}