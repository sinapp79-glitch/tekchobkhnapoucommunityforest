import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { X, AlertTriangle, CheckCircle2, Info, Inbox } from "lucide-react";

/* ----------------------------- Toasts ----------------------------- */

const ToastCtx = createContext(() => {});

let toastSeq = 0;

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const remove = useCallback((id) => {
    setItems((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message, tone = "success") => {
      const id = ++toastSeq;
      setItems((list) => [...list, { id, message, tone }]);
      window.setTimeout(() => remove(id), 3800);
    },
    [remove]
  );

  const value = useMemo(() => push, [push]);

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`toast toast-${t.tone}`}>
            {t.tone === "error" ? (
              <AlertTriangle size={16} />
            ) : t.tone === "info" ? (
              <Info size={16} />
            ) : (
              <CheckCircle2 size={16} />
            )}
            <span>{t.message}</span>
            <button aria-label="Dismiss" onClick={() => remove(t.id)}>
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export const useToast = () => useContext(ToastCtx);

/* ------------------------------ Modal ----------------------------- */

export function Modal({ title, subtitle, onClose, children, footer, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="ui-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
    >
      <div className={`ui-modal ${wide ? "ui-modal-wide" : ""}`} role="dialog" aria-modal="true">
        <header className="ui-modal-head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="ui-close" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </header>
        <div className="ui-modal-body">{children}</div>
        {footer && <footer className="ui-modal-foot">{footer}</footer>}
      </div>
    </div>
  );
}

export function Confirm({
  open,
  title = "Are you sure?",
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
}) {
  if (!open) return null;
  return (
    <Modal
      title={title}
      onClose={onCancel}
      footer={
        <>
          <button className="btn btn-outline btn-small" onClick={onCancel}>
            Cancel
          </button>
          <button className="btn btn-danger btn-small" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </>
      }
    >
      <p className="confirm-text">{message}</p>
    </Modal>
  );
}

/* ----------------------------- Fields ----------------------------- */

export function Field({ label, hint, error, children, full }) {
  return (
    <label className={`ui-field ${full ? "full" : ""} ${error ? "has-error" : ""}`}>
      <span className="ui-label">
        {label}
        {hint && <em>{hint}</em>}
      </span>
      {children}
      {error && <small className="ui-field-error">{error}</small>}
    </label>
  );
}

export function StatusBadge({ status }) {
  const value = status || "pending";
  return <span className={`status ${value}`}>{value}</span>;
}

export function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="ui-empty">
      <span className="ui-empty-icon">
        <Icon size={24} />
      </span>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function PageHeader({ eyebrow, title, text, children }) {
  return (
    <div className="admin-welcome">
      <div>
        <div className="eyebrow">
          <span />
          {eyebrow}
        </div>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
      {children && <div className="page-header-actions">{children}</div>}
    </div>
  );
}
