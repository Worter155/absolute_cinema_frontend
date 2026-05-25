import { useEffect, useMemo, useState } from "react";
import { getSessionsByDate } from "../api/referenceApi";
import { getBackendErrorMessage } from "../utils/errorUtils";

function ClientHomePage({ onSelectSession }) {
  const [sessions, setSessions] = useState([]);
  const [selectedDate, setSelectedDate] = useState(getDateString(0));
  const [selectedSessionId, setSelectedSessionId] = useState(null);
  const [error, setError] = useState("");

  function getDateString(offsetDays) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  const dateTabs = [
    {
      title: "Сегодня",
      value: getDateString(0),
    },
    {
      title: "Завтра",
      value: getDateString(1),
    },
    {
      title: "Послезавтра",
      value: getDateString(2),
    },
  ];

  const loadSessions = async () => {
    try {
      const response = await getSessionsByDate(selectedDate);

      setSessions(response.data);
      setSelectedSessionId(null);
      setError("");
    } catch (err) {
  console.error(err);

  setError(
    getBackendErrorMessage(err, "Не удалось загрузить афишу")
  );
}
  };

  useEffect(() => {
    loadSessions();
  }, [selectedDate]);

  const moviesWithSessions = useMemo(() => {
    const map = new Map();

    sessions.forEach((session) => {
      const movie = session.movie;

      if (!movie?.id) {
        return;
      }

      if (!map.has(movie.id)) {
        map.set(movie.id, {
          movie,
          sessions: [],
        });
      }

      map.get(movie.id).sessions.push(session);
    });

    return Array.from(map.values()).map((item) => ({
      ...item,
      sessions: item.sessions.sort(
        (a, b) => new Date(a.dateTime) - new Date(b.dateTime)
      ),
    }));
  }, [sessions]);

  const formatTime = (dateTime) => {
    if (!dateTime) {
      return "";
    }

    return dateTime.slice(11, 16);
  };

  const handleGoToSeats = (movieSessions) => {
    const selectedSession = movieSessions.find(
      (session) => session.id === selectedSessionId
    );

    if (!selectedSession) {
      setError("Выберите время сеанса");
      return;
    }

    onSelectSession(selectedSession);
  };

  return (
    <div className="client-home-page">
      <div className="client-poster-banner">
        <div>
          <h1>Афиша</h1>
          <p>Выберите фильм, время сеанса и места в зале</p>
        </div>
      </div>

      <div className="client-date-tabs">
        {dateTabs.map((tab) => (
          <button
            key={tab.value}
            className={selectedDate === tab.value ? "active" : ""}
            onClick={() => setSelectedDate(tab.value)}
          >
            {tab.title}
          </button>
        ))}
      </div>

      {error && <p className="client-error">{error}</p>}

      <div className="client-movie-cards-grid">
        {moviesWithSessions.length === 0 ? (
          <div className="client-empty-card">
            На выбранную дату сеансов нет
          </div>
        ) : (
          moviesWithSessions.map(({ movie, sessions }) => (
  <div className="client-afisha-card" key={movie.id}>
    <div className="client-afisha-poster">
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
    <span>Нет постера</span>
  )}
</div>

    <div className="client-afisha-content">
      <h2>{movie.title}</h2>

      <div className="client-afisha-info">
        <p>
          <span>Жанр:</span>
          <b>{movie.genreTitle || "Не указан"}</b>
        </p>

        <p>
          <span>Страна:</span>
          <b>{movie.countryTitle || "Не указана"}</b>
        </p>

        <p>
          <span>Режиссёр:</span>
          <b>{movie.directorName || "Не указан"}</b>
        </p>

        <p>
          <span>Кинокомпания:</span>
          <b>{movie.filmCompanyTitle || "Не указана"}</b>
        </p>

        <p>
          <span>Длительность:</span>
          <b>{movie.duration ? `${movie.duration} мин` : "Не указана"}</b>
        </p>

        <p>
          <span>Возраст:</span>
          <b>{movie.ageLimit !== undefined ? `${movie.ageLimit}+` : "Не указан"}</b>
        </p>
      </div>

      <div className="client-afisha-sessions">
        <h3>Сеансы</h3>

        <div className="client-afisha-times">
          {sessions.map((session) => (
            <button
              key={session.id}
              className={
                selectedSessionId === session.id
                  ? "client-time-button active"
                  : "client-time-button"
              }
              onClick={() => {
                setSelectedSessionId(session.id);
                setError("");
              }}
            >
              {formatTime(session.dateTime)}
            </button>
          ))}
        </div>
      </div>

      <button
        className="client-go-seats-button"
        onClick={() => handleGoToSeats(sessions)}
      >
        Перейти к выбору мест
      </button>
    </div>
  </div>
))
        )}
      </div>
    </div>
  );
}

export default ClientHomePage;