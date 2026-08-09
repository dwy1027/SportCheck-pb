import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import SideBar from "../components/auth/SideBar";
import TopBar from "../components/common/TopBar";
import "./Dashboard.css";
import "./CoachTeams.css";

export default function AlertsPage() {
  const navigate = useNavigate();
  const userId = parseInt(localStorage.getItem("userId"), 10);
  const currentRole = localStorage.getItem("userRole") || "coach"; // Should be coach usually for this page

  const [alerts, setAlerts] = useState([]);
  const [loadingAlerts, setLoadingAlerts] = useState(true);
  const [toast, setToast] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const menuItems = ["Mis Equipos", "Alertas"];

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAlerts = useCallback(async () => {
    setLoadingAlerts(true);
    try {
      const res = await fetch(`http://localhost/SportCheck/backend/api/get_alerts.php?user_id=${userId}&role=${currentRole}`);
      const data = await res.json();
      if (data.success) {
        setAlerts(data.data);
      }
    } catch (err) {
      console.error("Error al obtener alertas", err);
    } finally {
      setLoadingAlerts(false);
    }
  }, [userId, currentRole]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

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
        showToast("success", "Alerta marcada como leída.");
      }
    } catch (err) {
      showToast("error", "Error al resolver alerta.");
    }
  };

  return (
    <div className="dashboard-layout">
      <SideBar
        menuItems={menuItems}
        isOpen={menuOpen}
        onToggle={() => setMenuOpen(!menuOpen)}
        onMenuClick={(item) => {
          if (item === "Mis Equipos") navigate("/coach/teams");
          if (item === "Alertas") navigate("/coach/alerts");
        }}
      />

      <main className="dashboard-main">
        <TopBar title="Alertas Activas" onMenuToggle={() => setMenuOpen(!menuOpen)} />

        {toast && (
          <div className={`save-toast save-toast--${toast.type}`} style={{ marginBottom: 16 }}>
            {toast.text}
          </div>
        )}

        <div className="coach-section-header" style={{ marginBottom: '1rem' }}>
          <div>
            <h2 className="coach-section-title">Centro de Alertas</h2>
            <p className="coach-section-sub">
              Monitoriza el bienestar y el índice de riesgo (IGR) de tus jugadores
            </p>
          </div>
        </div>

        {loadingAlerts && (
           <div className="coach-feedback-row" style={{ marginBottom: '2rem' }}>
             <span className="coach-spinner" />
             <span className="coach-feedback-text">Cargando alertas…</span>
           </div>
        )}

        {!loadingAlerts && alerts.length === 0 && (
          <div className="coach-empty-state" style={{ minHeight: '100px', padding: '2rem', marginBottom: '2rem' }}>
            <div className="coach-empty-icon" style={{ fontSize: '2rem' }}>✅</div>
            <h3 className="coach-empty-title">Todo en orden</h3>
            <p className="coach-empty-text">No hay alertas activas en este momento.</p>
          </div>
        )}

        {!loadingAlerts && alerts.length > 0 && (
          <div className="alerts-list" style={{ display: "flex", flexDirection: "column", gap: "1rem", marginBottom: '2rem' }}>
            {alerts.map((al) => {
              let borderColor = "#f59e0b"; // Naranja por defecto
              if (al.type === 'igr_red') borderColor = "red";
              else if (al.type === 'muscle_soreness' || al.type === 'consecutive_fatigue' || al.type === 'poor_sleep') borderColor = "#ef4444";
              
              return (
              <div key={al.alert_id} className="coach-team-card" style={{ padding: "1.5rem", borderLeft: `4px solid ${borderColor}`, display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0", cursor: "default" }}>
                <div>
                  <h4 style={{ margin: "0 0 0.5rem 0", fontSize: "1.1rem", color: "#f4f7fb" }}>{al.player_name}</h4>
                  <p style={{ margin: 0, color: "#93a5b5", fontSize: "0.95rem" }}>{al.message}</p>
                  <small style={{ color: "#64748b", marginTop: "0.5rem", display: "block" }}>{new Date(al.created_at).toLocaleString()}</small>
                </div>
                <button 
                  onClick={() => handleResolveAlert(al.alert_id)}
                  className="coach-btn-ghost"
                  style={{ whiteSpace: "nowrap" }}
                >
                  ✓ Marcar como leída
                </button>
              </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
