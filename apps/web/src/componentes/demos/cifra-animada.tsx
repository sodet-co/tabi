'use client';

// Un valor en pesos que cuenta hasta el nuevo número cuando cambia.
import { useLayoutEffect, useRef } from 'react';
import { pesos } from '@/lib/formato';

export function CifraAnimada({ valor }: { valor: number }) {
  const nodo = useRef<HTMLSpanElement>(null);
  const previo = useRef(valor);

  useLayoutEffect(() => {
    const desde = previo.current;
    const el = nodo.current;
    previo.current = valor;
    if (!el || desde === valor || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let cuadro = 0;
    const inicio = performance.now();
    const pintar = (ahora: number) => {
      const t = Math.min(1, Math.max(0, (ahora - inicio) / 600));
      el.textContent = pesos(desde + (valor - desde) * (1 - (1 - t) ** 3));
      if (t < 1) cuadro = requestAnimationFrame(pintar);
    };
    pintar(inicio);
    return () => { cancelAnimationFrame(cuadro); el.textContent = pesos(valor); };
  }, [valor]);

  return <span ref={nodo}>{pesos(valor)}</span>;
}
