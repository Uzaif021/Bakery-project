import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import ToastViewport from '../components/common/Toast.jsx';

const ToastContext = createContext(null);

let toastCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timersRef = useRef(new Map());

  const dismiss = useCallback((id) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    ({ type = 'info', message, duration } = {}) => {
      toastCounter += 1;
      const id = `toast-${Date.now()}-${toastCounter}`;
      const text = String(message ?? '').trim();
      if (!text) return id;
      const finalDuration = duration === undefined ? (type === 'error' ? 5000 : 3500) : duration;
      setToasts((prev) => [...prev.slice(-3), { id, type, message: text }]);
      if (finalDuration > 0) {
        const timer = setTimeout(() => {
          timersRef.current.delete(id);
          setToasts((prev) => prev.filter((t) => t.id !== id));
        }, finalDuration);
        timersRef.current.set(id, timer);
      }
      return id;
    },
    [],
  );

  const success = useCallback((message, duration) => notify({ type: 'success', message, duration }), [notify]);
  const error = useCallback((message, duration) => notify({ type: 'error', message, duration }), [notify]);
  const info = useCallback((message, duration) => notify({ type: 'info', message, duration }), [notify]);
  const warning = useCallback((message, duration) => notify({ type: 'warning', message, duration }), [notify]);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const value = useMemo(
    () => ({ toasts, notify, success, error, info, warning, dismiss }),
    [toasts, notify, success, error, info, warning, dismiss],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider.');
  return ctx;
}

export default ToastContext;
