function AboutDevelopersPage({ onBack }) {
  const openSystemInfo = () => {
    window.open(`${window.location.origin}/система.html`, "_blank");
  };

  return (
    <div className="developers-page">
      <div className="developers-card">
        <button
          className="developers-back-button"
          onClick={onBack}
          type="button"
        >
          ← Назад
        </button>

        <div className="developers-content">
          <h1>Сведения о разработчиках</h1>

          <p>
            Самарский университет. Институт информатики и кибернетики.
          </p>

          <p>
            Курсовой проект по дисциплине “Программная инженерия”
            <br />
            по теме “Автоматизированная система бронирования билетов в кинотеатре”
          </p>

          <p>
            Разработчики (обучающиеся группы 6302-020302D):
          </p>

          <div className="developers-names">
            <p>Дикалов В.О.</p>
            <p>Дмитриенко А.А.</p>
            <p>Москалев А.А.</p>
            <p>Кувин К.Ю.</p>
          </div>

          <p className="developers-year">2026 г.</p>

          <button
            className="developers-system-button"
            onClick={openSystemInfo}
            type="button"
          >
            О системе
          </button>
        </div>
      </div>
    </div>
  );
}

export default AboutDevelopersPage;