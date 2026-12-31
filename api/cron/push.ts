import type { IncomingMessage, ServerResponse } from 'http';
import { runPushSchedulerTick } from '../../src/server/webPush.ts';

export const config = { runtime: 'nodejs' };

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse
): Promise<void> {
  const expected = process.env['CRON_SECRET'];
  if (expected && req.headers.authorization !== `Bearer ${expected}`) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Unauthorized' }));
    return;
  }

  await runPushSchedulerTick();
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify({ ok: true }));
}
