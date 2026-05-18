function ClientLayout({
  user,
  isAdmin,
  onLoginClick,
  onProfileClick,
  onAdminClick,
  onHomeClick,
  onLogout,
  onAboutClick,
  children,
}) {
  return (
    <div className="client-layout">
      <header className="client-header">
        <button className="client-logo" onClick={onHomeClick}>
          Ticket Booking
        </button>

        <div className="client-header-actions">
          {isAdmin && (
            <button className="admin-panel-top-button" onClick={onAdminClick}>
              admin panel
            </button>
          )}

          {user ? (
            <>
              <button className="client-header-link" onClick={onProfileClick}>
                Личный кабинет
              </button>

              <button className="client-header-link" onClick={onLogout}>
                Выйти
              </button>
            </>
          ) : (
            <button className="client-header-link" onClick={onLoginClick}>
              Вход
            </button>
          )}

          <button
            className="client-help-button"
            onClick={onAboutClick}
            title="Сведения о разработчиках"
            type="button"
          >
            ?
          </button>
        </div>
      </header>

      <main className="client-content">{children}</main>
    </div>
  );
}

export default ClientLayout;