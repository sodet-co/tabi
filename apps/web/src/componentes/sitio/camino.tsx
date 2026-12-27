'use client';

// Pasos unidos por una línea que se llena al bajar.
import { useEffect, useRef } from 'react';

export function Camino({ pasos }: { pasos: { titulo: string; texto: string }[] }) {
  const lista = useRef<HTMLOListElement>(null);
  const relleno = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const camino = lista.current;
    const linea = relleno.current;
    if (!camino || !linea) return;
    const reducido = matchMedia('(prefers-reduced-motion: reduce)');

    // La línea termina en el centro del último número, no al final del texto.
    const ajustar = () => {
      const ultimo = camino.querySelector<HTMLElement>('.paso:last-of-type');
      const numero = ultimo?.querySelector<HTMLElement>('.paso-n');
      if (ultimo && numero) camino.style.setProperty('--fin', `${ultimo.offsetHeight - numero.offsetTop - numero.offsetHeight / 2}px`);
    };
    let pendiente = 0;
    const llenar = () => {
      pendiente = 0;
      if (reducido.matches) { linea.style.transform = 'none'; return; }
      const r = camino.getBoundingClientRect();
      const avance = (innerHeight * 0.75 - r.top) / (r.height + innerHeight * 0.15);
      linea.style.transform = `scaleY(${Math.min(1, Math.max(0, avance)).toFixed(4)})`;
    };
    const pedir = () => { if (!pendiente) pendiente = requestAnimationFrame(llenar); };
    const tamano = new ResizeObserver(() => { ajustar(); pedir(); });
    tamano.observe(camino);
    addEventListener('scroll', pedir, { passive: true });
    return () => { tamano.disconnect(); removeEventListener('scroll', pedir); cancelAnimationFrame(pendiente); };
  }, []);

  return (
    <ol className="camino" ref={lista}>
      <li className="camino-riel" aria-hidden="true" />
      <li className="camino-relleno" ref={relleno} aria-hidden="true" />
      {pasos.map((paso, i) => (
        <li className="paso" key={paso.titulo} data-revelar="">
          <div className="paso-n" aria-hidden="true">{i + 1}</div>
          <h3>{paso.titulo}</h3>
          <p>{paso.texto}</p>
        </li>
      ))}
    </ol>
  );
}
