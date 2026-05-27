import { getLocalDb } from '@/db/local/database';
import { newId } from '@/db/local/id';
import { hashPassword, newSalt, verifyPassword } from '@/db/local/password';
import type { Profile, UserRole } from '@/types/database';

type UserRow = {
  id: string;
  email: string;
  role: UserRole;
};

function toProfile(row: UserRow): Profile {
  return { id: row.id, email: row.email, role: row.role };
}

export const usersRepo = {
  async getById(userId: string): Promise<Profile | null> {
    const db = await getLocalDb();
    const row = await db.getFirstAsync<UserRow>(
      'SELECT id, email, role FROM users WHERE id = ?',
      userId,
    );
    return row ? toProfile(row) : null;
  },

  async listAll(): Promise<Profile[]> {
    const db = await getLocalDb();
    const rows = await db.getAllAsync<UserRow>(
      'SELECT id, email, role FROM users ORDER BY email COLLATE NOCASE',
    );
    return rows.map(toProfile);
  },

  async updateRole(userId: string, role: UserRole): Promise<void> {
    const db = await getLocalDb();
    await db.runAsync('UPDATE users SET role = ? WHERE id = ?', role, userId);
  },

  async register(
    email: string,
    password: string,
    role: UserRole = 'cashier',
  ): Promise<Profile> {
    const db = await getLocalDb();
    const normalized = email.trim().toLowerCase();
    const exists = await db.getFirstAsync<{ id: string }>(
      'SELECT id FROM users WHERE email = ?',
      normalized,
    );
    if (exists) throw new Error('Пользователь с таким email уже существует');

    const salt = newSalt();
    const passwordHash = await hashPassword(password, salt);
    const id = newId();
    const now = Date.now();

    await db.runAsync(
      `INSERT INTO users (id, email, password_hash, password_salt, role, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      id,
      normalized,
      passwordHash,
      salt,
      role,
      now,
    );

    return { id, email: normalized, role };
  },

  async login(email: string, password: string): Promise<Profile> {
    const db = await getLocalDb();
    const normalized = email.trim().toLowerCase();
    const row = await db.getFirstAsync<{
      id: string;
      email: string;
      role: UserRole;
      password_hash: string;
      password_salt: string;
    }>(
      'SELECT id, email, role, password_hash, password_salt FROM users WHERE email = ?',
      normalized,
    );

    if (!row) throw new Error('Неверный email или пароль');

    const ok = await verifyPassword(password, row.password_salt, row.password_hash);
    if (!ok) throw new Error('Неверный email или пароль');

    return { id: row.id, email: row.email, role: row.role };
  },

  async createByAdmin(
    email: string,
    password: string,
    role: UserRole,
  ): Promise<Profile> {
    return this.register(email, password, role);
  },
};

/** Совместимость со старыми импортами */
export const profilesRepo = usersRepo;
