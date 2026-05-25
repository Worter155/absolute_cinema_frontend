import { useEffect, useState } from "react";
import { getBackendErrorMessage } from "../utils/errorUtils";
import {
  getGenres,
  createGenre,
  updateGenre,
  deleteGenre,
  getCountries,
  createCountry,
  updateCountry,
  deleteCountry,
  getDirectors,
  createDirector,
  updateDirector,
  deleteDirector,
  getFilmCompanies,
  createFilmCompany,
  updateFilmCompany,
  deleteFilmCompany,
  getHallTypes,
  createHallType,
  updateHallType,
  deleteHallType,
  getSeatTypes,
  createSeatType,
  updateSeatType,
  deleteSeatType,
} from "../api/referenceApi";

const dictionaries = {
  genres: {
    title: "Жанры",
    columns: [
      {
        key: "title",
        label: "Название",
        type: "text",
        placeholder: "Введите жанр",
      },
    ],
    load: getGenres,
    create: createGenre,
    update: updateGenre,
    remove: deleteGenre,
  },
  countries: {
    title: "Страны",
    columns: [
      {
        key: "title",
        label: "Название",
        type: "text",
        placeholder: "Введите страну",
      },
    ],
    load: getCountries,
    create: createCountry,
    update: updateCountry,
    remove: deleteCountry,
  },
  directors: {
    title: "Режиссеры",
    columns: [
      {
        key: "name",
        label: "Имя",
        type: "text",
        placeholder: "Введите режиссера",
      },
    ],
    load: getDirectors,
    create: createDirector,
    update: updateDirector,
    remove: deleteDirector,
  },
 companies: {
  title: "Кинокомпании",
  columns: [
    {
      key: "title",
      label: "Название",
      type: "text",
      placeholder: "Введите кинокомпанию",
    },
  ],
  load: getFilmCompanies,
  create: createFilmCompany,
  update: updateFilmCompany,
  remove: deleteFilmCompany,
},
  hallTypes: {
    title: "Типы залов",
    columns: [
      {
        key: "title",
        label: "Название",
        type: "text",
        placeholder: "Введите тип зала",
      },
      {
        key: "priceMultiplier",
        label: "Множитель цены",
        type: "number",
        placeholder: "1",
      },
    ],
    load: getHallTypes,
    create: createHallType,
    update: updateHallType,
    remove: deleteHallType,
  },
  seatTypes: {
  title: "Тип места",
  columns: [
    {
      key: "title",
      label: "Название",
      type: "text",
      placeholder: "Введите тип места",
    },
    {
      key: "priceMultiplier",
      label: "Множитель цены",
      type: "number",
      placeholder: "1",
    },
  ],
  load: getSeatTypes,
  create: createSeatType,
  update: updateSeatType,
  remove: deleteSeatType,
},
};

