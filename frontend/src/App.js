import React, { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  Navigate,
} from "react-router-dom";
import "./styles/index.css";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import WellnessForm from "./pages/wellness";
import Dashboard from "./pages/Dashboard";
import MapaMuscular from "./pages/MapaMuscular";
import Profile from "./pages/Profile";
import CoachTeamsOverview from "./pages/CoachTeamsOverview";
import AlertsPage from "./pages/AlertsPage";
import TeamDetail from "./pages/TeamDetail";
import CoachPlayerView from "./pages/CoachPlayerView";
import PlayerTeamsOverview from "./pages/PlayerTeamsOverview";
import PlayerTeamDetail from "./pages/PlayerTeamDetail";
import MisEntrenamientos from "./pages/MisEntrenamientos";
import Historial from "./pages/Historial";

function AuthPage() {
  const [activeTab, setActiveTab] = useState("login");
  const navigate = useNavigate();

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100dvh",
        padding: "24px 16px",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        background:
          "radial-gradient(ellipse at 20% 50%, rgba(0,255,136,0.04) 0%, transparent 60%), var(--bg-primary)",
      }}
    >
      <div style={{ position: "relative", zIndex: 1, width: "100%", maxWidth: "400px" }}>
        {activeTab === "login" ? (
          <LoginPage
            onTabChange={setActiveTab}
            onLoginSuccess={(user) => {
              localStorage.setItem("isAuthenticated", "true");
              const isPlayer = user.roles.includes('player');
              const isCoach  = user.roles.includes('coach');
              const hasBothRoles = isPlayer && isCoach;

              // Si tiene ambos roles, entra siempre como jugador (puede cambiar desde el toggle)
              // Si solo tiene coach, entra como entrenador
              const defaultRole = hasBothRoles ? "player" : (isCoach ? "coach" : (user.roles[0] || "player"));
              localStorage.setItem("userRole", defaultRole);
              localStorage.setItem("username", user.name);
              localStorage.setItem("userId", user.id ?? "");

              if (defaultRole === "coach") {
                navigate("/coach/teams");
              } else if (isPlayer && !user.has_completed_wellness) {
                navigate("/wellness");
              } else {
                navigate("/dashboard");
              }
            }}
          />
        ) : (
          <RegisterPage onTabChange={setActiveTab} />
        )}
      </div>
    </div>
  );
}

function WellnessPage() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100dvh",
        padding: "24px 16px",
        display: "flex",
        alignItems: "flex-start",
        justifyContent: "center",
        background:
          "radial-gradient(ellipse at 20% 50%, rgba(0,255,136,0.04) 0%, transparent 60%), var(--bg-primary)",
      }}
    >
      <WellnessForm
        onLogout={() => {
          localStorage.removeItem("isAuthenticated");
          localStorage.removeItem("userRole");
          localStorage.removeItem("username");
          navigate("/");
        }}
      />
    </div>
  );
}

function UnauthorizedPage() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
        background:
          "radial-gradient(ellipse at 20% 50%, rgba(0,255,136,0.04) 0%, transparent 60%), var(--bg-primary)",
        color: "#fff",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "480px",
          background: "rgba(9, 31, 46, 0.95)",
          border: "1px solid rgba(43, 243, 177, 0.22)",
          borderRadius: "24px",
          padding: "24px",
          textAlign: "center",
        }}
      >
        <h2>Acceso no autorizado</h2>
        <p>Solo los jugadores autenticados pueden acceder al dashboard.</p>
      </div>
    </div>
  );
}

function ProtectedPlayerRoute({ children }) {
  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
  const userRole        = localStorage.getItem("userRole") || "player";
  const storedUser      = JSON.parse(localStorage.getItem("sportcheck_user") || "{}");
  const userRoles       = storedUser?.roles || [];

  // 1. No autenticado → login
  if (!isAuthenticated) return <Navigate to="/" replace />;

  // 2. No tiene el rol player en absoluto → no autorizado
  if (userRoles.length > 0 && !userRoles.includes("player")) {
    return <Navigate to="/unauthorized" replace />;
  }

  // 3. Tiene player, pero su modo activo es coach → redirigir al dashboard de coach
  if (userRole === "coach" && userRoles.includes("coach")) {
    return <Navigate to="/coach/teams" replace />;
  }

  return children;
}

function ProtectedCoachRoute({ children }) {
  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
  const userRole        = localStorage.getItem("userRole") || "player";
  const storedUser      = JSON.parse(localStorage.getItem("sportcheck_user") || "{}");
  const userRoles       = storedUser?.roles || [];

  // 1. No autenticado → login
  if (!isAuthenticated) return <Navigate to="/" replace />;

  // 2. No tiene el rol coach en absoluto → no autorizado
  if (userRoles.length > 0 && !userRoles.includes("coach")) {
    return <Navigate to="/unauthorized" replace />;
  }

  // 3. Tiene coach, pero su modo activo es player → redirigir al dashboard de jugador
  if (userRole === "player" && userRoles.includes("player")) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}


// Cualquier usuario autenticado, sin importar el rol
function ProtectedAuthRoute({ children }) {
  const isAuthenticated = localStorage.getItem("isAuthenticated") === "true";
  if (!isAuthenticated) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AuthPage />} />
        <Route path="/wellness" element={<WellnessPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedPlayerRoute>
              <Dashboard />
            </ProtectedPlayerRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedAuthRoute>
              <Profile />
            </ProtectedAuthRoute>
          }
        />
        <Route
          path="/mapamuscular"
          element={
            <ProtectedPlayerRoute>
              <MapaMuscular />
            </ProtectedPlayerRoute>
          }
        />
        <Route
          path="/coach/teams"
          element={
            <ProtectedCoachRoute>
              <CoachTeamsOverview />
            </ProtectedCoachRoute>
          }
        />
        <Route
          path="/coach/alerts"
          element={
            <ProtectedCoachRoute>
              <AlertsPage />
            </ProtectedCoachRoute>
          }
        />
        <Route
          path="/coach/teams/:teamId"
          element={
            <ProtectedCoachRoute>
              <TeamDetail />
            </ProtectedCoachRoute>
          }
        />
        <Route
          path="/coach/player/:playerId"
          element={
            <ProtectedCoachRoute>
              <CoachPlayerView />
            </ProtectedCoachRoute>
          }
        />
        <Route
          path="/mis-equipos"
          element={
            <ProtectedPlayerRoute>
              <PlayerTeamsOverview />
            </ProtectedPlayerRoute>
          }
        />
        <Route
          path="/mis-equipos/:teamId"
          element={
            <ProtectedPlayerRoute>
              <PlayerTeamDetail />
            </ProtectedPlayerRoute>
          }
        />
        <Route
          path="/mis-entrenamientos"
          element={
            <ProtectedPlayerRoute>
              <MisEntrenamientos />
            </ProtectedPlayerRoute>
          }
        />
        <Route
          path="/historial"
          element={
            <ProtectedPlayerRoute>
              <Historial />
            </ProtectedPlayerRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}