import { supabase } from './lib/supabase';
import { uploadExistingImageData } from './media';

const BUCKET = 'mission-media';
// v2: accounts started again at zero on 2 Jan 2027. The v1 snapshot is left untouched in the cloud and is no longer read.
const STATE_KEY = 'browser-snapshot-v2';
const TIMES_KEY = 'mission-cloud-key-times';
const OWNER_KEY = 'mission-cloud-owner';
const META_PREFIX = 'mission-cloud-';
type Entry = { value: string | null; updatedAt: string };
type Snapshot = { version: 2; updatedAt: string; entries: Record<string, Entry> };
let suppressTracking = false;
let installed = false;
// Data of accounts that are not signed in right now. The prefix keeps it out of sync and backups.
const STASH_PREFIX = 'stash-mission:';

function missionKeys(): string[] {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i += 1) { const key = localStorage.key(i); if (key?.startsWith('mission-')) keys.push(key); }
  return keys;
}
function moveKey(from: string, to: string) {
  const value = localStorage.getItem(from);
  if (value === null) return;
  localStorage.removeItem(from);
  try { localStorage.setItem(to, value); } catch (error) { localStorage.setItem(from, value); throw error; }
}
// Put one account's data aside on this device, so the next person starts with a blank app.
export function releaseDevice(userId: string) {
  suppressTracking = true;
  try { missionKeys().forEach(key => moveKey(key, STASH_PREFIX + userId + ':' + key)); }
  finally { suppressTracking = false; }
}
function claimDevice(userId: string) {
  const owner = localStorage.getItem(OWNER_KEY);
  if (owner && owner !== userId) releaseDevice(owner);
  const prefix = STASH_PREFIX + userId + ':';
  const stashed: string[] = [];
  for (let i = 0; i < localStorage.length; i += 1) { const key = localStorage.key(i); if (key?.startsWith(prefix)) stashed.push(key); }
  if (!stashed.length) return;
  suppressTracking = true;
  try { stashed.forEach(key => moveKey(key, key.slice(prefix.length))); }
  finally { suppressTracking = false; }
}

