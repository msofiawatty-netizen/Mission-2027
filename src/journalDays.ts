// Dear Me: one page per day, stored as { 'YYYY-MM-DD': Day } under one key.
export type DayData = { text: string; pieces: any[]; strokes: any[]; reflect?: { cat: string; q: string; a: string }; kept?: boolean };
export const DAYS_KEY = 'mission-journal-days-v1';
export const dayKey = (d = new Date()) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
export const shiftDate = (key: string, by: number) => { const d = new Date(key + 'T00:00:00'); d.setDate(d.getDate() + by); return dayKey(d); };
export const prettyDate = (key: string) => new Date(key + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const parse = (k: string, fb: any) => { try { return JSON.parse(localStorage.getItem(k) || '') ?? fb; } catch { return fb; } };
export const emptyDay = (): DayData => ({ text: '', pieces: [], strokes: [] });
export function loadDays(): Record<string, DayData> {
  const days = parse(DAYS_KEY, null) as Record<string, DayData> | null;
  if (days) return days;
  // First run with day pages: today's page takes the existing single note and scrapbook.
  const text = localStorage.getItem('mission-journal-text') || '', pieces = parse('mission-journal-pieces', []), strokes = parse('mission-journal-strokes', []);
  return text || pieces.length || strokes.length ? { [dayKey()]: { text, pieces, strokes } } : {};
}
export const isBlank = (d?: DayData) => !d || (!d.text && !d.pieces.length && !d.strokes.length && !d.reflect?.q && !d.kept);
