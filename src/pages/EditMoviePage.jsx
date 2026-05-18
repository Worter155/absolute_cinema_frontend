import { useEffect, useState } from "react";
import {
  getMovieById,
  updateMovie,
  uploadMoviePoster,
} from "../api/movieApi";
import {
  getGenres,
  getCountries,
  getDirectors,
  getFilmCompanies,
} from "../api/referenceApi";

function EditMoviePage({ movieId, onSaved, onCancel }) {
  const [genres, setGenres] = useState([]);
  const [countries, setCountries] = useState([]);
  const [directors, setDirectors] = useState([]);
  const [companies, setCompanies] = useState([]);

  const [posterFile, setPosterFile] = useState(null);
  const [posterPreview, setPosterPreview] = useState("");

  const [form, setForm] = useState({
    title: "",
    duration: "",
    ageLimit: "",
    countryId: "",
    genreId: "",
    directorId: "",
    filmCompanyId: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const normalize = (value) => {
    return String(value || "").trim().toLowerCase();
  };

  const findIdByTitle = (items, title) => {
    const found = items.find((item) => normalize(item.title) === normalize(title));
    return found ? found.id : "";
  };

  const findDirectorIdByName = (items, name) => {
    const found = items.find((item) => normalize(item.name) === normalize(name));
    return found ? found.id : "";
  };

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);

        const [
          movieResponse,
          genresResponse,
          countriesResponse,
          directorsResponse,
          companiesResponse,
        ] = await Promise.all([
          getMovieById(movieId),
          getGenres(),
          getCountries(),
          getDirectors(),
          getFilmCompanies(),
        ]);

        const movie = movieResponse.data;
        const loadedGenres = genresResponse.data;
        const loadedCountries = countriesResponse.data;
        const loadedDirectors = directorsResponse.data;
        const loadedCompanies = companiesResponse.data;

        setGenres(loadedGenres);
        setCountries(loadedCountries);
        setDirectors(loadedDirectors);
        setCompanies(loadedCompanies);

        const nextForm = {
          title: movie.title || "",
          duration: movie.duration || "",
          ageLimit: movie.ageLimit || "",
          countryId: findIdByTitle(loadedCountries, movie.countryTitle),
          genreId: findIdByTitle(loadedGenres, movie.genreTitle),
          directorId: findDirectorIdByName(loadedDirectors, movie.directorName),
          filmCompanyId: findIdByTitle(loadedCompanies, movie.filmCompanyTitle),
        };

        console.log("LOADED MOVIE:", movie);
        console.log("EDIT FORM:", nextForm);

        setForm(nextForm);

        if (movie.posterUrl) {
          setPosterPreview(
            movie.posterUrl.startsWith("http")
              ? movie.posterUrl
              : "http://localhost:8080" + movie.posterUrl
          );
        }

        setError("");
      } catch (err) {
        console.error(err);
        setError("Не удалось загрузить данные фильма");
      } finally {
        setLoading(false);
      }
    }

    if (movieId) {
      loadData();
    }
  }, [movieId]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handlePosterChange = (e) => {
    const file = e.target.files[0];

    if (!file) {
      return;
    }

    setPosterFile(file);
    setPosterPreview(URL.createObjectURL(file));
  };

  const validateForm = () => {
    if (!form.title.trim()) return "Введите название фильма";
    if (!form.duration) return "Введите длительность";
    if (!form.ageLimit && form.ageLimit !== 0) return "Введите возрастное ограничение";
    if (!form.genreId) return "Выберите жанр";
    if (!form.countryId) return "Выберите страну";
    if (!form.directorId) return "Выберите режиссера";
    if (!form.filmCompanyId) return "Выберите кинокомпанию";
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const requestData = {
      title: form.title,
      duration: Number(form.duration),
      ageLimit: Number(form.ageLimit),
      countryId: form.countryId,
      genreId: form.genreId,
      directorId: form.directorId,
      filmCompanyId: form.filmCompanyId,
    };

    console.log("UPDATE MOVIE DATA:", requestData);

    try {
      setError("");

      await updateMovie(movieId, requestData);

      if (posterFile) {
        await uploadMoviePoster(movieId, posterFile);
      }

     

      if (onSaved) {
        onSaved();
      }
    } catch (err) {
      console.error(err);

      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        JSON.stringify(err.response?.data);

      setError("Ошибка при изменении фильма: " + backendMessage);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <h1 className="create-page-title">Изменение фильма</h1>
        <div className="create-movie-panel">
          <p>Загрузка...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <h1 className="create-page-title">Изменение фильма</h1>

      <form className="create-movie-panel" onSubmit={handleSubmit}>
        <div className="poster-column">
          <label>Постер фильма</label>

          <label className="poster-box">
            {posterPreview ? (
              <img src={posterPreview} alt="poster preview" />
            ) : (
              <span>Загрузить постер</span>
            )}

            <input
              type="file"
              accept="image/*"
              onChange={handlePosterChange}
            />
          </label>
        </div>

        <div className="movie-fields">
          <label>
            Название фильма
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
            />
          </label>

          <div className="two-columns">
            <label>
              Длительность, мин.
              <input
                name="duration"
                type="number"
                value={form.duration}
                onChange={handleChange}
              />
            </label>

            <label>
              Возрастной рейтинг
              <input
                name="ageLimit"
                type="number"
                value={form.ageLimit}
                onChange={handleChange}
              />
            </label>
          </div>

          <div className="two-columns">
            <label>
              Жанр
              <select
                name="genreId"
                value={form.genreId}
                onChange={handleChange}
              >
                <option value="">Выберите жанр</option>
                {genres.map((genre) => (
                  <option key={genre.id} value={genre.id}>
                    {genre.title}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Кинокомпания
              <select
                name="filmCompanyId"
                value={form.filmCompanyId}
                onChange={handleChange}
              >
                <option value="">Выберите компанию</option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="two-columns">
            <label>
              Страна
              <select
                name="countryId"
                value={form.countryId}
                onChange={handleChange}
              >
                <option value="">Выберите страну</option>
                {countries.map((country) => (
                  <option key={country.id} value={country.id}>
                    {country.title}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Режиссер
              <select
                name="directorId"
                value={form.directorId}
                onChange={handleChange}
              >
                <option value="">Выберите режиссера</option>
                {directors.map((director) => (
                  <option key={director.id} value={director.id}>
                    {director.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error && <p className="error">{error}</p>}

          <div className="form-actions">
            <button className="primary-button" type="submit">
              Сохранить
            </button>

            <button
              className="secondary-button"
              type="button"
              onClick={onCancel}
            >
              Отмена
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default EditMoviePage;