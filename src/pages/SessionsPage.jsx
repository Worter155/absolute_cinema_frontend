import { useEffect, useState } from "react";
import { getMovies } from "../api/movieApi";
import {
  getHalls,
  getSessionsByDate,
  createSession,
  getSessions,
  updateSession,
  deleteSession,
} from "../api/referenceApi";

function SessionsPage() {
  const today = new Date().toISOString().slice(0, 10);

  const [movies, setMovies] = useState([]);
  const [halls, setHalls] = useState([]);
  const [sessions, setSessions] = useState([]);

  const [selectedDate, setSelectedDate] = useState("");
  const [editingSessionId, setEditingSessionId] = useState(null);

  const [form, setForm] = useState({
    movieId: "",
    hallId: "",
    date: today,
    time: "",
    basePrice: 250,
  });

  const [error, setError] = useState("");

  const getSessionMovieTitle = (session) => {
    return (
      session.movieTitle ||
      session.filmTitle ||
      session.movie?.title ||
      movies.find((movie) => movie.id === session.movieId)?.title ||
      "Фильм"
    );
  };

  const getSessionHallTitle = (session) => {
    return (
      session.hallTitle ||
      session.hall?.title ||
      halls.find((hall) => hall.id === session.hallId)?.title ||
      "Зал"
    );
  };

  const getSessionDate = (session) => {
    if (!session.dateTime) return selectedDate;
    return String(session.dateTime).slice(0, 10);
  };

  const getSessionTime = (session) => {
    if (!session.dateTime) return "";
    return String(session.dateTime).slice(11, 16);
  };

  const loadDictionaries = async () => {
    try {
      const [moviesResponse, hallsResponse] = await Promise.all([
        getMovies(),
        getHalls(),
      ]);

      const loadedMovies = moviesResponse.data;
      const loadedHalls = hallsResponse.data;

      setMovies(loadedMovies);
      setHalls(loadedHalls);

      setForm((prevForm) => ({
        ...prevForm,
        movieId: prevForm.movieId || loadedMovies[0]?.id || "",
        hallId: prevForm.hallId || loadedHalls[0]?.id || "",
      }));
    } catch (err) {
      console.error(err);
      setError("Не удалось загрузить фильмы или залы");
    }
  };

  const loadSessions = async () => {
  try {
    const response = selectedDate
      ? await getSessionsByDate(selectedDate)
      : await getSessions();

    setSessions(response.data);
    setError("");
  } catch (err) {
    console.error(err);
    setError("Не удалось загрузить сеансы");
  }
};

  useEffect(() => {
    loadDictionaries();
  }, []);

  useEffect(() => {
    loadSessions(selectedDate);
  }, [selectedDate]);

  const resetForm = () => {
    setEditingSessionId(null);
    setForm({
      movieId: movies[0]?.id || "",
      hallId: halls[0]?.id || "",
      date: selectedDate,
      time: "",
      basePrice: 250,
    });
    setError("");
  };

  const validateForm = () => {
    if (!form.movieId) return "Выберите фильм";
    if (!form.hallId) return "Выберите зал";
    if (!form.date) return "Выберите дату";
    if (!form.time) return "Введите время";

    const price = Number(form.basePrice);

    if (!price || price <= 0) {
      return "Введите корректную базовую цену";
    }

    return "";
  };

  const buildRequestData = () => {
    return {
      movieId: form.movieId,
      hallId: form.hallId,
      dateTime: `${form.date}T${form.time}:00`,
      basePrice: Number(form.basePrice),
    };
  };

  const handleSave = async () => {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const requestData = buildRequestData();

    try {
      setError("");

      if (editingSessionId) {
        await updateSession(editingSessionId, requestData);
      } else {
        await createSession(requestData);
      }

      setSelectedDate(form.date);
      await loadSessions(form.date);
      resetForm();
    } catch (err) {
      console.error(err);

      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        JSON.stringify(err.response?.data);

      setError("Ошибка при сохранении сеанса: " + backendMessage);
    }
  };

  const handleEdit = (session) => {
    const sessionDate = getSessionDate(session);

    setEditingSessionId(session.id);
    setSelectedDate(sessionDate);

    setForm({
      movieId: session.movieId || "",
      hallId: session.hallId || "",
      date: sessionDate,
      time: getSessionTime(session),
      basePrice: session.basePrice || 250,
    });

    setError("");
  };

  const handleDelete = async (sessionId) => {
    if (!window.confirm("Удалить сеанс?")) {
      return;
    }

    try {
      setError("");
      await deleteSession(sessionId);
      await loadSessions(selectedDate);
    } catch (err) {
      console.error(err);

      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        JSON.stringify(err.response?.data);

      setError("Ошибка при удалении сеанса: " + backendMessage);
    }
  };

  return (
    <div className="page">
      <h1 className="sessions-page-title">Афиша/Сеансы</h1>

      <div className="sessions-prototype-layout">
        <section className="session-create-card">
          <h2>{editingSessionId ? "Редактирование сеанса" : "Создание сеанса"}</h2>

          <label>
            Фильм
            <select
              value={form.movieId}
              onChange={(e) =>
                setForm({
                  ...form,
                  movieId: e.target.value,
                })
              }
            >
              <option value="">Выберите фильм</option>
              {movies.map((movie) => (
                <option key={movie.id} value={movie.id}>
                  {movie.title}
                </option>
              ))}
            </select>
          </label>

          <label>
            Зал
            <select
              value={form.hallId}
              onChange={(e) =>
                setForm({
                  ...form,
                  hallId: e.target.value,
                })
              }
            >
              <option value="">Выберите зал</option>
              {halls.map((hall) => (
                <option key={hall.id} value={hall.id}>
                  {hall.title}
                </option>
              ))}
            </select>
          </label>

          <div className="session-date-time-row">
            <label>
              Дата
              <input
                type="date"
                value={form.date}
                onChange={(e) => {
                  const nextDate = e.target.value;

                  setForm({
                    ...form,
                    date: nextDate,
                  });

                  setSelectedDate(nextDate);
                }}
              />
            </label>

            <label>
              Время
              <input
                type="time"
                value={form.time}
                onChange={(e) =>
                  setForm({
                    ...form,
                    time: e.target.value,
                  })
                }
              />
            </label>
          </div>

          <label>
            Базовая цена
            <input
              type="number"
              min="1"
              value={form.basePrice}
              onChange={(e) =>
                setForm({
                  ...form,
                  basePrice: e.target.value,
                })
              }
            />
          </label>

          {error && <p className="error">{error}</p>}

          <button className="session-submit-button" onClick={handleSave}>
            {editingSessionId ? "Сохранить изменения" : "Создать сеанс"}
          </button>

          {editingSessionId && (
            <button className="session-cancel-button" onClick={resetForm}>
              Отмена
            </button>
          )}
        </section>

        <section className="sessions-list-card">
          <div className="sessions-list-header">
            <h2>Существующие сеансы</h2>

            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                const nextDate = e.target.value;
                setSelectedDate(nextDate);
                setForm({
                  ...form,
                  date: nextDate,
                });
              }}
            />
          </div>

          <div className="sessions-prototype-table">
            <div className="sessions-prototype-head">
              <span>Фильм</span>
              <span>Зал</span>
              <span>Дата</span>
              <span>Время</span>
              <span>Цена</span>
              <span></span>
            </div>

            {sessions.length === 0 ? (
              <div className="sessions-prototype-empty">
                На выбранную дату сеансов пока нет
              </div>
            ) : (
              sessions.map((session) => (
                <div className="sessions-prototype-row" key={session.id}>
                  <span>{getSessionMovieTitle(session)}</span>
                  <span>{getSessionHallTitle(session)}</span>
                  <span>{getSessionDate(session)}</span>
                  <span>{getSessionTime(session)}</span>
                  <span>{session.basePrice} ₽</span>

                  <div className="sessions-icon-actions">
                    <button
                      className="session-icon-button"
                      title="Редактировать"
                      onClick={() => handleEdit(session)}
                    >
                      ✎
                    </button>

                    <button
                      className="session-icon-button danger"
                      title="Удалить"
                      onClick={() => handleDelete(session.id)}
                    >
                      🗑
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default SessionsPage;