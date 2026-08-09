import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import SideBar from '../components/auth/SideBar';
import TopBar from '../components/common/TopBar';
import Input from '../components/auth/Input';
import Button from '../components/auth/Button';
import RoleSelector from '../components/auth/RoleSelector';
import { usePlayerStatus } from '../hooks/usePlayerStatus';
import './Dashboard.css';
import './Profile.css';

// Cifrado SHA-256 local eliminado para compatibilidad directa de contraseñas con BCRYPT en backend

const Profile = () => {
  // Manejo de usuario usando exclusivamente localStorage
  const navigate = useNavigate();
  const storedUserStr = localStorage.getItem('sportcheck_user');
  const storedUser = storedUserStr ? JSON.parse(storedUserStr) : null;

  const username = storedUser?.name || localStorage.getItem("username") || "Joan Perez";
  const userEmail = storedUser?.email || "joanpepet@gmail.com";
  const baseRoles = storedUser?.roles || [localStorage.getItem("userRole") || 'player'];

  // Estados
  const [form, setForm] = useState({
    nombre: username,
    email: userEmail,
    password: ''
  });
  const [hasChanges, setHasChanges] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [roles, setRoles] = useState(baseRoles);

  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(storedUser?.profile_image || null);
  const fileInputRef = useRef(null);

  // Menú lateral según rol
  const userRole = localStorage.getItem("userRole") || "player";
  const isCoach  = userRole === "coach";

  const menuItems = isCoach
    ? ["Mis Equipos"]
    : ["Inicio", "Mis Entrenamientos", "Mis Equipos", "Mapa Muscular", "Historial"];

  // Hook centralizado para el estado del jugador
  const { playerStatus, loadingStatus, isUpdatingStatus, handleStatusChange } = usePlayerStatus();

  // Comprobar diferencias cada vez que se toca algo
  useEffect(() => {
    // Arrays de roles
    const initialRoles = baseRoles;
    const rolesChanged =
      roles.length !== initialRoles.length ||
      !roles.every(r => initialRoles.includes(r));

    const changed =
      form.nombre !== username ||
      form.email !== userEmail ||
      form.password.length > 0 ||
      selectedFile !== null ||
      rolesChanged;

    setHasChanges(changed);
  }, [form, roles, selectedFile, username, userEmail, baseRoles]);

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleRolesChange = (newRoles) => {
    setRoles(newRoles);
  };

  const handleImageClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Obtenemos el ID de usuario real de forma segura y consistente
      const activeUserId = localStorage.getItem("userId") || storedUser?.id || 1;

      // Enviamos la contraseña en texto plano, igual que en el login/registro
      let passwordToSend = form.password;

      // Generamos el formData para el backend que espera archivos y post
      const formDataToSend = new FormData();
      formDataToSend.append('user_id', activeUserId);
      formDataToSend.append('nombre', form.nombre);
      formDataToSend.append('email', form.email);
      formDataToSend.append('roles', JSON.stringify(roles)); // Guardar roles en BD
      if (passwordToSend) formDataToSend.append('password', passwordToSend);
      if (selectedFile) formDataToSend.append('foto', selectedFile);

      const response = await fetch('http://localhost/SportCheck/backend/api/update_profile.php', {
        method: 'POST',
        body: formDataToSend
      });
      
      if (!response.ok) {
        throw new Error(`Error de red del servidor (${response.status})`);
      }
      
      const data = await response.json();
      
      if (!data.success) {
        throw new Error(data.message || 'Error al guardar los cambios en el servidor');
      }

      const savedImageName = data.profile_image ?? null;

      // Guardado Local: Actualizar base de datos del navegador para que cambie en toda la app
      const prevStr = localStorage.getItem('sportcheck_user');
      let localUser = prevStr ? JSON.parse(prevStr) : {};

      localUser.name = form.nombre;
      localUser.email = form.email;
      localUser.roles = roles;

      if (savedImageName) {
        localUser.profile_image = savedImageName;
      } else if (selectedFile) {
        localUser.profile_image = preview;
      }

      localStorage.setItem('sportcheck_user', JSON.stringify(localUser));
      localStorage.setItem('username', form.nombre);

      // ── Sincronizar userRole ──
      // Regla: mantener el modo activo actual si el usuario sigue teniendo ese rol.
      // Solo cambia si el rol actual fue eliminado de la selección.
      const prevRole = localStorage.getItem('userRole') || 'player';
      let newRole;
      if (roles.includes(prevRole)) {
        // El modo actual sigue siendo válido → no cambiamos de modo
        newRole = prevRole;
      } else {
        // El rol anterior fue eliminado → asignar el primero disponible (player preferido)
        newRole = roles.includes('player') ? 'player'
                : roles.includes('coach')  ? 'coach'
                : roles[0] || 'player';
      }
      localStorage.setItem('userRole', newRole);

      setMessage('¡Perfil actualizado con éxito!');
      setHasChanges(false);
      setForm(f => ({ ...f, password: '' }));

      // Solo redirigir si el modo activo cambió efectivamente
      if (newRole !== prevRole) {
        setTimeout(() => {
          if (newRole === 'coach') {
            navigate('/coach/teams');
          } else {
            navigate('/dashboard');
          }
        }, 900);
      }


    } catch (error) {
      console.error("Error actualizando perfil", error);
      setMessage(error.message || 'Error al guardar.');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="dashboard-layout">
      {/* Mismo menú lateral que en Dashboard */}
      <SideBar
        menuItems={menuItems}
        isOpen={menuOpen}
        onToggle={() => setMenuOpen(!menuOpen)}
        onMenuClick={(item) => {
          if (item === "Inicio")      navigate('/dashboard');
          if (item === "Mis Equipos") navigate(isCoach ? '/coach/teams' : '/mis-equipos');
          if (item === "Mapa Muscular") navigate('/mapamuscular');
          if (item === "Mis Entrenamientos") navigate('/mis-entrenamientos');
        }}
      />

      <main className="dashboard-main">

        {/* Cabecera compartida global */}
        <TopBar
          title="Mi Perfil"
          playerStatus={isCoach ? undefined : playerStatus}
          loadingStatus={isCoach ? false : loadingStatus}
          onStatusChange={isCoach ? undefined : handleStatusChange}
          onMenuToggle={() => setMenuOpen(!menuOpen)}
        />

        <div className="profile-wrapper">
          <form onSubmit={handleSubmit} noValidate>

            {/* ZONA IMAGEN CIRCULAR */}
            <div className="profile-avatar-section">
              <div className="profile-avatar-wrapper" onClick={handleImageClick} title="Cambiar foto de perfil">
                <div className="profile-avatar-inner">
                  {preview ? (
                    <img
                      src={preview.startsWith('blob:') ? preview : `http://localhost/SportCheck/backend/uploads/profiles/${preview}`}
                      alt="Profile"
                      className="profile-avatar-img"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.style.display = 'none';
                      }}
                    />
                  ) : (
                    <svg className="profile-avatar-placeholder" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"></path>
                    </svg>
                  )}
                </div>
                <div className="profile-status-dot"></div>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="profile-file-input"
                accept="image/*"
              />
            </div>

            {/* ZONA FORMULARIO (Mismos inputs que LoginPage/Register) */}
            <div className="profile-form-section">

              <Input
                label="Nombre de usuario"
                type="text"
                name="nombre"
                placeholder="Ej. Joan Perez"
                value={form.nombre}
                onChange={handleChange}
              />

              <Input
                label="Correo electrónico"
                type="email"
                name="email"
                placeholder="nombre@ejemplo.com"
                value={form.email}
                onChange={handleChange}
              />

              <Input
                label="Contraseña"
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
              />

              {/* Usamos el componente de Auth para los roles */}
              <RoleSelector
                selected={roles}
                onChange={handleRolesChange}
              />

              {/* Mensaje éxito / error temporal */}
              {message && (
                <div style={{ 
                  color: message.toLowerCase().includes('error') || message.toLowerCase().includes('fall') 
                    ? 'var(--error, #ff4d4d)' 
                    : 'var(--success, #22d39a)', 
                  textAlign: 'center', 
                  marginTop: '10px' 
                }}>
                  {message}
                </div>
              )}

              {/* BOTON GUARDAR (Sólo aparece si hay cambios) */}
              {hasChanges && (
                <div className="profile-save-container">
                  <Button type="submit" loading={loading}>
                    Guardar cambios
                  </Button>
                </div>
              )}
            </div>

          </form>
        </div>

      </main>
    </div>
  );
};

export default Profile;
