import api from "./axios";

export const getGenres = () => api.get("/genres");

export const getCountries = () => api.get("/countries");

export const getDirectors = () => api.get("/directors");

export const getFilmCompanies = () => api.get("/filmCompanies");

export const getHallTypes = () => api.get("/hallTypes");

export const getHalls = () => api.get("/halls");