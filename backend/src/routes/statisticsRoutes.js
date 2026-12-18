import express from 'express';
import { calculateStatistics } from '../services/statisticsService.js';

export function createStatisticsRouter(store) {
  const router = express.Router();

  // GET /api/statistics - Return calculated viewing statistics
  router.get('/', async (_req, res, next) => {
    try {
      const movies = await store.readAll();
      const statistics = calculateStatistics(movies);
      res.json({ statistics });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
