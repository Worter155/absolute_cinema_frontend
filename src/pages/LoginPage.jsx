import { useState } from "react";
import { login, getCurrentUser } from "../api/authApi";
import { getBackendErrorMessage } from "../utils/errorUtils";

function LoginPage({ onLoginSuccess, onBack, onRegisterClick }) {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const getTokenFromResponse = (data) => {
    return (
      data.token ||
      data.accessToken ||
      data.jwt ||
      data.bearerToken ||
      data.access_token ||
      data
    );
  };

  const getRoleFromUser = (userData) => {
    const role =
      userData.role ||
      userData.userRole ||
      userData.authority ||
      userData.roles?.[0] ||
      userData.authorities?.[0] ||
      userData.user?.role ||
      userData.user?.userRole ||
      "USER";

    if (String(role).includes("ADMIN")) {
      return "ADMIN";
    }

    return role;
  };

  const handleLogin = async () => {
    if (!form.email.trim()) {
      setError("Введите email");
      return;
    }

    if (!form.password.trim()) {
      setError("Введите пароль");
      return;
    }

    try {
      setError("");

      const loginResponse = await login({
        email: form.email,
        password: form.password,
      });

      console.log("LOGIN RESPONSE:", loginResponse.data);

      const token = getTokenFromResponse(loginResponse.data);

      if (!token || typeof token !== "string") {
        setError("Backend не вернул token. Посмотри LOGIN RESPONSE в Console.");
        return;
      }

      localStorage.setItem("token", token);

      const meResponse = await getCurrentUser();

      console.log("ME RESPONSE:", meResponse.data);

      const role = getRoleFromUser(meResponse.data);

      console.log("USER ROLE:", role);

      onLoginSuccess({
  token,
  role,
  email:
    meResponse.data.email ||
    meResponse.data.user?.email ||
    meResponse.data.username ||
    meResponse.data.sub ||
    form.email,
  user: meResponse.data,
});
    } catch (err) {
      console.error(err);

      const status = err.response?.status;

const backendMessage =
  err.response?.data?.message ||
  err.response?.data?.error ||
  err.response?.data?.detail;

if (status === 401 || status === 403) {
  setError("Неверный email или пароль");
  return;
}

if (backendMessage) {
  setError(backendMessage);
  return;
}

setError("Не удалось войти. Проверьте email и пароль");
    }
  };

  return (
    <div className="login-page">
      <div className="login-background"></div>

      <div className="login-card">
        <h1>Ticket Booking</h1>

        <div className="login-tabs">
          <button className="active">Вход</button>
          <button>Регистрация</button>
        </div>

        <label>
          Email
          <input
            value={form.email}
            placeholder="user@example.com"
            onChange={(e) =>
              setForm({
                ...form,
                email: e.target.value,
              })
            }
          />
        </label>

        <label>
          Пароль
          <input
            type="password"
            value={form.password}
            placeholder="********"
            onChange={(e) =>
              setForm({
                ...form,
                password: e.target.value,
              })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleLogin();
              }
            }}
          />
        </label>

        {error && <p className="error">{error}</p>}

        <button className="login-submit-button" onClick={handleLogin}>
          Войти
        </button>

        <div className="login-divider"></div>

        <p>Нет аккаунта?</p>

        <div className="auth-bottom-link">
  <button
    type="button"
    className="auth-secondary-button"
    onClick={onRegisterClick}
  >
    Зарегистрироваться
  </button>
</div>

        <button className="login-back-button" onClick={onBack}>
          Вернуться на главную
        </button>
      </div>
    </div>
  );
}

export default LoginPage;