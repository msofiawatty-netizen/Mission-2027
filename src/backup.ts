const PREFIX = 'mission-';
const VERSION = 1;
type MissionBackup = { app: 'Mission 2027'; version: number; createdAt: string; data: Record<string, string> };
export function exportMissionBackup(): MissionBackup {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key?.startsWith(PREFIX)) { const value = localStorage.getItem(key); if (value !== null) data[key] = value; }
  }
  return { app: 'Mission 2027', version: VERSION, createdAt: new Date().toISOString(), data };
}
export function restoreMissionBackup(input: unknown): void {
  if (!input || typeof input !== 'object') throw new Error('This file is not a valid Mission backup.');
  const backup = input as Partial<MissionBackup>;
  if (backup.app !== 'Mission 2027' || backup.version !== VERSION || !backup.data || typeof backup.data !== 'object' || Array.isArray(backup.data)) throw new Error('Unsupported or invalid Mission backup file.');
  const entries = Object.entries(backup.data);
  if (entries.length > 5000 || entries.some(([key, value]) => !key.startsWith(PREFIX) || typeof value !== 'string')) throw new Error('The backup contains invalid or unsupported records.');
  const existing: string[] = [];
  for (let i = 0; i < localStorage.length; i += 1) { const key = localStorage.key(i); if (key?.startsWith(PREFIX)) existing.push(key); }
  try {
    existing.forEach(key => localStorage.removeItem(key));
    entries.forEach(([key, value]) => localStorage.setItem(key, value));
  } catch {
    throw new Error('The browser could not restore all records. Your storage may be full.');
  }
}
