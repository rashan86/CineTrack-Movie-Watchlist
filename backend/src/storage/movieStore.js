import fs from 'node:fs/promises';
import path from 'node:path';
import { SEED_MOVIES } from '../constants/seedMovies.js';

/**
 * File-backed movie store with serialized, atomic JSON writes.
 */
export class MovieStore {
  constructor(filePath, { seedIfMissing = true } = {}) {
    this.filePath = path.resolve(filePath);
    this.seedIfMissing = seedIfMissing;
    this.writeQueue = Promise.resolve();
  }

  /**
   * Ensure the parent directory and backing JSON file exist.
   */
  async ensureInitialized() {
    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true });

    try {
      await fs.access(this.filePath);
    } catch {
      const initialData = this.seedIfMissing ? SEED_MOVIES : [];
      await this.#writeAtomic(initialData);
    }
  }

  /**
   * Read all movie records from the JSON file.
   */
  async readAll() {
    // Wait for any pending write so reads never observe a partial state.
    await this.writeQueue;
    await this.ensureInitialized();

    const raw = await fs.readFile(this.filePath, 'utf8');
    if (!raw.trim()) {
      return [];
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      throw new Error('Corrupted movie storage format: expected a JSON array.');
    }
    return parsed;
  }

  /**
   * Execute an atomic read-modify-write operation inside the serialized queue.
   */
  async mutate(mutator) {
    const operation = this.writeQueue.then(async () => {
      await this.ensureInitialized();
      const raw = await fs.readFile(this.filePath, 'utf8');
      const current = raw.trim() ? JSON.parse(raw) : [];
      if (!Array.isArray(current)) {
        throw new Error('Corrupted movie storage format: expected a JSON array.');
      }

      const { movies, result } = await mutator([...current]);
      await this.#writeAtomic(movies);
      return result;
    });

    // Keep the queue alive even if one operation rejects.
    this.writeQueue = operation.catch(() => {});
    return operation;
  }

  async #writeAtomic(data) {
    const dir = path.dirname(this.filePath);
    await fs.mkdir(dir, { recursive: true });

    const tmpFile = path.join(
      dir,
      `.${path.basename(this.filePath)}.${process.pid}.${Date.now()}.${Math.random()
        .toString(36)
        .slice(2, 8)}.tmp`
    );

    const payload = JSON.stringify(data, null, 2) + '\n';
    const handle = await fs.open(tmpFile, 'w');
    try {
      await handle.writeFile(payload, 'utf8');
      await handle.sync();
    } finally {
      await handle.close();
    }

    await fs.rename(tmpFile, this.filePath);
  }
}
