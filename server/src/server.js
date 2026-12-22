import { env } from './config/env.js';
import { connectDatabase, disconnectDatabase } from './config/database.js';
import { cloudinaryState } from './config/cloudinary.js';
import { getEmailConfig } from './services/email.service.js';
import app from './app.js';

async function startServer() {
  const dbResult = await connectDatabase(env.MONGODB_URI);
  const emailConfig = getEmailConfig();

  const server = app.listen(env.PORT, () => {
    console.info(
      `[server] ${env.APP_NAME} listening on http://localhost:${env.PORT} (${env.NODE_ENV})`
    );
    console.info(`[server] Database connected: ${dbResult.connected}`);
    console.info(`[server] Cloudinary configured: ${cloudinaryState.configured}`);
    console.info(
      `[server] Resend email configured: ${emailConfig.configured}${
        emailConfig.configured && emailConfig.fromEmail.includes('onboarding@resend.dev')
          ? ' (testing sender mode)'
          : ''
      }`
    );
  });

  const shutdown = async (signal) => {
    console.info(`[server] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer();
