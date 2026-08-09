import React, { useState } from 'react';
import Input from '../components/auth/Input';
import Button from '../components/auth/Button';
import TabSwitch from '../components/auth/TabSwitch';
import RoleSelector from '../components/auth/RoleSelector';
import Logo from '../components/common/Logo';
import styles from './RegisterPage.module.css';

/* 
  PANTALLA DE REGISTRO (CREAR CUENTA)
*/
export default function RegisterPage({ onTabChange }) {

  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [roles, setRoles] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  /* 
    --- FUNCIÓN DE VALIDACIÓN ---
    Devuelve las frases precisas rojas que hay que mostrar.
    Cada "if" llena la clave del error concreto sin borrar a las demas.
  */
  const validate = () => {
    const e = {};

    // ".trim()" borra posibles espacios en blanco. Si ponías " " no servía como Nombre.
    if (!form.name.trim()) e.name = 'El nombre completo es requerido.';

    // Validación del correo
    if (!form.email) {
      e.email = 'El correo es requerido.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      e.email = 'Introduce un correo válido.';
    }

    // --- NUEVAS VALIDACIONES DE CONTRASEÑA ---
    if (!form.password) {
      e.password = 'La contraseña es requerida.';
    } else {
      // RNF02.1.1 - Validar longitud (mínimo 8, máximo 20)
      if (form.password.length < 8 || form.password.length > 20) {
        e.password = 'La contraseña debe tener entre 8 y 20 caracteres.';
      } 
      // RNF02.1.2 - Validar que tenga al menos una mayúscula y un carácter especial
      else if (!/(?=.*[A-Z])/.test(form.password)) {
        e.password = 'Debe contener al menos una letra mayúscula.';
      } 
      else if (!/(?=.*[\W_])/.test(form.password)) {
        e.password = 'Debe contener al menos un carácter especial (ej. @, $, !, #, _).';
      }
    }

    // Validación de roles
    if (roles.length === 0) e.roles = 'Selecciona al menos un rol.';

    return e;
  };

  /* Función estándar en React cuando los Inputs cambian porque el user teclea */
  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    if (errors[e.target.name]) setErrors(er => ({ ...er, [e.target.name]: '' }));
  };

  /*
    Función especializada parecida a 'handleChange' pero hecha para los roles
    Nuestra caja multi-select dispara esto mandando todo su ARRAY dentro de "newRoles".
  */
  const handleRoles = (newRoles) => {
    setRoles(newRoles);
    if (errors.roles) setErrors(er => ({ ...er, roles: '' }));
  };

  /* Función principal cuando el user le atiza al enter en cualquier input o da al botón de Crear*/
  const handleSubmit = async (e) => {
    e.preventDefault(); // Sin esto recargaría index.html arruinando la App.

    const e2 = validate();
    if (Object.keys(e2).length) {
      setErrors(e2);
      return;
    }

    setLoading(true);

    // Petición REAL a nuestro backend en PHP
    try {
      const resp = await fetch('http://localhost/SportCheck/backend/api/register.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password,
          roles: roles
        })
      });

      const data = await resp.json();

      if (data.success) {
        setSuccessMsg('¡Cuenta creada con éxito! Redirigiendo al login...');
        setTimeout(() => {
          onTabChange('login');
        }, 2000);
      } else {
        // Mostramos el mensaje de error del servidor (ej. Email ya registrado)
        setErrors(er => ({ ...er, server: data.message }));
      }
    } catch (err) {
      setErrors(er => ({ ...er, server: 'No se pudo conectar con el servidor.' }));
    }

    setLoading(false);
  };

  return (
    <div className={styles.card}>
      <Logo variant="full" />
      <TabSwitch activeTab="register" onTabChange={onTabChange} />

      {successMsg && (
        <div className={styles.successBanner}>
          {successMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <Input
          label="Nombre Completo"
          type="text"
          name="name"
          placeholder="Joan Perez"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
        />
        <Input
          label="Correo electrónico"
          type="email"
          name="email"
          placeholder="nombre@ejemplo.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
        />
        <Input
          label="Contraseña"
          type="password"
          name="password"
          placeholder="••••••••"
          value={form.password}
          onChange={handleChange}
          error={errors.password}
        />

        <RoleSelector selected={roles} onChange={handleRoles} error={errors.roles} />

        {/* Si el servidor nos devuelve un error de validación (como el de "email duplicado"), se renderiza aquí */}
        {errors.server && (
          <div style={{ color: 'var(--error)', fontSize: '14px', textAlign: 'center', fontWeight: '500' }}>
            {errors.server}
          </div>
        )}

        <Button type="submit" loading={loading}>
          Crear Cuenta
        </Button>
      </form>
    </div>
  );
}