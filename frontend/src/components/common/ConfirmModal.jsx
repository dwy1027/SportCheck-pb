import React, { useEffect } from "react";

/**
 * Modal de confirmación reutilizable.
 * Reemplaza los window.confirm() nativos del navegador.
 */
export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  onConfirm,
  onCancel,
  isDestructive = true,
  isLoading = false,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === "Escape") onCancel(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="coach-modal-overlay" onClick={onCancel}>
      <div className="coach-modal-box" onClick={(e) => e.stopPropagation()}>
        <h2 className="coach-modal-title">{title}</h2>
        <p className="coach-modal-subtitle">{message}</p>
        <div className="coach-modal-actions">
          <button
            type="button"
            onClick={onCancel}
            className="coach-btn-ghost"
            disabled={isLoading}
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={isDestructive ? "coach-btn-danger-sm" : "primary-button coach-btn-inline"}
            style={isDestructive ? { padding: "8px 18px", fontSize: "14px" } : {}}
          >
            {isLoading ? "Procesando…" : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
