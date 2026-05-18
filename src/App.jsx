import { useState } from "react";
import AdminLayout from "./layouts/AdminLayout.jsx";
import ClientLayout from "./layouts/ClientLayout.jsx";

import MoviesPage from "./pages/MoviesPage.jsx";
import CreateMoviePage from "./pages/CreateMoviePage.jsx";
import EditMoviePage from "./pages/EditMoviePage.jsx";
import DictionaryPage from "./pages/DictionaryPage.jsx";
import HallsPage from "./pages/HallsPage.jsx";
import SessionsPage from "./pages/SessionsPage.jsx";

import ClientHomePage from "./pages/ClientHomePage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SeatSelectionPage from "./pages/SeatSelectionPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import AboutDevelopersPage from "./pages/AboutDevelopersPage.jsx";

import "./index.css";

function App() {
  const [mode, setMode] = useState("client");

  const [page, setPage] = useState("clientHome");
  const [adminPage, setAdminPage] = useState("movies");

  const [selectedMovieId, setSelectedMovieId] = useState(null);
  const [selectedSession, setSelectedSession] = useState(null);

  const [user, setUser] = useState(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const email = localStorage.getItem("userEmail");
    const savedUserData = localStorage.getItem("userData");

    if (!token) {
      return null;
    }

    return {
      token,
      role,
      email,
      data: savedUserData ? JSON.parse(savedUserData) : null,
    };
  });

  const isAdmin = String(user?.role || "").includes("ADMIN");

  const openSeatSelection = (session) => {
    setSelectedSession(session);
    setPage("seatSelection");
  };

  const backToClientHome = () => {
    setSelectedSession(null);
    setMode("client");
    setPage("clientHome");
  };

  const openAboutPage = () => {
    setSelectedSession(null);
    setMode("client");
    setPage("about");
  };

  const openEditMovie = (movieId) => {
    setSelectedMovieId(movieId);
    setAdminPage("editMovie");
  };

  const backToMovies = () => {
    setSelectedMovieId(null);
    setAdminPage("movies");
  };

  const handleLoginSuccess = (loginData) => {
    localStorage.setItem("token", loginData.token);
    localStorage.setItem("role", loginData.role);
    localStorage.setItem("userEmail", loginData.email || "");

    if (loginData.user) {
      localStorage.setItem("userData", JSON.stringify(loginData.user));
    } else {
      localStorage.removeItem("userData");
    }

    setUser({
      token: loginData.token,
      role: loginData.role,
      email: loginData.email || "",
      data: loginData.user || null,
    });

    setMode("client");
    setPage("clientHome");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userData");

    setUser(null);
    setSelectedSession(null);
    setMode("client");
    setPage("clientHome");
  };

  if (mode === "admin") {
    if (!isAdmin) {
      return (
        <ClientLayout
          user={user}
          isAdmin={isAdmin}
          onLoginClick={() => setPage("login")}
          onProfileClick={() => setPage("profile")}
          onAdminClick={() => setMode("admin")}
          onHomeClick={backToClientHome}
          onLogout={handleLogout}
          onAboutClick={openAboutPage}
        >
          <div className="page">
            <h1>Доступ запрещён</h1>
            <p>Админ-панель доступна только администратору.</p>

            <button className="primary-button" onClick={backToClientHome}>
              Вернуться на главную
            </button>
          </div>
        </ClientLayout>
      );
    }

    return (
      <AdminLayout
        page={adminPage}
        setPage={setAdminPage}
        onClientClick={backToClientHome}
      >
        {adminPage === "movies" && (
          <MoviesPage
            onCreate={() => setAdminPage("createMovie")}
            onEdit={openEditMovie}
          />
        )}

        {adminPage === "createMovie" && (
          <CreateMoviePage
            onCancel={() => setAdminPage("movies")}
            onCreated={() => setAdminPage("movies")}
          />
        )}

        {adminPage === "editMovie" && selectedMovieId && (
          <EditMoviePage
            movieId={selectedMovieId}
            onCancel={backToMovies}
            onSaved={backToMovies}
          />
        )}

        {adminPage === "sessions" && <SessionsPage />}

        {adminPage === "halls" && <HallsPage />}

        {adminPage === "dictionary" && <DictionaryPage />}
      </AdminLayout>
    );
  }

  return (
    <ClientLayout
      user={user}
      isAdmin={isAdmin}
      onLoginClick={() => setPage("login")}
      onProfileClick={() => setPage("profile")}
      onAdminClick={() => setMode("admin")}
      onHomeClick={backToClientHome}
      onLogout={handleLogout}
      onAboutClick={openAboutPage}
    >
      {page === "clientHome" && (
        <ClientHomePage onSelectSession={openSeatSelection} />
      )}

      {page === "login" && (
        <LoginPage
          onLoginSuccess={handleLoginSuccess}
          onBack={() => setPage("clientHome")}
          onRegisterClick={() => setPage("register")}
        />
      )}

      {page === "register" && (
        <RegisterPage
          onBackToLogin={() => setPage("login")}
          onRegistered={() => setPage("login")}
        />
      )}

      {page === "seatSelection" && selectedSession && (
        <SeatSelectionPage
          session={selectedSession}
          onBack={backToClientHome}
          onBookingSuccess={() => {
            setSelectedSession(null);
            setPage("profile");
          }}
        />
      )}

      {page === "profile" && <ProfilePage user={user} />}

      {page === "about" && (
        <AboutDevelopersPage onBack={backToClientHome} />
      )}
    </ClientLayout>
  );
}

export default App;