# Movie Watchlist & Review Management

A full-stack personal movie management web application built with **React + Vite**, **Tailwind CSS**, **Node.js**, **Express.js**, and **atomic JSON file storage**.

---

## Features

- **Dashboard**: Summary metrics (Total movies, Watched, Watchlist, Average rating), Currently Watching strip, and Recently Added movies.
- **All Movies**: Search by title and filter by genre, release year, watch status, minimum rating, and favorites.
- **Watchlist**: Dedicated view for `PLANNED` and `WATCHING` titles with quick status transitions.
- **Watched & Watch History**: Completed titles sorted by completion date (`watchedDate`) with ratings and review indicators.
- **Favorites**: Dedicated view for favorited movies with one-click toggle.
- **Movie Details & Reviews**: Full movie overview, status switcher, completion date editor, personal rating (`1–10`), personal review editor, edit modal, and delete confirmation.
- **Add / Edit Movie Modal**: Reusable form modal accessible from any page with client-side and server-side validation.
- **Statistics & Insights**: Interactive Recharts visualizations for genre distribution, monthly viewing activity, rating distribution, and status breakdown, plus total watch time.
- **Atomic JSON Persistence**: Serialized write queue with temporary-file write + atomic rename (`backend/data/movies.json`) to prevent file corruption.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS v4, React Router |
| Backend | Node.js, Express.js |
| Communication | REST API, JSON, Axios |
| Data Storage | Local JSON file (`backend/data/movies.json`) |
| Visualization | Recharts, Lucide React |

---

## Project Structure

```text
movie-watchlist/
├── backend/
│   ├── data/
│   │   └── movies.json               # Persistent JSON storage (auto-seeded on first run)
│   ├── src/
│   │   ├── constants/
│   │   │   ├── movieConstants.js     # Valid statuses, genres, rating bounds
│   │   │   └── seedMovies.js         # Initial sample dataset
│   │   ├── routes/
│   │   │   ├── movieRoutes.js        # /api/movies CRUD & search/filter routes
│   │   │   └── statisticsRoutes.js   # /api/statistics route
│   │   ├── services/
│   │   │   └── statisticsService.js  # Viewing statistics calculations
│   │   ├── storage/
│   │   │   └── movieStore.js         # Serialized atomic JSON file store
│   │   ├── utils/
│   │   │   └── validation.js         # Input validation & date normalization
│   │   ├── app.js                    # Express app factory
│   │   └── server.js                 # Server entry point (port 5000)
│   ├── tests/
│   │   └── api.test.js               # Automated API & persistence tests
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── movieApi.js           # Axios REST client
│   │   ├── components/
│   │   │   ├── ConfirmModal.jsx
│   │   │   ├── FeedbackStates.jsx
│   │   │   ├── Layout.jsx
│   │   │   ├── MovieCard.jsx
│   │   │   ├── MovieFormModal.jsx
│   │   │   ├── RatingSelector.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── constants/
│   │   │   └── movies.js
│   │   ├── pages/
│   │   │   ├── AllMoviesPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── FavoritesPage.jsx
│   │   │   ├── MovieDetailsPage.jsx
│   │   │   ├── StatisticsPage.jsx
│   │   │   ├── WatchedPage.jsx
│   │   │   └── WatchlistPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

---

## Setup & Running Locally

### Prerequisites

- **Node.js** v18+ (tested on v24.11.1)
- **npm**

### 1. Install Dependencies

```bash
npm run install:all
```

### 2. Start the Backend API (Terminal 1)

```bash
npm run dev:backend
```

The Express API runs at `http://localhost:5000`. On initial startup, `backend/data/movies.json` is automatically initialized with sample records if it does not exist.

### 3. Start the Frontend App (Terminal 2)

```bash
npm run dev:frontend
```

Open `http://localhost:5173` in your browser. Vite proxies all `/api/*` requests to `http://localhost:5000`.

### 4. Production Frontend Build

```bash
npm run build
```

---

## REST API Endpoints

| Method & Route | Purpose |
| --- | --- |
| `GET /api/health` | Health check |
| `GET /api/movies` | List movies (supports `search`, `genre`, `year`, `status`, `rating`, `minRating`, `isFavorite`) |
| `GET /api/movies/:id` | Retrieve a single movie by ID |
| `POST /api/movies` | Create a new movie record |
| `PUT /api/movies/:id` | Update movie details, status, rating, review, or favorite flag |
| `DELETE /api/movies/:id` | Delete a movie record |
| `GET /api/statistics` | Return calculated viewing statistics and chart data |

### Movie Data Model

| Field | Type | Description |
| --- | --- | --- |
| `id` | `string` | Unique identifier |
| `title` | `string` | Required movie title |
| `releaseYear` | `number \| null` | Release year |
| `genre` | `string` | Movie category |
| `duration` | `number \| null` | Runtime in minutes (optional) |
| `director` | `string` | Director name (optional) |
| `posterUrl` | `string` | Poster image URL (optional) |
| `description` | `string` | Movie synopsis (optional) |
| `status` | `'PLANNED' \| 'WATCHING' \| 'WATCHED'` | Watch status |
| `rating` | `number \| null` | Personal rating from `1` to `10` |
| `review` | `string` | Personal review (optional) |
| `isFavorite` | `boolean` | Favorite flag |
| `addedDate` | `string` | Creation date (`YYYY-MM-DD`) |
| `watchedDate` | `string \| null` | Completion date (`YYYY-MM-DD`, auto-set when marked `WATCHED`) |

---

## Testing & Verification

### Run Automated Backend API & Persistence Tests

```bash
npm test
```

Verified test coverage (`backend/tests/api.test.js` — 5/5 passing):
1. Full CRUD lifecycle (`POST`, `GET`, `PUT`, `DELETE`) and 404 after deletion.
2. Input validation rejecting missing titles, invalid statuses, and out-of-range or non-numeric ratings (`0`, `11`, `'excellent'`).
3. Search by title and filters by genre, year, status, and minimum rating, plus `/api/statistics` calculations.
4. Persistence across backend restarts and safe concurrent writes via serialized atomic storage.
5. Consistent `404` handling for missing movie IDs and unknown API routes.
