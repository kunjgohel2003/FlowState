import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';

import { env } from './config/env.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import { notFound } from './middlewares/notFound.js';
import { errorHandler } from './middlewares/errorHandler.js';
import authRoutes from './routes/auth.routes.js';
import healthRoutes from './routes/health.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import projectRoutes from './routes/project.routes.js';
import taskRoutes from './routes/task.routes.js';
import timelogRoutes from './routes/timelog.routes.js';
import workspaceRoutes from './routes/workspace.routes.js';

export function createApp() {
  const app = express();

  // Trust proxy for accurate rate-limiting behind Render / Railway / Nginx
  app.set('trust proxy', 1);

  // Security & performance middlewares
  const allowedOrigins = env.CLIENT_URL.split(',').map((o) => o.trim());
  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );
  app.use(compression());
  app.use(cookieParser());
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  if (env.NODE_ENV !== 'test') {
    app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));
  }

  // Apply rate limiting to all API routes
  app.use('/api', apiLimiter);

  // Routes
  app.use('/api/health', healthRoutes);
  app.use('/api/auth', authRoutes);
  app.use('/api/workspaces', workspaceRoutes);
  app.use('/api/workspaces/:workspaceId/projects', projectRoutes);
  app.use('/api/workspaces/:workspaceId/tasks', taskRoutes);
  app.use('/api/workspaces/:workspaceId/timelogs', timelogRoutes);
  app.use('/api/workspaces/:workspaceId/notifications', notificationRoutes);

  // 404 & centralized error handling
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
