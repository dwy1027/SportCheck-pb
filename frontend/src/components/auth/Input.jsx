import React, { useState } from 'react';
import styles from './Input.module.css';

/* 
  Este es el icono del ojito.
  Recibe una prop llamada 'open'.
  Si open=true, devuelve un circulo con el camino de un ojo abierto.
  Si open=false (está cerrado o tachado), dibuja líneas encima y el ojo está ciego. 
*/
const EyeIcon = ({ open }) =>
  open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  );

/* 
  COMPONENTE DE ENTRADA DE TEXTO (INPUT CUSTOM)
  Este componente encapsula todo: la etiqueta, el recuadro, los errores 
  rojos de abajo, y si es tipo password: el botón del ojito para mostrar/ocultar.
*/
export default function Input({
  label,         // Ej: "Correo Electrónico"
  type = 'text', // Tipo nativo de html ('text', 'email', 'password')
  placeholder,   // Texto sombra ("nom@exemple.com")
  value,         // El valor de texto actual dentro del input
  onChange,      // La función que ejecuta React cada vez que el usuario teclea
  error,         // Ej: "Formato de correo inválido"
  name           // Ej: "email". Muy importante para que el onChange sepa qué actualiza.
}) {

  /* 
    ESTADOS NATIVOS DEL COMPONENTE:
    - showPassword: true/false. Empieza false. 
    - focused: true/false. Para saber si el usuario está pinchando en él.
  */
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(false);

  // Guardamos en booleano si la prop que le pasan al componente es "password" o un input normal.
  const isPassword = type === 'password';

  /* 
    Lógica de mostrar/ocultar contraseña:
    1. Si NO es contraseña (es correo o nombre), el type puro es "text" o "email", según lo que pida la app.
    2. Si SÍ es contraseña (isPassword && showPassword=true), entonces React lo cambia a type="text" para que se vea!
    3. Si SÍ es contraseña (pero showPassword=false), se queda ciego type="password" ("•••••••").
  */
  const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;

  /*
    Construimos de manera elegante las clases que llevará este input.
    Filtramos con .filter(Boolean) las clases falsas para que queden solo las reales,
    y luego las pegamos con un espacio " " entre medias.
    Como resultado da algo tipo "Input_input__XX Input_inputError_YY".
  */
  const inputClass = [
    styles.input,
    isPassword ? styles.inputPassword : '',     // Deja más hueco a la derecha para no tapar el ojo
    error ? styles.inputError : '',             // Pone los bordes de la caja Rojos y borrosos
    focused && !error ? styles.inputFocused : ''// Pone los bordes Verdes con luz si pinchamos dentro
  ].filter(Boolean).join(' ');

  return (
    <div className={styles.wrapper}>
      {/* 
        Si hay un prop llamado 'label' ("Correo"), saca el texto arriba. 
        Si quisiesemos un Input sin texto superior, no le pasaríamos 'label'
        y esta línea desaparecería gracias a {label && ...}.
      */}
      {label && <label className={styles.label}>{label}</label>}

      {/* Contenedor relativo para posicionar el icono del ojito a su derecha si se da el caso */}
      <div className={styles.inputWrap}>

        {/* === INPUT REAL DE HTML5 === */}
        <input
          name={name}
          type={resolvedType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={inputClass}

          /* 
            Eventos de Foco (Focus).
            Cuando entro con ratón o tecla Tab, onFocus actualiza state.
            Cuando pincho fuera, onBlur lo quita.
          */
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}

          /* Le decimos al navegador si debe poner autocompletado nativo según qué input es */
          autoComplete={type === 'password' ? 'current-password' : type === 'email' ? 'email' : 'off'}
        />

        {/* 
          Si esto fuera un input de correo... ignoraría este bloque.
          Al ser contraseña, el booleano 'isPassword' deja procesar esto: 
        */}
        {isPassword && (
          <button
            type="button"
            className={styles.toggleBtn}

            /* 
              Al pinchar, ejecuta setState.
              p => !p es una forma segura que da React para invertir (toggle) un booleano. 
              Pasa de True a False a True a False. 
            */
            onClick={() => setShowPassword(p => !p)}

            /* Accesibilidad web: No permite hacer tab al icono (tabIndex -1) */
            tabIndex={-1}
            aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            <EyeIcon open={showPassword} />
          </button>
        )}
      </div>

      {/* 
        Si el componente Padre (Ej: FormLogin) dice error="El correo es requerido",
        Aparecen unas lentras rojas pequeñas de bajo del input automáticamente.
      */}
      {error && <span className={styles.errorMsg}>{error}</span>}
    </div>
  );
}
