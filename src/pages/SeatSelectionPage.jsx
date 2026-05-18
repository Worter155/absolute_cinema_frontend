import { useEffect, useMemo, useState } from "react";
import {
  createBooking,
  getOccupiedSeats,
  getHallTypes,
  getSeatTypes,
} from "../api/referenceApi";

function SeatSelectionPage({ session, onBack, onBookingSuccess }) {
  const [selectedSeatsIds, setSelectedSeatsIds] = useState([]);
  const [occupiedSeatsIds, setOccupiedSeatsIds] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [modalMessage, setModalMessage] = useState("");

  const [hallTypeMultiplier, setHallTypeMultiplier] = useState(1);
  const [seatTypes, setSeatTypes] = useState([]);
  const loadPriceData = async () => {
  try {
    const [hallTypesResponse, seatTypesResponse] = await Promise.all([
      getHallTypes(),
      getSeatTypes(),
    ]);

    const hallTypes = hallTypesResponse.data || [];
    const loadedSeatTypes = seatTypesResponse.data || [];

    setSeatTypes(loadedSeatTypes);

    const currentHallTypeTitle =
      hall?.hallTypeTitle ||
      hall?.hallType?.title ||
      session?.hallTypeTitle;

    const foundHallType = hallTypes.find(
      (type) => normalize(type.title) === normalize(currentHallTypeTitle)
    );

    console.log("CURRENT HALL TYPE TITLE:", currentHallTypeTitle);
    console.log("FOUND HALL TYPE:", foundHallType);

    setHallTypeMultiplier(Number(foundHallType?.priceMultiplier || 1));
  } catch (err) {
    console.error(err);
    setError("Не удалось загрузить коэффициенты цен");
  }
};

  const movie = session.movie;
  const hall = session.hall;
  const seats = hall?.seats || [];

  const rows = hall?.rows || 0;
  const columns = hall?.columns || 0;

  const selectedSeats = seats.filter((seat) =>
    selectedSeatsIds.includes(seat.id)
  );

  const seatsMap = useMemo(() => {
    const map = new Map();

    seats.forEach((seat) => {
      map.set(`${seat.seatRow}-${seat.seatColumn}`, seat);
    });

    return map;
  }, [seats]);

  const loadOccupiedSeats = async () => {
    try {
      const response = await getOccupiedSeats(session.id);

      const data = response.data || [];

      const ids = data.map((item) => {
        if (typeof item === "string") {
          return item;
        }

        return item.id || item.seatId || item.seatsId;
      });

      setOccupiedSeatsIds(ids.filter(Boolean));
    } catch (err) {
      console.error(err);
      setError("Не удалось загрузить занятые места");
    }
  };

  useEffect(() => {
  loadOccupiedSeats();
  loadPriceData();
}, [session.id]);

  const formatDateTime = (dateTime) => {
    if (!dateTime) {
      return "";
    }

    const date = new Date(dateTime);

    return date.toLocaleString("ru-RU", {
      day: "2-digit",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const normalize = (value) => {
  return String(value || "").trim().toLowerCase();
};

const getSeatTypeMultiplier = (seat) => {
  const seatTypeId =
    seat?.seatTypeId ||
    seat?.seatType?.id;

  if (seatTypeId) {
    const seatTypeById = seatTypes.find((type) => type.id === seatTypeId);
    return Number(seatTypeById?.priceMultiplier || 1);
  }

  const seatTypeByTitle = seatTypes.find(
    (type) => normalize(type.title) === normalize(seat?.seatTypeTitle)
  );

  return Number(seatTypeByTitle?.priceMultiplier || 1);
};

const getSeatPrice = (seat) => {
  const basePrice = Number(session.basePrice || 0);
  const seatTypeMultiplier = getSeatTypeMultiplier(seat);

  const result = Math.round(
    basePrice * hallTypeMultiplier * seatTypeMultiplier
  );

  console.log("PRICE CALCULATION:", {
    seatRow: seat.seatRow,
    seatColumn: seat.seatColumn,
    seatTypeTitle: seat.seatTypeTitle,
    basePrice,
    hallTypeMultiplier,
    seatTypeMultiplier,
    result,
  });

  return result;
};

  const totalPrice = selectedSeats.reduce((sum, seat) => {
    return sum + getSeatPrice(seat);
  }, 0);

  const isSeatOccupied = (seat) => {
    return occupiedSeatsIds.includes(seat.id);
  };

  const toggleSeat = (seat) => {
    if (isSeatOccupied(seat)) {
      return;
    }

    setSuccess("");
    setError("");

    if (selectedSeatsIds.includes(seat.id)) {
      setSelectedSeatsIds(
        selectedSeatsIds.filter((seatId) => seatId !== seat.id)
      );
      return;
    }

    setSelectedSeatsIds([...selectedSeatsIds, seat.id]);
  };

  const getSeatClassName = (seat) => {
    const type = String(seat?.seatTypeTitle || "").toLowerCase();

    let className = "client-seat";

    if (isSeatOccupied(seat)) {
      className += " occupied";
      return className;
    }

    if (type.includes("vip") || type.includes("вип")) {
      className += " vip";
    } else if (type.includes("комфорт")) {
      className += " comfort";
    } else {
      className += " standard";
    }

    if (selectedSeatsIds.includes(seat?.id)) {
      className += " selected";
    }

    return className;
  };

  const handleBooking = async () => {
  if (selectedSeatsIds.length === 0) {
  setModalMessage("Выберите хотя бы одно место");
  return;
}

  try {
    setError("");
    setSuccess("");

    await createBooking({
  sessionId: session.id,
  seatsId: selectedSeatsIds,
});

setSuccess("Бронь успешно создана");
setSelectedSeatsIds([]);

await loadOccupiedSeats();

setTimeout(() => {
  if (onBookingSuccess) {
    onBookingSuccess();
  }
}, 700);
  } catch (err) {
    console.error(err);

    const backendMessage =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.response?.data?.detail;

    if (backendMessage) {
      setError("Ошибка бронирования: " + backendMessage);
      return;
    }

    setError("Не удалось забронировать места");
  }
};

  return (
    <div className="seat-selection-page">
      <button className="seat-back-button" onClick={onBack}>
        Назад к афише
      </button>

      <div className="seat-selection-layout">
        <div className="seat-selection-card">
          <div className="seat-selection-header">
            <div>
              <h1>{movie?.title}</h1>
              <p>
                {hall?.title} · {formatDateTime(session.dateTime)}
              </p>
            </div>
          </div>

          <div className="cinema-screen">Экран</div>

          <div className="client-seats-wrapper">
            {Array.from({ length: rows }).map((_, rowIndex) => {
              const rowNumber = rowIndex + 1;

              return (
                <div className="client-seat-row" key={rowNumber}>
                  <div className="client-seat-row-number">{rowNumber}</div>

                  <div
                    className="client-seat-row-places"
                    style={{
                      gridTemplateColumns: `repeat(${columns}, 42px)`,
                    }}
                  >
                    {Array.from({ length: columns }).map((_, columnIndex) => {
                      const columnNumber = columnIndex + 1;
                      const seat = seatsMap.get(`${rowNumber}-${columnNumber}`);

                      if (!seat) {
                        return (
                          <div
                            key={`${rowNumber}-${columnNumber}`}
                            className="client-seat empty"
                          />
                        );
                      }

                      return (
                        <button
                          key={seat.id}
                          className={getSeatClassName(seat)}
                          onClick={() => toggleSeat(seat)}
                          disabled={isSeatOccupied(seat)}
                          title={`Ряд ${seat.seatRow}, место ${seat.seatColumn}`}
                        >
                          {seat.seatColumn}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="seat-legend">
            <div>
              <span className="legend-dot standard"></span>
              Стандарт
            </div>

            <div>
              <span className="legend-dot comfort"></span>
              Комфорт
            </div>

            <div>
              <span className="legend-dot vip"></span>
              VIP
            </div>

            <div>
              <span className="legend-dot selected"></span>
              Выбрано
            </div>

            <div>
              <span className="legend-dot occupied"></span>
              Занято
            </div>
          </div>
        </div>

        <aside className="order-card">
          <h2>Ваш заказ</h2>

          <div className="order-movie-info">
            <h3>{movie?.title}</h3>
            <p>{formatDateTime(session.dateTime)}</p>
            <p>{hall?.title}</p>
          </div>

          <div className="order-selected-seats">
            <h4>Вы выбрали</h4>

            {selectedSeats.length === 0 ? (
              <p className="order-empty">Места не выбраны</p>
            ) : (
              <div className="order-seats-list">
                {selectedSeats.map((seat) => (
                  <div className="order-seat-item" key={seat.id}>
                    <span>
                      Ряд {seat.seatRow}, место {seat.seatColumn}
                    </span>

                    <b>{getSeatPrice(seat)} ₽</b>
                  </div>
                ))}
              </div>
            )}
          </div>

                    <div className="order-total">
            <span>Итого</span>
            <b>{totalPrice} ₽</b>
          </div>

          {error && <p className="order-error">{error}</p>}
          {success && <p className="order-success">{success}</p>}

          <button
            className="booking-button"
            onClick={handleBooking}
          >
            Забронировать
          </button>
        </aside>
      </div>

      {modalMessage && (
        <div className="custom-modal-overlay">
          <div className="custom-modal">
            <h3>Внимание</h3>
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

export default SeatSelectionPage;