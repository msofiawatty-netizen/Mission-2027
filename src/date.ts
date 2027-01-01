/** Local-calendar date helpers. Never parse YYYY-MM-DD through UTC. */
export const localDateKey = (date = new Date()): string => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
export const parseLocalDate = (key: string): Date => { const [year, month, day] = key.split('-').map(Number); return new Date(year, month - 1, day); };
export const addLocalDays = (key: string, amount: number): string => { const date = parseLocalDate(key); date.setDate(date.getDate() + amount); return localDateKey(date); };
export const localDayDifference = (from: string, to: string): number => Math.round((parseLocalDate(to).getTime() - parseLocalDate(from).getTime()) / 86400000);
export const mondayOfLocalWeek = (date = new Date()): Date => { const start = new Date(date.getFullYear(), date.getMonth(), date.getDate()); start.setDate(start.getDate() - ((start.getDay() + 6) % 7)); return start; };

/** The app covers 1 January to 31 December 2027 only. */
export const YEAR_START = '2027-01-01';
export const YEAR_END = '2027-12-31';
export const inYear = (key: string): boolean => key >= YEAR_START && key <= YEAR_END;
export const hideOutsideYear = (key: string) => (inYear(key) ? undefined : { visibility: 'hidden' as const });
