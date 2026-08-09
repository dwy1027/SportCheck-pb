import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import SideBar from "../components/auth/SideBar";
import TopBar from "../components/common/TopBar";
import PlayerCharts from "../components/player/PlayerCharts";
import { usePlayerStatus } from '../hooks/usePlayerStatus';
import { usePlayerMenu } from '../hooks/usePlayerMenu';
import "../pages/Dashboard.css";
import "./CoachTeams.css";
import '../styles/Historial.css';

function Historial() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [wellnessData, setWellnessData] = useState([]);
  const [sessionsData, setSessionsData] = useState([]);
  const [acwrData, setAcwrData] = useState([]);
  const [painReportsData, setPainReportsData] = useState([]);
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  // Paginación de sesiones
  const [visibleSessions, setVisibleSessions] = useState(10);
  const [visiblePainReports, setVisiblePainReports] = useState(10);

  // Hooks de UI comunes
  const { menuItems, handleMenuClick } = usePlayerMenu();
  const { playerStatus, loadingStatus, isUpdatingStatus, handleStatusChange } = usePlayerStatus();

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    const userRole = localStorage.getItem('userRole');
    if (!userId || userRole !== 'player') {
      navigate('/');
      return;
    }

    const currentTeamId = localStorage.getItem('current_team_id') || 0;

    fetch(`http://localhost/SportCheck/backend/api/get_player_history.php?user_id=${userId}&team_id=${currentTeamId}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setWellnessData(data.wellness);
          setSessionsData(data.sessions.reverse());
          setAcwrData(data.acwr);
          setPainReportsData(data.pain_reports || []);
        } else {
          setError(data.message || 'Error al obtener el historial');
        }
      })
      .catch(err => setError('Error de conexión con el servidor.'))
      .finally(() => setLoading(false));
  }, [navigate]);

  // Si hay error grave
  if (error) return (
    <div className="dashboard-layout">
      <SideBar menuItems={menuItems} onMenuClick={() => { }} />
      <main className="dashboard-main">
        <div style={{ color: 'red', padding: '20px' }}>{error}</div>
      </main>
    </div>
  );

  return (
    <div className="dashboard-layout">
      <SideBar
        menuItems={menuItems}
        isOpen={menuOpen}
        onToggle={() => setMenuOpen(!menuOpen)}
        onMenuClick={handleMenuClick}
      />

      <main className="dashboard-main">
        <TopBar
          title="Historial del Jugador"
          playerStatus={playerStatus}
          loadingStatus={loadingStatus || isUpdatingStatus}
          onStatusChange={handleStatusChange}
          isUpdatingStatus={isUpdatingStatus}
          onMenuToggle={() => setMenuOpen(!menuOpen)}
        />

        {loading ? (
          <div style={{ color: '#fff', padding: '20px' }}>Cargando historial...</div>
        ) : (
          <section className="dashboard-grid">
            <PlayerCharts
              acwrData={acwrData}
              sessionsData={sessionsData}
              wellnessData={wellnessData}
            />

            {/* RF09.4 - Historial de Sesiones */}
            <article className="card wide-card">
              <div className="card-title">Historial de Sesiones de Entrenamiento</div>

              {/* Vista tabla para desktop */}
              <div style={{ overflowX: 'auto', marginTop: '16px' }} className="sessions-table-view">
                <table className="coach-players-table">
                  <thead>
                    <tr>
                      <th>Fecha</th>
                      <th>Tipo</th>
                      <th>Equipo</th>
                      <th>Duración</th>
                      <th>RPE</th>
                      <th>Carga</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessionsData.length === 0 ? (
                      <tr>
                        <td colSpan="6" style={{ padding: '20px', textAlign: 'center', color: '#9ca3af' }}>
                          No hay sesiones registradas.
                        </td>
                      </tr>
                    ) : (
                      sessionsData.slice(0, visibleSessions).map((s, idx) => (
                        <tr key={idx} className="coach-player-row" style={{ cursor: "default" }}>
                          <td style={{ color: "#94a3b8", fontSize: 13, fontWeight: 600 }}>
                            {new Date(s.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}
                          </td>
                          <td>
                            <span style={{
                              fontSize: 12, fontWeight: 700,
                              color: s.session_type === "collective" ? "#22d39a" : "#93c5fd",
                            }}>
                              {s.session_type === "collective" ? "Colectivo" : "Individual"}
                            </span>
                          </td>
                          <td style={{ color: "#d6e0ea" }}>{s.team_name}</td>
                          <td style={{ color: "#d6e0ea" }}>{s.duration_minutes} min</td>
                          <td style={{ fontWeight: 700, color: s.perceived_rpe >= 8 ? "#ef4444" : s.perceived_rpe >= 6 ? "#eab308" : "#22d39a" }}>
                            {s.perceived_rpe}
                          </td>
                          <td style={{ fontWeight: 700, color: "#f4f7fb" }}>{s.workload} UA</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Vista tarjetas para mobile */}
              <div className="sessions-cards-view">
                {sessionsData.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#9ca3af' }}>
                    No hay sesiones registradas.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                    {sessionsData.slice(0, visibleSessions).map((s, idx) => (
                      <div key={idx} className="session-card">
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
                            <span className="session-label">Equipo:</span>
                            <span className="session-value">{s.team_name}</span>
                          </div>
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
                )}
              </div>

              {visibleSessions < sessionsData.length && (
                <div style={{ textAlign: 'center', marginTop: '16px' }}>
                  <button
                    onClick={() => setVisibleSessions(prev => prev + 10)}
                    style={{
                      background: '#22d39a',
                      color: '#091f2e',
                      border: 'none',
                      padding: '8px 20px',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    Mostrar Más
                  </button>
                </div>
              )}
            </article>

            {/* Registro de Molestias/Dolores Reportados */}
            <article className="card wide-card">
              <div className="card-title">Historial de molestias reportadas</div>

              {/* Vista tabla para pc */}
              <div style={{ overflowX: 'auto', marginTop: '16px' }} className="sessions-table-view">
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
                    {painReportsData.length === 0 ? (
                      <tr>
                        <td colSpan="4" style={{ padding: '20px', textAlign: 'center', color: '#9ca3af' }}>
                          No tienes molestias registradas en tu mapa muscular.
                        </td>
                      </tr>
                    ) : (
                      painReportsData.slice(0, visiblePainReports).map((report) => {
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
                            <td style={{ fontWeight: 600, color: "#f4f7fb" }}>{report.body_zone_name}</td>
                            <td style={{ fontWeight: 700, color: painColor }}>{painVal} / 10</td>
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
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Vista para movil */}
              <div className="sessions-cards-view">
                {painReportsData.length === 0 ? (
                  <div style={{ padding: '20px', textAlign: 'center', color: '#9ca3af' }}>
                    No tienes molestias registradas en tu mapa muscular.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '12px', marginTop: '16px' }}>
                    {painReportsData.slice(0, visiblePainReports).map((report) => {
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
                              <span className="session-value" style={{ fontWeight: 'bold' }}>{report.body_zone_name}</span>
                            </div>
                            <div className="session-info">
                              <span className="session-label">Dolor:</span>
                              <span className="session-value" style={{ fontWeight: 'bold', color: painColor }}>{painVal}/10</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {visiblePainReports < painReportsData.length && (
                <div style={{ textAlign: 'center', marginTop: '16px' }}>
                  <button
                    onClick={() => setVisiblePainReports(prev => prev + 10)}
                    style={{
                      background: '#22d39a',
                      color: '#091f2e',
                      border: 'none',
                      padding: '8px 20px',
                      borderRadius: '8px',
                      fontWeight: 'bold',
                      cursor: 'pointer'
                    }}
                  >
                    Mostrar Más
                  </button>
                </div>
              )}
            </article>
          </section>
        )}
      </main>
    </div>
  );
}

export default Historial;
