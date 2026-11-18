import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  isSupabaseConfigured,
  supabase,
  supabaseConfigError,
} from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [authError, setAuthError] = useState('');

  // Prevents onAuthStateChange from clearing an access-denied message during forced signOut
  const preserveErrorRef = useRef(false);

  const verifyAdminRecord = useCallback(async (authUser) => {
    if (!authUser || !supabase) {
      return { authorized: false, error: 'Authentication session is missing.' };
    }

    const { data, error } = await supabase
      .from('spotfix_admins')
      .select('user_id, is_active')
      .eq('user_id', authUser.id)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      return {
        authorized: false,
        error: `Unable to verify administrator privileges: ${error.message}`,
      };
    }

    if (!data || data.is_active !== true) {
      return {
        authorized: false,
        error:
          'Access denied: your account is not listed as an active SpotFix administrator.',
      };
    }

    return { authorized: true, error: '' };
  }, []);

  const syncSession = useCallback(
    async (nextSession) => {
      if (!nextSession?.user || !supabase) {
        setSession(null);
        setUser(null);
        setIsAdmin(false);
        if (!preserveErrorRef.current) {
          setAuthError('');
        }
        preserveErrorRef.current = false;
        setAuthLoading(false);
        return;
      }

      setAuthLoading(true);
      const result = await verifyAdminRecord(nextSession.user);

      if (!result.authorized) {
        preserveErrorRef.current = true;
        setAuthError(result.error);
        setSession(null);
        setUser(null);
        setIsAdmin(false);
        await supabase.auth.signOut();
        setAuthLoading(false);
        return;
      }

      preserveErrorRef.current = false;
      setAuthError('');
      setSession(nextSession);
      setUser(nextSession.user);
      setIsAdmin(true);
      setAuthLoading(false);
    },
    [verifyAdminRecord]
  );

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthLoading(false);
      return;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data, error }) => {
        if (!isMounted) return;
        if (error) {
          setAuthError(error.message);
          setAuthLoading(false);
          return;
        }
        syncSession(data?.session ?? null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setAuthError(err?.message || 'Unable to verify authentication session.');
        setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!isMounted) return;
      syncSession(nextSession ?? null);
    });

    return () => {
      isMounted = false;
      subscription?.unsubscribe();
    };
  }, [syncSession]);

  const signInAdmin = async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      const msg =
        supabaseConfigError ||
        'Supabase is not configured. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.';
      setAuthError(msg);
      return { ok: false, error: msg };
    }

    preserveErrorRef.current = false;
    setAuthError('');

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      const msg = error.message || 'Invalid email or password.';
      setAuthError(msg);
      return { ok: false, error: msg };
    }

    const signedInUser = data?.user;
    const verification = await verifyAdminRecord(signedInUser);

    if (!verification.authorized) {
      preserveErrorRef.current = true;
      setAuthError(verification.error);
      setSession(null);
      setUser(null);
      setIsAdmin(false);
      await supabase.auth.signOut();
      return { ok: false, error: verification.error };
    }

    setSession(data.session);
    setUser(signedInUser);
    setIsAdmin(true);
    setAuthError('');
    return { ok: true, error: '' };
  };

  const signOutAdmin = async () => {
    preserveErrorRef.current = false;
    setAuthError('');
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setIsAdmin(false);
  };

  const clearAuthError = () => {
    preserveErrorRef.current = false;
    setAuthError('');
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        isAdmin,
        authLoading,
        authError,
        isSupabaseConfigured,
        signInAdmin,
        signOutAdmin,
        clearAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