function DictionaryPage() {
  const [activeType, setActiveType] = useState("genres");
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [draft, setDraft] = useState({});
  const [isAdding, setIsAdding] = useState(false);
  const [error, setError] = useState("");

  const current = dictionaries[activeType];

  const getEmptyDraft = () => {
    const result = {};

    current.columns.forEach((column) => {
      result[column.key] = "";
    });

    return result;
  };

  const loadItems = () => {
    current
      .load()
      .then((res) => {
        setItems(res.data);
        setError("");
      })
      .catch((err) => {
  console.error(err);
  setItems([]);
  setError(getBackendErrorMessage(err));
});
  };

  useEffect(() => {
    setSearch("");
    setEditingId(null);
    setIsAdding(false);
    setDraft({});
    loadItems();
  }, [activeType]);

  const handleAddClick = () => {
    setIsAdding(true);
    setEditingId(null);
    setDraft(getEmptyDraft());
    setError("");
  };

  const handleEditClick = (item) => {
    const nextDraft = {};

    current.columns.forEach((column) => {
      nextDraft[column.key] = item[column.key] ?? "";
    });

    setEditingId(item.id);
    setIsAdding(false);
    setDraft(nextDraft);
    setError("");
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingId(null);
    setDraft({});
    setError("");
  };

  const handleDraftChange = (key, value) => {
    setDraft({
      ...draft,
      [key]: value,
    });
  };

  const validateDraft = () => {
    for (const column of current.columns) {
      const value = draft[column.key];

      if (value === undefined || value === null || String(value).trim() === "") {
        return "Заполните поле: " + column.label;
      }
    }

    if (activeType === "hallTypes") {
      const multiplier = Number(draft.priceMultiplier);

      if (Number.isNaN(multiplier)) {
        return "Множитель цены должен быть числом";
      }

      if (multiplier < 1) {
        return "Множитель цены должен быть не меньше 1";
      }
    }

  if (activeType === "seatTypes") {
  const multiplier = Number(draft.priceMultiplier);

  if (Number.isNaN(multiplier)) {
    return "Множитель цены должен быть числом";
  }

  if (multiplier < 1) {
    return "Множитель цены должен быть не меньше 1";
  }
}
    return "";
  };

  const buildRequestData = () => {
    const data = {};

    current.columns.forEach((column) => {
      if (column.type === "number") {
        data[column.key] = Number(draft[column.key]);
      } else {
        data[column.key] = String(draft[column.key]).trim();
      }
    });

    return data;
  };

  const handleSave = async () => {
    const validationError = validateDraft();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setError("");

      const data = buildRequestData();

      if (editingId) {
        await current.update(editingId, data);
      } else {
        await current.create(data);
      }

      setIsAdding(false);
      setEditingId(null);
      setDraft({});
      loadItems();
    } catch (err) {
  console.error(err);

  setError(getBackendErrorMessage(err));
}
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Удалить запись?")) {
      return;
    }

    try {
      setError("");
      await current.remove(id);
      loadItems();
    } catch (err) {
  console.error(err);

  const status = err.response?.status;

  if (status === 403) {
    if (
      activeType === "genres" ||
      activeType === "countries" ||
      activeType === "directors" ||
      activeType === "companies"
    ) {
      setError(
        "Нельзя удалить запись, так как она уже используется в фильмах"
      );

      return;
    }

    if (activeType === "hallTypes") {
      setError(
        "Нельзя удалить тип зала, так как он уже используется в существующих залах"
      );

      return;
    }

    if (activeType === "seatTypes") {
      setError(
        "Нельзя удалить тип места, так как он уже используется в залах"
      );

      return;
    }
  }

  setError(getBackendErrorMessage(err));
}
  };

  const filteredItems = items.filter((item) => {
    const text = current.columns
      .map((column) => item[column.key])
      .join(" ")
      .toLowerCase();

    return text.includes(search.toLowerCase());
  });

  const tableClass =
    current.columns.length === 1
      ? "dictionary-table-row one-column"
      : "dictionary-table-row two-column";

  const headerClass =
    current.columns.length === 1
      ? "dictionary-table-header one-column"
      : "dictionary-table-header two-column";

  return (
    <div className="page">
      <h1 className="dictionary-title">Справочник</h1>

      <div className="dictionary-wrapper">
        <div className="dictionary-top-line">
          <div className="dictionary-tabs">
            {Object.entries(dictionaries).map(([key, dict]) => (
              <button
                key={key}
                className={activeType === key ? "active" : ""}
                onClick={() => setActiveType(key)}
              >
                {dict.title}
              </button>
            ))}
          </div>

          <input
            className="dictionary-search"
            placeholder="Поиск"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button className="primary-button dictionary-add-button" onClick={handleAddClick}>
          Добавить
        </button>

        {error && <p className="error">{error}</p>}

        <div className="dictionary-table">
          <div className={headerClass}>
            {current.columns.map((column) => (
              <span key={column.key}>{column.label}</span>
            ))}

            <span>Действия</span>
          </div>

          {isAdding && (
            <div className={tableClass}>
              {current.columns.map((column) => (
                <input
                  key={column.key}
                  type={column.type}
                  placeholder={column.placeholder}
                  value={draft[column.key] || ""}
                  onChange={(e) =>
                    handleDraftChange(column.key, e.target.value)
                  }
                />
              ))}

              <div className="dictionary-actions">
                <button className="edit-button" onClick={handleSave}>
                  Сохранить
                </button>

                <button className="delete-button" onClick={handleCancel}>
                  Отмена
                </button>
              </div>
            </div>
          )}

          {filteredItems.map((item) => {
            const isEditing = editingId === item.id;

            return (
              <div className={tableClass} key={item.id}>
                {current.columns.map((column) =>
                  isEditing ? (
                    <input
                      key={column.key}
                      type={column.type}
                      value={draft[column.key] || ""}
                      onChange={(e) =>
                        handleDraftChange(column.key, e.target.value)
                      }
                    />
                  ) : (
                    <span key={column.key}>{item[column.key]}</span>
                  )
                )}

                <div className="dictionary-actions">
                  {isEditing ? (
                    <>
                      <button className="edit-button" onClick={handleSave}>
                        Сохранить
                      </button>

                      <button className="delete-button" onClick={handleCancel}>
                        Отмена
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="edit-button"
                        onClick={() => handleEditClick(item)}
                      >
                        Редактировать
                      </button>

                      <button
                        className="delete-button"
                        onClick={() => handleDelete(item.id)}
                      >
                        Удалить
                      </button>
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {filteredItems.length === 0 && !isAdding && (
            <p className="empty-text dictionary-empty">Записей пока нет</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default DictionaryPage;