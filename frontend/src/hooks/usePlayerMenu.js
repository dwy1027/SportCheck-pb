import { useNavigate } from 'react-router-dom';

export function usePlayerMenu() {
  const navigate = useNavigate();

  const menuItems = [
    "Inicio",
    "Mis Entrenamientos",
    "Mis Equipos",
    "Mapa Muscular",
    "Historial",
  ];

  const handleMenuClick = (item) => {
    if (item === "Inicio") navigate("/dashboard");
    if (item === "Mis Equipos") navigate("/mis-equipos");
    if (item === "Mapa Muscular") navigate("/mapamuscular");
    if (item === "Mis Entrenamientos") navigate("/mis-entrenamientos");
    if (item === "Historial") navigate("/historial");
  };

  return { menuItems, handleMenuClick };
}
