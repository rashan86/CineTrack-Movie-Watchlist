import { randomUUID } from 'node:crypto';
import express from 'express';
import { VALID_STATUSES } from '../constants/movieConstants.js';
import {
  ValidationError,
  validateCreateMovie,
  validateUpdateMovie,
} from '../utils/validation.js';

function applyMovieFilters(movies, query) {
  let result = [...movies];

  const searchTerm = typeof query.search === 'string'
    ? query.search.trim().toLowerCase()
    : typeof query.q === 'string'
      ? query.q.trim().toLowerCase()
      : '';

  if (searchTerm) {
    result = result.filter((m) => m.title.toLowerCase().includes(searchTerm));
  }

  if (typeof query.genre === 'string' && query.genre.trim() && query.genre.toUpperCase() !== 'ALL') {
    const genreLower = query.genre.trim().toLowerCase();
    result = result.filter((m) => (m.genre || '').toLowerCase() === genreLower);
  }

  if (query.year !== undefined && query.year !== '') {
    const yearNum = Number(query.year);
    if (!Number.isInteger(yearNum)) {
      throw new ValidationError('year filter must be a valid integer.');
    }
    result = result.filter((m) => m.releaseYear === yearNum);
  }

  if (typeof query.status === 'string' && query.status.trim() && query.status.toUpperCase() !== 'ALL') {
    const requestedStatuses = query.status
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter(Boolean);

    const invalid = requestedStatuses.find((s) => !VALID_STATUSES.includes(s));
    if (invalid) {
      throw new ValidationError(`Invalid status filter: ${invalid}`);
    }
    result = result.filter((m) => requestedStatuses.includes(m.status));
  }

  if (query.minRating !== undefined && query.minRating !== '') {
    const minRating = Number(query.minRating);
    if (!Number.isFinite(minRating) || minRating < 1 || minRating > 10) {
      throw new ValidationError('minRating filter must be between 1 and 10.');
    }
    result = result.filter((m) => typeof m.rating === 'number' && m.rating >= minRating);
  }

  if (query.rating !== undefined && query.rating !== '') {
    const ratingVal = Number(query.rating);
    if (!Number.isFinite(ratingVal) || ratingVal < 1 || ratingVal > 10) {
      throw new ValidationError('rating filter must be between 1 and 10.');
    }
    result = result.filter((m) => m.rating === ratingVal);
  }

  if (query.isFavorite !== undefined && query.isFavorite !== '') {
    if (query.isFavorite === 'true') {
      result = result.filter((m) => m.isFavorite === true);
    } else if (query.isFavorite === 'false') {
      result = result.filter((m) => m.isFavorite === false);
    } else {
      throw new ValidationError('isFavorite filter must be true or false.');
    }
  }

  // Show most recently added movies first.
  result.sort((a, b) => (b.addedDate || '').localeCompare(a.addedDate || ''));
  return result;
}

export function createMovieRouter(store) {
  const router = express.Router();

  // GET /api/movies - List movies with optional search and filters
  router.get('/', async (req, res, next) => {
    try {
      const movies = await store.readAll();
      const filtered = applyMovieFilters(movies, req.query);
      res.json({ movies: filtered, total: filtered.length });
    } catch (error) {
      next(error);
    }
  });

  // GET /api/movies/:id - Retrieve a single movie
  router.get('/:id', async (req, res, next) => {
    try {
      const movies = await store.readAll();
      const movie = movies.find((m) => m.id === req.params.id);
      if (!movie) {
        return res.status(404).json({ error: 'Movie not found.' });
      }
      return res.json({ movie });
    } catch (error) {
      return next(error);
    }
  });

  // POST /api/movies - Create a new movie
  router.post('/', async (req, res, next) => {
    try {
      const validated = validateCreateMovie(req.body);
      const newMovie = {
        id: randomUUID(),
        ...validated,
      };

      const created = await store.mutate((movies) => {
        movies.unshift(newMovie);
        return { movies, result: newMovie };
      });

      return res.status(201).json({ movie: created });
    } catch (error) {
      return next(error);
    }
  });

  // PUT /api/movies/:id - Update movie details, status, rating, review, or favorite
  router.put('/:id', async (req, res, next) => {
    try {
      let notFound = false;
      const updated = await store.mutate((movies) => {
        const index = movies.findIndex((m) => m.id === req.params.id);
        if (index === -1) {
          notFound = true;
          return { movies, result: null };
        }

        const nextMovie = validateUpdateMovie(movies[index], req.body);
        movies[index] = nextMovie;
        return { movies, result: nextMovie };
      });

      if (notFound) {
        return res.status(404).json({ error: 'Movie not found.' });
      }
      return res.json({ movie: updated });
    } catch (error) {
      return next(error);
    }
  });

  // DELETE /api/movies/:id - Remove a movie
  router.delete('/:id', async (req, res, next) => {
    try {
      let notFound = false;
      const deleted = await store.mutate((movies) => {
        const index = movies.findIndex((m) => m.id === req.params.id);
        if (index === -1) {
          notFound = true;
          return { movies, result: null };
        }
        const [removed] = movies.splice(index, 1);
        return { movies, result: removed };
      });

      if (notFound) {
        return res.status(404).json({ error: 'Movie not found.' });
      }
      return res.json({ message: 'Movie deleted successfully.', movie: deleted });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
