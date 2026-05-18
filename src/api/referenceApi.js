import api from "./axios";

export const getGenres = () => api.get("/genres");
export const createGenre = (data) => api.post("/genres", data);
export const updateGenre = (id, data) => api.put("/genres/" + id, data);
export const deleteGenre = (id) => api.delete("/genres/" + id);

export const getCountries = () => api.get("/countries");
export const createCountry = (data) => api.post("/countries", data);
export const updateCountry = (id, data) => api.put("/countries/" + id, data);
export const deleteCountry = (id) => api.delete("/countries/" + id);

export const getDirectors = () => api.get("/directors");
export const createDirector = (data) => api.post("/directors", data);
export const updateDirector = (id, data) => api.put("/directors/" + id, data);
export const deleteDirector = (id) => api.delete("/directors/" + id);

export const getFilmCompanies = () => api.get("/filmCompanies");
export const createFilmCompany = (data) => api.post("/filmCompanies", data);
export const updateFilmCompany = (id, data) =>
  api.put("/filmCompanies/" + id, data);
export const deleteFilmCompany = (id) =>
  api.delete("/filmCompanies/" + id);

export const getHallTypes = () => api.get("/hallTypes");
export const getHallTypeById = (id) => api.get("/hallTypes/" + id);
export const createHallType = (data) => api.post("/hallTypes", data);
export const updateHallType = (id, data) =>
  api.put("/hallTypes/" + id, data);
export const deleteHallType = (id) =>
  api.delete("/hallTypes/" + id);

export const getSeatTypes = () => api.get("/seatTypes");
export const createSeatType = (data) => api.post("/seatTypes", data);
export const updateSeatType = (id, data) =>
  api.put("/seatTypes/" + id, data);
export const deleteSeatType = (id) =>
  api.delete("/seatTypes/" + id);

export const getHalls = () => api.get("/halls");
export const createHall = (data) => api.post("/halls", data);
export const updateHall = (id, data) => api.put("/halls/" + id, data);
export const deleteHall = (id) => api.delete("/halls/" + id);

export const updateSeat = (id, data) => api.put("/seats/" + id, data);
export const createSeat = (data) => api.post("/seats", data);

export const getHallById = (id) => api.get("/halls/" + id);

export const getSessionsByDate = (date) =>
  api.get("/sessions", {
    params: { date },
  });

export const createSession = (data) => api.post("/sessions", data);

export const updateSession = (id, data) => api.put("/sessions/" + id, data);

export const deleteSession = (id) => api.delete("/sessions/" + id);

export const getSessions = () => api.get("/sessions");

export const getOccupiedSeats = (sessionId) =>
  api.get("/sessions/occupied-seats/" + sessionId);

export const createBooking = (data) => api.post("/reservations", data);

export const getMyReservations = () => api.get("/reservations/me");

export const updateCurrentUser = (data) => api.put("/users/me", data);

export const deleteReservation = (id) => api.delete("/reservations/me/" + id);