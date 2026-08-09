import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import SideBar from "../components/auth/SideBar";
import TopBar from "../components/common/TopBar";
import ConfirmModal from "../components/common/ConfirmModal";
import { usePlayerMenu } from "../hooks/usePlayerMenu";
import { usePlayerStatus } from "../hooks/usePlayerStatus";
import "./Dashboard.css";
import "./CoachTeams.css";

const API_MY_TEAMS = "http://localhost/SportCheck/backend/api/api_join_team.php";

// ─── Iconos SVG ───────────────────────────────────────────────
const IconUsers = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
    <circle cx="9" cy="7" r="4"/>
    <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
  </svg>
);

// ─── Modal Unirse a equipo ────────────────────────────────────
function JoinModal({ userId, onClose, onJoined }) {
  const [code, setCode]   = useState("");
  const [msg, setMsg]     = useState(null);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (trimmed.length !== 6)
      return setMsg({ type: "error", text: "El código debe tener exactamente 6 caracteres." });

    setJoining(true);
    setMsg({ type: "loading", text: "Verificando código…" });
    try {
      const res  = await fetch(API_MY_TEAMS, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: parseInt(userId, 10), access_code: trimmed }),
      });
      const json = await res.json();
      if (json.success) {
        setMsg({ type: "success", text: json.message });
        setTimeout(() => { onJoined(json.team); onClose(); }, 900);
      } else {
        setMsg({ type: "error", text: json.message });
        setJoining(false);
      }
    } catch {
      setMsg({ type: "error", text: "Error de conexión con el servidor." });
      setJoining(false);
    }
  };

  return (
    <div className="coach-modal-overlay" onClick={onClose}>
      <div className="coach-modal-box" onClick={(e) => e.stopPropagation()}>
        <h2 className="coach-modal-title">Unirse a un Equipo</h2>
        <p className="coach-modal-subtitle">
          Introduce el código de 6 caracteres que te ha proporcionado tu entrenador.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="join-code">Código de acceso</label>
            <input
              id="join-code"
              type="text"
              autoFocus
              maxLength={6}
              placeholder="Ej: A3K9FX"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="training-input"
              style={{ letterSpacing: "0.25em", fontFamily: "monospace", fontSize: 20, textAlign: "center" }}
            />
          </div>
          {msg && <div className={`training-message training-message--${msg.type}`}>{msg.text}</div>}
          <div className="coach-modal-actions">
            <button type="button" className="coach-btn-ghost" onClick={onClose}>Cancelar</button>
            <button
              type="submit"
              disabled={joining || code.trim().length !== 6}
              className="primary-button coach-btn-inline"
            >
              {joining ? "Verificando…" : "Unirme"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ─── Tarjeta de equipo (visión jugador) ───────────────────────
function PlayerTeamCard({ team, onLeaveRequest, onView }) {
  return (
    <div
      className="coach-team-card"
      onClick={() => onView(team)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onView(team)}
    >
      <div className="coach-team-card-body">
        <div className="coach-team-name">{team.name}</div>

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            width: 28, height: 28, borderRadius: "50%",
            background: "linear-gradient(135deg, #22d39a44, #22d39a22)",
            border: "1px solid rgba(34,211,154,0.3)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 12, fontWeight: 700, color: "#22d39a",
          }}>
            {team.coach_name?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontSize: 12, color: "#64748b" }}>Entrenador</div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#d6e0ea" }}>{team.coach_name}</div>
          </div>
        </div>
      </div>

      <div className="coach-team-card-footer">
        <span className="coach-btn-view-hint">Ver equipo →</span>
        <button
          onClick={(e) => { e.stopPropagation(); onLeaveRequest(team); }}
          className="coach-btn-danger-sm"
          title="Abandonar equipo"
        >
          Salir
        </button>
      </div>
    </div>
  );
}

