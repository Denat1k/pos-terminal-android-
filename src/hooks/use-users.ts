import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuthReady } from '@/hooks/use-auth-ready';
import { createUserAsAdmin, fetchAllProfiles, updateUserRole } from '@/lib/users';
import type { UserRole } from '@/types/database';

export const usersQueryKey = ['profiles', 'all'] as const;

export function useUsers() {
  const { isReady } = useAuthReady();

  return useQuery({
    queryKey: usersQueryKey,
    queryFn: fetchAllProfiles,
    enabled: isReady,
    staleTime: 60_000,
    retry: 1,
  });
}

export function useUserMutations() {
  const qc = useQueryClient();

  const invalidate = () => qc.invalidateQueries({ queryKey: usersQueryKey });

  const updateRole = useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: UserRole }) =>
      updateUserRole(userId, role),
    onSuccess: invalidate,
  });

  const createUser = useMutation({
    mutationFn: ({
      email,
      password,
      role,
    }: {
      email: string;
      password: string;
      role: UserRole;
    }) => createUserAsAdmin(email, password, role),
    onSuccess: invalidate,
  });

  return { updateRole, createUser };
}
