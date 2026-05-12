import api from "./axios";

export const getMovies = () => api.get("/movies");

export const getMovieById = (id) => api.get("/movies/" + id);

export const createMovie = (data) => api.post("/movies", data);

export const updateMovie = (id, data) => api.put("/movies/" + id, data);

export const deleteMovie = (id) => api.delete("/movies/" + id);

export const uploadMoviePoster = (movieId, file) => {
  const formData = new FormData();
  formData.append("file", file);

  return api.post("/movies/" + movieId + "/poster", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
};