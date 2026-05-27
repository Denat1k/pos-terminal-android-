import { type Href, useRouter, useSegments } from 'expo-router';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { clearStoredUserId, getStoredUserId, setStoredUserId } from '@/db/local/session-store';
import { usersRepo } from '@/db/repositories/users.repository';
import type { Profile, UserRole } from '@/types/database';

type AuthContextValue = {
  profile: Profile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function routeForRole(role: UserRole): Href {
  return role === 'admin' ? '/(admin)' : '/(cashier)';
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  const loadStoredProfile = useCallback(async () => {
    const userId = await getStoredUserId();
    if (!userId) {
      setProfile(null);
      return;
    }
    const p = await usersRepo.getById(userId);
    if (!p) {
      await clearStoredUserId();
      setProfile(null);
      return;
    }
    setProfile(p);
  }, []);

  useEffect(() => {
    void (async () => {
      try {
        await loadStoredProfile();
      } finally {
        setLoading(false);
      }
    })();
  }, [loadStoredProfile]);

  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === '(auth)';

    if (!profile) {
      if (!inAuthGroup) router.replace('/(auth)/login');
      return;
    }

    const target = routeForRole(profile.role);
    const inRoleGroup =
      segments[0] === '(admin)' || segments[0] === '(cashier)';

    if (inAuthGroup || !inRoleGroup) {
      router.replace(target);
    }
  }, [profile, loading, segments, router]);

  const signIn = useCallback(async (email: string, password: string) => {
    const p = await usersRepo.login(email, password);
    await setStoredUserId(p.id);
    setProfile(p);
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const p = await usersRepo.register(email, password, 'cashier');
    await setStoredUserId(p.id);
    setProfile(p);
  }, []);

  const signOut = useCallback(async () => {
    await clearStoredUserId();
    setProfile(null);
    router.replace('/(auth)/login');
  }, [router]);

  const refreshProfile = useCallback(async () => {
    await loadStoredProfile();
  }, [loadStoredProfile]);

  const value = useMemo(
    () => ({
      profile,
      loading,
      signIn,
      signUp,
      signOut,
      refreshProfile,
    }),
    [profile, loading, signIn, signUp, signOut, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
