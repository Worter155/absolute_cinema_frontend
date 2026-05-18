import { useState } from "react";
import { register } from "../api/authApi";

function RegisterPage({ onBackToLogin, onRegistered }) {
  const [form, setForm] = useState({
    email: "",
    fullName: "",
    phone: "+7",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");
  const [modalMessage, setModalMessage] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    if (name === "phone") {
      let onlyDigits = value.replace(/\D/g, "");

      if (onlyDigits.startsWith("7")) {
        onlyDigits = onlyDigits.slice(1);
      }

      onlyDigits = onlyDigits.slice(0, 10);

      setForm((prev) => ({
        ...prev,
        phone: "+7" + onlyDigits,
      }));

      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.email.trim()) {
      setModalMessage("Введите email");
      return;
    }

    if (!form.fullName.trim()) {
      setModalMessage("Введите ФИО");
      return;
    }

    if (form.phone.length !== 12) {
      setModalMessage("Введите номер телефона полностью");
      return;
    }

    if (!form.password.trim()) {
      setModalMessage("Введите пароль");
      return;
    }

    if (form.password.length < 6) {
      setModalMessage("Пароль должен содержать минимум 6 символов");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setModalMessage("Пароли не совпадают");
      return;
    }

    try {
      setError("");

      await register({
        email: form.email,
        fullName: form.fullName,
        phoneNumber: form.phone,
        password: form.password,
      });

      if (onRegistered) {
        onRegistered();
      }
    } catch (err) {
      console.error(err);

      const backendMessage =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.response?.data?.detail;

      if (backendMessage) {
        setError(backendMessage);
        return;
      }

      if (err.response?.data && typeof err.response.data === "object") {
        const firstError = Object.values(err.response.data)[0];

        if (firstError) {
          setError(String(firstError));
          return;
        }
      }

      setError("Не удалось зарегистрироваться");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card register-card">
       
        <h1>Регистрация</h1>
        <p className="auth-subtitle">
          Создайте аккаунт, чтобы бронировать билеты
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label>
            Email
            <input
              name="email"
              value={form.email}
              onChange={handleChange}
              type="email"
              placeholder="example@mail.com"
            />
          </label>

          <label>
            ФИО
            <input
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
              type="text"
              placeholder="Иванов Иван Иванович"
            />
          </label>

          <label>
            Телефон
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              type="tel"
              placeholder="+79991234567"
            />
            <small className="phone-hint">
              Введите 10 цифр после +7
            </small>
          </label>

          <label>
            Пароль
            <input
              name="password"
              value={form.password}
              onChange={handleChange}
              type="password"
              placeholder="Введите пароль"
            />
          </label>

          <label>
            Повторите пароль
            <input
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              type="password"
              placeholder="Повторите пароль"
            />
          </label>

          {error && <p className="auth-error">{error}</p>}

          <button className="auth-submit-button" type="submit">
            Зарегистрироваться
          </button>
          <div className="auth-bottom-link">
  <span>Уже есть аккаунт?</span>

  <button
    type="button"
    className="auth-secondary-button"
    onClick={onBackToLogin}
  >
    Войти
  </button>
</div>
        </form>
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

export default RegisterPage;