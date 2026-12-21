import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase, AUTH_REDIRECT_URL } from './lib/supabase';
import './AuthGate.css';

type Mode = 'signin' | 'signup';

export default function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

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

  const signOut = async () => {
    setError('');
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(signOutError.message);
  };

  if (checking) {
    return <div className="mission-auth-loading"><span className="mission-auth-mark">M</span><p>Preparing your Mission…</p></div>;
  }

  if (session) {
    return <>
      <div className="mission-account-chip">
        <span title={session.user.email || ''}>{session.user.email || 'Account connected'}</span>
        <button type="button" onClick={signOut}>Sign out</button>
      </div>
      {children}
    </>;
  }

  return (
    <main className="mission-auth-screen">
      <section className="mission-auth-card">
        <div className="mission-auth-brand">MISSION <b>2027</b></div>
        <p className="mission-auth-kicker">YOUR YEAR, YOUR SPACE</p>
        <h1>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
        <p className="mission-auth-copy">
          {mode === 'signup'
            ? 'Make one private account to keep your Mission in sync across devices.'
            : 'Sign in to continue your year from where you left off.'}
        </p>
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
        <p className="mission-auth-privacy">Your journal, photos and plans are private to your account.</p>
      </section>
    </main>
  );
}
