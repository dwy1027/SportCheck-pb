import React, { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import SideBar from "../components/auth/SideBar";
import TopBar from "../components/common/TopBar";
import PlayerCharts from "../components/player/PlayerCharts";
import "./Dashboard.css";
import "./CoachTeams.css";
import "../styles/Historial.css";

const API_COACH_PLAYER = "http://localhost/SportCheck/backend/api/api_coach_player.php";

// ─── Helpers ──────────────────────────────────────────────────
const STATUS_LABELS = { fit: "Activo", injured: "Lesionado", inactive: "Inactivo" };
const STATUS_CLASS = { fit: "coach-badge-fit", injured: "coach-badge-injured", inactive: "coach-badge-inactive" };
const IGR_COLORS = { green: "#22d39a", yellow: "#eab308", red: "#ef4444" };
const IGR_LABELS = { green: "Riesgo Bajo", yellow: "Riesgo Medio", red: "Riesgo Alto" };

function getBarColor(value, inverted) {
  if (inverted) {
    if (value >= 70) return "red";
    if (value >= 40) return "yellow";
    return "green";
  }
  if (value >= 70) return "green";
  if (value >= 40) return "yellow";
  return "red";
}

// ─── Component: Targeta d'informació del jugador ───────────────
function PlayerInfoCard({ player, onStatusChange, updatingStatus }) {
  const igrColor = IGR_COLORS[player.igr] ?? "#64748b";
  const igrLabel = player.has_igr_data
    ? (IGR_LABELS[player.igr] ?? "—")
    : `Recopilando datos (${player.wellness_count}/28 días)`;

  const statusColorMap = {
    fit: "#22d39a",
    injured: "#f87171",
    inactive: "#fbbf24",
  };
  const currentStatusColor = statusColorMap[player.status] ?? "#22d39a";

  return (
    <article className="card" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div className="card-title">Información del Jugador</div>

      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        {/* Avatar */}
        <div style={{
          width: 56, height: 56, borderRadius: "50%",
          background: "linear-gradient(135deg, #22d39a, #6ee7b7)",
          color: "#062435", display: "flex", alignItems: "center",
          justifyContent: "center", fontWeight: 800, fontSize: 22, flexShrink: 0,
        }}>
          {player.name?.charAt(0).toUpperCase()}
        </div>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#f4f7fb" }}>{player.name}</div>
          <div style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>{player.email}</div>
        </div>
      </div>

      {/* IGR badge */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
        <span style={{
          display: "inline-flex", alignItems: "center", gap: 7,
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.08)",
          borderRadius: 999, padding: "4px 12px", fontSize: 13, fontWeight: 600,
        }}>
          {player.has_igr_data ? (
            <span style={{
              width: 10, height: 10, borderRadius: "50%",
              background: igrColor, display: "inline-block",
            }} />
          ) : (
            <span style={{ color: "#7ed6ff" }}>🔵</span>
          )}
          <span style={{ color: player.has_igr_data ? igrColor : "#7ed6ff" }}>{igrLabel}</span>
        </span>
      </div>

      {/* ── Selector de estado (editable por el entrenador) ── */}
      <div style={{
        background: "#0a1826",
        border: `1px solid ${currentStatusColor}44`,
        borderRadius: 14,
        padding: "14px 16px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
      }}>
        <div>
          <div style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
            Estado del jugador
          </div>
          <div style={{ fontSize: 13, color: "#93a5b5" }}>
            El jugador verá este estado automáticamente
          </div>
        </div>
        <select
          id="coach-player-status-select"
          value={player.status ?? "fit"}
          onChange={(e) => onStatusChange(e.target.value)}
          disabled={updatingStatus}
          className="coach-status-select"
          style={{ color: currentStatusColor }}
        >
          <option value="fit">✅ Activo</option>
          <option value="injured">🤕 Lesionado</option>
          <option value="inactive">⏸ Inactivo</option>
        </select>
      </div>

      {/* Estadístiques numèriques */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
        {[
          { label: "Días en el equipo", value: player.days_in_team ?? "—" },
          { label: "ACWR", value: Number(player.acwr ?? 0).toFixed(2) },
          { label: "IGR", value: player.injury_risk !== 'Low' && player.injury_risk !== null ? Number(player.injury_risk).toFixed(2) : "—" },
        ].map(({ label, value }) => (
          <div key={label} style={{
            background: "#0a1826", borderRadius: 12,
            border: "1px solid rgba(255,255,255,0.05)", padding: "12px 14px",
          }}>
            <div style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>
              {label}
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#f4f7fb" }}>{value}</div>
          </div>
        ))}
      </div>
    </article>
  );
}

// ─── Component: Wellness últims 14 dies ───────────────────────
function WellnessCard({ wellness }) {
  if (!wellness || wellness.length === 0) {
    return (
      <article className="card">
        <div className="card-title">Wellness Reciente</div>
        <div className="coach-empty-state" style={{ minHeight: 120 }}>
          <p className="coach-empty-text">Sin datos de wellness disponibles.</p>
        </div>
      </article>
    );
  }

  // Mostrem les últimes 7 entrades
  const recent = wellness.slice(0, 7);

  return (
    <article className="card">
      <div className="card-title">Wellness (últimos {recent.length} días)</div>

      {/* Vista Tabla para Desktop */}
      <div className="sessions-table-view" style={{ overflowX: "auto" }}>
        <table className="coach-players-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Sueño</th>
              <th>Fatiga</th>
              <th>Dolor</th>
              <th>Ánimo</th>
              <th>Puntuación</th>
            </tr>
          </thead>
          <tbody>
            {recent.map((w) => {
              const sleepPct = w.sleep_quality * 10;
              const fatiguePct = w.fatigue * 10;
              const painPct = w.muscle_soreness * 10;
              const moodPct = w.mood * 10;
              const barColor = getBarColor(Number(w.score) * 10, false);

              return (
                <tr key={w.date} className="coach-player-row" style={{ cursor: "default" }}>
                  <td style={{ fontWeight: 600, color: "#94a3b8", fontSize: 13 }}>
                    {new Date(w.date).toLocaleDateString("ca-ES", { day: "2-digit", month: "short" })}
                    {w.rest_day ? " 🛌" : ""}
                  </td>
                  <td><WellnessBar value={sleepPct} inverted={false} /></td>
                  <td><WellnessBar value={fatiguePct} inverted={true} /></td>
                  <td><WellnessBar value={painPct} inverted={true} /></td>
                  <td><WellnessBar value={moodPct} inverted={false} /></td>
                  <td>
                    <span style={{ fontWeight: 700, color: barColor === "green" ? "#22d39a" : barColor === "yellow" ? "#eab308" : "#ef4444" }}>
                      {w.score}/10
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Vista Tarjetas para Móvil */}
      <div className="sessions-cards-view">
        <div style={{ display: "grid", gap: "12px", marginTop: "16px" }}>
          {recent.map((w) => {
            const sleepPct = w.sleep_quality * 10;
            const fatiguePct = w.fatigue * 10;
            const painPct = w.muscle_soreness * 10;
            const moodPct = w.mood * 10;
            const barColor = getBarColor(Number(w.score) * 10, false);
            const scoreColor = barColor === "green" ? "#22d39a" : barColor === "yellow" ? "#eab308" : "#ef4444";

            const sleepColor = getBarColor(sleepPct, false) === "green" ? "#22d39a" : getBarColor(sleepPct, false) === "yellow" ? "#eab308" : "#ef4444";
            const fatigueColor = getBarColor(fatiguePct, true) === "green" ? "#22d39a" : getBarColor(fatiguePct, true) === "yellow" ? "#eab308" : "#ef4444";
            const painColor = getBarColor(painPct, true) === "green" ? "#22d39a" : getBarColor(painPct, true) === "yellow" ? "#eab308" : "#ef4444";
            const moodColor = getBarColor(moodPct, false) === "green" ? "#22d39a" : getBarColor(moodPct, false) === "yellow" ? "#eab308" : "#ef4444";

            return (
              <div key={w.date} className="session-card">
                <div className="session-card-header">
                  <div className="session-date">
                    {new Date(w.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}
                    {w.rest_day ? " 🛌" : ""}
                  </div>
                  <div className="session-type" style={{
                    background: barColor === "green" ? "rgba(34, 211, 154, 0.15)" : barColor === "yellow" ? "rgba(234, 179, 8, 0.15)" : "rgba(239, 68, 68, 0.15)",
                    color: scoreColor,
                    fontSize: "11px",
                    fontWeight: "bold",
                    padding: "2px 8px",
                    borderRadius: "6px"
                  }}>
                    Score: {w.score}/10
                  </div>
                </div>
                <div className="session-card-body">
                  <div className="session-info">
                    <span className="session-label">Sueño:</span>
                    <span className="session-value" style={{ color: sleepColor, fontWeight: "bold" }}>{w.sleep_quality}/10</span>
                  </div>
                  <div className="session-info">
                    <span className="session-label">Fatiga:</span>
                    <span className="session-value" style={{ color: fatigueColor, fontWeight: "bold" }}>{w.fatigue}/10</span>
                  </div>
                  <div className="session-info">
                    <span className="session-label">Dolor:</span>
                    <span className="session-value" style={{ color: painColor, fontWeight: "bold" }}>{w.muscle_soreness}/10</span>
                  </div>
                  <div className="session-info">
                    <span className="session-label">Ánimo:</span>
                    <span className="session-value" style={{ color: moodColor, fontWeight: "bold" }}>{w.mood}/10</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}

function WellnessBar({ value, inverted }) {
  const color = getBarColor(value, inverted);
  const cssColor = color === "green" ? "#22d39a" : color === "yellow" ? "#eab308" : "#ef4444";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div className="progress-track" style={{ width: 60, flexShrink: 0 }}>
        <div className={`progress-fill ${color}`} style={{ width: `${value}%` }} />
      </div>
      <span style={{ fontSize: 12, color: cssColor, fontWeight: 700, minWidth: 22 }}>{value / 10}</span>
    </div>
  );
}

// ─── Component: Sessions recents ──────────────────────────────
function SessionsCard({ sessions }) {
  if (!sessions || sessions.length === 0) {
    return (
      <article className="card">
        <div className="card-title">Sesiones Recientes</div>
        <div className="coach-empty-state" style={{ minHeight: 120 }}>
          <p className="coach-empty-text">Sin sesiones registradas.</p>
        </div>
      </article>
    );
  }

  return (
    <article className="card">
      <div className="card-title">Sesiones Recientes ({sessions.length})</div>

      {/* Vista Tabla para Desktop */}
      <div className="sessions-table-view" style={{ overflowX: "auto" }}>
        <table className="coach-players-table">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Tipo</th>
              <th>Duración</th>
              <th>RPE</th>
              <th>Carga</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s, i) => (
              <tr key={i} className="coach-player-row" style={{ cursor: "default" }}>
                <td style={{ color: "#94a3b8", fontSize: 13, fontWeight: 600 }}>
                  {new Date(s.date).toLocaleDateString("ca-ES", { day: "2-digit", month: "short" })}
                </td>
                <td>
                  <span style={{
                    fontSize: 12, fontWeight: 700,
                    color: s.session_type === "collective" ? "#22d39a" : "#93c5fd",
                  }}>
                    {s.session_type === "collective" ? "Colectivo" : "Individual"}
                  </span>
                </td>
                <td style={{ color: "#d6e0ea" }}>{s.duration_minutes} min</td>
                <td style={{ fontWeight: 700, color: s.perceived_rpe >= 8 ? "#ef4444" : s.perceived_rpe >= 6 ? "#eab308" : "#22d39a" }}>
                  {s.perceived_rpe}
                </td>
                <td style={{ fontWeight: 700, color: "#f4f7fb" }}>{s.workload} UA</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Vista Tarjetas para Móvil */}
      <div className="sessions-cards-view">
        <div style={{ display: "grid", gap: "12px", marginTop: "16px" }}>
          {sessions.map((s, i) => (
            <div key={i} className="session-card">
              <div className="session-card-header">
                <div className="session-date">
                  {new Date(s.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}
                </div>
                <div className="session-type" style={{
                  background: s.session_type === "collective" ? "rgba(34, 211, 154, 0.15)" : "rgba(147, 197, 253, 0.15)",
                  color: s.session_type === "collective" ? "#22d39a" : "#93c5fd",
                  fontSize: "11px",
                  fontWeight: "bold",
                  padding: "2px 8px",
                  borderRadius: "6px"
                }}>
                  {s.session_type === "collective" ? "Colectivo" : "Individual"}
                </div>
              </div>
              <div className="session-card-body">
                <div className="session-info">
                  <span className="session-label">Duración:</span>
                  <span className="session-value">{s.duration_minutes} min</span>
                </div>
                <div className="session-info">
                  <span className="session-label">RPE:</span>
                  <span className="session-value" style={{ color: s.perceived_rpe >= 8 ? "#ef4444" : s.perceived_rpe >= 6 ? "#eab308" : "#22d39a", fontWeight: "bold" }}>{s.perceived_rpe}/10</span>
                </div>
                <div className="session-info">
                  <span className="session-label">Carga:</span>
                  <span className="session-value" style={{ fontWeight: "bold", color: "#22d39a" }}>{s.workload} UA</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </article>
  );
}

// ─── Component: Pain Reports (Zonas con molestia) ───────────────
function PainReportsCard({ painReports }) {
  if (!painReports || painReports.length === 0) {
    return (
      <article className="card">
        <div className="card-title">Historial de Molestias Reportadas</div>
        <div className="coach-empty-state" style={{ minHeight: 120 }}>
          <p className="coach-empty-text">El jugador no ha reportado molestias en el mapa muscular.</p>
        </div>
      </article>
    );
  }

  return (
    <article className="card">
      <div className="card-title">Historial de molestias reportadas</div>

      {/* Vista Tabla para Desktop */}
      <div className="sessions-table-view" style={{ overflowX: "auto", marginTop: "16px" }}>
        <table className="coach-players-table">
          <thead>
            <tr>
              <th>Fecha/Hora</th>
              <th>Zona del Cuerpo</th>
              <th>Nivel de Dolor</th>
              <th>Severidad</th>
            </tr>
          </thead>
          <tbody>
            {painReports.map((report) => {
              const painVal = parseInt(report.pain_level, 10);
              const painColor = painVal >= 8 ? "#ef4444" : painVal >= 5 ? "#eab308" : "#22d39a";

              return (
                <tr key={report.pain_report_id} className="coach-player-row" style={{ cursor: "default" }}>
                  <td style={{ color: "#94a3b8", fontSize: 13, fontWeight: 600 }}>
                    {new Date(report.created_at).toLocaleString("es-ES", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </td>
                  <td style={{ fontWeight: 600, color: "#f4f7fb" }}>
                    {report.body_zone_name}
                  </td>
                  <td style={{ fontWeight: 700, color: painColor }}>
                    {painVal} / 10
                  </td>
                  <td>
                    <span style={{
                      background: painVal >= 8 ? "rgba(239, 68, 68, 0.15)" : painVal >= 5 ? "rgba(234, 179, 8, 0.15)" : "rgba(34, 211, 154, 0.15)",
                      color: painColor,
                      padding: "2px 8px",
                      borderRadius: "6px",
                      fontSize: "12px",
                      fontWeight: "bold",
                      display: "inline-block"
                    }}>
                      {painVal >= 8 ? "Crítico" : painVal >= 5 ? "Moderado" : "Leve"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Vista Tarjetas para Móvil */}
      <div className="sessions-cards-view">
        <div style={{ display: "grid", gap: "12px", marginTop: "16px" }}>
          {painReports.map((report) => {
            const painVal = parseInt(report.pain_level, 10);
            const painColor = painVal >= 8 ? "#ef4444" : painVal >= 5 ? "#eab308" : "#22d39a";
            return (
              <div key={report.pain_report_id} className="session-card">
                <div className="session-card-header">
                  <div className="session-date">
                    {new Date(report.created_at).toLocaleString("es-ES", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </div>
                  <div className="session-type" style={{
                    background: painVal >= 8 ? "rgba(239, 68, 68, 0.15)" : painVal >= 5 ? "rgba(234, 179, 8, 0.15)" : "rgba(34, 211, 154, 0.15)",
                    color: painColor,
                    fontSize: "11px",
                    fontWeight: "bold",
                    padding: "2px 8px",
                    borderRadius: "6px"
                  }}>
                    {painVal >= 8 ? "Crítico" : painVal >= 5 ? "Moderado" : "Leve"}
                  </div>
                </div>
                <div className="session-card-body">
                  <div className="session-info">
                    <span className="session-label">Zona:</span>
                    <span className="session-value" style={{ fontWeight: "bold" }}>{report.body_zone_name}</span>
                  </div>
                  <div className="session-info">
                    <span className="session-label">Dolor:</span>
                    <span className="session-value" style={{ color: painColor, fontWeight: "bold" }}>{painVal}/10</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
}

// ─── Component principal ───────────────────────────────────────
export default function CoachPlayerView() {
  const navigate = useNavigate();
  const { playerId } = useParams();
  const location = useLocation();

  const teamId = location.state?.teamId ?? null;
  const teamName = location.state?.teamName ?? "Mis Equipos";
  const menuItems = ["Mis Equipos"];

  const [data, setData] = useState(null);
  const [historyData, setHistoryData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusMsg, setStatusMsg] = useState(null); // { type: "success"|"error", text: string }

  const fetchPlayer = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ player_id: playerId });
      if (teamId) params.append("team_id", teamId);

      const historyParams = new URLSearchParams({ user_id: playerId });
      if (teamId) historyParams.append("team_id", teamId);

      const [res, historyRes] = await Promise.all([
        fetch(`${API_COACH_PLAYER}?${params}`, { credentials: "include" }),
        fetch(`http://localhost/SportCheck/backend/api/get_player_history.php?${historyParams}`)
      ]);

      const json = await res.json();
      const historyJson = await historyRes.json();

      if (json.success) {
        setData(json);
        if (historyJson.success) {
          setHistoryData(historyJson);
        }
      } else {
        setError(json.message ?? "Error cargando el jugador.");
      }
    } catch {
      setError("No se ha podido conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  }, [playerId, teamId]);

  useEffect(() => { fetchPlayer(); }, [fetchPlayer]);

  // ─── Cambio de estado del jugador por el entrenador ────────
  const handleCoachStatusChange = async (newStatus) => {
    const previousStatus = data?.player?.status;
    // Actualización optimista
    setData((prev) => ({
      ...prev,
      player: { ...prev.player, status: newStatus },
    }));
    setUpdatingStatus(true);
    setStatusMsg(null);

    try {
      const res = await fetch(
        "http://localhost/SportCheck/backend/api/update_player_status.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: parseInt(playerId, 10), status: newStatus }),
        }
      );
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message || "Error del servidor");
      setStatusMsg({ type: "success", text: `✅ Estado actualizado a "${STATUS_LABELS[newStatus]}"` });
    } catch (err) {
      // Revertir si falla
      setData((prev) => ({
        ...prev,
        player: { ...prev.player, status: previousStatus },
      }));
      setStatusMsg({ type: "error", text: `❌ Error: ${err.message}` });
    } finally {
      setUpdatingStatus(false);
      setTimeout(() => setStatusMsg(null), 3000);
    }
  };

  const handleBack = () => {
    if (teamId) navigate(`/coach/teams/${teamId}`, { state: { teamName } });
    else navigate("/coach/teams");
  };

  return (
    <div className="dashboard-layout">
      <SideBar
        menuItems={menuItems}
        isOpen={menuOpen}
        onToggle={() => setMenuOpen(!menuOpen)}
        onMenuClick={(item) => {
          if (item === "Mis Equipos") navigate("/coach/teams");
        }}
      />

      <main className="dashboard-main">
        <TopBar title="Panel del Entrenador" onMenuToggle={() => setMenuOpen(!menuOpen)} />

        {/* Capçalera */}
        <div className="coach-section-header">
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <button id="btn-back-team" className="coach-btn-ghost" onClick={handleBack}>
              ← {teamName}
            </button>
            <h2 className="coach-section-title" style={{ margin: 0 }}>
              {data?.player?.name ?? "Jugador"}
            </h2>
          </div>
        </div>

        {/* Toast de cambio de estado */}
        {statusMsg && (
          <div className={`save-toast save-toast--${statusMsg.type}`} style={{ marginBottom: 16 }}>
            {updatingStatus && <span className="save-toast__spinner" aria-hidden="true" />}
            {statusMsg.text}
          </div>
        )}

        {/* Estados de carga / error */}
        {loading && (
          <div className="coach-feedback-row">
            <span className="coach-spinner" />
            <span className="coach-feedback-text">Cargando datos del jugador…</span>
          </div>
        )}

        {!loading && error && (
          <div className="save-toast save-toast--error" style={{ marginBottom: 16 }}>
            ⚠ {error}
            <button onClick={fetchPlayer} className="coach-btn-retry">Reintentar</button>
          </div>
        )}

        {!loading && !error && data && (
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {/* Fila superior: info + wellness */}
            <div className="coach-player-info-grid">
              <PlayerInfoCard
                player={data.player}
                onStatusChange={handleCoachStatusChange}
                updatingStatus={updatingStatus}
              />
              <WellnessCard wellness={data.wellness} />
            </div>

            {historyData && (
              <PlayerCharts
                acwrData={historyData.acwr || []}
                sessionsData={historyData.sessions || []}
                wellnessData={historyData.wellness || []}
              />
            )}

            {/* Sessions */}
            <SessionsCard sessions={data.sessions} />

            {/* Molestias reportadas*/}
            <PainReportsCard painReports={data.pain_reports} />
          </div>
        )}
      </main>
    </div>
  );
}
