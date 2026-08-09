import React from 'react';
import styles from './TabSwitch.module.css';

/* 
  COMPONENTE PESTAÑAS (SWITCH DE LOGIN A REGISTRO)
  Es un contenedor simple con dos botones. Permite permutar las variables
  del Padre para decidir si queremos mostrar LoginPage.jsx o RegisterPage.jsx.

  Props (Variables externas que recibe y que dicta la jerarquía superior):
  1. activeTab: String indicando cuál es la pestaña actual ("login" o "register").
  2. onTabChange: Una función que, al accionarse, cambia 'activeTab' allí arriba en App.js.
*/
export default function TabSwitch({ activeTab, onTabChange }) {
  return (
    <div className={styles.container} role="tablist">

      {/* === PESTAÑA 1 (INICIAR SESIÓN) === */}
      <button
        role="tab"  /* Ayuda a los lectores de pantalla a saber que es una Pestaña web (HTML5) */

        // Atributo de accesibilidad: Si 'activeTab' es login será TRUE, indicando que es el tab actual.
        aria-selected={activeTab === 'login'}

        // Uso de clases condicionales:
        // Si la pestaña seleccionada es este tab ("login"), pon la clase "activeTab" de CSS Module
        // que es la que se iluminará en color verde neon (var(--accent-primary)).
        // En su defecto usa "inactiveTab" que es transparente e inactiva visualmente.
        className={`${styles.tab} ${activeTab === 'login' ? styles.activeTab : styles.inactiveTab}`}

        // Cuando hacemos click, llamamos la función dada por el padre "setTabActive('login')"
        // provocando un "re-render" global que mostrará la pantalla Login. 
        onClick={() => onTabChange('login')}
      >
        Iniciar Sesión
      </button>


      {/* === PESTAÑA 2 (REGISTRARSE) === */}
      <button
        role="tab"
        aria-selected={activeTab === 'register'}
        className={`${styles.tab} ${activeTab === 'register' ? styles.activeTab : styles.inactiveTab}`}
        onClick={() => onTabChange('register')}
      >
        Registrarse
      </button>

    </div>
  );
}
