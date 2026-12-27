'use client';

// Envuelve cada página y le da movimiento: cambia el color del sitio según la sección que
// está en el centro de la pantalla y hace aparecer lo marcado con data-revelar,
// data-escalonado (con hijos data-item) o <Palabras>.
// Next conserva montadas las páginas visitadas; al volver, el efecto corre de nuevo.
import { useEffect, useRef, type ReactNode } from 'react';
import type { Mundo } from '@/lib/modulos';

export function Pagina({ mundo, children }: { mundo: Mundo; children: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pagina = raiz.current;
    if (!pagina) return;
    document.body.dataset.mundo = mundo;

    // El margen de -50 % deja una línea en el centro de la pantalla.
    const ioMundo = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) document.body.dataset.mundo = (e.target as HTMLElement).dataset.mundo;
      }
    }, { rootMargin: '-50% 0px -50% 0px' });
    pagina.querySelectorAll('[data-mundo]').forEach((s) => ioMundo.observe(s));
    document.querySelectorAll('.pie[data-mundo]').forEach((s) => ioMundo.observe(s));

    const ioAparecer = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        (e.target as HTMLElement).dataset.visible = '';
        ioAparecer.unobserve(e.target);
      }
    }, { rootMargin: '0px 0px -12% 0px' });
    pagina.querySelectorAll<HTMLElement>('[data-escalonado]').forEach((grupo) => {
      grupo.querySelectorAll<HTMLElement>(':scope > [data-item]')
        .forEach((el, i) => el.style.setProperty('--retraso', `${(i * 0.09).toFixed(2)}s`));
    });
    pagina.querySelectorAll('[data-revelar], [data-escalonado], [data-palabras]').forEach((el) => ioAparecer.observe(el));

    return () => { ioMundo.disconnect(); ioAparecer.disconnect(); };
  }, [mundo]);

  return <div ref={raiz} data-inicial={mundo}>{children}</div>;
}
