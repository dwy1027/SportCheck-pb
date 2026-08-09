import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import SideBar from "../components/auth/SideBar";
import TopBar from "../components/common/TopBar";
import ConfirmModal from "../components/common/ConfirmModal";
import "./Dashboard.css";
import "./CoachTeams.css";

const API_URL = "http://localhost/SportCheck/backend/api/api_teams.php";

// ── Icono papelera SVG ────────────────────────────────────────
const IconTrash = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14H6L5 6" />
    <path d="M10 11v6M14 11v6" />
    <path d="M9 6V4h6v2" />
  </svg>
);

const IconCopy = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2"/>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
  </svg>
);

// ── Botón copiar código de acceso (reutilizable) ────────────────
function CopyCodeButton({ code }) {
  const [copied, setCopied] = React.useState(false);
  const timer = React.useRef(null);

  const handleCopy = (e) => {
    e.stopPropagation(); // evita que la tarjeta se clique
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <button
      className={`coach-copy-btn ${copied ? "copied" : ""}`}
      onClick={handleCopy}
      title="Copiar código de acceso"
    >
      <IconCopy /> {copied ? "✓ ¡Copiado!" : code}
    </button>
  );
}

// ── Modal crear equipo ────────────────────────────────────────
function CreateTeamModal({ onClose, onConfirm, isLoading }) {
  const [teamName, setTeamName] = useState("");

  useEffect(() => {
    const handler = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (teamName.trim()) onConfirm(teamName.trim());
  };

  return (
    <div className="coach-modal-overlay" onClick={onClose}>
      <div className="coach-modal-box" onClick={(e) => e.stopPropagation()}>
        <h2 className="coach-modal-title">Nuevo Equipo</h2>
        <p className="coach-modal-subtitle">
          Se generará un <strong>código de acceso único</strong> automáticamente para compartir con tus jugadores.
        </p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="input-team-name">Nombre del equipo</label>
            <input
              id="input-team-name"
              type="text"
              autoFocus
              maxLength={100}
              placeholder="Ej: Juvenil A, Senior Masculino…"
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              className="training-input"
            />
          </div>
          <div className="coach-modal-actions">
            <button type="button" id="btn-modal-cancel" onClick={onClose} className="coach-btn-ghost">
              Cancelar
            </button>
            <button
              type="submit"
              id="btn-modal-confirm"
              disabled={!teamName.trim() || isLoading}
              className="primary-button coach-btn-inline"
            >
              {isLoading ? "Creando…" : "✓ Crear Equipo"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Tarjeta de equipo ─────────────────────────────────────────
function TeamCard({ team, onDeleteRequest, onViewDetail }) {
  return (
    <div
      className="coach-team-card"
      onClick={() => onViewDetail(team)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onViewDetail(team)}
    >
      <div className="coach-team-card-body">
        <div className="coach-team-name">{team.name}</div>

        <div className="coach-access-badge">
          <span className="coach-access-label">Código de acceso</span>
          <CopyCodeButton code={team.access_code} />
        </div>

        <div className="coach-player-count">
          <span className="coach-player-count-num">{team.player_count ?? 0}</span>
          <span className="coach-player-count-label">
            &nbsp;{Number(team.player_count) === 1 ? "Jugador" : "Jugadores"}
          </span>
        </div>
      </div>

      <div className="coach-team-card-footer">
        <span className="coach-btn-view-hint">Ver equipo →</span>
        <button
          id={`btn-delete-team-${team.id}`}
          onClick={(e) => { e.stopPropagation(); onDeleteRequest(team); }}
          className="coach-btn-danger-sm"
          title="Eliminar equipo"
        >
          <IconTrash /> Eliminar
        </button>
      </div>
    </div>
  );
}

// ── Componente principal ──────────────────────────────────────
export default function CoachTeamsOverview() {
  const navigate = useNavigate();
  const coachId = parseInt(localStorage.getItem("userId"), 10);

  const [equipos, setEquipos]           = useState([]);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const [showModal, setShowModal]       = useState(false);
  const [creatingTeam, setCreatingTeam] = useState(false);
  const [toast, setToast]               = useState(null); // { type, text }
  const [confirm, setConfirm]           = useState({ open: false, team: null, deleting: false });
  const [menuOpen, setMenuOpen] = useState(false);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const menuItems = ["Mis Equipos", "Alertas"];

  // ── Fetch equipos ───────────────────────────────────────────
  const fetchEquipos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}?coach_id=${coachId}`, { credentials: "include" });
      const json = await res.json();
      if (json.success) setEquipos(json.data);
      else setError(json.message ?? "Error al cargar los equipos.");
    } catch {
      setError("No se pudo conectar con el servidor. Verifica que XAMPP esté activo.");
    } finally {
      setLoading(false);
    }
  }, [coachId]);

  useEffect(() => { fetchEquipos(); }, [fetchEquipos]);

  // ── Crear equipo (POST) ─────────────────────────────────────
  const handleCreateTeam = async (name) => {
    setCreatingTeam(true);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, coach_id: coachId }),
      });
      const json = await res.json();
      if (json.success) {
        setEquipos((prev) => [json.data, ...prev]);
        setShowModal(false);
        showToast("success", "Equipo creado correctamente.");
      } else {
        showToast("error", "Error al crear el equipo: " + json.message);
      }
    } catch {
      showToast("error", "Error de red al crear el equipo.");
    } finally {
      setCreatingTeam(false);
    }
  };

  // ── Solicitar confirmación para eliminar ────────────────────
  const handleDeleteRequest = (team) => {
    setConfirm({ open: true, team, deleting: false });
  };

  // ── Eliminar equipo (DELETE) ────────────────────────────────
  const handleConfirmDelete = async () => {
    const { team } = confirm;
    setConfirm((prev) => ({ ...prev, deleting: true }));
    try {
      const res = await fetch(`${API_URL}?id=${team.id}&coach_id=${coachId}`, {
        method: "DELETE",
        credentials: "include",
      });
      const json = await res.json();
      if (json.success) {
        setEquipos((prev) => prev.filter((eq) => eq.id !== team.id));
        showToast("success", `Equipo "${team.name}" eliminado.`);
      } else {
        showToast("error", "Error al eliminar: " + json.message);
      }
    } catch {
      showToast("error", "Error de red al eliminar el equipo.");
    } finally {
      setConfirm({ open: false, team: null, deleting: false });
    }
  };

  // ── Ver detalle del equipo ──────────────────────────────────
  const handleViewDetail = (team) => {
    navigate(`/coach/teams/${team.id}`, {
      state: { teamName: team.name, accessCode: team.access_code },
    });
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
        <TopBar title="Panel del Entrenador" onMenuToggle={() => setMenuOpen(!menuOpen)} />

        {toast && (
          <div className={`save-toast save-toast--${toast.type}`} style={{ marginBottom: 16 }}>
            {toast.text}
          </div>
        )}

        {/* Cabecera de sección Mis Equipos */}
        <div className="coach-section-header">
          <div>
            <h2 className="coach-section-title">Mis Equipos</h2>
            <p className="coach-section-sub">
              {equipos.length > 0
                ? `${equipos.length} ${equipos.length === 1 ? "equipo gestionado" : "equipos gestionados"}`
                : "Crea tu primer equipo y comparte el código con tus jugadores"}
            </p>
          </div>
          <button
            id="btn-create-team"
            className="primary-button coach-btn-create"
            onClick={() => setShowModal(true)}
          >
            + Crear Nuevo Equipo
          </button>
        </div>

        {/* Estados de carga / error / vacío / grid */}
        {loading && (
          <div className="coach-feedback-row">
            <span className="coach-spinner" />
            <span className="coach-feedback-text">Cargando equipos…</span>
          </div>
        )}

        {!loading && error && (
          <div className="save-toast save-toast--error" style={{ marginBottom: 16 }}>
            ⚠ Error: {error}
            <button onClick={fetchEquipos} className="coach-btn-retry">Reintentar</button>
          </div>
        )}

        {!loading && !error && equipos.length === 0 && (
          <div className="coach-empty-state">
            <div className="coach-empty-icon">🏆</div>
            <h3 className="coach-empty-title">No tienes equipos todavía</h3>
            <p className="coach-empty-text">
              Crea tu primer equipo y comparte el código de acceso con tus jugadores.
            </p>
            <button
              id="btn-empty-create"
              className="primary-button coach-btn-create"
              onClick={() => setShowModal(true)}
            >
              + Crear mi primer equipo
            </button>
          </div>
        )}

        {!loading && !error && equipos.length > 0 && (
          <div className="coach-teams-grid">
            {equipos.map((eq) => (
              <TeamCard
                key={eq.id}
                team={eq}
                onDeleteRequest={handleDeleteRequest}
                onViewDetail={handleViewDetail}
              />
            ))}
          </div>
        )}
      </main>

      {showModal && (
        <CreateTeamModal
          onClose={() => setShowModal(false)}
          onConfirm={handleCreateTeam}
          isLoading={creatingTeam}
        />
      )}

      <ConfirmModal
        isOpen={confirm.open}
        title="Eliminar equipo"
        message={`¿Estás seguro de que quieres eliminar el equipo "${confirm.team?.name}"? Esta acción no se puede deshacer.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirm({ open: false, team: null, deleting: false })}
        isLoading={confirm.deleting}
        isDestructive={true}
      />
    </div>
  );
}
