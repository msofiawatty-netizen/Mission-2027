import { supabase } from './lib/supabase';

const BUCKET = 'mission-media';
const STATE_KEY = 'browser-snapshot-v1';
const DIRTY_KEY = 'mission-cloud-dirty-at';
const META_PREFIX = 'mission-cloud-';
type Snapshot = { version: 1; updatedAt: string; data: Record<string, string> };
let suppressTracking = false;
let installed = false;

function collect(): Record<string, string> {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i += 1) {
    const key = localStorage.key(i);
    if (key?.startsWith('mission-') && !key.startsWith(META_PREFIX)) {
      const value = localStorage.getItem(key);
      if (value !== null) data[key] = value;
    }
  }
  return data;
}
function apply(data: Record<string, string>) {
  suppressTracking = true;
  try {
    const remove: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key?.startsWith('mission-') && !key.startsWith(META_PREFIX)) remove.push(key);
    }
    remove.forEach(key => localStorage.removeItem(key));
    Object.entries(data).forEach(([key, value]) => {
      if (key.startsWith('mission-') && !key.startsWith(META_PREFIX)) localStorage.setItem(key, value);
    });
  } finally { suppressTracking = false; }
}
export function installLocalStorageTracking() {
  if (installed || typeof window === 'undefined') return;
  installed = true;
  const proto = Storage.prototype;
  const originalSet = proto.setItem;
  const originalRemove = proto.removeItem;
  proto.setItem = function(key: string, value: string) {
    originalSet.call(this, key, value);
    if (this === window.localStorage && key.startsWith('mission-') && !key.startsWith(META_PREFIX) && !suppressTracking) {
      originalSet.call(this, DIRTY_KEY, new Date().toISOString());
      window.dispatchEvent(new CustomEvent('mission-local-change'));
    }
  };
  proto.removeItem = function(key: string) {
    originalRemove.call(this, key);
    if (this === window.localStorage && key.startsWith('mission-') && !key.startsWith(META_PREFIX) && !suppressTracking) {
      originalSet.call(this, DIRTY_KEY, new Date().toISOString());
      window.dispatchEvent(new CustomEvent('mission-local-change'));
    }
  };
}
async function uploadSnapshot(userId: string) {
  const updatedAt = new Date().toISOString();
  const snapshot: Snapshot = { version: 1, updatedAt, data: collect() };
  const path = userId + '/snapshots/mission-2027.json';
  const body = new Blob([JSON.stringify(snapshot)], { type: 'application/json' });
  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, body, { upsert: true, contentType: 'application/json', cacheControl: '0' });
  if (uploadError) throw uploadError;
  const { error: rowError } = await supabase.from('user_app_state').upsert({
    user_id: userId,
    state_key: STATE_KEY,
    payload: { snapshotPath: path, updatedAt, version: 1 },
    updated_at: updatedAt,
  }, { onConflict: 'user_id,state_key' });
  if (rowError) throw rowError;
  suppressTracking = true;
  try { localStorage.setItem(DIRTY_KEY, updatedAt); localStorage.setItem('mission-cloud-last-sync', updatedAt); }
  finally { suppressTracking = false; }
}
async function downloadSnapshot(path: string): Promise<Snapshot> {
  const { data, error } = await supabase.storage.from(BUCKET).download(path);
  if (error) throw error;
  const snapshot = JSON.parse(await data.text()) as Snapshot;
  if (snapshot.version !== 1 || !snapshot.data || typeof snapshot.data !== 'object') throw new Error('The cloud backup has an unsupported format.');
  return snapshot;
}
export async function startCloudSync(userId: string, onStatus: (status: string) => void): Promise<() => void> {
  let stopped = false;
  let timer: number | undefined;
  let busy = false;
  const status = (value: string) => { if (!stopped) { onStatus(value); window.dispatchEvent(new CustomEvent('mission-cloud-sync-status', { detail: value })); } };
  const sync = async () => {
    if (stopped || busy) return;
    if (!navigator.onLine) { status('offline'); return; }
    busy = true; status('syncing');
    try { await uploadSnapshot(userId); status('synced'); }
    catch (error) { console.error('Mission cloud sync failed', error); status('error'); }
    finally { busy = false; }
  };
  try {
    status('syncing');
    const { data: row, error } = await supabase.from('user_app_state').select('payload,updated_at').eq('user_id', userId).eq('state_key', STATE_KEY).maybeSingle();
    if (error) throw error;
    const local = collect();
    if (row?.payload?.snapshotPath) {
      const remote = await downloadSnapshot(row.payload.snapshotPath);
      const localDirty = localStorage.getItem(DIRTY_KEY) || '';
      if (localDirty && localDirty > remote.updatedAt) {
        await uploadSnapshot(userId);
      } else {
        apply(remote.data);
        suppressTracking = true;
        try { localStorage.setItem(DIRTY_KEY, remote.updatedAt); localStorage.setItem('mission-cloud-last-sync', remote.updatedAt); }
        finally { suppressTracking = false; }
      }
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
  return () => {
    stopped = true;
    if (timer) window.clearTimeout(timer);
    window.removeEventListener('mission-local-change', changed);
    window.removeEventListener('online', online);
    window.removeEventListener('offline', offline);
  };
}
