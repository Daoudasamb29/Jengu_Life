import { relations } from 'drizzle-orm';
import {
  boolean,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type { AppState } from '../types.ts';

export interface PushAlarmTask {
  id: string;
  title: string;
  prayer: string;
  durationMin: number;
  done: boolean;
  alarmEnabled: boolean;
  alarmTime: string;
}

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const userStates = pgTable('user_states', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  stateJson: jsonb('state_json').$type<AppState>().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const pushConfig = pgTable('push_config', {
  key: text('key').primaryKey(),
  publicKey: text('public_key').notNull(),
  privateKey: text('private_key').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const pushSubscriptions = pgTable('push_subscriptions', {
  id: serial('id').primaryKey(),
  endpoint: text('endpoint').notNull().unique(),
  p256dh: text('p256dh').notNull(),
  auth: text('auth').notNull(),
  manageTokenHash: text('manage_token_hash').notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  enabled: boolean('enabled').default(true).notNull(),
  timezone: text('timezone').notNull().default('UTC'),
  alarmsJson: jsonb('alarms_json').$type<PushAlarmTask[]>().notNull().default([]),
  firedKeysJson: jsonb('fired_keys_json').$type<string[]>().notNull().default([]),
  lastSentAt: timestamp('last_sent_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ one }) => ({
  state: one(userStates, {
    fields: [users.id],
    references: [userStates.userId],
  }),
}));

export const userStatesRelations = relations(userStates, ({ one }) => ({
  user: one(users, {
    fields: [userStates.userId],
    references: [users.id],
  }),
}));
