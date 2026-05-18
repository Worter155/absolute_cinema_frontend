import { useEffect, useMemo, useState } from "react";
import {
  getHalls,
  getHallById,
  createHall,
  updateHall,
  deleteHall,
  getHallTypes,
  getSeatTypes,
  createSeat,
  updateSeat,
} from "../api/referenceApi";

function HallsPage() {
  const [halls, setHalls] = useState([]);
  const [hallTypes, setHallTypes] = useState([]);
  const [seatTypes, setSeatTypes] = useState([]);

  const [selectedHallId, setSelectedHallId] = useState(null);
  const [selectedSeatTypeId, setSelectedSeatTypeId] = useState("");

  const [form, setForm] = useState({
    title: "",
    hallTypeId: "",
    rows: 6,
    columns: 8,
  });

  const [seatMap, setSeatMap] = useState({});
  const [error, setError] = useState("");

  const getHallTypeIdByTitle = (title) => {
    const found = hallTypes.find((type) => type.title === title);
    return found ? found.id : "";
  };

  const getSeatTypeIdByTitle = (title) => {
    const found = seatTypes.find((type) => type.title === title);
    return found ? found.id : "";
  };

  const getSeatTypeById = (id) => {
    return seatTypes.find((type) => type.id === id);
  };

  const getDefaultSeatTypeId = () => {
    const standardType =
      seatTypes.find((type) =>
        String(type.title || "").toLowerCase().includes("обыч")
      ) || seatTypes[0];

    return standardType?.id || "";
  };

  const getSeatTypeClass = (typeTitle) => {
    const title = String(typeTitle || "").toLowerCase();

    if (title.includes("vip") || title.includes("вип")) {
      return "vip";
    }

    if (title.includes("комфорт") || title.includes("comfort")) {
      return "comfort";
    }

    return "standard";
  };

  const getSeatClassByTypeId = (seatTypeId) => {
    const seatType = getSeatTypeById(seatTypeId);
    return getSeatTypeClass(seatType?.title);
  };

  const buildEmptySeatMap = (rows, columns, seatTypeId) => {
    const nextMap = {};

    for (let row = 1; row <= rows; row++) {
      for (let column = 1; column <= columns; column++) {
        nextMap[`${row}-${column}`] = seatTypeId || "";
      }
    }

    return nextMap;
  };

  const buildSeatMapFromHall = (hall) => {
    const defaultTypeId = getDefaultSeatTypeId();

    const nextMap = buildEmptySeatMap(
      Number(hall.rows) || 0,
      Number(hall.columns) || 0,
      defaultTypeId
    );

    if (hall.seats && Array.isArray(hall.seats)) {
      hall.seats.forEach((seat) => {
        const key = `${seat.seatRow}-${seat.seatColumn}`;

        nextMap[key] =
          getSeatTypeIdByTitle(seat.seatTypeTitle) || defaultTypeId;
      });
    }

    return nextMap;
  };

  const loadData = async (hallIdToSelect = null) => {
    try {
      const [hallsResponse, hallTypesResponse, seatTypesResponse] =
        await Promise.all([getHalls(), getHallTypes(), getSeatTypes()]);

      const loadedHalls = hallsResponse.data || [];
      const loadedHallTypes = hallTypesResponse.data || [];
      const loadedSeatTypes = seatTypesResponse.data || [];

      setHalls(loadedHalls);
      setHallTypes(loadedHallTypes);
      setSeatTypes(loadedSeatTypes);

      const firstSeatType =
        loadedSeatTypes.find((type) =>
          String(type.title || "").toLowerCase().includes("обыч")
        ) || loadedSeatTypes[0];

      const firstSeatTypeId = firstSeatType?.id || "";

      if (!selectedSeatTypeId && firstSeatTypeId) {
        setSelectedSeatTypeId(firstSeatTypeId);
      }

      if (loadedHalls.length > 0) {
        const hallToSelect =
          loadedHalls.find((hall) => hall.id === hallIdToSelect) ||
          loadedHalls[0];

        setSelectedHallId(hallToSelect.id);

        setForm({
          title: hallToSelect.title || "",
          hallTypeId:
            hallToSelect.hallTypeId ||
            loadedHallTypes.find(
              (type) => type.title === hallToSelect.hallTypeTitle
            )?.id ||
            "",
          rows: hallToSelect.rows || 1,
          columns: hallToSelect.columns || 1,
        });

        const nextMap = {};

        for (let row = 1; row <= (Number(hallToSelect.rows) || 0); row++) {
          for (
            let column = 1;
            column <= (Number(hallToSelect.columns) || 0);
            column++
          ) {
            nextMap[`${row}-${column}`] = firstSeatTypeId;
          }
        }

        if (hallToSelect.seats && Array.isArray(hallToSelect.seats)) {
          hallToSelect.seats.forEach((seat) => {
            const key = `${seat.seatRow}-${seat.seatColumn}`;

            const typeId =
              loadedSeatTypes.find(
                (type) => type.title === seat.seatTypeTitle
              )?.id || firstSeatTypeId;

            nextMap[key] = typeId;
          });
        }

        setSeatMap(nextMap);
      } else {
        setSelectedHallId(null);

        setForm({
          title: "",
          hallTypeId: loadedHallTypes[0]?.id || "",
          rows: 6,
          columns: 8,
        });

        setSeatMap(buildEmptySeatMap(6, 8, firstSeatTypeId));
      }

      setError("");
    } catch (err) {
      console.error(err);
      setError("Не удалось загрузить данные залов");
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const rows = Number(form.rows);
    const columns = Number(form.columns);

    if (!rows || !columns || rows <= 0 || columns <= 0) {
      return;
    }

    if (rows > 20 || columns > 26) {
      setError("Для удобства максимум 20 рядов и 26 мест в ряду");
      return;
    }

    setSeatMap((prevMap) => {
      const nextMap = {};
      const defaultSeatTypeId = selectedSeatTypeId || getDefaultSeatTypeId();

      for (let row = 1; row <= rows; row++) {
        for (let column = 1; column <= columns; column++) {
          const key = `${row}-${column}`;
          nextMap[key] = prevMap[key] || defaultSeatTypeId;
        }
      }

      return nextMap;
    });

    setError("");
  }, [form.rows, form.columns]);

  const handleSelectHall = (hall) => {
    setSelectedHallId(hall.id);

    setForm({
      title: hall.title || "",
      hallTypeId: hall.hallTypeId || getHallTypeIdByTitle(hall.hallTypeTitle),
      rows: hall.rows || 1,
      columns: hall.columns || 1,
    });

    setSeatMap(buildSeatMapFromHall(hall));
    setError("");
  };

  const handleNewHall = () => {
    const defaultSeatTypeId = getDefaultSeatTypeId();

    setSelectedHallId(null);

    setForm({
      title: "",
      hallTypeId: hallTypes[0]?.id || "",
      rows: 6,
      columns: 8,
    });

    setSeatMap(buildEmptySeatMap(6, 8, defaultSeatTypeId));
    setSelectedSeatTypeId(defaultSeatTypeId);
    setError("");
  };

  const handleSeatClick = (row, column) => {
    const key = `${row}-${column}`;

    if (!selectedSeatTypeId) {
      setError("Выберите тип места");
      return;
    }

    setSeatMap((prevMap) => ({
      ...prevMap,
      [key]: selectedSeatTypeId,
    }));

    setError("");
  };

  const validateForm = () => {
    if (!form.title.trim()) return "Введите название зала";
    if (!form.hallTypeId) return "Выберите тип зала";

    const rows = Number(form.rows);
    const columns = Number(form.columns);

    if (!rows || rows <= 0) return "Количество рядов должно быть больше 0";
    if (!columns || columns <= 0) return "Количество мест должно быть больше 0";

    if (rows > 20 || columns > 26) {
      return "Для удобства максимум 20 рядов и 26 мест в ряду";
    }

    if (!getDefaultSeatTypeId()) {
      return "Не найден тип места";
    }

    return "";
  };

  const createSeatsForHall = async (hallId, seatMapSnapshot) => {
    const rows = Number(form.rows);
    const columns = Number(form.columns);
    const defaultSeatTypeId = getDefaultSeatTypeId();

    const requests = [];

    for (let row = 1; row <= rows; row++) {
      for (let column = 1; column <= columns; column++) {
        const key = `${row}-${column}`;
        const seatTypeId = seatMapSnapshot[key] || defaultSeatTypeId;

        requests.push(
          createSeat({
            hallId,
            seatTypeId,
            seatRow: row,
            seatColumn: column,
          })
        );
      }
    }

    await Promise.all(requests);
  };

  const updateSeatsForHall = async (hall, seatMapSnapshot) => {
    if (!hall || !hall.seats || !Array.isArray(hall.seats)) {
      return;
    }

    const defaultSeatTypeId = getDefaultSeatTypeId();

    const requests = hall.seats.map((seat) => {
      const key = `${seat.seatRow}-${seat.seatColumn}`;
      const seatTypeId = seatMapSnapshot[key] || defaultSeatTypeId;

      return updateSeat(seat.id, {
        hallId: hall.id,
        seatTypeId,
        seatRow: seat.seatRow,
        seatColumn: seat.seatColumn,
      });
    });

    await Promise.all(requests);
  };

  const handleSave = async () => {
    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    const seatMapSnapshot = { ...seatMap };

    const requestData = {
      title: form.title.trim(),
      hallTypeId: form.hallTypeId,
      rows: Number(form.rows),
      columns: Number(form.columns),
    };

    try {
      setError("");

      if (selectedHallId) {
        await updateHall(selectedHallId, requestData);

        const fullHallResponse = await getHallById(selectedHallId);
        await updateSeatsForHall(fullHallResponse.data, seatMapSnapshot);

        await loadData(selectedHallId);
      } else {
        const createdHallResponse = await createHall(requestData);
        const createdHallId = createdHallResponse.data.id;

        await createSeatsForHall(createdHallId, seatMapSnapshot);

        await loadData(createdHallId);
      }
    } catch (err) {
      console.error(err);

      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        JSON.stringify(err.response?.data);

      setError("Ошибка при сохранении: " + backendMessage);
    }
  };

  const handleDeleteHall = async (hallId) => {
    if (!window.confirm("Удалить зал?")) {
      return;
    }

    try {
      setError("");
      await deleteHall(hallId);
      await loadData();
    } catch (err) {
      console.error(err);

      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        JSON.stringify(err.response?.data);

      setError("Ошибка при удалении: " + backendMessage);
    }
  };

  const rowsArray = useMemo(() => {
    return Array.from(
      { length: Number(form.rows) || 0 },
      (_, index) => index + 1
    );
  }, [form.rows]);

  const columnsArray = useMemo(() => {
    return Array.from(
      { length: Number(form.columns) || 0 },
      (_, index) => index + 1
    );
  }, [form.columns]);

  return (
    <div className="page">
      <h1 className="hall-constructor-title">Управление залами</h1>

      <div className="hall-constructor-wrapper">
        <div className="hall-main-area">
          <div className="hall-screen">Экран</div>

          <div className="hall-seat-map no-column-labels">
            <div className="hall-row-labels">
              {rowsArray.map((row) => (
                <span key={row}>{row}</span>
              ))}
            </div>

            <div
              className="hall-seats-grid"
              style={{
                gridTemplateColumns: `repeat(${
                  Number(form.columns) || 1
                }, 34px)`,
              }}
            >
              {rowsArray.map((row) =>
                columnsArray.map((column) => {
                  const key = `${row}-${column}`;
                  const seatTypeId = seatMap[key];
                  const seatType = getSeatTypeById(seatTypeId);

                  return (
                    <button
                      key={key}
                      type="button"
                      className={`hall-seat ${getSeatClassByTypeId(
                        seatTypeId
                      )}`}
                      title={`Ряд ${row}, место ${column} ${
                        seatType?.title || ""
                      }`}
                      onClick={() => handleSeatClick(row, column)}
                    >
                      {column}
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="hall-size-controls">
            <label>
              Число рядов
              <input
                type="number"
                value={form.rows}
                min="1"
                max="20"
                onChange={(e) =>
                  setForm({
                    ...form,
                    rows: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Число мест
              <input
                type="number"
                value={form.columns}
                min="1"
                max="26"
                onChange={(e) =>
                  setForm({
                    ...form,
                    columns: e.target.value,
                  })
                }
              />
            </label>
          </div>

          <div className="hall-legend">
            <p>Тип места</p>

            <div className="hall-seat-types">
              {seatTypes.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  className={
                    selectedSeatTypeId === type.id
                      ? `seat-type-chip active ${getSeatTypeClass(type.title)}`
                      : `seat-type-chip ${getSeatTypeClass(type.title)}`
                  }
                  onClick={() => setSelectedSeatTypeId(type.id)}
                >
                  <span
                    className={`legend-dot ${getSeatTypeClass(type.title)}`}
                  ></span>
                  {type.title}
                </button>
              ))}
            </div>

            <span className="hall-hint">
              Выберите тип места и кликайте по креслам, чтобы изменить тип.
            </span>
          </div>
        </div>

        <aside className="hall-settings">
          <h2>Настройки зала</h2>

          <label>
            Название зала
            <input
              value={form.title}
              placeholder="Введите название"
              onChange={(e) =>
                setForm({
                  ...form,
                  title: e.target.value,
                })
              }
            />
          </label>

          <label>
            Тип зала
            <select
              value={form.hallTypeId}
              onChange={(e) =>
                setForm({
                  ...form,
                  hallTypeId: e.target.value,
                })
              }
            >
              <option value="">Выберите тип</option>
              {hallTypes.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.title}
                </option>
              ))}
            </select>
          </label>

          {error && <p className="error">{error}</p>}

          <button
            className="primary-button hall-save-button"
            onClick={handleSave}
          >
            Сохранить изменения
          </button>
        </aside>
      </div>

      <div className="hall-carousel">
        {halls.map((hall) => (
          <div
            key={hall.id}
            className={
              selectedHallId === hall.id
                ? "hall-carousel-card active"
                : "hall-carousel-card"
            }
            onClick={() => handleSelectHall(hall)}
          >
            <button
              className="hall-delete-small"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteHall(hall.id);
              }}
            >
              −
            </button>

            <div className="hall-mini-screen"></div>

            <div className="hall-mini-grid">
              {Array.from({
                length: Math.min((hall.rows || 1) * (hall.columns || 1), 24),
              }).map((_, index) => (
                <span key={index}></span>
              ))}
            </div>

            <p>{hall.title}</p>
          </div>
        ))}

        <button className="hall-carousel-add" onClick={handleNewHall}>
          +
        </button>
      </div>
    </div>
  );
}

export default HallsPage;