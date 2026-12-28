import { safeSet } from './store';
import { localDateKey } from './date';
export type XpEvent = { id: string; amount: number; reason: string; date: string; createdAt: string };
type Ledger = { version: 1; baseline: number; events: XpEvent[] };
const KEY = 'mission-xp-ledger-v1';
function readLedger(): Ledger {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const parsed = JSON.parse(raw) as Ledger; if (parsed.version === 1 && Array.isArray(parsed.events)) return parsed; }
  } catch { /* initialize from the legacy total below */ }
  const baseline = Math.max(0, Number(localStorage.getItem('mission-total-xp') || 20));
  const ledger: Ledger = { version: 1, baseline, events: [] };
  safeSet(KEY, JSON.stringify(ledger));
  return ledger;
}
export function readTotalXp(): number {
  const ledger = readLedger();
  return Math.max(0, ledger.baseline + ledger.events.reduce((sum, event) => sum + event.amount, 0));
}
export function readXpEvents(): XpEvent[] { return readLedger().events; }
export function awardXp(amount: number, id: string, reason: string, date = localDateKey()): number {
  if (!Number.isFinite(amount) || amount <= 0 || !id) return readTotalXp();
  const ledger = readLedger();
  if (ledger.events.some(event => event.id === id)) return readTotalXp();
  ledger.events.push({ id, amount: Math.round(amount), reason, date, createdAt: new Date().toISOString() });
  const total = ledger.baseline + ledger.events.reduce((sum, event) => sum + event.amount, 0);
  safeSet(KEY, JSON.stringify(ledger));
  safeSet('mission-total-xp', String(total));
  window.dispatchEvent(new CustomEvent('mission-xp-update', { detail: total }));
  return total;
}
