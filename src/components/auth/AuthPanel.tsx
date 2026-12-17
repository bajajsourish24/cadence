import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Loader2, MailCheck, ShieldCheck } from 'lucide-react';
import { useId, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Field, Input } from '@/components/ui/Field';
import { LogoMark } from '@/components/ui/Logo';
import { cn } from '@/lib/cn';
import { passwordScore } from './password';
import { sendReset, setNewPassword, signIn, signUp } from '@/store/cloud';

export type AuthMode = 'sign-up' | 'sign-in' | 'forgot' | 'recovery';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function PasswordInput({
  id,
  value,
  onChange,
  autoComplete,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input
        id={id}
        type={show ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className="h-11 pr-11 text-base sm:text-sm"
        maxLength={72}
        required
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted hover:text-text"
        aria-label={show ? 'Hide password' : 'Show password'}
      >
        {show ? (
          <EyeOff className="h-4 w-4" aria-hidden />
        ) : (
          <Eye className="h-4 w-4" aria-hidden />
        )}
      </button>
    </div>
  );
}

function Strength({ pw }: { pw: string }) {
  const score = passwordScore(pw);
  const label = ['Too short', 'Weak', 'Okay', 'Good', 'Strong'][score];
  return (
    <div className="mt-2 flex items-center gap-2" aria-live="polite">
      <div className="flex flex-1 gap-1" aria-hidden>
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={cn(
              'h-1 flex-1 rounded-full transition-colors',
              i < score ? (score >= 3 ? 'bg-success' : 'bg-amber-400') : 'bg-border',
            )}
          />
        ))}
      </div>
      <span className="w-16 text-right text-xs text-muted">{pw ? label : ''}</span>
    </div>
  );
}

