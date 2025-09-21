import { useState, useCallback } from 'react';

// Global toast state
let globalToasts = [];
let globalSetToasts = () => {};

export function useToast() {
  const [toasts, setToasts] = useState([]);
  
  // Register this component's setToasts function globally
  globalSetToasts = setToasts;
  globalToasts = toasts;

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    const newToast = { id, message, type };
    
    globalToasts = [...globalToasts, newToast];
    globalSetToasts(globalToasts);

    // Auto remove after 5 seconds
    setTimeout(() => {
      globalToasts = globalToasts.filter(toast => toast.id !== id);
      globalSetToasts(globalToasts);
    }, 5000);
  }, []);

  const removeToast = useCallback((id) => {
    globalToasts = globalToasts.filter(toast => toast.id !== id);
    globalSetToasts(globalToasts);
  }, []);

  return {
    toasts: globalToasts,
    showToast,
    removeToast
  };
}