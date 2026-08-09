import React, { useState, useEffect } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import '../styles/Wellness.css';

const Wellness = () => {
  const navigate = useNavigate();
  const [sleepQuality, setSleepQuality] = useState(5);
  const [fatigueLevel, setFatigueLevel] = useState(5);
  const [musclePain, setMusclePain] = useState(5);
  const [mood, setMood] = useState(5);

  const userJson = localStorage.getItem('sportcheck_user');
  const user = userJson ? JSON.parse(userJson) : { name: 'Atleta', roles: ['player'] };
  const [message, setMessage] = useState({ type: '', text: '' }); // para success/error
  const [isLoading, setIsLoading] = useState(false); // estado del botón de carga



  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: '', text: '' });

    // Mandamos el id del usuario desde localStorage
    const payload = {
      playerId: parseInt(localStorage.getItem('userId'), 10),
      sleepQuality,
      fatigueLevel,
      musclePain,
      mood
    };

    try {
      const response = await fetch("http://localhost/SportCheck/backend/api/save_wellness.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Obligamos al backend a recalcular el ACWR y el IGR para que tenga en cuenta el wellness de hoy
        try {
          await fetch("http://localhost/SportCheck/backend/api/calculate_acwr.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user_id: payload.playerId }),
          });
        } catch (err) {
          console.error("Error recalculando ACWR tras wellness:", err);
        }

        setMessage({ type: 'success', text: "¡Registro guardado correctamente!" });
        setTimeout(() => {
          navigate('/dashboard');
        }, 1500);
      } else {
        setMessage({ type: 'error', text: data.error || "Hubo un error al guardar" });
      }
    } catch (error) {
      console.error("Error al guardar wellness:", error);
      setMessage({ type: 'error', text: "Error de conexión al servidor" });
    } finally {
      setIsLoading(false);
    }
  };



  if (!userJson) {
    return <Navigate to="/" replace />;
  }

  // Si está autenticado, mostramos la vista normal
  return (
    <div className="wellness-container">
      <div className="wellness-card">
        {/* Archivo CSS gestiona la apariencia */}
        <div className="wellness-header">
          <div className="logo-placeholder">
            <span className="logo-check">✔️</span> SPORT<span className="logo-highlight">CHECK</span>
          </div>
        </div>

        <h2 className="greeting">¡Buenos días, {user.name}!</h2>
        <p className="subtitle">¿Cómo te sientes hoy?</p>

        {message.text && (
          <div style={{
            padding: '10px',
            borderRadius: '10px',
            marginBottom: '15px',
            textAlign: 'center',
            backgroundColor: message.type === 'success' ? '#00e07533' : '#ff4d4d33',
            color: message.type === 'success' ? '#00e075' : '#ff4d4d',
            border: `1px solid ${message.type === 'success' ? '#00e075' : '#ff4d4d'}`
          }}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="wellness-form">
          {/* Calidad del Sueño */}
          <div className="slider-group">
            <div className="slider-header">
              <label>Calidad del Sueño</label>
              <span className="slider-value">{sleepQuality}</span>
            </div>
            <div className="slider-controls">
              <span className="icon"><i class="fa-solid fa-moon"></i></span>
              <input
                type="range" min="0" max="10"
                value={sleepQuality}
                onChange={(e) => setSleepQuality(e.target.value)}
                className="custom-slider"
              />
              <span className="icon"><i className="fa-solid fa-sun"></i></span>
            </div>
          </div>

          {/* Nivel de Fatiga */}
          <div className="slider-group">
            <div className="slider-header">
              <label>Nivel de Fatiga</label>
              <span className="slider-value">{fatigueLevel}</span>
            </div>
            <div className="slider-controls">
              <span className="icon"><i class="fa-solid fa-battery-empty"></i></span>
              <input
                type="range" min="0" max="10"
                value={fatigueLevel}
                onChange={(e) => setFatigueLevel(e.target.value)}
                className="custom-slider"
              />
              <span className="icon"><i class="fa-solid fa-battery-full"></i></span>
            </div>
          </div>

          {/* Dolor Muscular */}
          <div className="slider-group">
            <div className="slider-header">
              <label>Dolor Muscular</label>
              <span className="slider-value">{musclePain}</span>
            </div>
            <div className="slider-controls">
              <span className="icon"><i class="fa-solid fa-arrow-trend-down"></i></span>
              <input
                type="range" min="0" max="10"
                value={musclePain}
                onChange={(e) => setMusclePain(e.target.value)}
                className="custom-slider"
              />
              <span className="icon"><i class="fa-solid fa-arrow-trend-up"></i></span>
            </div>
          </div>

          {/* Estado de Animo */}
          <div className="slider-group">
            <div className="slider-header">
              <label>Estado de Ánimo</label>
              <span className="slider-value">{mood}</span>
            </div>
            <div className="slider-controls">
              <span className="icon"><i class="fa-solid fa-face-frown"></i></span>
              <input
                type="range" min="0" max="10"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="custom-slider"
              />
              <span className="icon"><i class="fa-solid fa-face-grin"></i></span>
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="btn-submit" disabled={isLoading}>
              {isLoading ? "Guardando..." : "Guardar Registro"}
            </button>
            <button type="button" className="btn-link" onClick={() => navigate('/dashboard')}>Llenar más tarde</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Wellness;
