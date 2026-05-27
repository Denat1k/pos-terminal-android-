import { usersRepo } from '@/db/repositories/users.repository';
import type { Profile, UserRole } from '@/types/database';

export async function fetchAllProfiles(): Promise<Profile[]> {
  return usersRepo.listAll();
}

export async function updateUserRole(userId: string, role: UserRole): Promise<void> {
  return usersRepo.updateRole(userId, role);
}

export async function createUserAsAdmin(
  email: string,
  password: string,
  role: UserRole,
): Promise<void> {
  await usersRepo.createByAdmin(email, password, role);
}
