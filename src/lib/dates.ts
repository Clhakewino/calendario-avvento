/**
 * Genera tutte le date (YYYY-MM-DD) comprese tra startDate e endDate (incluse).
 */
export function getDateRange(startDate: string, endDate: string): string[] {
  const dates: string[] = [];
  const current = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);

  while (current <= end) {
    dates.push(current.toISOString().slice(0, 10));
    current.setUTCDate(current.getUTCDate() + 1);
  }

  return dates;
}

/**
 * Restituisce la data odierna locale in formato YYYY-MM-DD.
 */
export function getTodayLocal(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Verifica se la casella di un giorno è sbloccata (data <= oggi).
 */
export function isDayUnlocked(dayDate: string, today: string = getTodayLocal()): boolean {
  return dayDate <= today;
}

/**
 * Formatta YYYY-MM-DD in formato leggibile italiano (es. "1 dic").
 */
export function formatDayLabel(dayDate: string): string {
  const date = new Date(`${dayDate}T00:00:00`);
  return date.toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'short',
  });
}
