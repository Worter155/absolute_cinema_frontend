import { useState } from "react";

function AboutDevelopersPage({ onBack }) {
  const [modalMessage, setModalMessage] = useState("");

  const openSystemInfo = async () => {
  const systemUrl = `${window.location.origin}/система.html`;

  try {
    const response = await fetch(systemUrl);

    const text = await response.text();

    const isReactApp =
      text.includes('<div id="root"></div>') ||
      text.includes("src=\"/src/main");

    if (!response.ok || isReactApp) {
      setModalMessage("Файл система.html не найден");
      return;
    }

    window.open(systemUrl, "_blank");
  } catch (err) {
    console.error(err);

    setModalMessage(
      "Не удалось открыть страницу о системе"
    );
  }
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

      {modalMessage && (
        <div className="custom-modal-overlay">
          <div className="custom-modal">
            <h3>Ошибка</h3>

            <p>{modalMessage}</p>

            <button onClick={() => setModalMessage("")}>
              Понятно
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default AboutDevelopersPage;