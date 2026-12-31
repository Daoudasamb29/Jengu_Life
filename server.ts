import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { eq } from 'drizzle-orm';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { pushSubscriptions } from './src/db/schema.ts';
import {
  getOrCreateUser,
  getUserStateByUid,
  upsertUserState,
} from './src/db/users.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  canSendTestPush,
  ensureVapidConfigured,
  generateManageToken,
  hashManageToken,
  sanitizeAlarms,
  sanitizeTimezone,
  sendWebPushPayload,
  startPushScheduler,
  validatePushEndpoint,
  validatePushSubscription,
  verifyManageToken,
} from './src/server/webPush.ts';
import type { AppState } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function isFiniteNonNegative(value: unknown): boolean {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}

function isValidAppStatePayload(value: unknown): value is AppState {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const candidate = value as Partial<AppState>;
  if (
    typeof candidate.userName !== 'string' ||
    candidate.userName.length > 100 ||
    typeof candidate.fullName !== 'string' ||
    candidate.fullName.length > 150
  ) {
    return false;
  }
  if (!Array.isArray(candidate.tasks) || candidate.tasks.length > 500) {
    return false;
  }
  const tasksValid = candidate.tasks.every(
    (t) =>
      t &&
      typeof t === 'object' &&
      typeof t.id === 'string' &&
      typeof t.title === 'string' &&
      t.title.length <= 300 &&
      typeof t.prayer === 'string' &&
      typeof t.domain === 'string' &&
      isFiniteNonNegative(t.durationMin) &&
      typeof t.done === 'boolean'
  );
  if (!tasksValid) return false;
  if (!Array.isArray(candidate.programDays) || candidate.programDays.length > 31) {
    return false;
  }
  const daysValid = candidate.programDays.every(
    (d) =>
      d &&
      typeof d === 'object' &&
      typeof d.dayIndex === 'number' &&
      Array.isArray(d.challenges) &&
      d.challenges.length <= 100
  );
  if (!daysValid) return false;
  if (
    candidate.avatarDataUrl !== undefined &&
    (typeof candidate.avatarDataUrl !== 'string' ||
      !(
        (candidate.avatarDataUrl.startsWith('data:image/') &&
          candidate.avatarDataUrl.length <= 512_000) ||
        (candidate.avatarDataUrl.startsWith('https://') &&
          candidate.avatarDataUrl.length <= 2048)
      ))
  ) {
    return false;
  }
  if (candidate.xpPoints !== undefined && !isFiniteNonNegative(candidate.xpPoints)) {
    return false;
  }
  if (candidate.streakDays !== undefined && !isFiniteNonNegative(candidate.streakDays)) {
    return false;
  }
  if (
    candidate.totalFocusMinutes !== undefined &&
    !isFiniteNonNegative(candidate.totalFocusMinutes)
  ) {
    return false;
  }
  return true;
}

