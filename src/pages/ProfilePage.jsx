import { useEffect, useState } from "react";
import {
  deleteReservation,
  getMyReservations,
  updateCurrentUser,
} from "../api/referenceApi";

function ProfilePage({ user }) {
  const [profileForm, setProfileForm] = useState({
  email: "",
  fullName: "",
  phone: "+7",
  password: "",
});

  const [reservations, setReservations] = useState([]);
  const [reservationToCancel, setReservationToCancel] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  useEffect(() => {
    const savedPhone =
  user?.data?.phoneNumber ||
  user?.data?.phone ||
  "";

setProfileForm({
  email: user?.email || user?.data?.email || "",
  fullName: user?.data?.fullName || user?.data?.name || "",
  phone: savedPhone.startsWith("+7") ? savedPhone : "+7",
  password: "",
});

    loadReservations();
  }, [user]);

  const loadReservations = async () => {
    try {
      const response = await getMyReservations();

      setReservations(response.data || []);
      setError("");
    } catch (err) {
      console.error(err);
      setError("Не удалось загрузить историю бронирования");
    }
  };

  const handleProfileChange = (event) => {
  const { name, value } = event.target;

  if (name === "phone") {
    let onlyDigits = value.replace(/\D/g, "");

    if (onlyDigits.startsWith("7")) {
      onlyDigits = onlyDigits.slice(1);
    }

    onlyDigits = onlyDigits.slice(0, 10);

    setProfileForm((prev) => ({
      ...prev,
      phone: "+7" + onlyDigits,
    }));

    return;
  }

  setProfileForm((prev) => ({
    ...prev,
    [name]: value,
  }));
};

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    try {
      setProfileSuccess("");
      setError("");

      await updateCurrentUser({
  email: profileForm.email,
  fullName: profileForm.fullName,
  phoneNumber: profileForm.phone,
  password: profileForm.password,
});
const updatedUserData = {
  ...(user?.data || {}),
  email: profileForm.email,
  fullName: profileForm.fullName,
  phoneNumber: profileForm.phone,
};

localStorage.setItem("userData", JSON.stringify(updatedUserData));
localStorage.setItem("userEmail", profileForm.email);

      setProfileSuccess("Изменения сохранены");
      setProfileForm((prev) => ({
  ...prev,
  password: "",
}));
    } catch (err) {
      console.error(err);

      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.response?.data?.detail;

      setError(backendMessage || "Не удалось сохранить изменения");
    }
  };

  const handleCancelReservation = async () => {
  const reservationId = getReservationId(reservationToCancel);

  console.log("RESERVATION TO CANCEL:", reservationToCancel);
  console.log("RESERVATION ID:", reservationId);

  if (!reservationId) {
    setError("Не найден id бронирования");
    setReservationToCancel(null);
    return;
  }

  try {
    setError("");
    setSuccess("");

    await deleteReservation(reservationId);

    console.log("DELETE SUCCESS");

    setSuccess("Бронь отменена");
    setReservationToCancel(null);

    await loadReservations();
  } catch (err) {
    console.error("DELETE RESERVATION ERROR:", err);
    console.error("ERROR RESPONSE:", err.response?.data);
    console.error("ERROR STATUS:", err.response?.status);

    const backendMessage =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.response?.data?.detail;

    setError(backendMessage || "Не удалось отменить бронь");
    setReservationToCancel(null);
  }
};

  const formatDateTime = (dateTime) => {
    if (!dateTime) {
      return "Дата не указана";
    }

    const date = new Date(dateTime);

    return date.toLocaleString("ru-RU", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getReservationId = (reservation) => {
  return (
    reservation.id ||
    reservation.reservationId ||
    reservation.reservationID ||
    reservation.bookingId ||
    reservation.bookingID
  );
};

  const getReservationMovieTitle = (reservation) => {
    return (
      reservation.movie?.title ||
      reservation.session?.movie?.title ||
      reservation.movieTitle ||
      "Фильм не указан"
    );
  };

  const getReservationHallTitle = (reservation) => {
    return (
      reservation.hall?.title ||
      reservation.session?.hall?.title ||
      reservation.hallTitle ||
      "Зал не указан"
    );
  };

  const getReservationDateTime = (reservation) => {
    return (
      reservation.dateTime ||
      reservation.session?.dateTime ||
      reservation.sessionDateTime
    );
  };

  const getReservationSeats = (reservation) => {
    const seats =
      reservation.seats ||
      reservation.reservedSeats ||
      reservation.sessionSeats ||
      [];

    if (!Array.isArray(seats) || seats.length === 0) {
      return "Места не указаны";
    }

    return seats
      .map((seat) => {
        const row = seat.seatRow || seat.row;
        const column = seat.seatColumn || seat.column;

        if (!row || !column) {
          return seat.title || seat.id || "";
        }

        return `ряд ${row}, место ${column}`;
      })
      .filter(Boolean)
      .join("; ");
  };

  const getReservationPrice = (reservation) => {
    return (
      reservation.totalPrice ||
      reservation.price ||
      reservation.total ||
      reservation.finalPrice ||
      0
    );
  };

  return (
    <div className="profile-page">
      <h1>Личный кабинет</h1>

      <div className="profile-layout">
        <section className="profile-card">
          <h2>Профиль</h2>

          <form onSubmit={handleSaveProfile} className="profile-form">
            <label>
              Email
              <input
                name="email"
                value={profileForm.email}
                onChange={handleProfileChange}
                type="email"
                placeholder="Введите email"
              />
            </label>

            <label>
              ФИО
              <input
                name="fullName"
                value={profileForm.fullName}
                onChange={handleProfileChange}
                type="text"
                placeholder="Введите ФИО"
              />
            </label>

            <label>
  Телефон
  <input
    name="phone"
    value={profileForm.phone}
    onChange={handleProfileChange}
    type="tel"
    placeholder="+79997771111"
  />
</label>

  <label>
  Пароль
  <input
    name="password"
    value={profileForm.password}
    onChange={handleProfileChange}
    type="password"
    placeholder="Введите пароль"
  />
</label>



        

            {profileSuccess && (
              <p className="profile-success">{profileSuccess}</p>
            )}

            <button type="submit">Сохранить изменения</button>
          </form>
        </section>

        <section className="reservations-card">
          <h2>История бронирования</h2>

          {error && <p className="profile-error">{error}</p>}
          {success && <p className="profile-success">{success}</p>}

          {reservations.length === 0 ? (
            <div className="reservations-empty">
              У вас пока нет бронирований
            </div>
          ) : (
            <div className="reservations-list">
              {reservations.map((reservation, index) => (
  <div
    className="reservation-item"
    key={getReservationId(reservation) || index}
  >
                  <div className="reservation-main">
                    <h3>{getReservationMovieTitle(reservation)}</h3>

                    <p>
                      <span>Дата и время:</span>
                      <b>{formatDateTime(getReservationDateTime(reservation))}</b>
                    </p>

                    <p>
                      <span>Зал:</span>
                      <b>{getReservationHallTitle(reservation)}</b>
                    </p>

                    <p>
                      <span>Места:</span>
                      <b>{getReservationSeats(reservation)}</b>
                    </p>

                    <p>
                      <span>Стоимость:</span>
                      <b>{getReservationPrice(reservation)} ₽</b>
                    </p>
                  </div>

                  <button
                    className="cancel-reservation-button"
                    onClick={() => setReservationToCancel(reservation)}
                  >
                    Отменить
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {reservationToCancel && (
        <div className="custom-modal-overlay">
          <div className="custom-modal confirm-modal">
            <h3>Отменить бронь?</h3>

            <p>
              Вы действительно хотите отменить бронирование на фильм{" "}
              <b>{getReservationMovieTitle(reservationToCancel)}</b>?
            </p>

            <div className="modal-actions">
              <button
                className="modal-secondary-button"
                onClick={() => setReservationToCancel(null)}
              >
                Нет
              </button>

              <button
                className="modal-danger-button"
                onClick={handleCancelReservation}
              >
                Да
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ProfilePage;