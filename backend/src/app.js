import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { createMovieRouter } from './routes/movieRoutes.js';
import { createStatisticsRouter } from './routes/statisticsRoutes.js';
import { MovieStore } from './storage/movieStore.js';
import { ValidationError } from './utils/validation.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp({
  dataFilePath = process.env.DATA_FILE || path.resolve(__dirname, '../data/movies.json'),
  seedIfMissing = true,
} = {}) {
  const app = express();
  const store = new MovieStore(dataFilePath, { seedIfMissing });

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/movies', createMovieRouter(store));
  app.use('/api/statistics', createStatisticsRouter(store));

  // Handle unknown API routes consistently.
  app.use('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  // Centralized error handler.
  app.use((err, _req, res, _next) => {
    if (err instanceof ValidationError) {
      return res.status(err.statusCode).json({
        error: err.message,
        details: err.details,
      });
    }

    if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }

    console.error('Unhandled server error:', err);
    return res.status(500).json({ error: 'Internal server error.' });
  });

  return { app, store };
}