function readTimes(): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(TIMES_KEY) || '{}'); } catch { return {}; }
}
function collectEntries(): Record<string, Entry> {
  const times = readTimes();
  const entries: Record<string, Entry> = {};
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key?.startsWith('mission-') && !key.startsWith(META_PREFIX)) {
      const value = localStorage.getItem(key);
      if (value !== null) entries[key] = { value, updatedAt: times[key] || '' };
    }
  }
  // Keep tombstones so deletions sync to other signed-in devices.
  Object.entries(times).forEach(([key, updatedAt]) => {
    if (key.startsWith('mission-') && !key.startsWith(META_PREFIX) && !entries[key]) entries[key] = { value: null, updatedAt };
  });
  return entries;
}
function applyEntries(entries: Record<string, Entry>) {
  suppressTracking = true;
  try {
    const remove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key?.startsWith('mission-') && !key.startsWith(META_PREFIX)) remove.push(key);
    }
    remove.forEach(key => localStorage.removeItem(key));
    const times: Record<string, string> = {};
    Object.entries(entries).forEach(([key, entry]) => {
      if (!key.startsWith('mission-') || key.startsWith(META_PREFIX)) return;
      times[key] = entry.updatedAt;
      if (entry.value !== null) localStorage.setItem(key, entry.value);
    });
    localStorage.setItem(TIMES_KEY, JSON.stringify(times));
  } finally { suppressTracking = false; }
}
export function installLocalStorageTracking() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const proto = Storage.prototype;
  const originalSet = proto.setItem;
  const originalRemove = proto.removeItem;
  const mark = (storage: Storage, key: string, value: string | null) => {
    if (storage !== window.localStorage || !key.startsWith('mission-') || key.startsWith(META_PREFIX) || suppressTracking) return;
    const times = readTimes();
    times[key] = new Date().toISOString();
    originalSet.call(storage, TIMES_KEY, JSON.stringify(times));
    window.dispatchEvent(new CustomEvent('mission-local-change'));
  };
  proto.setItem = function(key: string, value: string) {
    const previous = this.getItem(key);
    originalSet.call(this, key, value);
    if (previous !== String(value)) mark(this, key, value);
  };
  proto.removeItem = function(key: string) {
    const existed = this.getItem(key) !== null;
    originalRemove.call(this, key);
    if (existed) mark(this, key, null);
  };
}
async function migrateLocalImages(userId: string) {
  const cache = new Map<string, string>();
  const convert = async (value: unknown): Promise<unknown> => {
    if (typeof value === 'string' && value.startsWith('data:image/')) {
      if (cache.has(value)) return cache.get(value)!;
      try { const reference = await uploadExistingImageData(value, userId); cache.set(value, reference); return reference; }
      catch (error) { console.error('A Mission image could not be moved to cloud storage; retaining its local copy.', error); return value; }
    }
    if (Array.isArray(value)) return Promise.all(value.map(convert));
    if (value && typeof value === 'object') {
      const pairs = await Promise.all(Object.entries(value as Record<string, unknown>).map(async ([key, item]) => [key, await convert(item)] as const));
      return Object.fromEntries(pairs);
    }
    return value;
  };
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key?.startsWith('mission-') && !key.startsWith(META_PREFIX)) keys.push(key);
  }
  suppressTracking = true;
  try {
    for (const key of keys) {
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw);
        const migrated = await convert(parsed);
        const next = JSON.stringify(migrated);
        if (next !== raw) localStorage.setItem(key, next);
      } catch {
        if (raw.startsWith('data:image/')) {
          const migrated = await convert(raw);
          if (typeof migrated === 'string') localStorage.setItem(key, migrated);
        }
      }
    }
  } finally { suppressTracking = false; }
}
function keepRecoveryCopy(userId: string, local: Record<string, Entry>, remote: Record<string, Entry>) {
  const replaced = Object.fromEntries(Object.entries(local).filter(([key, entry]) => remote[key] && remote[key].value !== entry.value));
  if (!Object.keys(replaced).length) return;
  try { localStorage.setItem('recovery-mission:' + userId, JSON.stringify(replaced)); } catch (error) { console.warn('No space for a recovery copy.', error); }
}
async function uploadSnapshot(userId: string) {
  const now = new Date().toISOString();
  const entries = collectEntries();
  // Signing out empties this device; never upload that emptiness over the account.
  if (localStorage.getItem(OWNER_KEY) && localStorage.getItem(OWNER_KEY) !== userId) return;
  if (!Object.keys(entries).length) return;
  const times = readTimes();
  let changedTimes = false;
  Object.keys(entries).forEach(key => {
    if (!entries[key].updatedAt) { entries[key] = { ...entries[key], updatedAt: now }; times[key] = now; changedTimes = true; }
  });
  if (changedTimes) { suppressTracking = true; try { localStorage.setItem(TIMES_KEY, JSON.stringify(times)); } finally { suppressTracking = false; } }
  const snapshot: Snapshot = { version: 2, updatedAt: now, entries };
  const path = userId + '/snapshots/mission-2027-v2.json';
  const body = new Blob([JSON.stringify(snapshot)], { type: 'application/json' });
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, body, { upsert: true, contentType: 'application/json', cacheControl: '0' });
  if (uploadError) throw uploadError;
  const { error: rowError } = await supabase.from('user_app_state').upsert({
    user_id: userId,
    state_key: STATE_KEY,
    payload: { snapshotPath: path, updatedAt: now, version: 2 },
    updated_at: now,
  }, { onConflict: 'user_id,state_key' });
  if (rowError) throw rowError;
  suppressTracking = true;
  try { localStorage.setItem('mission-cloud-last-sync', now); localStorage.setItem(OWNER_KEY, userId); }
  finally { suppressTracking = false; }
}
async function downloadSnapshot(path: string): Promise<Snapshot> {
  const { data, error } = await supabase.storage.from(BUCKET).download(path);
  if (error) throw error;
  const parsed = JSON.parse(await data.text());
  if (parsed.version === 1 && parsed.data && typeof parsed.data === 'object') {
    const entries: Record<string, Entry> = {};
    Object.entries(parsed.data as Record<string, string>).forEach(([key, value]) => { entries[key] = { value, updatedAt: parsed.updatedAt || '' }; });
    return { version: 2, updatedAt: parsed.updatedAt || new Date(0).toISOString(), entries };
  }
  if (parsed.version !== 2 || !parsed.entries || typeof parsed.entries !== 'object') throw new Error('The cloud backup has an unsupported format.');
  return parsed as Snapshot;
}
function mergeEntries(local: Record<string, Entry>, remote: Record<string, Entry>, firstLink: boolean) {
  const merged: Record<string, Entry> = { ...remote };
  Object.entries(local).forEach(([key, entry]) => {
    const cloud = remote[key];
    // A device that has never synced this account must not overwrite what the account already holds.
    if (!cloud || (!firstLink && entry.updatedAt && entry.updatedAt > cloud.updatedAt)) merged[key] = entry;
  });
  return merged;
}
export async function startCloudSync(userId: string, onStatus: (status: string) => void): Promise<() => void> {
  let stopped = false;
  let timer: number | undefined;
  let busy = false;
  let rerun = false;
  const status = (value: string) => { if (!stopped) { onStatus(value); window.dispatchEvent(new CustomEvent('mission-cloud-sync-status', { detail: value })); } };
  const sync = async () => {
    if (stopped) return;
    if (busy) { rerun = true; return; }
    if (!navigator.onLine) { status('offline'); return; }
    busy = true; status('syncing');
    try {
      await migrateLocalImages(userId);
      const { data: row, error } = await supabase.from('user_app_state').select('payload').eq('user_id', userId).eq('state_key', STATE_KEY).maybeSingle();
      if (error) throw error;
      let remoteChangedLocal = false;
      if (row?.payload?.snapshotPath) {
        const local = collectEntries();
        const remote = await downloadSnapshot(row.payload.snapshotPath);
        const firstLink = localStorage.getItem(OWNER_KEY) !== userId;
        if (firstLink) keepRecoveryCopy(userId, local, remote.entries);
        const merged = mergeEntries(local, remote.entries, firstLink);
        remoteChangedLocal = Object.entries(merged).some(([key, entry]) => entry.value !== (local[key]?.value ?? null));
        if (remoteChangedLocal) applyEntries(merged);
      }
      await uploadSnapshot(userId);
      status(remoteChangedLocal ? 'remote-updates' : 'synced');
      if (remoteChangedLocal) window.setTimeout(() => { if (!stopped) window.location.reload(); }, 700);
    } catch (error) { console.error('Mission cloud sync failed', error); status('error'); }
    finally { busy = false; if (rerun && !stopped) { rerun = false; void sync(); } }
  };
  try {
    status('syncing');
    claimDevice(userId);
    await migrateLocalImages(userId);
    const { data: row, error } = await supabase.from('user_app_state').select('payload,updated_at').eq('user_id', userId).eq('state_key', STATE_KEY).maybeSingle();
    if (error) throw error;
    if (row?.payload?.snapshotPath) {
      const remote = await downloadSnapshot(row.payload.snapshotPath);
      const local = collectEntries();
      const firstLink = localStorage.getItem(OWNER_KEY) !== userId;
      if (firstLink) keepRecoveryCopy(userId, local, remote.entries);
      const merged = mergeEntries(local, remote.entries, firstLink);
      applyEntries(merged);
      await uploadSnapshot(userId);
    } else {
      await uploadSnapshot(userId);
    }
    status('synced');
  } catch (error) {
    console.error('Mission initial cloud sync failed', error);
    status(navigator.onLine ? 'error' : 'offline');
  }
  const changed = () => {
    if (stopped) return;
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(() => { void sync(); }, 1400);
  };
  const online = () => { void sync(); };
  const offline = () => status('offline');
  window.addEventListener('mission-local-change', changed);
  window.addEventListener('online', online);
  window.addEventListener('offline', offline);
  // Fetch the other device's changes when this one is opened again.
  let picking = false;
  const pick = (event: Event) => { picking = (event.target as HTMLInputElement | null)?.type === 'file'; };
  const picked = () => { window.setTimeout(() => { picking = false; }, 10000); };
  const visible = () => { if (document.visibilityState === 'visible' && !picking) void sync(); };
  document.addEventListener('click', pick, true);
  document.addEventListener('change', picked, true);
  document.addEventListener('visibilitychange', visible);
  return () => {
    document.removeEventListener('click', pick, true);
    document.removeEventListener('change', picked, true);
    document.removeEventListener('visibilitychange', visible);
    stopped = true;
    if (timer) window.clearTimeout(timer);
    window.removeEventListener('mission-local-change', changed);
    window.removeEventListener('online', online);
    window.removeEventListener('offline', offline);
  };
}
