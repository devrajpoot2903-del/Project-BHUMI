/**
 * B.H.U.M.I. Backend — server entry point.
 *
 * Responsibilities:
 *   1. Load and validate environment configuration (fails fast).
 *   2. Verify the database is reachable before accepting traffic.
 *   3. Start the HTTP listener.
 *   4. Shut down cleanly on SIGINT/SIGTERM (and disconnect Prisma).
 *
 * NOTE (Phase 6): the blockchain event listener will be started from here once
 * `blockchain.service.js` exists. It is intentionally absent today.
 */

'use strict';

const env = require('./src/config/env');
const app = require('./src/app');
const { prisma, checkDatabaseConnection } = require('./src/config/db');

const BANNER = `
  ██████╗ ██╗  ██╗██╗   ██╗███╗   ███╗██╗
  ██╔══██╗██║  ██║██║   ██║████╗ ████║██║
  ██████╔╝███████║██║   ██║██╔████╔██║██║
  ██╔══██╗██╔══██║██║   ██║██║╚██╔╝██║██║
  ██████╔╝██║  ██║╚██████╔╝██║ ╚═╝ ██║██║
  ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚═╝     ╚═╝╚═╝
  Blockchain Hosted Unified Mutation Infrastructure
`;

let server;

async function start() {
  const db = await checkDatabaseConnection();

  if (!db.connected) {
    // eslint-disable-next-line no-console
    console.error('[boot] Database unreachable:', db.error);
    console.error(
      '[boot] Check DATABASE_URL in Backend/.env, and confirm the Neon project is awake.',
    );
    process.exit(1);
  }

  server = app.listen(env.port, '0.0.0.0', () => {
    // eslint-disable-next-line no-console
    console.log(BANNER);
    // eslint-disable-next-line no-console
    console.log(`  environment : ${env.nodeEnv}`);
    // eslint-disable-next-line no-console
    console.log(`  listening   : http://0.0.0.0:${env.port}`);
    // eslint-disable-next-line no-console
    console.log(`  health      : http://localhost:${env.port}/api/health`);
    // eslint-disable-next-line no-console
    console.log(`  cors        : ${env.corsOrigins.join(', ')}`);
    // eslint-disable-next-line no-console
    console.log('');
  });
}

async function shutdown(signal) {
  // eslint-disable-next-line no-console
  console.log(`\n[shutdown] ${signal} received — closing server`);

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }

  await prisma.$disconnect();
  // eslint-disable-next-line no-console
  console.log('[shutdown] complete');
  process.exit(0);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('[boot] Fatal startup error:', error);
  process.exit(1);
});
