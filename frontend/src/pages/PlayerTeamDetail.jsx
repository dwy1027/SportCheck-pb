import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import SideBar from "../components/auth/SideBar";
import TopBar from "../components/common/TopBar";
import { usePlayerMenu } from "../hooks/usePlayerMenu";
import { usePlayerStatus } from "../hooks/usePlayerStatus";
import "./Dashboard.css";
import "./CoachTeams.css";

const API_PLAYER_SESSIONS = "http://localhost/SportCheck/backend/api/api_player_sessions.php";

// ─── Helpers ──────────────────────────────────────────────────
function rpeColor(rpe) {
  if (rpe >= 8) return "#ef4444";
  if (rpe >= 6) return "#eab308";
  return "#22d39a";
}

function RpeDiff({ mine, team }) {
  const diff = mine - team;
  if (diff === 0) return <span style={{ color: "#64748b", fontSize: 12 }}>= media</span>;
  const color = diff > 0 ? "#ef4444" : "#22d39a";
  return (
    <span style={{ color, fontSize: 12, fontWeight: 700 }}>
      {diff > 0 ? "+" : ""}{diff} vs equipo
    </span>
  );
}

// ─── Componente principal ──────────────────────────────────────
export default function PlayerTeamDetail() {
  const navigate = useNavigate();
  const { teamId } = useParams();
  const location = useLocation();
  const userId = localStorage.getItem("userId");

  const stateTeamName = location.state?.teamName ?? `Equipo #${teamId}`;
  const stateCoachName = location.state?.coachName ?? "";

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const { menuItems, handleMenuClick } = usePlayerMenu();
  const { playerStatus, loadingStatus, isUpdatingStatus, handleStatusChange } = usePlayerStatus();

  const fetchData = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`${API_PLAYER_SESSIONS}?user_id=${userId}&team_id=${teamId}`);
      const json = await res.json();
      if (json.success) setData(json);
      else setError(json.message);
    } catch { setError("No se pudo conectar con el servidor."); }
    finally { setLoading(false); }
  }, [userId, teamId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const teamName = data?.team?.name ?? stateTeamName;
  const coachName = data?.team?.coach_name ?? stateCoachName;
  const daysIn = data?.team?.days_in_team ?? "—";
  const sessions = data?.sessions ?? [];

  // Estadísticas resumidas
  const totalSessions = sessions.length;
  const avgWorkload = totalSessions > 0
    ? Math.round(sessions.reduce((s, x) => s + Number(x.my_workload), 0) / totalSessions)
    : 0;
  const avgRpe = totalSessions > 0
    ? (sessions.reduce((s, x) => s + Number(x.my_rpe), 0) / totalSessions).toFixed(1)
    : "—";

  return (
    <div className="dashboard-layout">
      <SideBar menuItems={menuItems} activeItem="Mis Equipos" isOpen={menuOpen} onToggle={() => setMenuOpen(!menuOpen)} onMenuClick={handleMenuClick} />

      <main className="dashboard-main">
        <TopBar
          title="Panel de Jugador"
          playerStatus={playerStatus}
          loadingStatus={loadingStatus || isUpdatingStatus}
          onStatusChange={handleStatusChange}
          isUpdatingStatus={isUpdatingStatus}
          onMenuToggle={() => setMenuOpen(!menuOpen)}
        />

        {/* Cabecera */}
        <div className="coach-section-header">
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <button className="coach-btn-ghost" onClick={() => navigate("/mis-equipos")}>
              ← Mis Equipos
            </button>
            <div>
              <h2 className="coach-section-title" style={{ margin: 0 }}>{teamName}</h2>
              {coachName && (
                <p style={{ margin: 0, fontSize: 13, color: "#64748b" }}>
                  Entrenador: {coachName}
                </p>
              )}
            </div>
          </div>
        </div>

        {loading && (
          <div className="coach-feedback-row">
            <span className="coach-spinner" />
            <span className="coach-feedback-text">Cargando datos del equipo…</span>
          </div>
        )}

        {!loading && error && (
          <div className="save-toast save-toast--error" style={{ marginBottom: 16 }}>
            ⚠ {error}
            <button onClick={fetchData} className="coach-btn-retry">Reintentar</button>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* Tarjetas de resumen */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 14, marginBottom: 20 }}>
              {[
                { label: "Sesiones colectivas", value: totalSessions },
                { label: "RPE medio propio", value: avgRpe },
              ].map(({ label, value }) => (
                <div key={label} className="card" style={{ padding: "16px 20px", margin: 0 }}>
                  <div style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 6 }}>
                    {label}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 800, color: "#f4f7fb" }}>{value}</div>
                </div>
              ))}
            </div>

            {/* Tabla de sesiones */}
            <div className="card" style={{ marginTop: 0 }}>
              <div className="card-title">
                Mis Sesiones Colectivas&nbsp;
                <span style={{ color: "#22d39a", fontWeight: 800 }}>({totalSessions})</span>
              </div>

              {sessions.length === 0 ? (
                <div className="coach-empty-state" style={{ minHeight: 160 }}>
                  <div className="coach-empty-icon">📋</div>
                  <p className="coach-empty-text">
                    Aún no hay sesiones colectivas registradas en este equipo.<br />
                    Tu entrenador las añadirá desde su panel.
                  </p>
                </div>
              ) : (
                <div className="coach-table-wrapper">
                  <table className="coach-players-table">
                    <thead>
                      <tr>
                        <th>Fecha</th>
                        <th>Duración</th>
                        <th>Mi RPE</th>
                        <th>RPE equipo</th>
                        <th>Mi carga</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sessions.map((s) => (
                        <tr key={s.id} className="coach-player-row" style={{ cursor: "default" }}>
                          <td style={{ fontWeight: 600, color: "#94a3b8", fontSize: 13 }}>
                            {new Date(s.date).toLocaleDateString("es-ES", {
                              day: "2-digit", month: "short", year: "numeric"
                            })}
                          </td>
                          <td style={{ color: "#d6e0ea" }}>{s.duration_minutes} min</td>
                          <td>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span style={{
                                fontSize: 16, fontWeight: 800, color: rpeColor(s.my_rpe),
                                minWidth: 20,
                              }}>
                                {s.my_rpe}
                              </span>
                              <RpeDiff mine={Number(s.my_rpe)} team={Number(s.team_avg_rpe)} />
                            </div>
                          </td>
                          <td style={{ color: "#64748b", fontWeight: 600 }}>{s.team_avg_rpe}</td>
                          <td style={{ fontWeight: 700, color: "#f4f7fb" }}>
                            {s.my_workload} <span style={{ color: "#64748b", fontWeight: 400, fontSize: 12 }}>UA</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
