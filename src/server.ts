import app from './app';
import { connectDB } from './config/db';
import { env } from './config/env';

const startServer = async () => {
  // Connect to the database first
  await connectDB();

  // Start the Express server
  app.listen(env.PORT, () => {
    console.log(`🚀 Server running in ${env.NODE_ENV} mode on port ${env.PORT}`);
    console.log(`🩺 Health check: http://localhost:${env.PORT}/api/health`);
  });
};

startServer();
