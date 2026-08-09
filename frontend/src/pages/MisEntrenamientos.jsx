import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import "./MisEntrenamientos.css";
import SideBar from "../components/auth/SideBar";
import TopBar from "../components/common/TopBar";
import ConfirmModal from "../components/common/ConfirmModal";
import { usePlayerMenu } from "../hooks/usePlayerMenu";
import { usePlayerStatus } from "../hooks/usePlayerStatus";

// ── helpers ──────────────────────────────────────────────────────────────────
const BASE = "http://localhost/SportCheck/backend/api";

function fmtDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" });
}

function rpeColor(rpe) {
  const n = Number(rpe);
  if (n <= 3) return "green";
  if (n <= 6) return "yellow";
  if (n <= 8) return "orange";
  return "red";
}

function workloadBadge(workload) {
  const w = Number(workload);
  if (w < 200) return { label: "Ligera", cls: "badge-low" };
  if (w < 400) return { label: "Moderada", cls: "badge-mid" };
  if (w < 600) return { label: "Alta", cls: "badge-high" };
  return { label: "Muy alta", cls: "badge-vhigh" };
}

// ── RPE mini-ring ─────────────────────────────────────────────────────────────
function RpeRing({ rpe }) {
  const n = Number(rpe) || 0;
  const pct = (n / 10) * 100;
  const color = rpeColor(n);
  const colorMap = { green: "#22d39a", yellow: "#eab308", orange: "#f59e0b", red: "#ef4444" };
  const hex = colorMap[color] || "#22d39a";
  const r = 18;
  const circ = 2 * Math.PI * r;
  const dash = (pct / 100) * circ;

  return (
    <div className="ent-rpe-ring" title={`RPE ${n}`}>
      <svg width="46" height="46" viewBox="0 0 46 46">
        <circle cx="23" cy="23" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="4" />
        <circle
          cx="23" cy="23" r={r}
          fill="none"
          stroke={hex}
          strokeWidth="4"
          strokeDasharray={`${dash} ${circ - dash}`}
          strokeLinecap="round"
          strokeDashoffset={circ * 0.25}
          style={{ transition: "stroke-dasharray 0.5s ease" }}
        />
        <text x="23" y="27" textAnchor="middle" fontSize="11" fontWeight="800" fill={hex}>{n}</text>
      </svg>
    </div>
  );
}

