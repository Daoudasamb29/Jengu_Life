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

function isValidAppStatePayload(value: unknown): value is AppState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<AppState>;
  return (
    Array.isArray(candidate.tasks) &&
    Array.isArray(candidate.programDays) &&
    typeof candidate.userName === 'string' &&
    typeof candidate.fullName === 'string'
  );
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
