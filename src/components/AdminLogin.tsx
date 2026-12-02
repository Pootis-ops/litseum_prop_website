import { useState } from 'react';
import { LogIn, LogOut, ShieldCheck, UserPlus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const SETUP_URL =
  `${(import.meta.env.VITE_SUPABASE_URL as string | undefined) ?? ''}`.replace(/\/$/, '') +
  '/functions/v1/setup-admin';

/** Header button + dialog. First run creates the admin, afterwards sign-in. */
export function AdminLogin() {
  const { isAdmin, signIn, createAdmin, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (isAdmin) {
    return (
      <button
        onClick={() => signOut()}
        className="inline-flex items-center gap-2 rounded-xl border border-amber-300/60 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-white/10 sm:text-sm"
      >
        <LogOut className="h-4 w-4" />
        Выйти
      </button>
    );
  }

  const submit = async () => {
    setBusy(true);
    setError(null);

    const setupErr = await createAdminViaServer(email.trim(), password);
    if (setupErr === 'exists') {
      const err = await signIn(email.trim(), password);
      setBusy(false);
      if (err) {
        setError(err);
        return;
      }
      setOpen(false);
      setPassword('');
      return;
    }
    if (setupErr) {
      setBusy(false);
      setError(setupErr);
      return;
    }

    const err = await signIn(email.trim(), password);
    setBusy(false);
    if (err) {
      setError(err);
      return;
    }
    setOpen(false);
    setPassword('');
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl border border-amber-300/60 px-3 py-2 text-xs font-semibold text-amber-200 transition hover:bg-white/10 sm:text-sm"
      >
        <ShieldCheck className="h-4 w-4" />
        Вход для админа
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-1 text-lg font-bold text-slate-900">Вход администратора</h2>
            <p className="mb-4 text-sm text-slate-500">
              Если аккаунт ещё не создан, первая почта и пароль станут входом
              администратора. Больше никто не сможет редактировать сайт.
            </p>
            <div className="grid gap-3">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Почта"
                autoComplete="email"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500"
                autoFocus
              />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                placeholder="Пароль (не короче 6 символов)"
                autoComplete="current-password"
                className="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500"
              />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <button
                onClick={submit}
                disabled={busy}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:opacity-50"
              >
                <LogIn className="h-4 w-4" />
                Войти
              </button>
              <button
                onClick={() => setOpen(false)}
                className="text-sm text-slate-500 hover:underline"
              >
                Отмена
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

async function createAdminViaServer(
  email: string,
  password: string,
): Promise<'exists' | string | null> {
  try {
    const resp = await fetch(SETUP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await resp.json().catch(() => ({}));
    if (resp.ok) return null;
    if (resp.status === 409 || (typeof data?.error === 'string' && data.error.includes('уже создан'))) {
      return 'exists';
    }
    return typeof data?.error === 'string' ? data.error : 'Не получилось создать аккаунт.';
  } catch {
    return 'Нет связи с сервером. Проверьте интернет и попробуйте ещё раз.';
  }
}

export { UserPlus };