async function startServer() {
  const app = express();
  const isProd = process.env['NODE_ENV'] === 'production';
  const port = Number(process.env['PORT'] || 3000);

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/state', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const displayName =
        typeof req.user!.name === 'string' ? req.user!.name : null;

      await getOrCreateUser(uid, email, displayName);
      const saved = await getUserStateByUid(uid);

      if (!saved) {
        res.json({ state: null, updatedAt: null });
        return;
      }

      res.json({
        state: saved.stateJson,
        updatedAt: saved.updatedAt.toISOString(),
      });
    } catch (error) {
      console.error('GET /api/state failed:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Erreur lors du chargement des données.';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/state', requireAuth, async (req: AuthRequest, res) => {
    try {
      const payload = req.body as { state?: unknown };
      if (!isValidAppStatePayload(payload?.state)) {
        res.status(400).json({ error: 'Format de données invalide.' });
        return;
      }

      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const displayName =
        typeof req.user!.name === 'string' ? req.user!.name : null;

      const userRow = await getOrCreateUser(uid, email, displayName);
      const updatedAt = await upsertUserState(userRow.id, payload.state);

      res.json({ ok: true, updatedAt: updatedAt.toISOString() });
    } catch (error) {
      console.error('PUT /api/state failed:', error);
      const message =
        error instanceof Error
          ? error.message
          : 'Erreur lors de la sauvegarde des données.';
      res.status(500).json({ error: message });
    }
  });

  app.get('/api/push/public-key', async (_req, res) => {
    try {
      const publicKey = await ensureVapidConfigured();
      res.json({ publicKey });
    } catch (error) {
      console.error('GET /api/push/public-key failed:', error);
      res.status(500).json({ error: 'Impossible de récupérer la clé push.' });
    }
  });

  app.post('/api/push/subscribe', async (req, res) => {
    try {
      const body = req.body as {
        subscription?: unknown;
        manageToken?: unknown;
        timezone?: unknown;
        enabled?: unknown;
        alarms?: unknown;
      };
      const sub = validatePushSubscription(body?.subscription);
      if (!sub) {
        res.status(400).json({ error: 'Abonnement push invalide.' });
        return;
      }
      const alarms = sanitizeAlarms(body?.alarms);
      if (alarms === null) {
        res.status(400).json({ error: 'Format des alarmes invalide.' });
        return;
      }
      const timezone = sanitizeTimezone(body?.timezone);
      const enabled = typeof body?.enabled === 'boolean' ? body.enabled : true;
      const incomingToken =
        typeof body?.manageToken === 'string' ? body.manageToken.trim() : '';

      const existingRows = await db
        .select({
          id: pushSubscriptions.id,
          manageTokenHash: pushSubscriptions.manageTokenHash,
        })
        .from(pushSubscriptions)
        .where(eq(pushSubscriptions.endpoint, sub.endpoint))
        .limit(1);

      const now = new Date();
      if (existingRows[0]) {
        if (!verifyManageToken(incomingToken, existingRows[0].manageTokenHash)) {
          res.status(409).json({
            error: 'Abonnement déjà enregistré avec un autre jeton.',
          });
          return;
        }
        await db
          .update(pushSubscriptions)
          .set({
            p256dh: sub.p256dh,
            auth: sub.auth,
            timezone,
            enabled,
            alarmsJson: alarms,
            updatedAt: now,
          })
          .where(eq(pushSubscriptions.id, existingRows[0].id));
        res.json({ ok: true, manageToken: incomingToken });
        return;
      }

      const manageToken = generateManageToken();
      await db.insert(pushSubscriptions).values({
        endpoint: sub.endpoint,
        p256dh: sub.p256dh,
        auth: sub.auth,
        manageTokenHash: hashManageToken(manageToken),
        timezone,
        enabled,
        alarmsJson: alarms,
        firedKeysJson: [],
        updatedAt: now,
      });

      res.json({ ok: true, manageToken });
    } catch (error) {
      console.error('POST /api/push/subscribe failed:', error);
      res.status(500).json({ error: 'Erreur lors de l’activation push.' });
    }
  });

  app.put('/api/push/sync', async (req, res) => {
    try {
      const body = req.body as {
        endpoint?: unknown;
        manageToken?: unknown;
        timezone?: unknown;
        enabled?: unknown;
        alarms?: unknown;
      };
      const endpoint = validatePushEndpoint(body?.endpoint);
      const token =
        typeof body?.manageToken === 'string' ? body.manageToken.trim() : '';
      if (!endpoint || !token) {
        res.status(400).json({ error: 'Paramètres push invalides.' });
        return;
      }
      const alarms = sanitizeAlarms(body?.alarms);
      if (alarms === null) {
        res.status(400).json({ error: 'Format des alarmes invalide.' });
        return;
      }

      const existingRows = await db
        .select({
          id: pushSubscriptions.id,
          manageTokenHash: pushSubscriptions.manageTokenHash,
        })
        .from(pushSubscriptions)
        .where(eq(pushSubscriptions.endpoint, endpoint))
        .limit(1);

      if (!existingRows[0]) {
        res.status(404).json({ error: 'Abonnement introuvable.' });
        return;
      }
      if (!verifyManageToken(token, existingRows[0].manageTokenHash)) {
        res.status(401).json({ error: 'Jeton de gestion invalide.' });
        return;
      }

      await db
        .update(pushSubscriptions)
        .set({
          timezone: sanitizeTimezone(body?.timezone),
          ...(typeof body?.enabled === 'boolean' ? { enabled: body.enabled } : {}),
          alarmsJson: alarms,
          updatedAt: new Date(),
        })
        .where(eq(pushSubscriptions.id, existingRows[0].id));

      res.json({ ok: true });
    } catch (error) {
      console.error('PUT /api/push/sync failed:', error);
      res.status(500).json({ error: 'Erreur de synchronisation des alarmes.' });
    }
  });

  app.post('/api/push/test', async (req, res) => {
    try {
      const body = req.body as {
        endpoint?: unknown;
        manageToken?: unknown;
      };
      const endpoint = validatePushEndpoint(body?.endpoint);
      const token =
        typeof body?.manageToken === 'string' ? body.manageToken.trim() : '';
      if (!endpoint || !token) {
        res.status(400).json({ error: 'Paramètres invalides.' });
        return;
      }

      const rows = await db
        .select()
        .from(pushSubscriptions)
        .where(eq(pushSubscriptions.endpoint, endpoint))
        .limit(1);

      if (!rows[0]) {
        res.status(404).json({ error: 'Abonnement introuvable.' });
        return;
      }
      if (!verifyManageToken(token, rows[0].manageTokenHash)) {
        res.status(401).json({ error: 'Jeton de gestion invalide.' });
        return;
      }
      if (!canSendTestPush(endpoint)) {
        res.status(429).json({ error: 'Patientez quelques secondes avant un nouveau test.' });
        return;
      }

      const result = await sendWebPushPayload(
        {
          endpoint: rows[0].endpoint,
          p256dh: rows[0].p256dh,
          auth: rows[0].auth,
        },
        {
          title: 'Sérénité & Élan',
          body: 'Test réussi : vos rappels push arrivent même l’application fermée.',
          tag: 'serenite-test-notification',
          url: '/',
        }
      );

      if (result.expired) {
        await db
          .delete(pushSubscriptions)
          .where(eq(pushSubscriptions.id, rows[0].id));
        res.status(410).json({ error: 'Abonnement expiré.' });
        return;
      }
      if (!result.ok) {
        res.status(502).json({ error: 'Échec de l’envoi de la notification.' });
        return;
      }
      res.json({ ok: true });
    } catch (error) {
      console.error('POST /api/push/test failed:', error);
      res.status(500).json({ error: 'Erreur lors du test push.' });
    }
  });

  app.delete('/api/push/unsubscribe', async (req, res) => {
    try {
      const body = req.body as {
        endpoint?: unknown;
        manageToken?: unknown;
      };
      const endpoint = validatePushEndpoint(body?.endpoint);
      const token =
        typeof body?.manageToken === 'string' ? body.manageToken.trim() : '';
      if (!endpoint || !token) {
        res.status(400).json({ error: 'Paramètres invalides.' });
        return;
      }

      const rows = await db
        .select({
          id: pushSubscriptions.id,
          manageTokenHash: pushSubscriptions.manageTokenHash,
        })
        .from(pushSubscriptions)
        .where(eq(pushSubscriptions.endpoint, endpoint))
        .limit(1);

      if (!rows[0]) {
        res.json({ ok: true });
        return;
      }
      if (!verifyManageToken(token, rows[0].manageTokenHash)) {
        res.status(401).json({ error: 'Jeton de gestion invalide.' });
        return;
      }

      await db
        .delete(pushSubscriptions)
        .where(eq(pushSubscriptions.id, rows[0].id));
      res.json({ ok: true });
    } catch (error) {
      console.error('DELETE /api/push/unsubscribe failed:', error);
      res.status(500).json({ error: 'Erreur lors de la désactivation push.' });
    }
  });

  if (!isProd) {
    const disableHmr = process.env['DISABLE_HMR'] === 'true';
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: !disableHmr, ws: disableHmr ? false : undefined },
      appType: 'spa',
    });
    if (disableHmr) {
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (!result?.code) {
            next();
            return;
          }
          const patched = result.code
            .replace(
              /transport\.connect\(createHMRHandler\(handleMessage\)\);?/,
              '/* HMR WebSocket disabled */'
            )
            .replace(
              /throw new SendBeforeConnectError\("send was called before connect"\);?/g,
              'return;'
            );
          res.setHeader('Content-Type', 'application/javascript');
          res.setHeader('Cache-Control', 'no-cache');
          res.send(patched);
        } catch {
          next();
        }
      });
    }
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${port}`);
    if (!process.env['VERCEL'] && process.env['SQL_HOST']?.trim()) {
      startPushScheduler();
    } else {
      console.log('Web Push scheduler disabled (use Vercel Cron or configure SQL_HOST).');
    }
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
