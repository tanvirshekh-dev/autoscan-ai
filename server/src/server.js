import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { seedInitialData } from './seeds/seedData.js';
import { createApp } from './app.js';

async function startServer() {
  await connectDatabase();
  await seedInitialData();

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`[Server] AutoScan AI backend listening on http://localhost:${env.port}`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Failed to start:', err);
  process.exit(1);
});
