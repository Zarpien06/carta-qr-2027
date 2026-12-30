import { useCallback, useEffect, useId, useRef } from 'react';

/**
 * Integra el botón físico/gestual "Atrás" de Android e iOS con modales/drawers
 * sin sacar al usuario de la página ni romper el enrutamiento SPA.
 */
export function useModalHistory(isOpen, onClose) {
  const modalId = useId();
  const pushedRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const currentState =
      window.history.state && typeof window.history.state === 'object'
        ? window.history.state
        : {};
    window.history.pushState({ ...currentState, __cartaqrModal: modalId }, '');
    pushedRef.current = true;

    const handlePopState = () => {
      if (pushedRef.current) {
        pushedRef.current = false;
        onCloseRef.current?.();
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (pushedRef.current && window.history.state?.__cartaqrModal === modalId) {
          window.history.back();
        } else {
          pushedRef.current = false;
          onCloseRef.current?.();
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
      if (pushedRef.current && window.history.state?.__cartaqrModal === modalId) {
        pushedRef.current = false;
        window.history.back();
      }
    };
  }, [isOpen, modalId]);

  const requestClose = useCallback(() => {
    if (pushedRef.current && window.history.state?.__cartaqrModal === modalId) {
      window.history.back();
    } else {
      pushedRef.current = false;
      onCloseRef.current?.();
    }
  }, [modalId]);

  return requestClose;
}
