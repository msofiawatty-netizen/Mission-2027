import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, AUTH_REDIRECT_URL } from './lib/supabase';
import './AuthGate.css';
import { exportMissionBackup, restoreMissionBackup } from './backup';
import { releaseDevice, startCloudSync } from './cloudSync';

type Mode = 'signin' | 'signup';

export default function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [showAccount, setShowAccount] = useState(false);
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [backupMessage, setBackupMessage] = useState('');
  const [backupBusy, setBackupBusy] = useState(false);
  const [readyFor, setReadyFor] = useState('');
  const [cloudStatus, setCloudStatus] = useState('local');

  useEffect(() => {
    const open = () => setShowAccount(true);
    const close = () => setShowAccount(false);
    window.addEventListener('mission-open-account', open);
    window.addEventListener('mission-close-account', close);
    return () => {
      window.removeEventListener('mission-open-account', open);
      window.removeEventListener('mission-close-account', close);
    };
  }, []);

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!alive) return;
      if (sessionError) setError(sessionError.message);
      setSession(data.session);
      setChecking(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setChecking(false);
    });
    return () => {
      alive = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) { setReadyFor(''); setCloudStatus('local'); return; }
    let active = true;
    let stop: (() => void) | undefined;
    setReadyFor('');
    startCloudSync(userId, setCloudStatus).then(cleanup => {
      stop = cleanup;
      if (active) setReadyFor(userId);
      else cleanup();
    }).catch(error => {
      console.error('Mission cloud sync could not start', error);
      if (active) { setCloudStatus('error'); setReadyFor(userId); }
    });
    return () => { active = false; stop?.(); };
  }, [session?.user?.id]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setError('Enter your email address and password.');
      return;
    }
    if (mode === 'signup' && password.length < 8) {
      setError('Choose a password with at least 8 characters.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'signup') {
        const { data, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: AUTH_REDIRECT_URL },
        });
        if (authError) throw authError;
        if (data.session) {
          setMessage('Your account is ready. Opening Mission 2027…');
        } else {
          setMessage('Account request received. Check your email for the verification link, then return here and sign in.');
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (authError) throw authError;
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const signInWithGoogle = async () => {
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: AUTH_REDIRECT_URL },
      });
      if (authError) throw authError;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Google sign-in could not start. Please try again.');
      setBusy(false);
    }
  };

  const downloadBackup = () => {
    try {
      const blob = new Blob([JSON.stringify(exportMissionBackup(), null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `mission-2027-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setBackupMessage('Backup downloaded. Keep this file somewhere safe.');
    } catch (caught) {
      setBackupMessage(caught instanceof Error ? caught.message : 'Could not create a backup.');
    }
  };

  const importBackup = async (file?: File) => {
    if (!file) return;
    setBackupBusy(true);
    setBackupMessage('');
    try {
      const raw = await file.text();
      const backup = JSON.parse(raw);
      if (!window.confirm('Restore this Mission backup? Existing Mission data on this device will be replaced. This cannot be undone unless you have another backup.')) return;
      restoreMissionBackup(backup);
      setBackupMessage('Backup restored. Reloading Mission 2027…');
      window.setTimeout(() => window.location.reload(), 500);
    } catch (caught) {
      setBackupMessage(caught instanceof Error ? caught.message : 'This backup could not be restored.');
    } finally {
      setBackupBusy(false);
    }
  };

  const signOut = async () => {
    setError('');
    const userId = session?.user?.id;
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) { setError(signOutError.message); return; }
    if (userId) releaseDevice(userId);
    window.location.reload();
  };

  if (checking || (session && readyFor !== session.user.id)) {
    return <div className="mission-auth-loading"><span className="mission-auth-mark">M</span><p>Preparing your Mission…</p></div>;
  }

  return <>
    {children}
    {showAccount && <div className="mission-account-overlay" role="dialog" aria-modal="true" aria-label="Mission 2027 account" onMouseDown={e => { if (e.target === e.currentTarget) setShowAccount(false); }}>
      <section className="mission-auth-card mission-account-card">
        <button type="button" className="mission-account-close" aria-label="Close account panel" onClick={() => setShowAccount(false)}>×</button>
        <div className="mission-auth-brand">MISSION <b>2027</b></div>
        {session ? <>
          <p className="mission-auth-kicker">ACCOUNT CONNECTED</p>
          <h1>Your account</h1>
          <p className="mission-auth-copy">{session.user.email}</p>
          <p className="mission-auth-copy" role="status">Cloud data: {cloudStatus === 'synced' ? 'Synced' : cloudStatus === 'syncing' ? 'Syncing…' : cloudStatus === 'offline' ? 'Offline — changes stay on this device until reconnected' : cloudStatus === 'error' ? 'Sync needs attention — your local data is still available' : cloudStatus === 'remote-updates' ? 'New changes arrived from another device. Refresh Mission 2027 to load them.' : 'Local only'}</p>
          <section className="mission-backup-tools" aria-labelledby="mission-backup-title">
            <h2 id="mission-backup-title">Your data</h2>
            <p>Keep a downloadable copy of your journal, plans, photos and records. Backups are stored on your device after download; signing in with this email also syncs your data between devices.</p>
            <button className="mission-backup-button" type="button" onClick={downloadBackup}>Download a backup</button>
            <label className="mission-backup-button secondary">Restore from backup<input type="file" accept="application/json,.json" disabled={backupBusy} onChange={e => { void importBackup(e.target.files?.[0]); e.currentTarget.value = ''; }} /></label>
            {backupMessage && <p className="mission-backup-status" role="status">{backupMessage}</p>}
          </section>
          <button className="mission-auth-submit" type="button" onClick={async () => { await signOut(); setShowAccount(false); }}>Sign out</button>
        </> : <>
          <p className="mission-auth-kicker">YOUR YEAR, YOUR SPACE</p>
          <h1>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
          <p className="mission-auth-copy">
            {mode === 'signup'
              ? 'Create an account to save your Mission under your email and use it on any device.'
              : 'Sign in to your Mission 2027 account.'}
          </p>
          <button className="mission-auth-google" type="button" onClick={signInWithGoogle} disabled={busy}>
            <svg aria-hidden="true" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.62 5.91c4.45-4.11 7.14-10.17 7.14-17.56z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.79l-7.62-5.91c-2.11 1.42-4.8 2.27-8.28 2.27-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 43.62 14.62 48 24 48z"/></svg>
            Continue with Google
          </button>
          <div className="mission-auth-divider"><span>OR CONTINUE WITH EMAIL</span></div>
          <form onSubmit={submit}>
            <label>Email address
              <input type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
            </label>
            <label>Password
              <input type="password" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={e => setPassword(e.target.value)} placeholder={mode === 'signup' ? 'At least 8 characters' : 'Your password'} minLength={mode === 'signup' ? 8 : undefined} required />
            </label>
            {error && <p className="mission-auth-error" role="alert">{error}</p>}
            {message && <p className="mission-auth-message" role="status">{message}</p>}
            <button className="mission-auth-submit" type="submit" disabled={busy}>
              {busy ? 'Please wait…' : mode === 'signup' ? 'Create account' : 'Sign in'}
            </button>
          </form>
          <div className="mission-auth-switch">
            {mode === 'signin' ? 'New to Mission 2027?' : 'Already have an account?'}
            <button type="button" onClick={() => { setMode(mode === 'signin' ? 'signup' : 'signin'); setError(''); setMessage(''); }}>
              {mode === 'signin' ? 'Create an account' : 'Sign in'}
            </button>
          </div>
          <p className="mission-auth-privacy">Sign in to save your journal, photos and plans to your own account.</p>
        </>}
      </section>
    </div>}
  </>;
}
