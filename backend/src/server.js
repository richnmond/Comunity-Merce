import 'dotenv/config';
import app from './app.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { validateEnvironment } from './config/environment.js';

let environment;

try {
  environment = validateEnvironment();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}

const port = environment.PORT;
await connectDatabase();

const server = app.listen(port, () => {
  console.info(`Comunity Merce API listening on port ${port}.`);
});

async function shutdown(signal) {
  console.info(`${signal} received; shutting down.`);
  server.close(async (error) => {
    if (error) {
      console.error('HTTP server shutdown failed:', error);
      process.exitCode = 1;
    }

    try {
      await disconnectDatabase();
    } catch (disconnectError) {
      console.error('MongoDB shutdown failed:', disconnectError);
      process.exitCode = 1;
    }
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
