import { resolve } from 'node:path';
import { createAppServer } from './app';

const port = Number(process.env.PORT ?? 8080);
const staticDir = process.env.STATIC_DIR ?? resolve(process.cwd(), 'dist/client');
const app = createAppServer({ staticDir });

await app.ready;

app.server.listen(port, () => {
  const address = app.server.address();
  const shown = typeof address === 'object' && address ? address.port : port;
  console.log(`Cardlash server listening on http://localhost:${shown}`);
  console.log(`Serving client from ${staticDir}`);
});

let closing = false;
async function shutdown(signal: string): Promise<void> {
  if (closing) return;
  closing = true;
  console.log(`${signal} received, shutting down.`);
  await app.close();
  process.exit(0);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