// ── Training row ──────────────────────────────────────────────────────────────
function TrainingRow({ session, type, onEdit, onDelete }) {
  const badge = workloadBadge(session.workload || session.my_workload || 0);
  const rpe = session.rpe || session.my_rpe || session.estimated_rpe || 0;
  const workload = session.workload || session.my_workload || 0;
  const teamAvgRpe = session.team_avg_rpe;

  return (
    <div className="ent-row">
      <div className="ent-row-left">
        <div className="ent-type-icon">{type === "group" ? "👥" : "🏃"}</div>
        <div className="ent-row-info">
          <div className="ent-row-date">{fmtDate(session.date)}</div>
          <div className="ent-row-meta">
            <span className="ent-dur">⏱ {session.duration_minutes} min</span>
            {type === "group" && session.team_name && (
              <span className="ent-team-name">· {session.team_name}</span>
            )}
            {type === "group" && teamAvgRpe && (
              <span className="ent-team-avg">· Media equipo: RPE {teamAvgRpe}</span>
            )}
          </div>
        </div>
      </div>
      <div className="ent-row-right">
        <RpeRing rpe={rpe} />
        <div className="ent-workload">
          <div className="ent-wl-value">{workload}</div>
          <span className={`ent-wl-badge ${badge.cls}`}>{badge.label}</span>
        </div>
        <div style={{ display: 'flex', gap: '8px', marginLeft: '12px' }}>
          <button className="coach-btn-edit-sm" onClick={() => onEdit(session)}>
            <i className="fa-solid fa-pen"></i> Editar
          </button>
          <button className="coach-btn-danger-sm" onClick={() => onDelete(session)}>
            <i className="fa-solid fa-trash"></i> Eliminar
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function MisEntrenamientos() {
  const navigate = useNavigate();
  const userId   = localStorage.getItem("userId");

  const { menuItems, handleMenuClick } = usePlayerMenu();
  const { playerStatus, loadingStatus, isUpdatingStatus, handleStatusChange } = usePlayerStatus();

  const [activeTab, setActiveTab] = useState("todos"); // 'todos' | 'grupales' | 'individuales'

  // ── Individual trainings ──────────────────────────────────────────────────
  const [individualSessions, setIndividualSessions] = useState([]);
  const [loadingIndividual, setLoadingIndividual]   = useState(true);

  // ── Group trainings (per team) ────────────────────────────────────────────
  const [groupSessions, setGroupSessions] = useState([]); // flat array with team_name
  const [loadingGroup, setLoadingGroup]   = useState(true);

  // ── Modals & Action State ────────────────────────────────────────────────
  const [toast, setToast] = useState(null);
  
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, session: null, deleting: false });
  const [editModal, setEditModal] = useState({ open: false, session: null, saving: false, isNew: false });
  
  // Edit form state
  const [editDate, setEditDate] = useState("");
  const [editDuration, setEditDuration] = useState(0);
  const [editRpe, setEditRpe] = useState(5);
  const [menuOpen, setMenuOpen] = useState(false);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };


  // ── Fetch individual ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!userId) { setLoadingIndividual(false); return; }
    fetch(`${BASE}/get_player_trainings.php?user_id=${userId}`)
      .then(r => r.json())
      .then(json => {
        if (json.success) setIndividualSessions(json.data);
      })
      .catch(console.error)
      .finally(() => setLoadingIndividual(false));
  }, [userId]);

  // ── Fetch teams then group sessions for each ──────────────────────────────
  const fetchGroupSessions = useCallback(async () => {
    if (!userId) { setLoadingGroup(false); return; }
    try {
      const teamsRes  = await fetch(`${BASE}/api_join_team.php?user_id=${userId}`);
      const teamsJson = await teamsRes.json();
      if (!teamsJson.success) { setLoadingGroup(false); return; }

      const teams = teamsJson.data;

      if (teams.length === 0) { setLoadingGroup(false); return; }

      const results = await Promise.all(
        teams.map(team =>
          fetch(`${BASE}/api_player_sessions.php?user_id=${userId}&team_id=${team.id}`)
            .then(r => r.json())
            .then(json => {
              if (!json.success) return [];
              return json.sessions.map(s => ({ ...s, team_name: json.team.name, _type: "group" }));
            })
            .catch(() => [])
        )
      );

      const flat = results.flat().sort((a, b) => new Date(b.date) - new Date(a.date));
      setGroupSessions(flat);
    } catch (err) {
      console.error("Error fetching group sessions:", err);
    } finally {
      setLoadingGroup(false);
    }
  }, [userId]);

  const refreshAll = () => {
    setLoadingIndividual(true);
    setLoadingGroup(true);
    fetchGroupSessions();
    fetch(`${BASE}/get_player_trainings.php?user_id=${userId}`)
      .then(r => r.json())
      .then(json => {
        if (json.success) setIndividualSessions(json.data);
      })
      .finally(() => setLoadingIndividual(false));
  };

  useEffect(() => { fetchGroupSessions(); }, [fetchGroupSessions]);

  // ── Actions ───────────────────────────────────────────────────────────────
  const handleDeleteRequest = (session) => {
    setDeleteConfirm({ open: true, session, deleting: false });
  };

  const handleConfirmDelete = async () => {
    const { session } = deleteConfirm;
    setDeleteConfirm(prev => ({ ...prev, deleting: true }));
    try {
      const res = await fetch(`${BASE}/get_player_trainings.php?session_id=${session.id || session.session_id}&user_id=${userId}`, {
        method: "DELETE"
      });
      const json = await res.json();
      if (json.success) {
        showToast("success", "Entrenamiento eliminado");
        refreshAll();
      } else {
        showToast("error", "Error: " + json.message);
      }
    } catch {
      showToast("error", "Error de red al eliminar");
    } finally {
      setDeleteConfirm({ open: false, session: null, deleting: false });
    }
  };

  const handleEditRequest = (session) => {
    setEditDate(session.date || "");
    setEditDuration(session.duration_minutes || 0);
    setEditRpe(session.rpe || session.my_rpe || session.estimated_rpe || 5);
    setEditModal({ open: true, session, saving: false, isNew: false });
  };

  const handleCreateRequest = () => {
    const today = new Date().toISOString().split("T")[0];
    setEditDate(today);
    setEditDuration(60);
    setEditRpe(5);
    setEditModal({ open: true, session: null, saving: false, isNew: true });
  };

  const handleConfirmEdit = async () => {
    const { session, isNew } = editModal;
    setEditModal(prev => ({ ...prev, saving: true }));

    try {
      if (isNew) {
        // Create new session
        const payload = {
          playerId: userId,
          date: editDate,
          durationMinutes: editDuration,
          rpe: editRpe
        };
        const res = await fetch(`${BASE}/save_training.php`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const json = await res.json();
        if (json.success) {
          showToast("success", "Entrenamiento registrado correctamente");
          refreshAll();
          setEditModal({ open: false, session: null, saving: false, isNew: false });
        } else {
          showToast("error", "Error: " + (json.error || json.message));
          setEditModal(prev => ({ ...prev, saving: false }));
        }
      } else {
        // Edit existing session
        const payload = {
          session_id: session.id || session.session_id,
          user_id: userId,
          rpe: editRpe,
          date: editDate,
          duration_minutes: editDuration
        };
        const res = await fetch(`${BASE}/get_player_trainings.php`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const json = await res.json();
        if (json.success) {
          showToast("success", "Entrenamiento actualizado");
          refreshAll();
          setEditModal({ open: false, session: null, saving: false, isNew: false });
        } else {
          showToast("error", "Error: " + json.message);
          setEditModal(prev => ({ ...prev, saving: false }));
        }
      }
    } catch {
      showToast("error", "Error de red al procesar la solicitud");
      setEditModal(prev => ({ ...prev, saving: false }));
    }
  };

  // ── Derived lists ─────────────────────────────────────────────────────────
  const allSessions = [...groupSessions.map(s => ({ ...s, _type: "group" })),
                       ...individualSessions.map(s => ({ ...s, _type: "individual" }))]
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const visibleSessions =
    activeTab === "grupales"      ? allSessions.filter(s => s._type === "group")
    : activeTab === "individuales" ? allSessions.filter(s => s._type === "individual")
    : allSessions;

  const isLoading = loadingIndividual || loadingGroup;

  // ── Stats ─────────────────────────────────────────────────────────────────
  const totalWorkload = allSessions.reduce((acc, s) => acc + Number(s.workload || s.my_workload || 0), 0);
  const avgRpe = allSessions.length
    ? (allSessions.reduce((acc, s) => acc + Number(s.rpe || s.my_rpe || s.estimated_rpe || 0), 0) / allSessions.length).toFixed(1)
    : "—";
  const totalMins = allSessions.reduce((acc, s) => acc + Number(s.duration_minutes || 0), 0);

  return (
    <div className="dashboard-layout">
      <SideBar
        menuItems={menuItems}
        activeItem="Mis Entrenamientos"
        isOpen={menuOpen}
        onToggle={() => setMenuOpen(!menuOpen)}
        onMenuClick={handleMenuClick}
      />

      <main className="dashboard-main">
        <TopBar 
          title="Mis Entrenamientos" 
          playerStatus={playerStatus}
          loadingStatus={loadingStatus || isUpdatingStatus}
          onStatusChange={handleStatusChange}
          isUpdatingStatus={isUpdatingStatus}
          onMenuToggle={() => setMenuOpen(!menuOpen)}
        />

        {/* ── Stats banner ─────────────────────────────────────────────── */}
        <div className="ent-stats-row">
          <div className="ent-stat-card">
            <div className="ent-stat-icon">🏋️</div>
            <div>
              <div className="ent-stat-value">{allSessions.length}</div>
              <div className="ent-stat-label">Sesiones totales</div>
            </div>
          </div>
          <div className="ent-stat-card">
            <div className="ent-stat-icon">⏱</div>
            <div>
              <div className="ent-stat-value">{totalMins}<span className="ent-stat-unit">min</span></div>
              <div className="ent-stat-label">Tiempo total</div>
            </div>
          </div>
          <div className="ent-stat-card">
            <div className="ent-stat-icon">⚡</div>
            <div>
              <div className="ent-stat-value">{totalWorkload}</div>
              <div className="ent-stat-label">Carga acumulada</div>
            </div>
          </div>
          <div className="ent-stat-card">
            <div className="ent-stat-icon">📊</div>
            <div>
              <div className="ent-stat-value">{avgRpe}</div>
              <div className="ent-stat-label">RPE promedio</div>
            </div>
          </div>
        </div>

        {/* ── Tabs ─────────────────────────────────────────────────────── */}
        <div className="ent-tabs">
          {[
            { key: "todos",         label: "Todos",          count: allSessions.length },
            { key: "grupales",      label: "👥 Grupales",    count: groupSessions.length },
            { key: "individuales",  label: "🏃 Individuales",count: individualSessions.length },
          ].map(tab => (
            <button
              key={tab.key}
              className={`ent-tab${activeTab === tab.key ? " active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
              <span className="ent-tab-count">{tab.count}</span>
            </button>
          ))}
        </div>

        {/* ── Content ──────────────────────────────────────────────────── */}
        <div className="card ent-list-card">
          {isLoading ? (
            <div className="ent-loading">
              <div className="ent-spinner" />
              <span>Cargando entrenamientos…</span>
            </div>
          ) : visibleSessions.length === 0 ? (
            <div className="ent-empty">
              <div className="ent-empty-icon">🏅</div>
              <p className="ent-empty-title">No hay entrenamientos aún</p>
              <p className="ent-empty-sub">
                {activeTab === "grupales"
                  ? "Únete a un equipo para ver los entrenamientos grupales."
                  : "Registra tu primer entrenamiento individual desde el panel."}
              </p>
              <button
                className="primary-button"
                style={{ maxWidth: 260, margin: "0 auto" }}
                onClick={() => navigate("/dashboard")}
              >
                Ir al Panel
              </button>
            </div>
          ) : (
            <div className="ent-list">
              <div className="ent-list-header">
                <span>Sesión</span>
                <span>RPE · Carga</span>
              </div>
              {visibleSessions.map((s, i) => (
                <TrainingRow 
                  key={`${s._type}-${s.id || s.session_id}-${i}`} 
                  session={s} 
                  type={s._type} 
                  onEdit={handleEditRequest}
                  onDelete={handleDeleteRequest}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Register individual CTA ───────────────────────────────────── */}
        <div className="ent-cta-row">
          <button
            className="primary-button"
            style={{ maxWidth: 300 }}
            onClick={handleCreateRequest}
          >
            + Registrar Entrenamiento Individual
          </button>
        </div>
        
        {toast && (
          <div className={`save-toast save-toast--${toast.type}`} style={{ position: "fixed", bottom: "20px", right: "20px", zIndex: 9999 }}>
            {toast.text}
          </div>
        )}

      </main>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteConfirm.open}
        title={deleteConfirm.session?._type === "group" ? "Eliminar registro grupal" : "Eliminar entrenamiento"}
        message={deleteConfirm.session?._type === "group" 
          ? "¿Seguro que quieres eliminar este entrenamiento grupal? Solo se eliminará de tus estadísticas, no afectará al resto del equipo." 
          : "¿Seguro que quieres eliminar este entrenamiento individual de forma permanente?"}
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteConfirm({ open: false, session: null, deleting: false })}
        isLoading={deleteConfirm.deleting}
        isDestructive={true}
      />

      {/* Edit/Create Modal */}
      {editModal.open && (
        <div className="coach-modal-overlay" style={{ zIndex: 9999 }}>
          <div className="coach-modal-box">
            <h2 className="coach-modal-title">
              {editModal.isNew ? "Registrar Entrenamiento" : (editModal.session?._type === "group" ? "Ajustar RPE (Grupal)" : "Editar Entrenamiento")}
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '10px' }}>
              <div className="form-group">
                <label>Fecha</label>
                <input 
                  type="date" 
                  className="fake-input"
                  value={editDate} 
                  onChange={(e) => setEditDate(e.target.value)}
                  disabled={editModal.session?._type === "group"}
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>
              <div className="form-group">
                <label>Duración (minutos)</label>
                <input 
                  type="number" 
                  className="fake-input"
                  min="1" max="300"
                  value={editDuration} 
                  onChange={(e) => setEditDuration(e.target.value)}
                  disabled={editModal.session?._type === "group"}
                  style={{ width: '100%', boxSizing: 'border-box' }}
                />
              </div>
              <div className="form-group">
                <label>Esfuerzo Percibido (RPE)</label>
                <div className="slider-wrapper">
                  <input 
                    type="range" 
                    min="1" max="10" 
                    value={editRpe} 
                    onChange={(e) => setEditRpe(e.target.value)}
                  />
                  <span className="slider-value">{editRpe}</span>
                </div>
              </div>
            </div>
            <div className="coach-modal-actions" style={{ marginTop: "24px" }}>
              <button className="coach-btn-ghost" onClick={() => setEditModal({ open: false, session: null, saving: false, isNew: false })} disabled={editModal.saving}>
                Cancelar
              </button>
              <button className="primary-button coach-btn-inline" style={{ padding: "8px 18px", fontSize: "14px", width: "auto" }} onClick={handleConfirmEdit} disabled={editModal.saving}>
                {editModal.saving ? "Guardando..." : "Guardar cambios"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
