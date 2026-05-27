import { useAuth } from '@/context/auth';

export function useAuthReady() {
  const { profile, loading } = useAuth();
  return {
    isReady: !loading && !!profile,
    profile,
    loading,
  };
}
