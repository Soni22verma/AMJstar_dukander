import express, { Application, Request, Response, NextFunction } from 'express';
import cors from 'cors';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import routes from './routes';

const app: Application = express();

// Global Middlewares
const allowedOrigins = [
  'http://localhost:5173',
  'https://spectacular-faloodeh-14ab7b.netlify.app',
  process.env.FRONTEND_URL
].filter(Boolean) as string[];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin
    if (!origin) return callback(null, true);
    
    // Clean up origin just in case
    const cleanOrigin = origin.replace(/\/$/, '');
    
    const isAllowed = allowedOrigins.some(allowed => 
      allowed && cleanOrigin === allowed.replace(/\/$/, '')
    ) || cleanOrigin.startsWith('http://192.168.') 
      || cleanOrigin.startsWith('http://10.') 
      || cleanOrigin.startsWith('http://172.') 
      || cleanOrigin.startsWith('http://localhost:');

    if (!isAllowed) {
      console.warn(`CORS blocked origin: ${origin}`);
      return callback(new Error(`CORS policy blocked: ${origin}`), false);
    }
    return callback(null, true);
  },
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());
app.use(morgan('dev')); // Add morgan logger

// Base route
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'AMJStar Backend API is running! 🚀',
    docs: 'Endpoints are available under /api',
  });
});

// Main Routes
app.use('/api', routes);

// Handle 404
app.use((req, res, next) => {
  res.status(404).json({ message: 'Route not found' });
});

// Global Error Handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    message: err.message || 'Internal Server Error',
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
});

export default app;
