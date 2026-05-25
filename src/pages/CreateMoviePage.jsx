import { useEffect, useState } from "react";
import { createMovie, uploadMoviePoster } from "../api/movieApi";
import { getBackendErrorMessage } from "../utils/errorUtils";
import {
  getGenres,
  getCountries,
  getDirectors,
  getFilmCompanies,
} from "../api/referenceApi";

function CreateMoviePage({ onCreated, onCancel }) {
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

  useEffect(() => {
  const loadReferences = async () => {
    try {
      const [
        genresResponse,
        countriesResponse,
        directorsResponse,
        companiesResponse,
      ] = await Promise.all([
        getGenres(),
        getCountries(),
        getDirectors(),
        getFilmCompanies(),
      ]);

      setGenres(genresResponse.data);
      setCountries(countriesResponse.data);
      setDirectors(directorsResponse.data);
      setCompanies(companiesResponse.data);

      setError("");
    } catch (err) {
      console.error(err);
      setError(getBackendErrorMessage(err));
    }
  };

  loadReferences();
}, []);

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
    if (!form.ageLimit) return "Введите возрастное ограничение";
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

    try {
      setError("");

      const movieResponse = await createMovie({
        title: form.title,
        duration: Number(form.duration),
        ageLimit: Number(form.ageLimit),
        countryId: form.countryId,
        genreId: form.genreId,
        directorId: form.directorId,
        filmCompanyId: form.filmCompanyId,
      });

      const createdMovie = movieResponse.data;

      if (posterFile) {
        await uploadMoviePoster(createdMovie.id, posterFile);
      }

    

      if (onCreated) {
        onCreated();
      }
    } catch (err) {
  console.error(err);

  setError(getBackendErrorMessage(err));
}
  };

  return (
    <div className="page">
      <h1>Создание фильма</h1>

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
              Создать фильм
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

export default CreateMoviePage;