import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

export default function TopBar({ title, playerStatus, loadingStatus, onStatusChange, isUpdatingStatus, onMenuToggle }) {
  const navigate = useNavigate();
  const menuRef = useRef(null);
  const alertsRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  
  const storedUserStr = localStorage.getItem("sportcheck_user");
  const storedUser = storedUserStr ? JSON.parse(storedUserStr) : null;
  const username = storedUser?.name || localStorage.getItem("username") || "Joan Perez";
  const profileImage = storedUser?.profile_image;

  // Detección de doble rol
  const userRoles = storedUser?.roles || [];
  const hasBothRoles = userRoles.includes("player") && userRoles.includes("coach");
  const currentRole = localStorage.getItem("userRole") || "player";

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
      if (alertsRef.current && !alertsRef.current.contains(event.target)) {
        setAlertsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    const fetchAlerts = async () => {
      const userId = localStorage.getItem("userId") || (storedUserStr ? JSON.parse(storedUserStr).id : null);
      if (!userId) return;
      try {
        const res = await fetch(`http://localhost/SportCheck/backend/api/get_alerts.php?user_id=${userId}&role=${currentRole}`);
        const data = await res.json();
        if (data.success) {
          setAlerts(data.data);
        }
      } catch (err) {
        console.error("Error fetching alerts", err);
      }
    };
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 60000);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      clearInterval(interval);
    };
  }, [currentRole]);

  const handleResolveAlert = async (alertId) => {
    try {
      const res = await fetch(`http://localhost/SportCheck/backend/api/resolve_alert.php`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ alert_id: alertId, role: currentRole })
      });
      const data = await res.json();
      if (data.success) {
        setAlerts((prev) => prev.filter((a) => a.alert_id !== alertId));
      }
    } catch (err) {
      console.error("Error resolving alert", err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("userRole");
    localStorage.removeItem("username");
    localStorage.removeItem("userId");
    localStorage.removeItem("sportcheck_token");
    localStorage.removeItem("sportcheck_user");
    navigate("/");
  };

  // Cambiar de rol desde el pill switcher
  const handleRoleSwitch = (newRole) => {
    if (newRole === currentRole) return;
    localStorage.setItem("userRole", newRole);
    if (newRole === "coach") {
      navigate("/coach/teams");
    } else {
      navigate("/dashboard");
    }
  };

  const statusClass =
    playerStatus === "Activo"
      ? "status-active"
      : playerStatus === "Lesionado"
      ? "status-injured"
      : "status-inactive";

  return (
    <header className="dashboard-topbar" style={{ position: "relative" }}>
      <div className="dashboard-topbar-left">
        <button
          type="button"
          className="hamburger-menu-btn"
          onClick={onMenuToggle}
          aria-label="Alternar menú de navegación"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
        <h1 className="dashboard-page-title">{title}</h1>
      </div>

      {/* Pill switcher centrado — solo para usuarios con ambos roles */}
      {hasBothRoles && (
        <div className="role-pill-switcher">
          <button
            type="button"
            className={`role-pill-btn ${currentRole === "player" ? "active" : ""}`}
            onClick={() => handleRoleSwitch("player")}
            title="Cambiar a modo jugador"
          >
            <span className="role-pill-dot" />
            Jugador
          </button>
          <button
            type="button"
            className={`role-pill-btn ${currentRole === "coach" ? "active" : ""}`}
            onClick={() => handleRoleSwitch("coach")}
            title="Cambiar a modo entrenador"
          >
            <span className="role-pill-dot" />
            Entrenador
          </button>
        </div>
      )}

      <div className="dashboard-topbar-right">
        {/* Campana de Alertas */}
        <div className="alerts-menu-wrapper" ref={alertsRef}>
          <button
            type="button"
            className="alerts-menu-button"
            onClick={() => setAlertsOpen((prev) => !prev)}
            title="Alertas"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
            </svg>
            {alerts.length > 0 && (
              <span className="alerts-badge">
                {alerts.length}
              </span>
            )}
          </button>
          
          {alertsOpen && (
            <div className="alerts-dropdown">
              <h4 className="alerts-dropdown-title">Alertas Activas</h4>
              {alerts.length === 0 ? (
                <p className="alerts-dropdown-empty">No hay alertas activas.</p>
              ) : (
                alerts.map((al) => (
                  <div key={al.alert_id} className="alerts-item">
                    <p className="alerts-item-text">
                      <strong>{al.player_name ? al.player_name + ":" : ""}</strong> {al.message}
                    </p>
                    <button 
                      onClick={() => handleResolveAlert(al.alert_id)}
                      className="alerts-resolve-btn"
                    >
                      ✓ Marcar como leída
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {playerStatus && (
          <div className={`top-status-chip ${statusClass}`}>
            <span className="top-status-dot"></span>
            <select
              value={playerStatus}
              onChange={onStatusChange}
              disabled={loadingStatus}
              className="top-status-select"
            >
              <option>Activo</option>
              <option>Lesionado</option>
              <option>Inactivo</option>
            </select>
            {isUpdatingStatus && (
              <span className="top-status-saving" aria-live="polite">
                Guardando…
              </span>
            )}
          </div>
        )}

        <div className="user-menu-wrapper" ref={menuRef}>
          <button
            type="button"
            className="user-menu-button"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="user-menu-name">{username}</span>
            <div className="user-avatar" style={{ overflow: 'hidden' }}>
              {profileImage && !profileImage.startsWith('blob:') ? (
                <img 
                  src={`http://localhost/SportCheck/backend/uploads/profiles/${profileImage}`} 
                  alt="Avatar" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
                  onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }}
                />
              ) : null}
              <span style={{ display: (profileImage && !profileImage.startsWith('blob:')) ? 'none' : 'block' }}>
                {username.charAt(0).toUpperCase()}
              </span>
            </div>
          </button>

          {menuOpen && (
            <div className="user-dropdown">
              <button
                type="button"
                className="user-dropdown-item"
                onClick={() => navigate('/profile')}
              >
                Mi perfil
              </button>
              <button
                type="button"
                className="user-dropdown-item danger"
                onClick={handleLogout}
              >
                Cerrar sesión
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
