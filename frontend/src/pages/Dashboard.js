import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import "./CoachTeams.css";
import SideBar from "../components/auth/SideBar";
import TopBar from "../components/common/TopBar";
import ConfirmModal from "../components/common/ConfirmModal";
import AnatomiaInteractiva from "../components/common/AnatomiaInteractiva";

const PLAYER_MENU_ITEMS = [
  "Inicio",
  "Mis Entrenamientos",
  "Mis Equipos",
  "Mapa Muscular",
  "Historial",
];

function Dashboard() {
  const navigate = useNavigate();

  const [playerStatus, setPlayerStatus] = useState("Activo");
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveMessageType, setSaveMessageType] = useState("success");
  const [menuOpen, setMenuOpen] = useState(false);

  // Estados del IGR
  const [daysElapsed, setDaysElapsed] = useState(0);
  const [igr, setIgr] = useState(null);
  const [riskLevel, setRiskLevel] = useState(null);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const [trainingDate, setTrainingDate] = useState(today);
  const [trainingDuration, setTrainingDuration] = useState("");
  const [trainingRpe, setTrainingRpe] = useState(5);
  const [trainingMessage, setTrainingMessage] = useState("");
  const [trainingMessageType, setTrainingMessageType] = useState("success");
  const [isSavingTraining, setIsSavingTraining] = useState(false);

  const [isTodayRestDay, setIsTodayRestDay] = useState(false);
  const [isTogglingRestDay, setIsTogglingRestDay] = useState(false);
  const [hasTrainingToday, setHasTrainingToday] = useState(false);
  const userId = localStorage.getItem("userId");
  const username = localStorage.getItem("username") || "Joan";
  const [hasWellnessToday, setHasWellnessToday] = useState(false);
  const [wellnessData, setWellnessData] = useState([]);
  const [loadingWellness, setLoadingWellness] = useState(true);
  const wellnessDay = 5; // pendiente de usar en futura feature

  // ── Mis Equipos ──────────────────────────────────────────────
  const [myTeams, setMyTeams] = useState([]);
  const [loadingTeams, setLoadingTeams] = useState(true);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const [joinMsg, setJoinMsg] = useState(null); // { type, text }
  const [joining, setJoining] = useState(false);
  const joinInputRef = useRef(null);

  const [leaveConfirm, setLeaveConfirm] = useState({ open: false, team: null, deleting: false });

  const fetchMyTeams = useCallback(async () => {
    if (!userId) return;
    setLoadingTeams(true);
    try {
      const res = await fetch(`http://localhost/SportCheck/backend/api/api_join_team.php?user_id=${userId}`);
      const json = await res.json();
      if (json.success) setMyTeams(json.data);
    } catch { /* silencioso */ }
    finally { setLoadingTeams(false); }
  }, [userId]);

  useEffect(() => { fetchMyTeams(); }, [fetchMyTeams]);

  const handleJoinTeam = async (e) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code.length !== 6) return setJoinMsg({ type: "error", text: "El código debe tener 6 caracteres." });
    setJoining(true);
    setJoinMsg({ type: "loading", text: "Verificando código…" });
    try {
      const res = await fetch("http://localhost/SportCheck/backend/api/api_join_team.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: parseInt(userId, 10), access_code: code }),
      });
      const json = await res.json();
      if (json.success) {
        setJoinMsg({ type: "success", text: json.message });
        setMyTeams((prev) => [json.team, ...prev]);
        setJoinCode("");
        setTimeout(() => { setShowJoinModal(false); setJoinMsg(null); }, 1200);
      } else {
        setJoinMsg({ type: "error", text: json.message });
      }
    } catch {
      setJoinMsg({ type: "error", text: "Error de conexión con el servidor." });
    } finally {
      setJoining(false);
    }
  };

  const handleLeaveTeam = (team) => {
    setLeaveConfirm({ open: true, team, deleting: false });
  };

  const handleConfirmLeave = async () => {
    const { team } = leaveConfirm;
    setLeaveConfirm((prev) => ({ ...prev, deleting: true }));
    try {
      const res = await fetch(
        `http://localhost/SportCheck/backend/api/api_join_team.php?user_id=${userId}&team_id=${team.id}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (json.success) {
        setMyTeams((prev) => prev.filter((t) => t.id !== team.id));
        setSaveMessage(`Has abandonado el equipo "${team.name}"`);
        setSaveMessageType("success");
        setTimeout(() => setSaveMessage(""), 3500);
      } else {
        setSaveMessage("Error: " + json.message);
        setSaveMessageType("error");
        setTimeout(() => setSaveMessage(""), 3500);
      }
    } catch {
      setSaveMessage("Error de red.");
      setSaveMessageType("error");
      setTimeout(() => setSaveMessage(""), 3500);
    } finally {
      setLeaveConfirm({ open: false, team: null, deleting: false });
    }
  };

  // ─────────────────── MAPA MUSCULAR ───────────────────
  const [bodyZones, setBodyZones] = useState([]);
  const [selectedZones, setSelectedZones] = useState([]);
  const [recommendations, setRecommendations] = useState([]);

  const statusMap = useMemo(
    () => ({
      Activo: "fit",
      Lesionado: "injured",
      Inactivo: "inactive",
    }),
    []
  );

  const reverseStatusMap = useMemo(
    () => ({
      fit: "Activo",
      injured: "Lesionado",
      inactive: "Inactivo",
    }),
    []
  );

  const menuItems = PLAYER_MENU_ITEMS;

  const fetchInitialStatus = useCallback(async () => {
    try {
      const res = await fetch(
        `http://localhost/SportCheck/backend/api/get_player_status.php?user_id=${userId}`
      );

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();

      // Sempre actualitzem el comptador de wellness (arriba fins i tot sense playerstatus)
      if (data.days_elapsed !== undefined) {
        setDaysElapsed(data.days_elapsed);
      }

      if (data.success) {
        if (data.status) {
          setPlayerStatus(reverseStatusMap[data.status] || "Activo");
        }
        setIgr(data.injury_risk);
        setRiskLevel(data.risk_level);
      }
    } catch (error) {
      console.error("[SportCheck] Error al obtener el estado inicial:", error);
    } finally {
      setLoadingStatus(false);
    }
  }, [userId, reverseStatusMap]);

  useEffect(() => {
    if (userId) {
      fetchInitialStatus();
    } else {
      setLoadingStatus(false);
    }
  }, [userId, fetchInitialStatus]);

  useEffect(() => {
    const fetchWellness = async () => {
      try {
        const checkRes = await fetch(
          `http://localhost/SportCheck/backend/api/check_wellness_today.php?user_id=${userId}`
        );
        const checkData = await checkRes.json();

        if (checkData.exists) {
          setHasWellnessToday(true);

          const dataRes = await fetch(
            `http://localhost/SportCheck/backend/api/get_wellness_today.php?user_id=${userId}`
          );
          const dataJson = await dataRes.json();

          if (dataJson.success) {
            const d = dataJson.data;

            setWellnessData([
              { label: "Sueño", value: d.sleep_quality * 10, inverted: false },
              { label: "Fatiga", value: d.fatigue * 10, inverted: true }, // alto = malo
              { label: "Dolor", value: d.muscle_soreness * 10, inverted: true }, // alto = malo
              { label: "Ánimo", value: d.mood * 10, inverted: false },
            ]);
          }
        } else {
          setHasWellnessToday(false);
        }
      } catch (err) {
        console.error("Error wellness:", err);
      } finally {
        setLoadingWellness(false);
      }
    };

    if (userId) fetchWellness();
    else setLoadingWellness(false);
  }, [userId]);

  useEffect(() => {
    const checkTodayStatus = async () => {
      try {
        const res = await fetch(`http://localhost/SportCheck/backend/api/check_day_status.php?user_id=${userId}&date=${today}`);
        const data = await res.json();
        if (data.success) {
          setIsTodayRestDay(data.isRestDay);
          setHasTrainingToday(data.hasTraining);
        }
      } catch (err) {
        console.error("Error comprobando estado del dia:", err);
      }
    };
    if (userId) checkTodayStatus();
  }, [userId, today]);

  // ───────────── CARGAR ZONAS MUSCULARES ─────────────
  useEffect(() => {
    const fetchZones = async () => {
      try {
        const res = await fetch(
          "http://localhost/SportCheck/backend/api/get_bodyzones.php"
        );
        const data = await res.json();
        if (data.success) setBodyZones(data.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchZones();
  }, []);

  // ───────────── RECOMENDACIONES DINÁMICAS ─────────────
  useEffect(() => {
    if (selectedZones.length === 0) {
      setRecommendations([]);
      return;
    }
    const fetchRecommendations = async () => {
      try {
        const res = await fetch(
          "http://localhost/SportCheck/backend/api/get_recommendations_by_zones.php",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ zones: selectedZones }),
          }
        );
        const data = await res.json();
        if (data.success) setRecommendations(data.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchRecommendations();
  }, [selectedZones]);

  const handleStatusChange = async (e) => {
    const newValue = e.target.value;
    const previousStatus = playerStatus;

    setPlayerStatus(newValue);
    setIsUpdatingStatus(true);
    setSaveMessage("Guardando...");
    setSaveMessageType("loading");

    try {
      const response = await fetch(
        "http://localhost/SportCheck/backend/api/update_player_status.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: userId,
            status: statusMap[newValue],
          }),
        }
      );

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();

      if (data.success) {
        setSaveMessage("✅ Estado guardado correctamente");
        setSaveMessageType("success");
      } else {
        throw new Error(data.message || "El servidor rechazó la actualización");
      }
    } catch (error) {
      console.error("[SportCheck] Error al actualizar el estado:", error);
      setPlayerStatus(previousStatus);
      setSaveMessage(
        `❌ Error: ${error.message || "No se pudo conectar con el servidor"}`
      );
      setSaveMessageType("error");
    } finally {
      setIsUpdatingStatus(false);
      setTimeout(() => setSaveMessage(""), 2800);
    }
  };

  const handleSaveTraining = async () => {
    if (!userId) {
      setTrainingMessage("Error: no se ha encontrado el usuario.");
      setTrainingMessageType("error");
      return;
    }

    const durationNumber = Number(trainingDuration);
    const rpeNumber = Number(trainingRpe);

    if (!trainingDate) {
      setTrainingMessage("Introduce una fecha.");
      setTrainingMessageType("error");
      return;
    }

    if (!durationNumber || durationNumber <= 0) {
      setTrainingMessage("La duración debe ser mayor que 0.");
      setTrainingMessageType("error");
      return;
    }

    if (rpeNumber < 1 || rpeNumber > 10) {
      setTrainingMessage("El RPE debe estar entre 1 y 10.");
      setTrainingMessageType("error");
      return;
    }

    setIsSavingTraining(true);
    setTrainingMessage("Guardando entrenamiento...");
    setTrainingMessageType("loading");

    try {
      const response = await fetch(
        "http://localhost/SportCheck/backend/api/save_training.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            playerId: userId,
            date: trainingDate,
            durationMinutes: durationNumber,
            rpe: rpeNumber,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "No se pudo guardar el entrenamiento.");
      }

      setTrainingMessage(
        `Entrenamiento guardado correctamente. Carga: ${data.training.workload}`
      );
      setTrainingMessageType("success");
      setTrainingDuration("");
      setTrainingRpe(5);

      // Recalcular el ACWR/IGR en el backend automáticamente y refrescar la pantalla
      try {
        await fetch("http://localhost/SportCheck/backend/api/calculate_acwr.php", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ user_id: userId }),
        });
        fetchInitialStatus(userId);
      } catch (err) {
        console.error("[SportCheck] Error recalculando ACWR:", err);
      }
    } catch (error) {
      console.error("[SportCheck] Error al guardar entrenamiento:", error);
      setTrainingMessage(`Error: ${error.message}`);
      setTrainingMessageType("error");
    } finally {
      setIsSavingTraining(false);
      setTimeout(() => setTrainingMessage(""), 3500);
    }
  };

  const handleToggleRestDay = async () => {
    if (!userId) return;

    if (!isTodayRestDay && hasTrainingToday) {
      setTrainingMessage("No puedes marcar el día de descanso ya que has realizado un entrenamiento hoy.");
      setTrainingMessageType("error");
      setTimeout(() => setTrainingMessage(""), 3500);
      return;
    }

    setIsTogglingRestDay(true);
    const action = isTodayRestDay ? 'unmark' : 'mark';

    try {
      const res = await fetch("http://localhost/SportCheck/backend/api/toggle_rest_day.php", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, date: today, action })
      });
      const data = await res.json();

      if (data.success) {
        setIsTodayRestDay(data.isRestDay);
        setTrainingMessage(data.message);
        setTrainingMessageType("success");

        // Recalcular el ACWR/IGR en el backend automáticamente
        try {
          await fetch("http://localhost/SportCheck/backend/api/calculate_acwr.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: userId }),
          });
          fetchInitialStatus();
        } catch (err) {
          console.error("[SportCheck] Error recalculando ACWR:", err);
        }
      } else {
        setTrainingMessage(`Error: ${data.error}`);
        setTrainingMessageType("error");
      }
    } catch (err) {
      setTrainingMessage("Error de conexión al marcar día de descanso.");
      setTrainingMessageType("error");
    } finally {
      setIsTogglingRestDay(false);
      setTimeout(() => setTrainingMessage(""), 3500);
    }
  };

  const getBarColor = (value, inverted) => {
    if (inverted) {
      if (value >= 70) return "red";
      if (value >= 40) return "yellow";
      return "green";
    }

    if (value >= 70) return "green";
    if (value >= 40) return "yellow";
    return "red";
  };

  const handleToggleZone = async (zoneId) => {
    const isCurrentlySelected = selectedZones.includes(zoneId);

    if (isCurrentlySelected) {
      setSelectedZones(prev => prev.filter(id => id !== zoneId));
    } else {
      if (!userId) {
        console.error("No se encontró el userId en localStorage");
        return;
      }

      try {
        const response = await fetch("http://localhost/SportCheck/backend/api/save_pain_report.php", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            userId: parseInt(userId, 10),
            bodyZoneId: zoneId
          })
        });

        const data = await response.json();
        if (data.success) {
          setSelectedZones(prev => [...prev, zoneId]);
        } else {
          console.error("Error al guardar reporte de dolor:", data.error);
          alert("Error al guardar reporte de dolor en la base de datos: " + data.error);
        }
      } catch (err) {
        console.error("Error de red al guardar reporte de dolor:", err);
        alert("Error de conexión al guardar el reporte de dolor.");
      }
    }
  };

  return (
    <div className="dashboard-layout">
      <SideBar
        menuItems={menuItems}
        isOpen={menuOpen}
        onToggle={() => setMenuOpen(!menuOpen)}
        onMenuClick={(item) => {
          if (item === "Inicio") navigate("/dashboard");
          if (item === "Mis Equipos") navigate("/mis-equipos");
          if (item === "Mapa Muscular") navigate("/mapamuscular");
          if (item === "Mis Entrenamientos") navigate("/mis-entrenamientos");
          if (item === "Historial") navigate("/historial");
        }}
      />

      <main className="dashboard-main">
        <TopBar
          title="Panel de Jugador"
          playerStatus={playerStatus}
          loadingStatus={loadingStatus || isUpdatingStatus}
          onStatusChange={handleStatusChange}
          isUpdatingStatus={isUpdatingStatus}
          onMenuToggle={() => setMenuOpen(!menuOpen)}
        />

        {saveMessage && (
          <div className={`save-toast save-toast--${saveMessageType}`}>
            {saveMessageType === "loading" && (
              <span className="save-toast__spinner" aria-hidden="true" />
            )}
            {saveMessage}
          </div>
        )}

        <section className="dashboard-grid">
          <article className="card">
            <div className="card-title">Inicio</div>
            <p className="card-subtitle">Bienvenido de vuelta, {username}</p>

            <div className="wellness-home-card">
              <h2 className="section-title">¿Cómo te sientes hoy?</h2>

              {loadingWellness ? (
                <p>Cargando...</p>
              ) : !hasWellnessToday ? (
                <div className="wellness-empty-state">
                  <p className="info-message">
                    Aún no has registrado tu wellness de hoy
                  </p>
                  <button
                    className="primary-button"
                    type="button"
                    onClick={() => navigate("/wellness")}
                  >
                    Registrar Wellness
                  </button>
                </div>
              ) : (
                <div className="wellness-registered">
                  <p className="success-message">✅ Wellness registrado hoy</p>

                  <div className="wellness-list">
                    {wellnessData.map((item) => (
                      <div className="wellness-item" key={item.label}>
                        <div className="wellness-header">
                          <span>{item.label}</span>
                          <span>{item.value}%</span>
                        </div>
                        <div className="progress-track">
                          <div
                            className={`progress-fill ${getBarColor(
                              item.value,
                              item.inverted
                            )}`}
                            style={{ width: `${item.value}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </article>

          <article className="card" style={{ display: 'flex', flexDirection: 'column' }}>
            <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22d39a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                <line x1="12" y1="9" x2="12" y2="13"></line>
                <line x1="12" y1="17" x2="12.01" y2="17"></line>
              </svg>
              Indice de Riesgo
            </div>

            {daysElapsed < 28 ? (
              <div className="igr-placeholder" style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <p className="igr-title" style={{ textAlign: 'center' }}>
                  🔵 Recopilando datos
                </p>
                <p className="igr-text" style={{ textAlign: 'center' }}>
                  Día {daysElapsed}/28
                </p>
              </div>
            ) : (
              <div className="igr-chart-wrapper">
                <div className="igr-svg-container">
                  <svg width="140" height="140" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="transparent"
                      stroke="#1a2634"
                      strokeWidth="10"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="50"
                      fill="transparent"
                      stroke={riskLevel === "Red" ? "#ef4444" : riskLevel === "Yellow" ? "#eab308" : "#22d39a"}
                      strokeWidth="10"
                      strokeDasharray={2 * Math.PI * 50}
                      strokeDashoffset={2 * Math.PI * 50 - ((igr !== null ? igr : 0) * 2 * Math.PI * 50)}
                      strokeLinecap="round"
                      transform="rotate(-90 60 60)"
                    />
                  </svg>
                  <div className="igr-chart-content">
                    <div className="igr-percentage">{igr !== null ? Math.round(igr * 100) : 0}%</div>
                    <div className="igr-label">Riesgo</div>
                  </div>
                </div>
                <div className="igr-risk-text" style={{ color: riskLevel === "Red" ? "#ef4444" : riskLevel === "Yellow" ? "#eab308" : "#22d39a" }}>
                  {riskLevel === "Red" ? "Alto Riesgo" : riskLevel === "Yellow" ? "Riesgo Moderado" : "Bajo Riesgo"}
                </div>
              </div>
            )}

            <div className="status-panel" style={{ marginTop: 'auto' }}>
              <h3 className="mini-title">Estado del jugador</h3>
              <div className="status-row">
                <label htmlFor="player-status-main">Estado actual</label>
                <select
                  id="player-status-main"
                  value={playerStatus}
                  onChange={handleStatusChange}
                  disabled={loadingStatus || isUpdatingStatus}
                >
                  <option>Activo</option>
                  <option>Lesionado</option>
                  <option>Inactivo</option>
                </select>
              </div>
            </div>
          </article>

          {/* CONTENEDOR PRINCIPAL CON MÁS ALTURA MINIMA PARA QUE TODO RESPIRE */}
          <article className="card wide-card" style={{ height: "auto", minHeight: "640px", display: "flex", flexDirection: "column", gap: "24px" }}>

            {/* Contenedor superior para agrupar título y columnas */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "24px" }}>

              {/* TÍTULO CON SEPARACIÓN */}
              <div className="card-title" style={{ marginBottom: "20px" }}>Prevención y Molestias</div>

              {/* SECCIÓN DE CONTENIDO EN DOS COLUMNAS */}
              <div className="prevention-grid">

                {/* IZQUIERDA: PANEL EXCLUSIVO PARA LA ANATOMÍA */}
                <div className="body-panel" style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                  <AnatomiaInteractiva
                    bodyZones={bodyZones}
                    selectedZones={selectedZones}
                    toggleZone={handleToggleZone}
                  />
                </div>

                {/* DERECHA: RECOMENDACIONES DINÁMICAS (CON SCROLL INTERNO) */}
                <div className="recommendations-panel" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                  <div className="selected-zone-title" style={{ fontSize: "1.2rem", marginBottom: "8px" }}>
                    Zonas de Molestia Seleccionadas:
                  </div>

                  {/* Chips visuales de las zonas activas */}
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
                    {selectedZones.length === 0 ? (
                      <span style={{ color: "#567086", fontSize: "0.9rem" }}>Ninguna zona seleccionada</span>
                    ) : (
                      selectedZones.map((id) => (
                        <span key={id} onClick={() => handleToggleZone(id)} style={{
                          background: "#ff4d4d",
                          color: "#fff",
                          padding: "4px 12px",
                          borderRadius: "20px",
                          fontSize: "0.85rem",
                          fontWeight: "bold",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "6px"
                        }}>
                          {bodyZones.find((z) => z.body_zone_id === id)?.name || ""} ✕
                        </span>
                      ))
                    )}
                  </div>

                  <div className="selected-zone-sub" style={{ marginBottom: "16px" }}>
                    {selectedZones.length} {selectedZones.length === 1 ? "zona activa" : "zonas activas"}
                  </div>

                  {/* LISTADO DE RECOMENDACIONES CON SCROLL */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                      maxHeight: "360px",
                      overflowY: "auto",
                      paddingRight: "8px"
                    }}
                  >
                    {selectedZones.length === 0 ? (
                      <p style={{ color: "#88a0b0" }}>Haz clic directamente sobre los músculos del modelo anatómico para ver sus pautas de recuperación.</p>
                    ) : recommendations.length === 0 ? (
                      <p style={{ color: "#88a0b0" }}>Cargando pautas...</p>
                    ) : (
                      recommendations.map((rec) => (
                        <div className="recommend-card" key={rec.recommendation_id}>
                          <div className="recommend-title" style={{ fontWeight: "bold", display: "flex", justifyContent: "space-between" }}>
                            <span>{rec.description}</span>
                            {rec.repetitions && <span style={{ opacity: 0.7, fontSize: "0.85rem" }}>{rec.repetitions} series</span>}
                          </div>

                          <div className="recommend-text" style={{ marginTop: "6px", color: "#b0c4de" }}>
                            {rec.advice}
                          </div>

                          {rec.video_url && (
                            <button
                              className="link-button"
                              type="button"
                              onClick={() => window.open(rec.video_url)}
                              style={{ marginTop: "10px" }}
                            >
                              Ver vídeo tutorial
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>

            {/* BASE DE LA TARJETA: Ahora con marginTop auto para forzarlo a quedarse abajo independientemente del contenido */}
            <div style={{
              background: "rgba(255, 193, 7, 0.08)",
              border: "1px solid rgba(255, 193, 7, 0.3)",
              borderRadius: "12px",
              padding: "12px 16px",
              marginTop: "auto"
            }}>
              <p style={{ margin: 0, fontSize: "0.88rem", color: "rgba(255, 220, 100, 0.85)", lineHeight: "1.5" }}>
                <strong style={{ fontSize: "0.92rem" }}>Aviso importante:</strong> Recomendaciones orientativas. No sustituyen la valoración de un médico o fisioterapeuta.
              </p>
            </div>
          </article>

          <article className="card">
            <div className="card-title">Mis Equipos</div>

            {loadingTeams ? (
              <p style={{ color: "#64748b", fontSize: 14 }}>Cargando…</p>
            ) : myTeams.length === 0 ? (
              <p className="info-message">Aún no perteneces a ningún equipo.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
                {myTeams.map((team) => (
                  <div key={team.id} className="team-card">
                    <div>
                      <div className="team-name">{team.name}</div>
                      <div className="team-coach">Entrenador: {team.coach_name}</div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <span className="team-badge">Activo</span>
                      <button
                        type="button"
                        onClick={() => handleLeaveTeam(team)}
                        style={{
                          background: "transparent",
                          border: "1px solid rgba(239,68,68,0.25)",
                          color: "#f87171",
                          borderRadius: 8,
                          padding: "3px 9px",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                        title="Abandonar equipo"
                      >
                        Salir
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              className="join-team-button"
              type="button"
              onClick={() => { setShowJoinModal(true); setJoinMsg(null); setJoinCode(""); }}
            >
              + Unirme a un equipo
            </button>

            {/* Modal unirse */}
            {showJoinModal && (
              <div className="coach-modal-overlay" onClick={() => setShowJoinModal(false)}>
                <div className="coach-modal-box" onClick={(e) => e.stopPropagation()}>
                  <h2 className="coach-modal-title">Unirse a un Equipo</h2>
                  <p className="coach-modal-subtitle">
                    Introduce el código de 6 caracteres que te ha dado tu entrenador.
                  </p>
                  <form onSubmit={handleJoinTeam}>
                    <div className="form-group">
                      <label htmlFor="join-code-input">Código de acceso</label>
                      <input
                        id="join-code-input"
                        ref={joinInputRef}
                        type="text"
                        autoFocus
                        maxLength={6}
                        placeholder="Ej: A3K9FX"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                        className="training-input"
                        style={{ letterSpacing: "0.2em", fontFamily: "monospace", fontSize: 18, textAlign: "center" }}
                      />
                    </div>

                    {joinMsg && (
                      <div className={`training-message training-message--${joinMsg.type}`}>
                        {joinMsg.text}
                      </div>
                    )}

                    <div className="coach-modal-actions">
                      <button type="button" className="coach-btn-ghost"
                        onClick={() => setShowJoinModal(false)}>Cancelar</button>
                      <button
                        type="submit"
                        disabled={joining || joinCode.trim().length !== 6}
                        className="primary-button coach-btn-inline"
                      >
                        {joining ? "Verificando…" : "Unirme"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </article>

          <article className="card">
            <div className="card-title">Registrar Entrenamiento</div>

            <div className="form-group">
              <label>Fecha</label>
              <input
                className="training-input"
                type="date"
                value={trainingDate}
                onChange={(e) => setTrainingDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Duración</label>
              <input
                className="training-input"
                type="number"
                min="1"
                placeholder="Minutos"
                value={trainingDuration}
                onChange={(e) => setTrainingDuration(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label>Intensidad (RPE)</label>
              <div className="slider-wrapper">
                <input
                  className="rpe-slider"
                  type="range"
                  min="1"
                  max="10"
                  value={trainingRpe}
                  onChange={(e) => setTrainingRpe(e.target.value)}
                />
                <span className="rpe-value">{trainingRpe}</span>
              </div>
            </div>

            <div className="training-workload-preview">
              Carga estimada:{" "}
              {trainingDuration
                ? Number(trainingDuration) * Number(trainingRpe)
                : 0}
            </div>

            <button
              className="primary-button"
              type="button"
              onClick={handleSaveTraining}
              disabled={isSavingTraining}
            >
              {isSavingTraining ? "Guardando..." : "Guardar Entrenamiento"}
            </button>

            {trainingMessage && (
              <div
                className={`training-message training-message--${trainingMessageType}`}
                style={{ marginTop: '16px' }}
              >
                {trainingMessage}
              </div>
            )}

            <div className="rest-day-container" style={{ marginTop: '24px', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: '600', color: '#fff' }}>Día de descanso (Hoy)</span>

                <button
                  type="button"
                  onClick={handleToggleRestDay}
                  disabled={isTogglingRestDay}
                  style={{
                    backgroundColor: isTodayRestDay ? '#22d39a' : 'transparent',
                    border: isTodayRestDay ? '2px solid #22d39a' : '2px solid #64748b',
                    borderRadius: '24px',
                    width: '48px',
                    height: '24px',
                    position: 'relative',
                    cursor: isTogglingRestDay ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center'
                  }}
                >
                  <span style={{
                    position: 'absolute',
                    left: isTodayRestDay ? '26px' : '2px',
                    width: '16px',
                    height: '16px',
                    backgroundColor: isTodayRestDay ? '#1a2634' : '#64748b',
                    borderRadius: '50%',
                    transition: 'all 0.3s ease'
                  }}></span>
                </button>
              </div>

              <p style={{ fontSize: '0.82rem', color: '#94a3b8', marginTop: '12px', lineHeight: '1.4' }}>
                El día de descanso solo es aplicable para el día de hoy. Una vez marcado,
                no podrás introducir un entrenamiento a este día en el futuro a menos que lo desmarques.
              </p>
            </div>
          </article>
        </section>
      </main>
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

export default Dashboard;