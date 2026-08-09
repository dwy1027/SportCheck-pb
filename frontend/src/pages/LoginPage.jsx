import React, { useState } from 'react';
import Input from '../components/auth/Input';
import Button from '../components/auth/Button';
import TabSwitch from '../components/auth/TabSwitch';
import Logo from '../components/common/Logo';
import styles from './LoginPage.module.css';

/* 

  PANTALLA DE LOGIN (INICIAR SESIÓN)

  Recibe `onTabChange` como prop (función) desde App.js, y se la pasa 
  directamente a <TabSwitch /> para que éste pueda ejecutar el cambio de pestaña.
*/
export default function LoginPage({ onTabChange, onLoginSuccess }) {

  /* 
    ESTADOS DEL COMPONENTE:
    1. 'form': Un objeto que va aglutinando lo que el usuario escribe.
    2. 'errors': Un objeto que va guardando los textos rojos ("Correo requerido").
    3. 'loading': Un booleano para activar el Spinner rojo del Botón y bloquearlo.
  */
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  /* 
    --- FUNCIÓN DE VALIDACIÓN ---
    Revisa el objeto 'form' justo antes de enviarlo al servidor.
    Se asegura de no enviar basura a la base de datos.
  */
  const validate = () => {
    const e = {};  // e de Errors. Lo devolvemos al final lleno o vacío.

    // Validar correo
    if (!form.email) {
      e.email = 'El correo es requerido.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      // Expresión Regular para comprobar que lleve una @ y un punto (Ej: a@a.com).
      e.email = 'Introduce un correo válido.';
    }

    // Validar contraseña
    if (!form.password) {
      e.password = 'La contraseña es requerida.';
    } else if (form.password.length < 8) {
      e.password = 'Mínimo 8 caracteres.';
    }

    return e;
  };

  /* 
    Esta función se dispara CADA VEZ que el usuario pulsa una tecla.
    Actualiza el estado `form` copiando lo que había (...f) y sobrescribiendo
    el valor específico (`[e.target.name]`), por ejemplo: email: "a@a.com".
  */
  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

    // Si el usuario empieza a escribir, borramos el mensaje de error de esa casilla para no agobiarle.
    if (errors[e.target.name]) {
      setErrors(er => ({ ...er, [e.target.name]: '' }));
    }
  };

  /* 
    --- FUNCIÓN 'HANDLE SUBMIT' ---
    Esta función se dispara CADA VEZ que el usuario pulsa "Entrar" o da a la tecla Enter.
  */
  const handleSubmit = async (e) => {
    e.preventDefault(); // Evitamos el comportamiento estándar de HTML5 (recargar página entera).

    // Pillamos todo el listado de errores que dé la función validate()
    const e2 = validate();

    // Si el objeto de errores tiene "claves" (es decir, falló algo)
    if (Object.keys(e2).length > 0) {
      setErrors(e2); // Guardamos errores y cortamos todo. La app no avanza.
      return;
    }

    // Si llegamos a esta línea, los datos son perfectos.
    setLoading(true); // Arrancamos el Spinner

    // Petición REAL a nuestro backend de Login
    try {
      const resp = await fetch('http://localhost/SportCheck/backend/api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email,
          password: form.password
        })
      });

      const data = await resp.json();

      if (data.success) {
        // Guardamos su super token en la memoria del navegador para siempre
        localStorage.setItem('sportcheck_token', data.token);
        localStorage.setItem("userId", data.user.id);
        localStorage.setItem('sportcheck_user', JSON.stringify(data.user));

        // ¡LOGIN EXITOSO VERIFICADO POR EL SERVIDOR PPH! 
        onLoginSuccess(data.user);
      } else {
        setErrors(er => ({ ...er, server: data.message }));
      }
    } catch (err) {
      setErrors(er => ({ ...er, server: 'No se pudo conectar con el servidor.' }));
    }

    setLoading(false);
  };

  // --- HTML DEVUELTO A LA PANTALLA ---
  return (
    <div className={styles.card}>

      {/* Nuestro componente de Logo globalizado */}
      <Logo variant="full" />

      {/* Switcher superior para cambiar a Registro. Le pasamos 'login' para que se ilumine esa. */}
      <TabSwitch activeTab="login" onTabChange={onTabChange} />

      {/* 
        FORMULARIO:
        Importante el prop 'noValidate' para que Firefox/Chrome no saquen los popups 
        blancos "Por favor rellena este campo", porque SportCheck tiene los suyos propios
        personalizados y rojos brillantes.
      */}
      <form onSubmit={handleSubmit} className={styles.form} noValidate>

        <Input
          label="Correo electrónico"
          type="email"
          name="email"              // Mismo nombre que en el 'const form'.
          placeholder="nombre@ejemplo.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}      // Mostramos el texto del objeto "errores" en rojo aquí.
        />

        <div className={styles.passwordGroup}>
          <Input
            label="Contraseña"
            type="password"
            name="password"         // Mismo nombre que en el 'const form'.
            placeholder="••••••••"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
          />
        </div>

        {/* Mensajes de error críticos desde el servidor PHP (Credenciales incorrectas) */}
        {errors.server && <div style={{ color: 'var(--error)', fontSize: '14px', textAlign: 'center' }}>{errors.server}</div>}

        {/* 
          Botón final que está 'conectado' al onSubmit del <form> gracias al type="submit" 
        */}
        <Button type="submit" loading={loading}>
          Entrar
        </Button>
      </form>
    </div>
  );
}
