import { eq } from 'drizzle-orm';
import type { AppState } from '../types.ts';
import { db } from './index.ts';
import { users, userStates } from './schema.ts';

export async function getOrCreateUser(
  uid: string,
  email: string,
  displayName?: string | null
) {
  try {
    const now = new Date();
    const result = await db
      .insert(users)
      .values({
        uid,
        email,
        displayName: displayName ?? null,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: {
          email,
          displayName: displayName ?? null,
          updatedAt: now,
        },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Impossible de synchroniser le compte pour le moment.', {
      cause: error,
    });
  }
}

export async function getUserStateByUid(uid: string) {
  try {
    const rows = await db
      .select({
        stateJson: userStates.stateJson,
        updatedAt: userStates.updatedAt,
      })
      .from(userStates)
      .innerJoin(users, eq(userStates.userId, users.id))
      .where(eq(users.uid, uid))
      .limit(1);

    return rows[0] ?? null;
  } catch (error) {
    console.error('Database state read failed:', error);
    throw new Error('Impossible de charger vos données pour le moment.', {
      cause: error,
    });
  }
}

export async function upsertUserState(
  userId: number,
  stateJson: AppState
): Promise<Date> {
  try {
    const now = new Date();
    const rows = await db
      .insert(userStates)
      .values({
        userId,
        stateJson,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: userStates.userId,
        set: {
          stateJson,
          updatedAt: now,
        },
      })
      .returning({ updatedAt: userStates.updatedAt });
    return rows[0]?.updatedAt ?? now;
  } catch (error) {
    console.error('Database state upsert failed:', error);
    throw new Error('Impossible d’enregistrer vos données pour le moment.', {
      cause: error,
    });
  }
}
