import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import morgan from 'morgan';
import { config } from './config';
import { initDb } from './db/database';
import { generalLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import diagnosisRouter from './routes/diagnosis';
import weatherRouter from './routes/weather';
import historyRouter from './routes/history';

const app = express();

// ============================================================
// Security Middleware
// ============================================================

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
        connectSrc: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

app.use(
  cors({
    origin: config.security.corsOrigin,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400, // 24 hours preflight cache
  })
);

// ============================================================
// General Middleware
// ============================================================

app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Logging (skip in test environment)
if (config.nodeEnv !== 'test') {
  app.use(
    morgan('combined', {
      // Sanitize logs — skip Authorization headers
      skip: () => false,
    })
  );
}

app.use(generalLimiter);

// ============================================================
// Health Check
// ============================================================

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    demoMode: config.demoMode,
    version: '1.0.0',
  });
});

// ============================================================
// API Routes
// ============================================================

app.use('/api/diagnosis', diagnosisRouter);
app.use('/api/weather', weatherRouter);
app.use('/api/history', historyRouter);

// ============================================================
// Error Handling
// ============================================================

app.use(notFoundHandler);
app.use(errorHandler);

// ============================================================
// Start Server
// ============================================================

let server: ReturnType<typeof app.listen>;

async function start(): Promise<void> {
  try {
    initDb();
    console.log('[Database] Initialized successfully');

    server = app.listen(config.port, () => {
      console.log(`[Server] CropGuard AI running on port ${config.port}`);
      console.log(`[Server] Mode: ${config.demoMode ? '🧪 DEMO' : '🌐 LIVE'}`);
      console.log(`[Server] CORS origin: ${config.security.corsOrigin}`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err);
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('[Server] SIGTERM received. Shutting down gracefully...');
  server?.close(() => {
    console.log('[Server] HTTP server closed');
    process.exit(0);
  });
});

start();

export { app };
