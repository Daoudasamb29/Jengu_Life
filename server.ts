import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import {
  getOrCreateUser,
  getUserStateByUid,
  upsertUserState,
} from './src/db/users.ts';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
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

  if (!isProd) {
    process.env['DISABLE_HMR'] = 'true';
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    // In Vite 8 middlewareMode, @vite/client still runs transport.connect()
    // even with hmr: false and ws: false, producing a WebSocket error behind proxies.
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
  });
}

startServer().catch((error) => {
  console.error('Failed to start server:', error);
  process.exit(1);
});
