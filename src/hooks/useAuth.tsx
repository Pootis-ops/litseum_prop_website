import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

type AuthState = {
  session: Session | null;
  isAdmin: boolean;
  /** true while nobody has created the admin account yet */
  needsSetup: boolean;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  createAdmin: (email: string, password: string) => Promise<string | null>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

async function checkAdminExists(): Promise<boolean> {
  const { data, error } = await supabase.rpc('admin_exists');
  if (error) return true; // fail closed: show sign-in, not setup
  return !!data;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      return checkAdminExists().then((exists) => {
        setNeedsSetup(!exists);
        setLoading(false);
      });
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  const value = useMemo<AuthState>(
    () => ({
      session,
      isAdmin:
        !!session &&
        !!(session.user.app_metadata as Record<string, unknown> | undefined)?.site_admin,
      needsSetup,
      loading,
      signIn: async (email, password) => {
        const { data, error: err } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (err) {
          if (err.message === 'Invalid login credentials') {
            return 'Неверная почта или пароль.';
          }
          return 'Не удалось войти. Попробуйте ещё раз.';
        }
        const isAdminUser = !!(data.session?.user.app_metadata as Record<string, unknown> | undefined)
          ?.site_admin;
        if (!isAdminUser) {
          await supabase.auth.signOut();
          return 'Этот аккаунт не является администратором.';
        }
        return null;
      },
      createAdmin: async (email, password) => {
        const { data, error: err } = await supabase.auth.signUp({ email, password });
        if (err) {
          if (err.message.includes('already')) {
            return 'Аккаунт уже создан. Войдите по почте и паролю.';
          }
          return 'Не получилось создать аккаунт. Попробуйте ещё раз.';
        }
        if (!data.session) {
          return 'Аккаунт создан, но требуется вход. Войдите по почте и паролю.';
        }
        return null;
      },
      signOut: async () => {
        await supabase.auth.signOut();
      },
    }),
    [session, needsSetup, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
