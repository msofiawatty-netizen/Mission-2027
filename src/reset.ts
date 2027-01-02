// One-time fresh start (2 Jan 2027): every device begins again at zero. Must run before anything reads storage.
// The old records are set aside under 'recovery-reset:' (never synced or shown) instead of being destroyed.
const DONE = 'reset-mission';
const RESET = '2027-01-02';
try {
  if (localStorage.getItem(DONE) !== RESET) {
    const old: string[] = [];
    for (let i = 0; i < localStorage.length; i += 1) { const key = localStorage.key(i); if (key && (key.startsWith('mission-') || key.startsWith('stash-mission:'))) old.push(key); }
    old.forEach(key => {
      const value = localStorage.getItem(key)!;
      localStorage.removeItem(key);
      try { localStorage.setItem('recovery-reset:' + key, value); } catch { /* no room for a copy */ }
    });
    localStorage.setItem(DONE, RESET);
  }
} catch (error) { console.warn('Reset could not run.', error); }
export {};
