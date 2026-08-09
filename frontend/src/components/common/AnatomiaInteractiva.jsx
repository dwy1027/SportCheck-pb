import { useState } from "react";

function AnatomiaInteractiva({ bodyZones, selectedZones, toggleZone }) {
    const [hoveredZoneName, setHoveredZoneName] = useState("");

    const getZoneNameById = (id) => {
        const zone = bodyZones.find((z) => z.body_zone_id === id);
        return zone ? zone.name : "";
    };

    const getMuscleClass = (zoneId) => {
        const isSelected = selectedZones.includes(zoneId);
        const isHovered = hoveredZoneName === getZoneNameById(zoneId);
        return `muscle-path ${isSelected ? "selected" : ""} ${isHovered ? "hovered-sync" : ""}`;
    };

    // Generamos el estilo dinámicamente para no pisar el color rojo de tu CSS
    const getMuscleStyle = (zoneId) => {
        const isSelected = selectedZones.includes(zoneId);
        return {
            // Si está seleccionado, NO ponemos fill en línea (para que use el rojo del CSS)
            // Si no está seleccionado, le ponemos el gris discreto
            fill: isSelected ? undefined : "#2a3b4c", 
            stroke: "#ffffff",
            strokeWidth: "0.9",
            cursor: "pointer",
            transition: "fill 0.2s ease, stroke 0.2s ease"
        };
    };

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "20px", alignItems: "center", width: "100%" }}>
            
            {/* Tooltip superior */}
            <div style={{
                minHeight: "32px", padding: "4px 16px", background: "#0e2433",
                borderRadius: "8px", display: "flex", alignItems: "center",
                justifyContent: "center", border: "1px solid rgba(255,255,255,0.05)",
                width: "100%", maxWidth: "360px"
            }}>
                <span style={{ fontSize: "0.95rem", fontWeight: "600", color: hoveredZoneName ? "#ff4d4d" : "#88a0b0" }}>
                    {hoveredZoneName ? `${hoveredZoneName}` : "Pasa el ratón sobre un músculo"}
                </span>
            </div>

            <div style={{ display: "flex", gap: "20px 40px", justifyContent: "center", alignItems: "flex-start", width: "100%", flexWrap: "wrap" }}>
                            
                {/* VISTA FRONTAL */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontWeight: "bold", fontSize: "0.8rem", color: "#88a0b0", textTransform: "uppercase" }}>Frontal</span>
                    <svg 
                        width="180" 
                        height="320" 
                        viewBox="15 10 70 150" 
                        style={{ overflow: "visible" }}
                    >
                        {/* Silueta de fondo general */}
                        <path d="M50,15 C45,15 42,22 42,28 C42,35 45,40 50,40 C55,40 58,35 58,28 C58,22 55,15 50,15 Z M42,42 L58,42 L64,80 L60,115 L54,195 L51,195 L50,140 L49,195 L46,195 L40,115 L36,80 Z" fill="#152230" stroke="#475569" strokeWidth="1" />
                        
                        {/* Cabeza */}
                        <circle cx="50" cy="25" r="10" fill="#2a3b4c" stroke="#ffffff" strokeWidth="0.9" />
                        
                        <path d="M37,45 L63,45 L61,65 L50,68 L39,65 Z" style={getMuscleStyle(5)} className={getMuscleClass(5)} onClick={() => toggleZone(5)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(5))} onMouseLeave={() => setHoveredZoneName("")} />
                        <path d="M39,68 L61,68 L59,95 L41,95 Z" style={getMuscleStyle(4)} className={getMuscleClass(4)} onClick={() => toggleZone(4)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(4))} onMouseLeave={() => setHoveredZoneName("")} />
                        <path d="M31,48 C29,55 28,68 28,72 L35,68 L36,48 Z" style={getMuscleStyle(6)} className={getMuscleClass(6)} onClick={() => toggleZone(6)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(6))} onMouseLeave={() => setHoveredZoneName("")} />
                        <path d="M69,48 C71,55 72,68 72,72 L65,68 L64,48 Z" style={getMuscleStyle(6)} className={getMuscleClass(6)} onClick={() => toggleZone(6)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(6))} onMouseLeave={() => setHoveredZoneName("")} />
                        
                        {/* CUÁDRICEPS */}
                        <path d="M31,102 L47,102 L45,143 L34,143 Z" style={getMuscleStyle(3)} className={getMuscleClass(3)} onClick={() => toggleZone(3)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(3))} onMouseLeave={() => setHoveredZoneName("")} />
                        <path d="M53,102 L69,102 L66,143 L55,143 Z" style={getMuscleStyle(3)} className={getMuscleClass(3)} onClick={() => toggleZone(3)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(3))} onMouseLeave={() => setHoveredZoneName("")} />
                    </svg>
                </div>

                {/* VISTA TRASERA */}
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontWeight: "bold", fontSize: "0.8rem", color: "#88a0b0", textTransform: "uppercase" }}>Trasero</span>
                    <svg 
                        width="180" 
                        height="320" 
                        viewBox="15 10 70 150" 
                        style={{ overflow: "visible" }}
                    >
                        {/* Silueta de fondo general */}
                        <path d="M50,15 C45,15 42,22 42,28 C42,35 45,40 50,40 C55,40 58,35 58,28 C58,22 55,15 50,15 Z M42,42 L58,42 L64,80 L60,115 L54,195 L51,195 L50,140 L49,195 L46,195 L40,115 L36,80 Z" fill="#152230" stroke="#475569" strokeWidth="1" />

                        {/* Cabeza */}
                        <circle cx="50" cy="25" r="10" fill="#2a3b4c" stroke="#ffffff" strokeWidth="0.9" />
                        
                        <path d="M36,43 L64,43 L58,54 L42,54 Z" style={getMuscleStyle(9)} className={getMuscleClass(9)} onClick={() => toggleZone(9)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(9))} onMouseLeave={() => setHoveredZoneName("")} />
                        <path d="M35,56 L65,56 L61,78 L39,78 Z" style={getMuscleStyle(8)} className={getMuscleClass(8)} onClick={() => toggleZone(8)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(8))} onMouseLeave={() => setHoveredZoneName("")} />
                        <path d="M39,80 L61,80 L59,96 L41,96 Z" style={getMuscleStyle(10)} className={getMuscleClass(10)} onClick={() => toggleZone(10)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(10))} onMouseLeave={() => setHoveredZoneName("")} />
                        <path d="M31,48 C29,55 28,68 28,72 L35,68 L36,48 Z" style={getMuscleStyle(7)} className={getMuscleClass(7)} onClick={() => toggleZone(7)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(7))} onMouseLeave={() => setHoveredZoneName("")} />
                        <path d="M69,48 C71,55 72,68 72,72 L65,68 L64,48 Z" style={getMuscleStyle(7)} className={getMuscleClass(7)} onClick={() => toggleZone(7)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(7))} onMouseLeave={() => setHoveredZoneName("")} />
                        
                        {/* ISQUIOTIBIALES */}
                        <path d="M31,102 L47,102 L45,143 L34,143 Z" style={getMuscleStyle(2)} className={getMuscleClass(2)} onClick={() => toggleZone(2)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(2))} onMouseLeave={() => setHoveredZoneName("")} />
                        <path d="M53,102 L69,102 L66,143 L55,143 Z" style={getMuscleStyle(2)} className={getMuscleClass(2)} onClick={() => toggleZone(2)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(2))} onMouseLeave={() => setHoveredZoneName("")} />
                        
                        {/* GEMELOS */}
                        <path d="M33,149 L45,149 L43,186 L36,186 Z" style={getMuscleStyle(1)} className={getMuscleClass(1)} onClick={() => toggleZone(1)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(1))} onMouseLeave={() => setHoveredZoneName("")} />
                        <path d="M55,149 L67,149 L64,186 L57,186 Z" style={getMuscleStyle(1)} className={getMuscleClass(1)} onClick={() => toggleZone(1)} onMouseEnter={() => setHoveredZoneName(getZoneNameById(1))} onMouseLeave={() => setHoveredZoneName("")} />
                    </svg>
                </div>
            </div>
        </div>
    );
}

export default AnatomiaInteractiva;