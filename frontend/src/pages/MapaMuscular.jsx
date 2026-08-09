import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../pages/Dashboard.css";
import SideBar from "../components/auth/SideBar";
import TopBar from "../components/common/TopBar";
import { usePlayerMenu } from "../hooks/usePlayerMenu";
import { usePlayerStatus } from "../hooks/usePlayerStatus";
import AnatomiaInteractiva from "../components/common/AnatomiaInteractiva";

function MapaMuscular() {
    const navigate = useNavigate();

    const { menuItems, handleMenuClick } = usePlayerMenu();
    const { playerStatus, loadingStatus, isUpdatingStatus, handleStatusChange } = usePlayerStatus();
    
    const [bodyZones, setBodyZones] = useState([]);
    const [selectedZones, setSelectedZones] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [menuOpen, setMenuOpen] = useState(false);

    // ───────────── CARGAR MUSCULOS ─────────────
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

    // ───────────── RECOMENDACIONES ─────────────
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

    // ───────────── LÓGICA DE SELECCIÓN INTERACTIVA ─────────────
    const toggleZone = async (zoneId) => {
        const isCurrentlySelected = selectedZones.includes(zoneId);

        if (isCurrentlySelected) {
            setSelectedZones(prev => prev.filter((id) => id !== zoneId));
        } else {
            const userId = localStorage.getItem("userId");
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

    // Mantenemos esta pequeña función solo para pintar los nombres en los "Chips" de la derecha
    const getZoneNameById = (id) => {
        const zone = bodyZones.find((z) => z.body_zone_id === id);
        return zone ? zone.name : "";
    };

    return (
        <div className="dashboard-layout">
            <SideBar menuItems={menuItems} onMenuClick={handleMenuClick} />

            <main className="dashboard-main">
                <TopBar
                    title="Mapa Muscular v2"
                    playerStatus={playerStatus}
                    loadingStatus={loadingStatus || isUpdatingStatus}
                    onStatusChange={handleStatusChange}
                    isUpdatingStatus={isUpdatingStatus}
                    onMenuToggle={() => setMenuOpen(!menuOpen)}
                />

                <section className="dashboard-grid">
                    
                    {/* CONTENEDOR PRINCIPAL: PREVENCIÓN Y MOLESTIAS */}
                    <article className="card wide-card" style={{ height: "auto", minHeight: "620px", display: "flex", flexDirection: "column", gap: "24px" }}>
                        <div className="card-title" style={{ marginBottom: 0 }}>Prevención y Molestias</div>

                        {/* SECCIÓN DE CONTENIDO EN DOS COLUMNAS */}
                        <div className="prevention-grid">
                            
                            {/* IZQUIERDA: PANEL EXCLUSIVO PARA LA ANATOMÍA */}
                            <div className="body-panel" style={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
                                <AnatomiaInteractiva 
                                    bodyZones={bodyZones}
                                    selectedZones={selectedZones}
                                    toggleZone={toggleZone}
                                />
                            </div>

                            {/* DERECHA: RECOMENDACIONES DINÁMICAS (CON SCROLL INTERNO) */}
                            <div className="recommendations-panel" style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                                <div className="selected-zone-title" style={{ fontSize: "1.2rem", marginBottom: "8px" }}>
                                    Zonas de Molestia Seleccionadas:
                                </div>

                                {/* Chips visuales */}
                                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "12px" }}>
                                    {selectedZones.length === 0 ? (
                                        <span style={{ color: "#567086", fontSize: "0.9rem" }}>Ninguna zona seleccionada</span>
                                    ) : (
                                        selectedZones.map((id) => (
                                            <span key={id} onClick={() => toggleZone(id)} style={{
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
                                                {getZoneNameById(id)} ✕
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
                                        maxHeight: "360px",       // Ajusta esta altura si quieres que sea más alto/bajo
                                        overflowY: "auto",        // Activa el scroll vertical
                                        paddingRight: "8px"       // Margen para que la barra de scroll no pise las tarjetas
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

                        {/* BASE DE LA TARJETA: El aviso queda abajo del todo y completamente fuera de las columnas */}
                        <div style={{
                            background: "rgba(255, 193, 7, 0.08)",
                            border: "1px solid rgba(255, 193, 7, 0.3)",
                            borderRadius: "12px",
                            padding: "12px 16px",
                            marginTop: "auto" // Empuja el aviso al fondo si el contenido de arriba ocupa menos espacio
                        }}>
                            <p style={{ margin: 0, fontSize: "0.88rem", color: "rgba(255, 220, 100, 0.85)", lineHeight: "1.5" }}>
                                <strong style={{ fontSize: "0.92rem" }}>Aviso importante:</strong> Recomendaciones orientativas. No sustituyen la valoración de un médico o fisioterapeuta.
                            </p>
                        </div>
                    </article>
                </section>
            </main>
        </div>
    );
}

export default MapaMuscular;