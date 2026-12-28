import { useEffect, useRef, type RefObject } from 'react';

/** Closes an open <details> menu on a click outside it or on Escape. */
export const useCloseOutside = (): RefObject<HTMLDetailsElement | null> => {
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = () => menuRef.current?.removeAttribute('open');
    const closeOutside = ({ target }: PointerEvent) => {
      if (target instanceof Node && !menuRef.current?.contains(target)) close();
    };
    const closeOnEscape = ({ key }: KeyboardEvent) => {
      if (key === 'Escape') close();
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, []);

  return menuRef;
};
