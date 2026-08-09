import React from 'react';
import styles from './RoleSelector.module.css';

/* 
  A continuación dos funciones sencillas que devuelven SVGs de los iconos.
  Estas ilustraciones vectoriales son iconos de lucide extraídos para la interfaz (escalan infinito sin perder calidad).
*/
const PlayerIcon = () => (
  // Dibuja una simple persona (Un Jugador)
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);

const CoachIcon = () => (
  // Dibuja una tarjeta / tabla táctica (Un Entrenador)
  <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
    <line x1="9" y1="12" x2="15" y2="12" />
    <line x1="9" y1="16" x2="13" y2="16" />
  </svg>
);

/*
  Un Array estático dictando los Roles viables del sistema. 
  Si mañana introducimos otro Rol (Ej: Fisioterapeuta), simplemente 
  añadimos `{ id: 'fisio', label: 'Fisio', Icon: FisioIcon }` a 
  este Array y mágicamente aparecerá en pantalla sin cambiar nada de código.
*/
const roles = [
  { id: 'player', label: 'Jugador', Icon: PlayerIcon },
  { id: 'coach', label: 'Entrenador', Icon: CoachIcon },
];


/* 
  COMPONENTE DE MULTI SELECCIÓN DE ROLES
  Permite seleccionar múltiples botones y tener un "toggle" (alternador) 
  entre ellos como si fuesen Checkbox complejos por detrás.

  `selected` no es texto, es un Array en el componente Padre.
  Por ejemplo: 
    - selected: [] (Ninguno clickado).
    - selected: ["player"] (Clickó Jugador)
    - selected: ["player", "coach"] (Clickó los dos)
*/
export default function RoleSelector({ selected, onChange, error }) {

  /* Función para alternar clics al array de strings en el formulario (ej. id "player") */
  const toggle = (id) => {
    // .includes() es vital aquí para verificar arreglos/arrays.

    if (selected.includes(id)) {
      /* CASO A: Ya estaba seleccionado (click en un rol que sí tenía). 
                 La acción será: "Quitar rol del array".
                 Se usa un ".filter()" que devuelve todos los IDs salvo el clickado
                 porque (r !== id) debe devolver verdadero. 
      */
      onChange(selected.filter(r => r !== id));
    } else {
      /* CASO B: No lo tenía (click en rol gris apagado o inactivo).
                 La acción será: "Añadir rol al array".
                 Se usa el Spread Operator "[ ...antiguoArray, nuevoId ]" 
                 para clonar todo lo que hubiese seleccionado y amontonar el nuevo.
      */
      onChange([...selected, id]);
    }
  };

  return (
    <div className={styles.wrapper}>
      <p className={styles.label}>
        Selecciona tu opción <span className={styles.labelHint}>(Puedes marcar ambas)</span>
      </p>

      {/* Recorremos las tarjetas a dinámicamente pintarlas en la web usando "Array.map" */}
      <div className={styles.cardsWrap}>
        {roles.map(({ id, label, Icon }) => {

          /* Miramos si el ID actual en el array, de esta iteración "map", lo clickó el usuario */
          const isActive = selected.includes(id);

          return (
            <button
              // React necesita una prop dinámica "key" en iteradores .map para saber a qué dom pertenece.
              key={id}
              type="button" // Es vital no omitir esto porque sino se envía el "Formulario" HTML5 de golple por culpa de Firefox/Chrome y la app crashea.
              onClick={() => toggle(id)}
              className={`${styles.card} ${isActive ? styles.cardActive : ''}`}
            >
              <Icon /> {/* Renderiza la función de arriba sea PizarraTáctica o JugadorCorriendo*/}

              <span className={styles.cardText}>
                {label} {/* Esto se sustituirá por "Jugador" o "Entrenador" */}
              </span>

              {isActive && (
                <span className={styles.selectedBadge}>✓ Seleccionado</span>
              )}
            </button>
          );
        })}
      </div>

      {error && (
        <span className={styles.errorMsg}>{error}</span>
      )}
    </div>
  );
}
