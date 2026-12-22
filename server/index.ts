import { resolve } from 'node:path';
import { createAppServer } from './app';

const rawPort = process.env.PORT ?? '8080';
const port = Number(rawPort);
if (!/^\d+$/.test(rawPort) || !Number.isInteger(port) || port < 1 || port > 65535) {
  console.error(`Invalid PORT "${rawPort}": expected an integer between 1 and 65535.`);
  process.exit(1);
}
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
async function shutdown(signal: string, exitCode = 0): Promise<void> {
  if (closing) return;
  closing = true;
  console.log(`${signal} received, shutting down.`);
  try {
    await app.close();
  } catch (err) {
    console.error('Error during shutdown:', err);
  }
  process.exit(exitCode);
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('unhandledRejection', reason => {
  console.error('Unhandled promise rejection:', reason);
});
process.on('uncaughtException', err => {
  console.error('Uncaught exception:', err);
  void shutdown('uncaughtException', 1);
});
