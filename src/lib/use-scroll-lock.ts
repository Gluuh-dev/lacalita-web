'use client';

import {useEffect} from 'react';

/**
 * Bloquea el scroll del fondo de forma fiable (también en iOS) fijando el body
 * y restaurando la posición al cerrar. Úsalo con cualquier modal/sheet abierto.
 */
/**
 * Bloqueo simple para los menús a pantalla completa: solo `overflow: hidden`.
 * A diferencia de useScrollLock no saca el body del flujo, así que el navegador
 * no retira la barra de scroll y la página no da el salto de ~15px al abrir.
 * A cambio, en iOS el fondo puede seguir arrastrándose por detrás.
 */
export function useOverflowLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const b = document.body;
    const prev = b.style.overflow;
    b.style.overflow = 'hidden';
    return () => {
      b.style.overflow = prev;
    };
  }, [active]);
}

export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const y = window.scrollY;
    const b = document.body;
    const prev = {position: b.style.position, top: b.style.top, width: b.style.width, overflow: b.style.overflow};
    b.style.position = 'fixed';
    b.style.top = `-${y}px`;
    b.style.left = '0';
    b.style.right = '0';
    b.style.width = '100%';
    b.style.overflow = 'hidden';
    return () => {
      b.style.position = prev.position;
      b.style.top = prev.top;
      b.style.width = prev.width;
      b.style.overflow = prev.overflow;
      window.scrollTo(0, y);
    };
  }, [active]);
}
