import React from 'react';
import styles from './Button.module.css'; // Importamos el CSS Module exclusivo para este botón.

/* 
  COMPONENTE SPINNER
  Es un icono SVG simple que importamos como función. 
  Cuando el usuario pulsa en "Entrar" o "Crear Cuenta", 
  la app hace "Loading" (cargando) y mostramos este icono 
  dando vueltas.

  - La animación de dar vueltas ('spin') está definida 
    en el Button.module.css con '@keyframes spin'.
*/
const SpinnerIcon = () => (
  <svg
    width="20" height="20"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    className={styles.spinner}  // Esta clase le pone la animación: "animation: spin 0.7s infinite"
  >
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
  </svg>
);

/* 
  COMPONENTE BOTÓN PRINCIPAL
  Recibe 4 propiedades principales (props):
  1. children: Todo lo que esté dentro de las etiquetas <Button>TEXTO</Button> cuando lo usemos.
  2. onClick: La función que ejecutamos cuando hacemos click en el botón.
  3. type: 'button' normal, o 'submit' si está dentro de un formulario (el formulario usa Enter).
  4. loading: (true/false) Si está cargando porque estamos enviando datos al servidor.
*/
export default function Button({
  children,
  onClick,
  type = 'button',      // Si no le pasamos typo, por defecto es 'button'.
  loading = false       // Por defecto no está cargando.
}) {
  return (
    <button
      type={type}                     // Tipo de botón (es vital el type="submit" para enter)
      onClick={onClick}               // Evento de click nativo
      disabled={loading}              // Si 'loading' es true, el botón se deshabilita y el hover se apaga.
      className={styles.button}       // Usamos la clase CSS module
    >
      {/* 
        Renderizado condicional (Operador Ternario).
        Si el botón "está trabajando" (loading es true): mostramos el <SpinnerIcon />.
        Si NO está trabajando: mostramos el {children} (Ej: la palabra "Entrar").
      */}
      {loading ? <SpinnerIcon /> : children}
    </button>
  );
}
