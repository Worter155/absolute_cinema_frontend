import { useState } from "react";
import AdminLayout from "./layouts/AdminLayout";
import MoviesPage from "./pages/MoviesPage";
import CreateMoviePage from "./pages/CreateMoviePage";
import "./index.css";

function App() {
  const [page, setPage] = useState("movies");

  return (
    <AdminLayout page={page} setPage={setPage}>
      {page === "movies" && (
        <MoviesPage
          onCreate={() => setPage("createMovie")}
          onEdit={() => alert("Редактирование фильма сделаем следующим шагом")}
        />
      )}

      {page === "createMovie" && (
        <CreateMoviePage
          onCancel={() => setPage("movies")}
          onCreated={() => setPage("movies")}
        />
      )}

      {page === "sessions" && (
        <div className="page">
          <h1>Создание сеанса</h1>
          <p>Эту страницу сделаем после фильмов.</p>
        </div>
      )}

      {page === "halls" && (
        <div className="page">
          <h1>Управление залами</h1>
          <p>Эту страницу сделаем после сеансов.</p>
        </div>
      )}

      {page === "dictionary" && (
        <div className="page">
          <h1>Справочник</h1>
          <p>Эту страницу сделаем после фильмов.</p>
        </div>
      )}
    </AdminLayout>
  );
}

export default App;