import type { UserRole } from '@/types/database';

export const ROLE_LABELS: Record<UserRole, string> = {
  admin: 'Администратор',
  cashier: 'Кассир',
};

export const ROLES: UserRole[] = ['admin', 'cashier'];
