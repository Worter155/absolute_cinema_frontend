function AdminLayout({ page, setPage, onClientClick, children }) {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2>Admin Panel</h2>

        <button
          className={page === "sessions" ? "active" : ""}
          onClick={() => setPage("sessions")}
        >
          Афиша / Сеансы
        </button>

        <button
          className={page === "halls" ? "active" : ""}
          onClick={() => setPage("halls")}
        >
          Залы
        </button>

        <button
          className={page === "dictionary" ? "active" : ""}
          onClick={() => setPage("dictionary")}
        >
          Справочник
        </button>

        <button
          className={page === "movies" ? "active" : ""}
          onClick={() => setPage("movies")}
        >
          Фильмы
        </button> 

        <button className="admin-back-to-site-button" onClick={onClientClick}>
          Вернуться на афишу
        </button>
      </aside>

      <main className="admin-content">{children}</main>
    </div>
  );
}

export default AdminLayout;