/** Create account, sign in, forgot password and set-new-password, in one card. */
export function AuthPanel({
  initialMode = 'sign-up',
  onGuest,
  onBack,
  footer,
}: {
  initialMode?: AuthMode;
  onGuest?: () => void;
  onBack?: () => void;
  footer?: ReactNode;
}) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<null | 'confirm' | 'reset'>(null);
  const ids = { name: useId(), email: useId(), pw: useId(), err: useId() };

  const go = (m: AuthMode) => {
    setMode(m);
    setError(null);
    setSent(null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const mail = email.trim().toLowerCase();
    if (mode !== 'recovery' && !EMAIL.test(mail)) return setError('Enter a valid email address.');
    if (mode === 'sign-up' && !name.trim()) return setError('Tell us your name.');
    if ((mode === 'sign-up' || mode === 'recovery') && password.length < 8)
      return setError('Use at least 8 characters for your password.');
    if (mode === 'sign-in' && !password) return setError('Enter your password.');
    setBusy(true);
    try {
      if (mode === 'sign-up') {
        const r = await signUp(name, mail, password);
        if (r.error) setError(r.error);
        else if (r.needsConfirm) setSent('confirm');
      } else if (mode === 'sign-in') {
        const err = await signIn(mail, password);
        if (err) setError(err);
      } else if (mode === 'forgot') {
        const err = await sendReset(mail);
        if (err) setError(err);
        else setSent('reset');
      } else {
        const err = await setNewPassword(password);
        if (err) setError(err);
      }
    } finally {
      setBusy(false);
    }
  };

  const title = {
    'sign-up': 'Create your account',
    'sign-in': 'Welcome back',
    forgot: 'Reset your password',
    recovery: 'Choose a new password',
  }[mode];
  const sub = {
    'sign-up': 'Your progress follows you to every device, and stays private to you.',
    'sign-in': 'Sign in to pick up your streak where you left off.',
    forgot: 'We’ll email you a link to set a new one.',
    recovery: 'Pick something you haven’t used elsewhere.',
  }[mode];

  return (
    <div className="glass relative w-full max-w-md overflow-hidden rounded-card p-6 sm:p-8">
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-accent via-fuchsia-500 to-cyan-400" />
      <div className="mb-6 flex items-center justify-between">
        <LogoMark size={28} />
        {onBack && (
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" aria-hidden /> Back
          </Button>
        )}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="text-center"
            role="status"
          >
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/15 text-accent">
              <MailCheck className="h-7 w-7" aria-hidden />
            </span>
            <h1 className="mt-4 text-xl font-semibold tracking-tight">Check your inbox</h1>
            <p className="mt-2 text-sm text-muted">
              {sent === 'confirm'
                ? `We sent a confirmation link to ${email.trim()}. Open it on this device to finish creating your account.`
                : `If an account exists for ${email.trim()}, a reset link is on its way.`}
            </p>
            <Button variant="outline" className="mt-6" onClick={() => go('sign-in')}>
              Back to sign in
            </Button>
          </motion.div>
        ) : (
          <motion.form
            key={mode}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            onSubmit={submit}
            noValidate
            aria-describedby={error ? ids.err : undefined}
          >
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-1.5 text-sm text-muted">{sub}</p>

            <div className="mt-6 space-y-4">
              {mode === 'sign-up' && (
                <Field label="Your name" htmlFor={ids.name}>
                  <Input
                    id={ids.name}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    maxLength={64}
                    placeholder="What should we call you?"
                    className="h-11 text-base sm:text-sm"
                    required
                  />
                </Field>
              )}
              {mode !== 'recovery' && (
                <Field label="Email" htmlFor={ids.email}>
                  <Input
                    id={ids.email}
                    type="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    maxLength={254}
                    placeholder="you@example.com"
                    className="h-11 text-base sm:text-sm"
                    required
                  />
                </Field>
              )}
              {mode !== 'forgot' && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label htmlFor={ids.pw} className="block text-[13px] font-medium">
                      {mode === 'recovery' ? 'New password' : 'Password'}
                    </label>
                    {mode === 'sign-in' && (
                      <button
                        type="button"
                        className="text-xs text-muted underline-offset-2 hover:text-text hover:underline"
                        onClick={() => go('forgot')}
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <PasswordInput
                    id={ids.pw}
                    value={password}
                    onChange={setPassword}
                    autoComplete={mode === 'sign-in' ? 'current-password' : 'new-password'}
                  />
                  {(mode === 'sign-up' || mode === 'recovery') && <Strength pw={password} />}
                </div>
              )}
            </div>

            {error && (
              <p
                id={ids.err}
                role="alert"
                className="mt-4 rounded-input border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger"
              >
                {error}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              className="mt-6 h-11 w-full bg-brand"
              disabled={busy}
            >
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              {
                {
                  'sign-up': 'Create account',
                  'sign-in': 'Sign in',
                  forgot: 'Send reset link',
                  recovery: 'Save new password',
                }[mode]
              }
            </Button>

            <div className="mt-5 text-center text-sm text-muted">
              {mode === 'sign-up' && (
                <>
                  Already have an account?{' '}
                  <button
                    type="button"
                    className="font-medium text-text hover:underline"
                    onClick={() => go('sign-in')}
                  >
                    Sign in
                  </button>
                </>
              )}
              {mode === 'sign-in' && (
                <>
                  New here?{' '}
                  <button
                    type="button"
                    className="font-medium text-text hover:underline"
                    onClick={() => go('sign-up')}
                  >
                    Create an account
                  </button>
                </>
              )}
              {mode === 'forgot' && (
                <button
                  type="button"
                  className="font-medium text-text hover:underline"
                  onClick={() => go('sign-in')}
                >
                  Back to sign in
                </button>
              )}
            </div>

            {onGuest && mode !== 'recovery' && (
              <div className="mt-5 border-t border-border pt-5 text-center">
                <button
                  type="button"
                  onClick={onGuest}
                  className="text-sm text-muted hover:text-text hover:underline"
                >
                  Continue without an account
                </button>
                <p className="mt-1 text-xs text-muted">Your data stays on this device only.</p>
              </div>
            )}
          </motion.form>
        )}
      </AnimatePresence>

      <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Private by design: only you can read
        your data.
      </p>
      {footer}
    </div>
  );
}
