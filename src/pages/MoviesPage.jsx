import { useEffect, useState } from "react";
import { getMovies, deleteMovie } from "../api/movieApi";
import { getBackendErrorMessage } from "../utils/errorUtils";

function MoviesPage({ onCreate, onEdit }) {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const loadMovies = () => {
    getMovies()
      .then((res) => {
        setMovies(res.data);
        setError("");
      })
      .catch((err) => {
  console.error(err);

  setError(getBackendErrorMessage(err));
});
  };

  useEffect(() => {
    loadMovies();
  }, []);

  const handleDelete = (id) => {
  if (!window.confirm("Удалить фильм?")) {
    return;
  }

  setError("");

  deleteMovie(id)
    .then(() => {
      loadMovies();
    })
    .catch((err) => {
      console.error(err);

      const status = err.response?.status;

      if (status === 403) {
        setError(
          "Нельзя удалить фильм, так как он используется в сеансах"
        );

        return;
      }

      setError(getBackendErrorMessage(err));
    });
};

  const filteredMovies = movies.filter((movie) =>
    movie.title?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <div className="page-top">
        <h1>Фильмы</h1>

        <input
          className="search-input"
          placeholder="Поиск фильма..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <button className="primary-button add-movie-button" onClick={onCreate}>
        Добавить фильм
      </button>

      {error && <p className="error">{error}</p>}

      {filteredMovies.length === 0 && !error && (
        <p className="empty-text">Фильмов пока нет</p>
      )}

      <div className="admin-movies-grid">
        {filteredMovies.map((movie) => (
          <div className="admin-movie-card" key={movie.id}>
            <div className="admin-poster">
              {movie.posterUrl ? (
                <img
                  src={
                    movie.posterUrl.startsWith("http")
                      ? movie.posterUrl
                      : "http://localhost:8080" + movie.posterUrl
                  }
                  alt={movie.title}
                />
              ) : (
                <span>Постер</span>
              )}
            </div>

            <h3>{movie.title}</h3>

            <p>
              {movie.duration} мин. · {movie.genreTitle}
            </p>

            <div className="card-actions">
              <button
                className="edit-button"
                onClick={() => onEdit(movie.id)}
              >
                Изменить
              </button>

              <button
                className="delete-button"
                onClick={() => handleDelete(movie.id)}
              >
                Удалить
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default MoviesPage;