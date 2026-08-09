import React, { useState } from 'react';
import Logo from '../components/common/Logo';
import Button from '../components/auth/Button';

export default function WellnessForm({ onLogout }) {
  // Leemos de la memoria local los datos que guardamos durante el Login
  const userJson = localStorage.getItem('sportcheck_user');
  const user = userJson ? JSON.parse(userJson) : { name: 'Atleta', roles: ['player'] };

  /*
    RF01.3: "El sistema debe permitir a un usuario tener el rol de 'jugador' y 
    'entrenador' simultáneamente, proporcionando un selector (toggle) en la 
    interfaz para alternar entre las dos vistas sin cerrar sesión."
  */
  // Estado para controlar qué "vista" está activa ahora mismo. Por defecto, el primer rol que tenga.
  const [activeRoleView, setActiveRoleView] = useState(user.roles && user.roles.length > 0 ? user.roles[0] : 'player');
  
  // Condición booleana: ¿Tiene el usuario AMBOS roles exactamente?
  const hasBothRoles = user.roles && user.roles.includes('player') && user.roles.includes('coach');

  return (
    <div style={{
      width: '100%',
      maxWidth: '500px',
      display: 'flex',
      flexDirection: 'column',
      gap: '24px',
      background: 'var(--bg-secondary)',
      borderRadius: '20px',
      padding: '40px 30px',
      boxShadow: '0 0 60px rgba(0,0,0,0.5), 0 0 1px rgba(0,255,136,0.1)',
      border: '1px solid rgba(0,255,136,0.08)'
    }}>
      {/* Reutilizamos nuestro componente Logo de la carpeta común */}
      <Logo variant="full" />
      
      <div style={{ textAlign: 'center', marginTop: '10px' }}>
        <h2 style={{ color: 'var(--text-primary)', margin: '0 0 8px 0', fontSize: '24px' }}>
          ¡Bienvenido de nuevo, {user.name}! 🚀
        </h2>
        
        {/* === RF01.3 TOGGLE SELECTOR === */}
        {hasBothRoles && (
          <div style={{
            display: 'flex', background: 'var(--bg-primary)', borderRadius: '10px', 
            padding: '4px', margin: '15px 0', gap: '4px'
          }}>
            <button
              onClick={() => setActiveRoleView('player')}
              style={{
                flex: 1, padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold',
                border: '1.5px solid transparent', fontFamily: 'inherit',
                background: activeRoleView === 'player' ? 'rgba(0, 255, 136, 0.1)' : 'transparent',
                color: activeRoleView === 'player' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                borderColor: activeRoleView === 'player' ? 'var(--accent-primary)' : 'transparent',
                transition: 'all 0.3s'
              }}
            >
              ⚽ Vista Jugador
            </button>
            <button
              onClick={() => setActiveRoleView('coach')}
              style={{
                flex: 1, padding: '10px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold',
                border: '1.5px solid transparent', fontFamily: 'inherit',
                background: activeRoleView === 'coach' ? 'rgba(0, 255, 136, 0.1)' : 'transparent',
                color: activeRoleView === 'coach' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                borderColor: activeRoleView === 'coach' ? 'var(--accent-primary)' : 'transparent',
                transition: 'all 0.3s'
              }}
            >
              📋 Vista Entrenador
            </button>
          </div>
        )}

        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.5', marginTop: '15px' }}>
          Estás navegando la plataforma como 
          <b style={{ color: 'var(--accent-primary)' }}> {activeRoleView === 'player' ? 'JUGADOR' : 'ENTRENADOR'}</b>.
          <br/><br/>
          Este será tu panel de control principal donde rellenarás pronto el 
          <b> Formulario Wellness</b> diario y consultarás los informes IGR.
        </p>
      </div>

      {/* Reutilizamos el Botón para Cerrar Sesión */}
      <div style={{ marginTop: '10px' }}>
        <Button onClick={() => {
          // Limpiamos toda la sesión del navegador
          localStorage.removeItem('sportcheck_token');
          localStorage.removeItem('sportcheck_user');
          localStorage.removeItem('isAuthenticated');
          localStorage.removeItem('userRole');
          localStorage.removeItem('username');
          localStorage.removeItem('userId');
          onLogout();
        }}>
          Cerrar Sesión
        </Button>
      </div>
    </div>
  );
}
