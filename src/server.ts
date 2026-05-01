import http from 'http';
import app from './app';
import { connectDB } from './config/db';
import { env } from './config/env';
import { SocketService } from './socket/socket.service';

const startServer = async () => {
  // Connect to the database first
  await connectDB();

  const server = http.createServer(app);

  // Initialize Socket.io
  new SocketService(server);

  // Start the server explicitly on all network interfaces (0.0.0.0)
  server.listen(Number(env.PORT), '0.0.0.0', () => {
    console.log(`🚀 Server running in ${env.NODE_ENV} mode on port ${env.PORT} (Listening on all interfaces)`);
    console.log(`🩺 Health check: http://localhost:${env.PORT}/api/health`);
  });
};

startServer();
