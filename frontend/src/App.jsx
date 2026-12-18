import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { createMovie, extractErrorMessage, updateMovie } from './api/movieApi';
import { Layout } from './components/Layout';
import { MovieFormModal } from './components/MovieFormModal';
import { AllMoviesPage } from './pages/AllMoviesPage';
import { DashboardPage } from './pages/DashboardPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { MovieDetailsPage } from './pages/MovieDetailsPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { WatchedPage } from './pages/WatchedPage';
import { WatchlistPage } from './pages/WatchlistPage';

export default function App() {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  function triggerRefresh() {
    setRefreshTrigger((prev) => prev + 1);
  }

  function handleOpenAddModal() {
    setEditingMovie(null);
    setModalOpen(true);
  }

  function handleOpenEditModal(movie) {
    setEditingMovie(movie);
    setModalOpen(true);
  }

  async function handleSaveMovie(payload) {
    try {
      if (editingMovie) {
        await updateMovie(editingMovie.id, payload);
      } else {
        await createMovie(payload);
      }
      triggerRefresh();
    } catch (err) {
      throw new Error(extractErrorMessage(err, 'Failed to save movie record.'));
    }
  }

  return (
    <BrowserRouter>
      <Layout onOpenAddModal={handleOpenAddModal}>
        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                refreshTrigger={refreshTrigger}
                onOpenAddModal={handleOpenAddModal}
                onOpenEditModal={handleOpenEditModal}
              />
            }
          />
          <Route
            path="/movies"
            element={
              <AllMoviesPage
                refreshTrigger={refreshTrigger}
                onOpenAddModal={handleOpenAddModal}
                onOpenEditModal={handleOpenEditModal}
              />
            }
          />
          <Route
            path="/movies/:id"
            element={
              <MovieDetailsPage
                refreshTrigger={refreshTrigger}
                onOpenEditModal={handleOpenEditModal}
                onMovieDeleted={triggerRefresh}
              />
            }
          />
          <Route
            path="/watchlist"
            element={
              <WatchlistPage
                refreshTrigger={refreshTrigger}
                onOpenAddModal={handleOpenAddModal}
                onOpenEditModal={handleOpenEditModal}
              />
            }
          />
          <Route
            path="/watched"
            element={
              <WatchedPage
                refreshTrigger={refreshTrigger}
                onOpenAddModal={handleOpenAddModal}
                onOpenEditModal={handleOpenEditModal}
              />
            }
          />
          <Route
            path="/favorites"
            element={
              <FavoritesPage
                refreshTrigger={refreshTrigger}
                onOpenEditModal={handleOpenEditModal}
              />
            }
          />
          <Route
            path="/statistics"
            element={<StatisticsPage refreshTrigger={refreshTrigger} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>

      <MovieFormModal
        isOpen={modalOpen}
        movie={editingMovie}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveMovie}
      />
    </BrowserRouter>
  );
}
