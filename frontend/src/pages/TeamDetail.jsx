import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import SideBar from "../components/auth/SideBar";
import TopBar from "../components/common/TopBar";
import ConfirmModal from "../components/common/ConfirmModal";
import "./Dashboard.css";
import "./CoachTeams.css";

const API_TEAMS = "http://localhost/SportCheck/backend/api/api_teams.php";
const API_PLAYERS = "http://localhost/SportCheck/backend/api/api_team_players.php";
const API_SESSIONS = "http://localhost/SportCheck/backend/api/api_sessions.php";

// ─── Constants ────────────────────────────────────────────────
const STATUS_LABELS = { fit: "Activo", injured: "Lesionado", inactive: "Inactivo" };
const STATUS_CLASS = { fit: "coach-badge-fit", injured: "coach-badge-injured", inactive: "coach-badge-inactive" };

// ─── Icones SVG ───────────────────────────────────────────────
const IconTrash = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" />
  </svg>
);
const IconEdit = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
);
const IconCopy = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
);

// ─── Modal Nova/Editar Sessió ──────────────────────────────────
function SessionModal({ teamId, coachId, session, onClose, onSaved }) {
  const isEdit = Boolean(session);
  const today = new Date().toISOString().slice(0, 10);

  const [date, setDate] = useState(session?.date?.slice(0, 10) ?? today);
  const [duration, setDuration] = useState(session?.duration_minutes ?? "");
  const [rpe, setRpe] = useState(session?.estimated_rpe ?? 5);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  // Estados para selección individual de jugadores
  const [players, setPlayers] = useState([]);
  const [loadingPlayers, setLoadingPlayers] = useState(false);
  const [isAllPlayers, setIsAllPlayers] = useState(true);
  const [selectedPlayerIds, setSelectedPlayerIds] = useState(new Set());

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  // Carga de jugadores y asignación previa (si es edición)
  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        setLoadingPlayers(true);
        const resPlayers = await fetch(`${API_PLAYERS}?team_id=${teamId}`, { credentials: "include" });
        const jsonPlayers = await resPlayers.json();
        if (!active) return;

        if (jsonPlayers.success) {
          const allPlayers = jsonPlayers.data || [];
          setPlayers(allPlayers);

          if (isEdit && session?.id) {
            const resSession = await fetch(`${API_SESSIONS}?session_id=${session.id}`, { credentials: "include" });
            const jsonSession = await resSession.json();
            if (jsonSession.success && jsonSession.player_ids) {
              const assignedIds = jsonSession.player_ids.map(Number);
              const allTeamMemberIds = allPlayers.map(p => Number(p.id));

              // Si todos los miembros del equipo están asignados, marcamos "Todos" como activo
              const hasAllMembers = allTeamMemberIds.length > 0 && allTeamMemberIds.every(id => assignedIds.includes(id));
              if (hasAllMembers) {
                setIsAllPlayers(true);
                setSelectedPlayerIds(new Set(allTeamMemberIds));
              } else {
                setIsAllPlayers(false);
                setSelectedPlayerIds(new Set(assignedIds));
              }
            }
          } else {
            // Por defecto solo los jugadores ACTIVOS (fit) quedan seleccionados.
            // Lesionados e inactivos empiezan desmarcados.
            const fitIds = allPlayers
              .filter(p => (p.status ?? 'fit') === 'fit')
              .map(p => Number(p.id));
            setSelectedPlayerIds(new Set(fitIds));
          }
        }
      } catch (err) {
        console.error("Error al cargar jugadores:", err);
      } finally {
        if (active) setLoadingPlayers(false);
      }
    };

    loadData();
    return () => { active = false; };
  }, [teamId, session, isEdit]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!date) return setMsg({ type: "error", text: "Introdueix una data." });
    if (!duration || duration < 1) return setMsg({ type: "error", text: "La durada ha de ser > 0 minuts." });
    if (!isAllPlayers && selectedPlayerIds.size === 0) {
      return setMsg({ type: "error", text: "Selecciona al menos un jugador." });
    }

    setSaving(true);
    setMsg({ type: "loading", text: isEdit ? "Actualitzant sessió…" : "Guardant sessió…" });

    try {
      const payload = {
        ...(isEdit ? { session_id: session.id } : { team_id: parseInt(teamId, 10) }),
        coach_id: coachId,
        date,
        duration_minutes: parseInt(duration, 10),
        estimated_rpe: rpe,
        player_ids: isAllPlayers ? null : Array.from(selectedPlayerIds),
      };

      const res = await fetch(API_SESSIONS, {
        method: isEdit ? "PUT" : "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);

      setMsg({ type: "success", text: `✅ ${json.message}` });
      setTimeout(() => { onSaved(); onClose(); }, 900);
    } catch (err) {
      setMsg({ type: "error", text: "Error: " + (err.message || "No se ha podido guardar.") });
      setSaving(false);
    }
  };

  return (
    <div className="coach-modal-overlay" onClick={onClose}>
      <div className="coach-modal-box" onClick={(e) => e.stopPropagation()}>
        <h2 className="coach-modal-title">
          {isEdit ? "Editar Sesión" : "Nueva Sesión Colectiva"}
        </h2>
        <p className="coach-modal-subtitle">
          {isAllPlayers
            ? "Se registrará para todos los jugadores activos del equipo automáticamente."
            : "Los jugadores lesionados e inactivos empiezan desmarcados. Puedes marcarlos igualmente si lo deseas."}
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="session-date">Fecha</label>
            <input id="session-date" type="date" className="training-input"
              value={date} onChange={(e) => setDate(e.target.value)} />
          </div>

          <div className="form-group">
            <label htmlFor="session-duration">Duración (minutos)</label>
            <input id="session-duration" type="number" min="1" max="300"
              className="training-input" placeholder="Ej: 90"
              value={duration} onChange={(e) => setDuration(e.target.value)} />
          </div>

          <div className="form-group">
            <label htmlFor="session-rpe">
              RPE {isEdit ? "registrado" : "esperado"} &nbsp;
              <span className="rpe-value">{rpe}</span>
            </label>
            <div className="slider-wrapper">
              <input id="session-rpe" type="range" min="1" max="10"
                className="rpe-slider" value={rpe}
                onChange={(e) => setRpe(Number(e.target.value))} />
            </div>
            <div className="coach-rpe-labels">
              <span>1 — Molt fàcil</span><span>10 — Màxim</span>
            </div>
          </div>

          {/* Toggle "Todos" y Lista de Selección de Jugadores */}
          <div className="form-group">
            <div className="todos-toggle-container">
              <span className="todos-toggle-label">
                {isAllPlayers ? "Todos los jugadores" : "Selección individual"}
              </span>
              <button
                type="button"
                className={`todos-toggle-btn ${!isAllPlayers ? 'todos-active' : ''}`}
                onClick={() => setIsAllPlayers(!isAllPlayers)}
              >
                {isAllPlayers ? "Seleccionar" : "Todos"}
              </button>
            </div>

            {!isAllPlayers && (
              <div className="player-checklist-wrapper">
                <div className="player-checklist-header">
                  <span className="selected-count">
                    Seleccionados: {selectedPlayerIds.size} de {players.length}
                  </span>
                  <div className="player-checklist-actions">
                    <button
                      type="button"
                      className="checklist-action-btn"
                      onClick={() => {
                        const allIds = players.map(p => Number(p.id));
                        setSelectedPlayerIds(new Set(allIds));
                      }}
                    >
                      Seleccionar todo
                    </button>
                    <button
                      type="button"
                      className="checklist-action-btn"
                      onClick={() => setSelectedPlayerIds(new Set())}
                    >
                      Desmarcar todos
                    </button>
                  </div>
                </div>

                {loadingPlayers ? (
                  <div className="coach-feedback-row" style={{ padding: '12px 0', justifyContent: 'center' }}>
                    <span className="coach-spinner" style={{ width: 16, height: 16 }} />
                    <span className="coach-feedback-text">Cargando jugadores...</span>
                  </div>
                ) : players.length === 0 ? (
                  <p className="no-players-text">No hay jugadores en el equipo.</p>
                ) : (
                  <div className="player-checklist-scroll">
                    {players.map((player) => {
                      const playerId = Number(player.id);
                      const isChecked = selectedPlayerIds.has(playerId);
                      const playerStatus = player.status ?? 'fit';
                      const isUnavailable = playerStatus === 'injured' || playerStatus === 'inactive';
                      return (
                        <label key={playerId} className={`player-checkbox-row ${isChecked ? 'checked' : ''}`}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              const newSelected = new Set(selectedPlayerIds);
                              if (newSelected.has(playerId)) {
                                newSelected.delete(playerId);
                              } else {
                                newSelected.add(playerId);
                              }
                              setSelectedPlayerIds(newSelected);
                            }}
                            className="hidden-checkbox"
                          />
                          <div className="player-checkbox-info">
                            <div className="player-avatar-mini">
                              {player.profile_image ? (
                                <img
                                  src={`http://localhost/SportCheck/backend/uploads/profiles/${player.profile_image}`}
                                  alt={player.name}
                                  className="avatar-img-mini"
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                    e.target.nextSibling.style.display = 'flex';
                                  }}
                                />
                              ) : null}
                              <span className="avatar-initial-mini" style={{ display: player.profile_image ? 'none' : 'flex' }}>
                                {player.name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <span className="player-name-label">{player.name}</span>
                            {/* Badge de estado — visible para lesionados e inactivos */}
                            {isUnavailable && (
                              <span className={`coach-status-badge ${STATUS_CLASS[playerStatus]}`} style={{ fontSize: 10, padding: '2px 7px' }}>
                                {STATUS_LABELS[playerStatus]}
                              </span>
                            )}
                          </div>
                          <div className="custom-checkbox">
                            {isChecked && (
                              <svg width="10" height="8" viewBox="0 0 10 8" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M1.5 4L4 6.5L8.5 1.5" stroke="#07131f" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            )}
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {duration && (
            <div className="training-workload-preview" style={{ marginTop: 15 }}>
              Carga estimada: {Number(duration) * rpe} UA
            </div>
          )}

          {msg && (
            <div className={`training-message training-message--${msg.type}`} style={{ marginTop: 12 }}>{msg.text}</div>
          )}

          <div className="coach-modal-actions" style={{ marginTop: 18 }}>
            <button type="button" onClick={onClose} className="coach-btn-ghost">Cancelar</button>
            <button type="submit" disabled={saving} className="primary-button coach-btn-inline">
              {saving ? "Guardando…" : (isEdit ? "Actualizar" : "Guardar Sesión")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Modal Editar Equipo ───────────────────────────────────────
function EditTeamModal({ initialName, teamId, coachId, onClose, onSaved }) {
  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return setError("El nombre no puede estar vacío.");
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(API_TEAMS, {
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: teamId, coach_id: coachId, name: name.trim() }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.message);
      onSaved(json.name);
      onClose();
    } catch (err) {
      setError("Error: " + (err.message || "No se ha podido actualizar."));
      setSaving(false);
    }
  };

  return (
    <div className="coach-modal-overlay" onClick={onClose}>
      <div className="coach-modal-box" onClick={(e) => e.stopPropagation()}>
        <h2 className="coach-modal-title">Editar Nombre del Equipo</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="edit-team-name">Nombre del equipo</label>
            <input id="edit-team-name" type="text" autoFocus maxLength={100}
              className="training-input" value={name}
              onChange={(e) => setName(e.target.value)} />
          </div>
          {error && (
            <div className="training-message training-message--error" style={{ marginTop: 12 }}>
              {error}
            </div>
          )}
          <div className="coach-modal-actions">
            <button type="button" onClick={onClose} className="coach-btn-ghost">Cancelar</button>
            <button type="submit" disabled={saving || !name.trim()} className="primary-button coach-btn-inline">
              {saving ? "Guardando…" : "Guardar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Modal Añadir Jugador por Email ───────────────────────────
function AddPlayerModal({ teamId, coachId, onClose, onAdded }) {
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setMsg({ type: "error", text: "Introduce el correo del jugador." });
      return;
    }

    setSaving(true);
    setMsg({ type: "loading", text: "Añadiendo jugador…" });

    try {
      const res = await fetch(API_PLAYERS, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          team_id: parseInt(teamId, 10),
          coach_id: coachId,
          email: cleanEmail,
        }),
      });

      const json = await res.json();
      if (!json.success) throw new Error(json.message);

      setMsg({ type: "success", text: "✅ " + json.message });
      setTimeout(() => {
        onAdded();
        onClose();
      }, 700);
    } catch (err) {
      setMsg({ type: "error", text: "Error: " + (err.message || "No se ha podido añadir.") });
      setSaving(false);
    }
  };

  return (
    <div className="coach-modal-overlay" onClick={onClose}>
      <div className="coach-modal-box" onClick={(e) => e.stopPropagation()}>
        <h2 className="coach-modal-title">Añadir jugador</h2>
        <p className="coach-modal-subtitle">
          Introduce el correo del jugador. Si existe en la base de datos y tiene rol de jugador,
          se añadirá al equipo.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="add-player-email">Correo del jugador</label>
            <input
              id="add-player-email"
              type="email"
              autoFocus
              className="training-input"
              placeholder="jugador@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {msg && (
            <div className={`training-message training-message--${msg.type}`} style={{ marginTop: 12 }}>
              {msg.text}
            </div>
          )}

          <div className="coach-modal-actions" style={{ marginTop: 18 }}>
            <button type="button" onClick={onClose} className="coach-btn-ghost">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="primary-button coach-btn-inline">
              {saving ? "Añadiendo…" : "Añadir jugador"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Tab: Jugadores ───────────────────────────────────────────
function PlayersTab({ teamId, coachId, onNavigatePlayer }) {
  const [players, setPlayers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, player: null, deleting: false });
  const [showAddPlayer, setShowAddPlayer] = useState(false);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchPlayers = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`${API_PLAYERS}?team_id=${teamId}`, { credentials: "include" });
      const json = await res.json();
      if (json.success) setPlayers(json.data);
      else setError(json.message);
    } catch {
      setError("Error de conexión.");
    } finally {
      setLoading(false);
    }
  }, [teamId]);

  useEffect(() => { fetchPlayers(); }, [fetchPlayers]);

  const handleRemoveRequest = (player) => {
    setConfirm({ open: true, player, deleting: false });
  };

  const handleConfirmRemove = async () => {
    const { player } = confirm;
    setConfirm((prev) => ({ ...prev, deleting: true }));
    try {
      const res = await fetch(`${API_PLAYERS}?team_id=${teamId}&player_id=${player.id}`,
        { method: "DELETE", credentials: "include" });
      const json = await res.json();
      if (json.success) {
        setPlayers((p) => p.filter((x) => x.id !== player.id));
        showToast("success", `${player.name} ha sido eliminado del equipo.`);
      } else {
        showToast("error", "Error: " + json.message);
      }
    } catch {
      showToast("error", "Error de red.");
    } finally {
      setConfirm({ open: false, player: null, deleting: false });
    }
  };

  const handlePlayerAdded = () => {
    fetchPlayers();
    showToast("success", "Jugador añadido correctamente.");
  };

  if (loading) return (
    <div className="coach-feedback-row">
      <span className="coach-spinner" /><span className="coach-feedback-text">Cargando jugadores…</span>
    </div>
  );

  if (error) return (
    <div className="save-toast save-toast--error">
      ⚠ {error} <button onClick={fetchPlayers} className="coach-btn-retry">Reintentar</button>
    </div>
  );

  if (players.length === 0) return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
        <button className="primary-button coach-btn-create" onClick={() => setShowAddPlayer(true)}>
          + Añadir jugador
        </button>
      </div>

      {toast && (
        <div className={`save-toast save-toast--${toast.type}`} style={{ marginBottom: 12 }}>
          {toast.text}
        </div>
      )}

      <div className="coach-empty-state" style={{ minHeight: 200 }}>
        <div className="coach-empty-icon">👥</div>
        <p className="coach-empty-text">
          Aún no hay jugadores.<br />
          Puedes compartir el código de acceso o añadir un jugador por correo.
        </p>
      </div>

      {showAddPlayer && (
        <AddPlayerModal
          teamId={teamId}
          coachId={coachId}
          onClose={() => setShowAddPlayer(false)}
          onAdded={handlePlayerAdded}
        />
      )}
    </>
  );

  return (
    <>
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
        <button className="primary-button coach-btn-create" onClick={() => setShowAddPlayer(true)}>
          + Añadir jugador
        </button>
      </div>

      {toast && (
        <div className={`save-toast save-toast--${toast.type}`} style={{ marginBottom: 12 }}>
          {toast.text}
        </div>
      )}

      <div className="coach-table-wrapper">
        <table className="coach-players-table">
          <thead>
            <tr><th>Jugador</th><th>Estado</th><th>Semáforo IGR</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {players.map((p) => (
              <tr key={p.id} className="coach-player-row" onClick={() => onNavigatePlayer(p.id)} title="Ver detalle">
                <td className="coach-player-name">{p.name}</td>
                <td>
                  <span className={`coach-status-badge ${STATUS_CLASS[p.status] ?? "coach-badge-fit"}`}>
                    {STATUS_LABELS[p.status] ?? p.status}
                  </span>
                </td>
                <td>
                  {p.has_igr_data
                    ? (() => {
                      const igr = p.igr;
                      const dotClass = igr === 'green' ? 'coach-igr-green' : igr === 'yellow' ? 'coach-igr-yellow' : 'coach-igr-red';
                      const label = igr === 'green' ? 'Bien' : igr === 'yellow' ? 'Precaución' : 'Necesita descanso';
                      return (
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <span className={`coach-igr-dot ${dotClass}`} />
                          <span style={{ fontSize: 13 }}>{label}</span>
                        </span>
                      );
                    })()
                    : <span className="coach-igr-collecting">🔵 Recopilando ({p.wellness_count ?? 0}/28)</span>
                  }
                </td>
                <td>
                  <button className="coach-btn-danger-sm"
                    onClick={(e) => { e.stopPropagation(); handleRemoveRequest(p); }}
                    title="Expulsar jugador">
                    <IconTrash /> Expulsar
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmModal
        isOpen={confirm.open}
        title="Expulsar jugador"
        message={`¿Estás seguro de que quieres expulsar a "${confirm.player?.name}" del equipo?`}
        confirmText="Expulsar"
        cancelText="Cancelar"
        onConfirm={handleConfirmRemove}
        onCancel={() => setConfirm({ open: false, player: null, deleting: false })}
        isLoading={confirm.deleting}
        isDestructive={true}
      />

      {showAddPlayer && (
        <AddPlayerModal
          teamId={teamId}
          coachId={coachId}
          onClose={() => setShowAddPlayer(false)}
          onAdded={handlePlayerAdded}
        />
      )}
    </>
  );
}

// ─── Tab: Historial de Sessions ───────────────────────────────
function SessionsTab({ teamId, coachId, onNewSession }) {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editSession, setEditSession] = useState(null);
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState({ open: false, sessionId: null, deleting: false });

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchSessions = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res = await fetch(`${API_SESSIONS}?team_id=${teamId}`, { credentials: "include" });
      const json = await res.json();
      if (json.success) setSessions(json.data);
      else setError(json.message);
    } catch { setError("Error de conexión."); }
    finally { setLoading(false); }
  }, [teamId]);

  useEffect(() => { fetchSessions(); }, [fetchSessions]);

  const handleDeleteRequest = (sessionId) => {
    setConfirm({ open: true, sessionId, deleting: false });
  };

  const handleConfirmDelete = async () => {
    const { sessionId } = confirm;
    setConfirm((prev) => ({ ...prev, deleting: true }));
    try {
      const res = await fetch(`${API_SESSIONS}?session_id=${sessionId}&coach_id=${coachId}`,
        { method: "DELETE", credentials: "include" });
      const json = await res.json();
      if (json.success) {
        setSessions((s) => s.filter((x) => x.id !== sessionId));
        showToast("success", "Sesión eliminada correctamente.");
      } else {
        showToast("error", "Error: " + json.message);
      }
    } catch {
      showToast("error", "Error de red.");
    } finally {
      setConfirm({ open: false, sessionId: null, deleting: false });
    }
  };

  if (loading) return (
    <div className="coach-feedback-row">
      <span className="coach-spinner" /><span className="coach-feedback-text">Cargando sesiones…</span>
    </div>
  );
  if (error) return (
    <div className="save-toast save-toast--error">
      ⚠ {error} <button onClick={fetchSessions} className="coach-btn-retry">Reintentar</button>
    </div>
  );

  return (
    <>
      {toast && (
        <div className={`save-toast save-toast--${toast.type}`} style={{ marginBottom: 12 }}>
          {toast.text}
        </div>
      )}
      {sessions.length === 0 ? (
        <div className="coach-empty-state" style={{ minHeight: 200 }}>
          <div className="coach-empty-icon">📋</div>
          <p className="coach-empty-text">Aún no hay sesiones registradas.<br />Crea la primera con el botón superior.</p>
        </div>
      ) : (
        <div className="coach-table-wrapper">
          <table className="coach-players-table">
            <thead>
              <tr><th>Fecha</th><th>Duración</th><th>RPE</th><th>Carga</th><th>Acciones</th></tr>
            </thead>
            <tbody>
              {sessions.map((s) => {
                const workload = s.duration_minutes * (s.estimated_rpe ?? 5);
                const rpeColor = s.estimated_rpe >= 8 ? "#ef4444" : s.estimated_rpe >= 6 ? "#eab308" : "#22d39a";
                return (
                  <tr key={s.id} className="coach-player-row" style={{ cursor: "default" }}>
                    <td className="coach-session-date">
                      {new Date(s.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" })}
                    </td>
                    <td>{s.duration_minutes} min</td>
                    <td><span style={{ fontWeight: 700, color: rpeColor }}>{s.estimated_rpe ?? "—"}</span></td>
                    <td style={{ fontWeight: 700 }}>{workload || "—"} UA</td>
                    <td>
                      <div className="coach-session-actions">
                        <button className="coach-btn-edit-sm"
                          onClick={() => setEditSession(s)} title="Editar sesión">
                          <IconEdit /> Editar
                        </button>
                        <button className="coach-btn-danger-sm"
                          onClick={() => handleDeleteRequest(s.id)} title="Eliminar sesión">
                          <IconTrash /> Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {editSession && (
        <SessionModal
          teamId={teamId}
          coachId={coachId}
          session={editSession}
          onClose={() => setEditSession(null)}
          onSaved={fetchSessions}
        />
      )}

      <ConfirmModal
        isOpen={confirm.open}
        title="Eliminar sesión"
        message="¿Estás seguro de que quieres eliminar esta sesión? Esta acción no se puede deshacer."
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, sessionId: null, deleting: false })}
        isLoading={confirm.deleting}
        isDestructive={true}
      />
    </>
  );
}

// ─── Botón copiar código ────────────────────────────────────────
function CopyCodeButton({ code }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);

  const handleCopy = (e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <button className={`coach-copy-btn ${copied ? "copied" : ""}`} onClick={handleCopy}
      title="Copiar código de acceso">
      <IconCopy /> {copied ? "✓ ¡Copiado!" : code}
    </button>
  );
}

// ─── Componente principal ──────────────────────────────────────
export default function TeamDetail() {
  const navigate = useNavigate();
  const { teamId } = useParams();
  const location = useLocation();
  const coachId = parseInt(localStorage.getItem("userId"), 10);

  const [teamName, setTeamName] = useState(location.state?.teamName ?? `Equipo #${teamId}`);
  const [accessCode] = useState(location.state?.accessCode ?? "");
  const [activeTab, setActiveTab] = useState("players");   // "players" | "sessions"
  const [showNewSession, setShowNewSession] = useState(false);
  const [showEditTeam, setShowEditTeam] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const menuItems = ["Mis Equipos"];

  const handleNavigatePlayer = (playerId) => {
    navigate(`/coach/player/${playerId}`, { state: { teamId, teamName } });
  };

  return (
    <div className="dashboard-layout">
      <SideBar menuItems={menuItems} isOpen={menuOpen} onToggle={() => setMenuOpen(!menuOpen)} onMenuClick={(item) => {
        if (item === "Mis Equipos") navigate("/coach/teams");
      }} />

      <main className="dashboard-main">
        <TopBar title="Panel del Entrenador" onMenuToggle={() => setMenuOpen(!menuOpen)} />

        {/* Cabecera del equipo */}
        <div className="coach-section-header">
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <button id="btn-back-teams" className="coach-btn-ghost"
              onClick={() => navigate("/coach/teams")}>
              ← Mis Equipos
            </button>
            <h2 className="coach-section-title" style={{ margin: 0 }}>{teamName}</h2>
            <button className="coach-btn-edit-sm" onClick={() => setShowEditTeam(true)}
              title="Editar nombre del equipo">
              <IconEdit /> Editar
            </button>
            {accessCode && <CopyCodeButton code={accessCode} />}
          </div>

          <button id="btn-new-session" className="primary-button coach-btn-create"
            onClick={() => { setShowNewSession(true); }}>
            + Nueva Sesión Colectiva
          </button>
        </div>

        {/* Tabs */}
        <div className="coach-tabs">
          <button
            className={`coach-tab-btn ${activeTab === "players" ? "active" : ""}`}
            onClick={() => setActiveTab("players")}
          >
            Jugadores
          </button>
          <button
            className={`coach-tab-btn ${activeTab === "sessions" ? "active" : ""}`}
            onClick={() => setActiveTab("sessions")}
          >
            Historial de Sesiones
          </button>
        </div>

        {/* Contingut del tab actiu */}
        {activeTab === "players" && (
          <PlayersTab
            teamId={teamId}
            coachId={coachId}
            onNavigatePlayer={handleNavigatePlayer}
          />
        )}
        {activeTab === "sessions" && (
          <SessionsTab
            teamId={teamId}
            coachId={coachId}
          />
        )}
      </main>

      {/* Modal nova sessió */}
      {showNewSession && (
        <SessionModal
          teamId={teamId}
          coachId={coachId}
          session={null}
          onClose={() => setShowNewSession(false)}
          onSaved={() => {
            setShowNewSession(false);
            setActiveTab("sessions"); // canvia al tab sessions per veure-la
          }}
        />
      )}

      {/* Modal editar nom equip */}
      {showEditTeam && (
        <EditTeamModal
          initialName={teamName}
          teamId={parseInt(teamId, 10)}
          coachId={coachId}
          onClose={() => setShowEditTeam(false)}
          onSaved={(newName) => setTeamName(newName)}
        />
      )}
    </div>
  );
}