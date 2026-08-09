import { useState, useEffect, useCallback, useMemo } from 'react';

export function usePlayerStatus() {
  const userId = localStorage.getItem("userId");
  
  const [playerStatus, setPlayerStatus] = useState("Activo");
  const [loadingStatus, setLoadingStatus] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [daysElapsed, setDaysElapsed] = useState(0);
  const [igr, setIgr] = useState(null);
  const [riskLevel, setRiskLevel] = useState(null);
  
  const statusMap = useMemo(() => ({
    Activo: "fit",
    Lesionado: "injured",
    Inactivo: "inactive",
  }), []);

  const reverseStatusMap = useMemo(() => ({
    fit: "Activo",
    injured: "Lesionado",
    inactive: "Inactivo",
  }), []);

  const fetchInitialStatus = useCallback(async () => {
    if (!userId) {
      setLoadingStatus(false);
      return;
    }
    try {
      const res = await fetch(`http://localhost/SportCheck/backend/api/get_player_status.php?user_id=${userId}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      if (data.days_elapsed !== undefined) {
        setDaysElapsed(data.days_elapsed);
      }
      if (data.success) {
        if (data.status) {
          setPlayerStatus(reverseStatusMap[data.status] || "Activo");
        }
        setIgr(data.injury_risk);
        setRiskLevel(data.risk_level);
      }
    } catch (error) {
      console.error("[SportCheck] Error al obtener el estado inicial:", error);
    } finally {
      setLoadingStatus(false);
    }
  }, [userId, reverseStatusMap]);

  useEffect(() => {
    fetchInitialStatus();
  }, [fetchInitialStatus]);

  const handleStatusChange = async (e) => {
    const newValue = e.target.value;
    const previousStatus = playerStatus;

    setPlayerStatus(newValue);
    setIsUpdatingStatus(true);

    try {
      const response = await fetch(
        "http://localhost/SportCheck/backend/api/update_player_status.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: userId,
            status: statusMap[newValue],
          }),
        }
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "El servidor rechazó la actualización");
      }
    } catch (error) {
      console.error("[SportCheck] Error al actualizar el estado:", error);
      setPlayerStatus(previousStatus);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  return {
    playerStatus,
    loadingStatus,
    isUpdatingStatus,
    daysElapsed,
    igr,
    riskLevel,
    handleStatusChange,
    fetchInitialStatus
  };
}
