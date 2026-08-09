import React from "react";
import { useLocation } from "react-router-dom";

const SideBar = ({ menuItems = [], onMenuClick, isOpen = false, onToggle }) => {
  const location = useLocation();

  const routes = {
    "Inicio": "/dashboard",
    "Mis Entrenamientos": "/entrenamientos",
    "Mis Equipos": "/equipos",
    "Mapa Muscular": "/mapamuscular",
    "Historial": "/historial",
    "Alertas": "/coach/alerts",
  };

  const isActive = (item) => {
    if (item === "Mis Equipos") {
      return location.pathname.startsWith("/mis-equipos") || location.pathname.startsWith("/coach/teams");
    }
    if (item === "Mapa Muscular") {
      return location.pathname.startsWith("/mapamuscular");
    }
    if (item === "Mis Entrenamientos") {
      return location.pathname.startsWith("/mis-entrenamientos");
    }
    if (item === "Alertas") {
      return location.pathname.startsWith("/coach/alerts");
    }
    return routes[item] === location.pathname;
  };

  const handleMenuItemClick = (item) => {
    onMenuClick?.(item);
    // Close the menu after clicking on mobile
    if (isOpen && onToggle) {
      onToggle();
    }
  };

  return (
    <>
      {/* Overlay that closes the menu when clicked on mobile */}
      {isOpen && (
        <div
          className="sidebar-overlay"
          onClick={onToggle}
        />
      )}
      
      <aside className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-close-btn">
          <button
            type="button"
            onClick={onToggle}
            className="mobile-close-btn"
            aria-label="Cerrar menú"
          >
            ✕
          </button>
        </div>
        
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <div className="sidebar-logo">V</div>
            <span className="sidebar-brand-text">SportCheck</span>
          </div>

          <nav className="sidebar-nav">
            {menuItems.map((item) => (
              <button
                key={item}
                className={`sidebar-link ${isActive(item) ? "active" : ""}`}
                type="button"
                onClick={() => handleMenuItemClick(item)}
              >
                <span className="sidebar-link-dot"></span>
                {item}
              </button>
            ))}
          </nav>
        </div>
      </aside>
    </>
  );
};

export default SideBar;