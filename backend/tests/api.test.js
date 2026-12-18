import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, beforeEach, describe, it } from 'node:test';
import { createApp } from '../src/app.js';

async function startTestServer(dataFilePath, seedIfMissing = false) {
  const { app, store } = createApp({ dataFilePath, seedIfMissing });
  await store.ensureInitialized();
  const server = await new Promise((resolve) => {
    const s = app.listen(0, '127.0.0.1', () => resolve(s));
  });
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  return {
    baseUrl,
    close: () => new Promise((resolve, reject) => server.close((err) => (err ? reject(err) : resolve()))),
  };
}

describe('Movie Watchlist REST API & File Persistence', () => {
  let tempDir;
  let dataFile;
  let server;

  beforeEach(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'movie-watchlist-test-'));
    dataFile = path.join(tempDir, 'movies.json');
    server = await startTestServer(dataFile, false);
  });

  afterEach(async () => {
    if (server) {
      await server.close();
    }
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it('creates, retrieves, updates, and deletes a movie', async () => {
    // Create
    const createRes = await fetch(`${server.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: 'Arrival',
        releaseYear: 2016,
        genre: 'Sci-Fi',
        duration: 116,
        director: 'Denis Villeneuve',
        status: 'PLANNED',
        description: 'A linguist works with the military to communicate with alien lifeforms.',
      }),
    });
    assert.equal(createRes.status, 201);
    const { movie: created } = await createRes.json();
    assert.ok(created.id);
    assert.equal(created.title, 'Arrival');
    assert.equal(created.status, 'PLANNED');
    assert.equal(created.isFavorite, false);
    assert.ok(created.addedDate);
    assert.equal(created.watchedDate, null);

    // Retrieve by ID
    const getRes = await fetch(`${server.baseUrl}/api/movies/${created.id}`);
    assert.equal(getRes.status, 200);
    const { movie: fetched } = await getRes.json();
    assert.equal(fetched.title, 'Arrival');

    // Update status to WATCHED, add rating, review, and favorite
    const updateRes = await fetch(`${server.baseUrl}/api/movies/${created.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'WATCHED',
        rating: 9,
        review: 'Thought-provoking and emotionally resonant.',
        isFavorite: true,
      }),
    });
    assert.equal(updateRes.status, 200);
    const { movie: updated } = await updateRes.json();
    assert.equal(updated.status, 'WATCHED');
    assert.equal(updated.rating, 9);
    assert.equal(updated.isFavorite, true);
    assert.ok(updated.watchedDate);

    // Delete
    const deleteRes = await fetch(`${server.baseUrl}/api/movies/${created.id}`, {
      method: 'DELETE',
    });
    assert.equal(deleteRes.status, 200);

    // Confirm 404 after deletion
    const missingRes = await fetch(`${server.baseUrl}/api/movies/${created.id}`);
    assert.equal(missingRes.status, 404);
  });

  it('rejects missing title, invalid status, and invalid ratings', async () => {
    const missingTitle = await fetch(`${server.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: '   ', genre: 'Drama' }),
    });
    assert.equal(missingTitle.status, 400);

    const invalidStatus = await fetch(`${server.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Movie', status: 'COMPLETED' }),
    });
    assert.equal(invalidStatus.status, 400);

    const ratingTooHigh = await fetch(`${server.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Movie', rating: 11 }),
    });
    assert.equal(ratingTooHigh.status, 400);

    const ratingZero = await fetch(`${server.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Movie', rating: 0 }),
    });
    assert.equal(ratingZero.status, 400);

    const ratingNonNumeric = await fetch(`${server.baseUrl}/api/movies`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Test Movie', rating: 'excellent' }),
    });
    assert.equal(ratingNonNumeric.status, 400);
  });

  it('supports search and filtering by genre, year, status, rating, and favorite', async () => {
    const seedPayloads = [
      {
        title: 'Inception',
        releaseYear: 2010,
        genre: 'Sci-Fi',
        duration: 148,
        status: 'WATCHED',
        rating: 9,
        isFavorite: true,
        watchedDate: '2026-10-15',
      },
      {
        title: 'Parasite',
        releaseYear: 2019,
        genre: 'Thriller',
        duration: 132,
        status: 'WATCHED',
        rating: 10,
        isFavorite: true,
        watchedDate: '2026-11-02',
      },
      {
        title: 'Dune',
        releaseYear: 2021,
        genre: 'Sci-Fi',
        duration: 155,
        status: 'PLANNED',
        isFavorite: false,
      },
    ];

    for (const payload of seedPayloads) {
      const res = await fetch(`${server.baseUrl}/api/movies`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      assert.equal(res.status, 201);
    }

    // Search by title
    const searchRes = await fetch(`${server.baseUrl}/api/movies?search=incep`);
    const searchData = await searchRes.json();
    assert.equal(searchData.movies.length, 1);
    assert.equal(searchData.movies[0].title, 'Inception');

    // Filter by genre
    const genreRes = await fetch(`${server.baseUrl}/api/movies?genre=Sci-Fi`);
    const genreData = await genreRes.json();
    assert.equal(genreData.movies.length, 2);

    // Filter by year
    const yearRes = await fetch(`${server.baseUrl}/api/movies?year=2019`);
    const yearData = await yearRes.json();
    assert.equal(yearData.movies.length, 1);
    assert.equal(yearData.movies[0].title, 'Parasite');

    // Filter by status
    const statusRes = await fetch(`${server.baseUrl}/api/movies?status=PLANNED`);
    const statusData = await statusRes.json();
    assert.equal(statusData.movies.length, 1);
    assert.equal(statusData.movies[0].title, 'Dune');

    // Filter by minRating
    const ratingRes = await fetch(`${server.baseUrl}/api/movies?minRating=10`);
    const ratingData = await ratingRes.json();
    assert.equal(ratingData.movies.length, 1);
    assert.equal(ratingData.movies[0].title, 'Parasite');

    // Statistics check
    const statsRes = await fetch(`${server.baseUrl}/api/statistics`);
    assert.equal(statsRes.status, 200);
    const { statistics } = await statsRes.json();
    assert.equal(statistics.totalMovies, 3);
    assert.equal(statistics.watchedCount, 2);
    assert.equal(statistics.watchlistCount, 1);
    assert.equal(statistics.favoritesCount, 2);
    assert.equal(statistics.averageRating, 9.5);
    assert.equal(statistics.totalWatchTimeMinutes, 280);
    assert.equal(statistics.viewingActivity.length, 2);
  });

  it('persists movie records across backend restarts and handles concurrent writes safely', async () => {
    const titles = ['Movie One', 'Movie Two', 'Movie Three', 'Movie Four', 'Movie Five'];
    const responses = await Promise.all(
      titles.map((title) =>
        fetch(`${server.baseUrl}/api/movies`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, genre: 'Drama', status: 'PLANNED' }),
        })
      )
    );

    for (const res of responses) {
      assert.equal(res.status, 201);
    }

    // Restart server pointing to the same JSON storage file.
    await server.close();
    server = await startTestServer(dataFile, false);

    const listRes = await fetch(`${server.baseUrl}/api/movies`);
    assert.equal(listRes.status, 200);
    const { movies } = await listRes.json();
    assert.equal(movies.length, 5);
  });

  it('returns 404 for unknown movie IDs and unknown API routes', async () => {
    const getMissing = await fetch(`${server.baseUrl}/api/movies/non-existent-id`);
    assert.equal(getMissing.status, 404);

    const putMissing = await fetch(`${server.baseUrl}/api/movies/non-existent-id`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'WATCHED' }),
    });
    assert.equal(putMissing.status, 404);

    const deleteMissing = await fetch(`${server.baseUrl}/api/movies/non-existent-id`, {
      method: 'DELETE',
    });
    assert.equal(deleteMissing.status, 404);
  });
});
