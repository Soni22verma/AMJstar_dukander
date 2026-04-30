import app from './app';
import { connectDB } from './config/db';
import { env } from './config/env';

const startServer = async () => {
  // Connect to the database first
  await connectDB();

  // Start the Express server explicitly on all network interfaces (0.0.0.0)
  app.listen(Number(env.PORT), '0.0.0.0', () => {
    console.log(`🚀 Server running in ${env.NODE_ENV} mode on port ${env.PORT} (Listening on all interfaces)`);
    console.log(`🩺 Health check: http://localhost:${env.PORT}/api/health`);
  });
};

startServer();
