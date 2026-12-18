import { RATING_MAX, RATING_MIN, VALID_STATUSES } from '../constants/movieConstants.js';

export class ValidationError extends Error {
  constructor(message, details = []) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
    this.details = details;
  }
}

export function getTodayIsoDate() {
  return new Date().toISOString().slice(0, 10);
}

function parseOptionalString(value, fieldName, maxLength, errors) {
  if (value === undefined || value === null) {
    return '';
  }
  if (typeof value !== 'string') {
    errors.push(`${fieldName} must be a string.`);
    return '';
  }
  const trimmed = value.trim();
  if (trimmed.length > maxLength) {
    errors.push(`${fieldName} must be at most ${maxLength} characters.`);
  }
  return trimmed;
}

function parseOptionalIntInRange(value, fieldName, min, max, errors) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isInteger(num) || num < min || num > max) {
    errors.push(`${fieldName} must be an integer between ${min} and ${max}.`);
    return null;
  }
  return num;
}

function parseRating(value, errors) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  if (typeof value === 'boolean') {
    errors.push(`rating must be a number between ${RATING_MIN} and ${RATING_MAX}.`);
    return null;
  }
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num) || num < RATING_MIN || num > RATING_MAX) {
    errors.push(`rating must be between ${RATING_MIN} and ${RATING_MAX}.`);
    return null;
  }
  return Math.round(num * 10) / 10;
}

function parsePosterUrl(value, errors) {
  const url = parseOptionalString(value, 'posterUrl', 1000, errors);
  if (!url) {
    return '';
  }
  const isHttp = /^https?:\/\/.+/i.test(url);
  const isRelative = url.startsWith('/');
  if (!isHttp && !isRelative) {
    errors.push('posterUrl must start with http://, https://, or /.');
  }
  return url;
}

function parseOptionalDate(value, fieldName, errors) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  if (typeof value !== 'string') {
    errors.push(`${fieldName} must be a valid date string (YYYY-MM-DD).`);
    return null;
  }
  const trimmed = value.trim();
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    errors.push(`${fieldName} must be a valid date.`);
    return null;
  }
  return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : parsed.toISOString().slice(0, 10);
}

/**
 * Validate and normalize payload for creating a movie record.
 */
export function validateCreateMovie(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ValidationError('Request body must be a JSON object.');
  }

  const errors = [];
  const maxYear = new Date().getFullYear() + 10;

  let title = '';
  if (typeof payload.title !== 'string' || !payload.title.trim()) {
    errors.push('title is required and must be a non-empty string.');
  } else {
    title = payload.title.trim();
    if (title.length > 200) {
      errors.push('title must be at most 200 characters.');
    }
  }

  let genre = 'Uncategorized';
  if (payload.genre !== undefined && payload.genre !== null && payload.genre !== '') {
    if (typeof payload.genre !== 'string') {
      errors.push('genre must be a string.');
    } else {
      genre = payload.genre.trim() || 'Uncategorized';
      if (genre.length > 60) {
        errors.push('genre must be at most 60 characters.');
      }
    }
  }

  const releaseYear = parseOptionalIntInRange(payload.releaseYear, 'releaseYear', 1888, maxYear, errors);
  const duration = parseOptionalIntInRange(payload.duration, 'duration', 1, 1000, errors);
  const director = parseOptionalString(payload.director, 'director', 120, errors);
  const posterUrl = parsePosterUrl(payload.posterUrl, errors);
  const description = parseOptionalString(payload.description, 'description', 2000, errors);

  let status = 'PLANNED';
  if (payload.status !== undefined && payload.status !== null && payload.status !== '') {
    if (typeof payload.status !== 'string' || !VALID_STATUSES.includes(payload.status)) {
      errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}.`);
    } else {
      status = payload.status;
    }
  }

  const rating = parseRating(payload.rating, errors);
  const review = parseOptionalString(payload.review, 'review', 5000, errors);

  let isFavorite = false;
  if (payload.isFavorite !== undefined) {
    if (typeof payload.isFavorite !== 'boolean') {
      errors.push('isFavorite must be a boolean.');
    } else {
      isFavorite = payload.isFavorite;
    }
  }

  let watchedDate = parseOptionalDate(payload.watchedDate, 'watchedDate', errors);
  if (status === 'WATCHED' && !watchedDate) {
    watchedDate = getTodayIsoDate();
  } else if (status !== 'WATCHED' && payload.watchedDate === undefined) {
    watchedDate = null;
  }

  if (errors.length > 0) {
    throw new ValidationError(errors[0], errors);
  }

  return {
    title,
    releaseYear,
    genre,
    duration,
    director,
    posterUrl,
    description,
    status,
    rating,
    review,
    isFavorite,
    addedDate: getTodayIsoDate(),
    watchedDate,
  };
}

/**
 * Validate and apply partial/full updates onto an existing movie record.
 */
export function validateUpdateMovie(existing, payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ValidationError('Request body must be a JSON object.');
  }

  const errors = [];
  const maxYear = new Date().getFullYear() + 10;
  const updated = { ...existing };

  if ('title' in payload) {
    if (typeof payload.title !== 'string' || !payload.title.trim()) {
      errors.push('title must be a non-empty string.');
    } else {
      updated.title = payload.title.trim();
      if (updated.title.length > 200) {
        errors.push('title must be at most 200 characters.');
      }
    }
  }

  if ('genre' in payload) {
    if (payload.genre === null || payload.genre === '') {
      updated.genre = 'Uncategorized';
    } else if (typeof payload.genre !== 'string') {
      errors.push('genre must be a string.');
    } else {
      updated.genre = payload.genre.trim() || 'Uncategorized';
      if (updated.genre.length > 60) {
        errors.push('genre must be at most 60 characters.');
      }
    }
  }

  if ('releaseYear' in payload) {
    updated.releaseYear = parseOptionalIntInRange(
      payload.releaseYear,
      'releaseYear',
      1888,
      maxYear,
      errors
    );
  }

  if ('duration' in payload) {
    updated.duration = parseOptionalIntInRange(payload.duration, 'duration', 1, 1000, errors);
  }

  if ('director' in payload) {
    updated.director = parseOptionalString(payload.director, 'director', 120, errors);
  }

  if ('posterUrl' in payload) {
    updated.posterUrl = parsePosterUrl(payload.posterUrl, errors);
  }

  if ('description' in payload) {
    updated.description = parseOptionalString(payload.description, 'description', 2000, errors);
  }

  if ('status' in payload) {
    if (typeof payload.status !== 'string' || !VALID_STATUSES.includes(payload.status)) {
      errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}.`);
    } else {
      updated.status = payload.status;
    }
  }

  if ('rating' in payload) {
    updated.rating = parseRating(payload.rating, errors);
  }

  if ('review' in payload) {
    updated.review = parseOptionalString(payload.review, 'review', 5000, errors);
  }

  if ('isFavorite' in payload) {
    if (typeof payload.isFavorite !== 'boolean') {
      errors.push('isFavorite must be a boolean.');
    } else {
      updated.isFavorite = payload.isFavorite;
    }
  }

  if ('watchedDate' in payload) {
    updated.watchedDate = parseOptionalDate(payload.watchedDate, 'watchedDate', errors);
  }

  if (updated.status === 'WATCHED' && !updated.watchedDate) {
    updated.watchedDate = getTodayIsoDate();
  } else if (updated.status !== 'WATCHED' && !('watchedDate' in payload)) {
    updated.watchedDate = null;
  }

  if (errors.length > 0) {
    throw new ValidationError(errors[0], errors);
  }

  return updated;
}
