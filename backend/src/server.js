import { createApp } from './app.js';

const PORT = Number(process.env.PORT) || 5000;

const { app, store } = createApp();

store
  .ensureInitialized()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Movie Watchlist API running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to initialize movie storage:', error);
    process.exit(1);
  });
