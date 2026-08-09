import React from 'react';
import styles from './Logo.module.css';


import fullLogo from '../../assets/logoSCsencer.png';
import iconLogo from '../../assets/logoSCretallat.png';

/*
  Un componente en React es solo una función que devuelve HTML (JSX).
  Aquí definimos un componente muy reutilizable <Logo />.
  
  Acepta "props" (parámetros de configuración):
  - variant: Puede ser "full" (logo entero) o "icon" (sólo icono).
  - withTagline: Booleano (true o false) para decir si queremos el texto de abajo.
  - className: Nos permite meterle clases adicionales desde fuera si queremos moverlo.
*/
export default function Logo({
  variant = 'full',         // Valor por defecto: enseñará todo (icono + letras)
  withTagline = true,       // Por defecto sí enseña la frase "Tecnología deportiva..."
  className = ''
}) {

  // Guardamos en una variable booleana (true/false) si la variante actual es "full"
  const isFull = variant === 'full';

  return (
    /* Juntamos la clase 'container' de CSS Modules con cualquier clase extra que venga de fuera */
    <div className={`${styles.container} ${className}`}>

      {/* 
        Etiqueta de imagen normal.
        El src cambia dinámicamente dependiendo de si isFull es true o false.
        Le ponemos un Alt para accesibilidad (lectores de pantalla para ciegos).
        La clase CSS también cambia con un condicional para aplicarle anchos distintos.
      */}
      <img
        src={isFull ? fullLogo : iconLogo}
        alt="SportCheck Logo"
        className={isFull ? styles.logoFull : styles.logoIcon}
      />

      {/* 
        Renderizado condicional lógico (&&) en React.
        Esto significa: "Si isFull ES VERDADERO, y withTagline ES VERDADERO... entonces renderiza este párrafo <p>".
        Si alguna es falsa, React simplemente no renderiza el texto.
      */}
      {isFull && withTagline && (
        <p className={styles.tagline}>
          Tecnología deportiva y prevención de lesiones
        </p>
      )}
    </div>
  );
}
