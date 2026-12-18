import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.error) {
    return error.response.data.error;
  }
  if (error?.message === 'Network Error') {
    return 'Unable to reach the backend server. Make sure the Node.js API is running.';
  }
  return error?.message || fallback;
}

export async function fetchMovies(params = {}) {
  const cleanParams = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'ALL') {
      cleanParams[key] = value;
    }
  });
  const response = await api.get('/movies', { params: cleanParams });
  return response.data.movies;
}

export async function fetchMovieById(id) {
  const response = await api.get(`/movies/${id}`);
  return response.data.movie;
}

export async function createMovie(payload) {
  const response = await api.post('/movies', payload);
  return response.data.movie;
}

export async function updateMovie(id, payload) {
  const response = await api.put(`/movies/${id}`, payload);
  return response.data.movie;
}

export async function deleteMovie(id) {
  const response = await api.delete(`/movies/${id}`);
  return response.data;
}

export async function fetchStatistics() {
  const response = await api.get('/statistics');
  return response.data.statistics;
}