// ─── Componente principal ──────────────────────────────────────
export default function PlayerTeamsOverview() {
  const navigate = useNavigate();
  const userId   = localStorage.getItem("userId");
  
  const { menuItems, handleMenuClick } = usePlayerMenu();
  const { playerStatus, loadingStatus, isUpdatingStatus, handleStatusChange } = usePlayerStatus();

  const [teams, setTeams]           = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState(null);
  const [showJoin, setShowJoin]     = useState(false);
  const [toast, setToast]           = useState(null);
  const [leaveConfirm, setLeaveConfirm] = useState({ open: false, team: null, deleting: false });
  const [menuOpen, setMenuOpen] = useState(false);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchTeams = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const res  = await fetch(`${API_MY_TEAMS}?user_id=${userId}`);
      const json = await res.json();
      if (json.success) setTeams(json.data);
      else setError(json.message);
    } catch { setError("No se pudo conectar con el servidor."); }
    finally { setLoading(false); }
  }, [userId]);

  useEffect(() => { fetchTeams(); }, [fetchTeams]);

  const handleLeaveRequest = (team) => {
    setLeaveConfirm({ open: true, team, deleting: false });
  };

  const handleConfirmLeave = async () => {
    const { team } = leaveConfirm;
    setLeaveConfirm((prev) => ({ ...prev, deleting: true }));
    try {
      const res  = await fetch(`${API_MY_TEAMS}?user_id=${userId}&team_id=${team.id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setTeams((prev) => prev.filter((t) => t.id !== team.id));
        showToast("success", `Has abandonado el equipo "${team.name}"`);
      } else {
        showToast("error", "Error: " + json.message);
      }
    } catch {
      showToast("error", "Error de red.");
    } finally {
      setLeaveConfirm({ open: false, team: null, deleting: false });
    }
  };

  const handleView = (team) => {
    navigate(`/mis-equipos/${team.id}`, { state: { teamName: team.name, coachName: team.coach_name } });
  };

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

        {toast && (
          <div className={`save-toast save-toast--${toast.type}`} style={{ marginBottom: 16 }}>
            {toast.text}
          </div>
        )}

        <div className="coach-section-header">
          <div>
            <h2 className="coach-section-title">Mis Equipos</h2>
            <p className="coach-section-sub">
              {teams.length > 0
                ? `Perteneces a ${teams.length} ${teams.length === 1 ? "equipo" : "equipos"}`
                : "Únete a un equipo con el código de tu entrenador"}
            </p>
          </div>
          <button className="primary-button coach-btn-create" onClick={() => setShowJoin(true)}>
            + Unirme a un equipo
          </button>
        </div>

        {loading && (
          <div className="coach-feedback-row">
            <span className="coach-spinner" />
            <span className="coach-feedback-text">Cargando equipos…</span>
          </div>
        )}

        {!loading && error && (
          <div className="save-toast save-toast--error" style={{ marginBottom: 16 }}>
            ⚠ {error}
            <button onClick={fetchTeams} className="coach-btn-retry">Reintentar</button>
          </div>
        )}

        {!loading && !error && teams.length === 0 && (
          <div className="coach-empty-state">
            <div className="coach-empty-icon"><IconUsers /></div>
            <h3 className="coach-empty-title">Aún no perteneces a ningún equipo</h3>
            <p className="coach-empty-text">
              Pide el código de acceso a tu entrenador y úneteles desde aquí.
            </p>
            <button className="primary-button coach-btn-create" onClick={() => setShowJoin(true)}>
              + Unirme a mi primer equipo
            </button>
          </div>
        )}

        {!loading && !error && teams.length > 0 && (
          <div className="coach-teams-grid">
            {teams.map((team) => (
              <PlayerTeamCard
                key={team.id}
                team={team}
                onLeaveRequest={handleLeaveRequest}
                onView={handleView}
              />
            ))}
          </div>
        )}
      </main>

      {showJoin && (
        <JoinModal
          userId={userId}
          onClose={() => setShowJoin(false)}
          onJoined={(newTeam) => setTeams((prev) => [newTeam, ...prev])}
        />
      )}

      <ConfirmModal
        isOpen={leaveConfirm.open}
        title="Abandonar equipo"
        message={`¿Estás seguro de que quieres abandonar el equipo "${leaveConfirm.team?.name}"?`}
        confirmText="Abandonar"
        cancelText="Cancelar"
        onConfirm={handleConfirmLeave}
        onCancel={() => setLeaveConfirm({ open: false, team: null, deleting: false })}
        isLoading={leaveConfirm.deleting}
        isDestructive={true}
      />
    </div>
  );
}
