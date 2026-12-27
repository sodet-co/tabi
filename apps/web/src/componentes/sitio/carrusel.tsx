'use client';

// Un módulo por diapositiva, con pestañas, flechas y deslizando con el dedo. Cada una trae su
// mundo de color y la altura se ajusta a la que está a la vista.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import type { Mundo } from '@/lib/modulos';

type Diapositiva = { id: string; nombre: string; mundo: Mundo; contenido: ReactNode };

export function Carrusel({ titulo, diapositivas }: { titulo: ReactNode; diapositivas: Diapositiva[] }) {
  const [actual, setActual] = useState(0);
  const seccion = useRef<HTMLElement>(null);
  const pista = useRef<HTMLDivElement>(null);
  const pestanas = useRef<HTMLDivElement>(null);
  const mundo = diapositivas[actual].mundo;

  // Solo se pinta el sitio si el carrusel es lo que está en el centro de la pantalla.
  useEffect(() => {
    const r = seccion.current?.getBoundingClientRect();
    if (r && r.top < innerHeight / 2 && r.bottom > innerHeight / 2) document.body.dataset.mundo = mundo;
  }, [mundo]);

  // La altura se fija antes de pintar para que los enlaces a secciones de más abajo lleguen
  // bien. Con la página oculta (Next la conserva al navegar) mide 0: esa medida se ignora.
  useLayoutEffect(() => {
    const contenedor = pista.current;
    const visible = contenedor?.children[actual] as HTMLElement | undefined;
    if (!contenedor || !visible) return;
    const medir = () => { if (visible.offsetHeight) contenedor.style.height = `${visible.offsetHeight}px`; };
    medir();
    const tamano = new ResizeObserver(medir);
    tamano.observe(visible);
    return () => tamano.disconnect();
  }, [actual]);

  useEffect(() => {
    const fila = pestanas.current;
    const pestana = fila?.children[actual] as HTMLElement | undefined;
    if (fila && pestana) fila.scrollTo({ left: pestana.offsetLeft - fila.offsetLeft - 20, behavior: 'smooth' });
  }, [actual]);

  // Al cambiar el ancho de la ventana se vuelve a alinear la diapositiva.
  useEffect(() => {
    const alinear = () => pista.current?.scrollTo({ left: actual * pista.current.clientWidth, behavior: 'instant' });
    addEventListener('resize', alinear);
    return () => removeEventListener('resize', alinear);
  }, [actual]);

  // Con el dedo: se espera a que la pista se detenga para saber en cuál quedó.
  useEffect(() => {
    const contenedor = pista.current;
    if (!contenedor) return;
    let reloj: ReturnType<typeof setTimeout>;
    const alDeslizar = () => {
      clearTimeout(reloj);
      reloj = setTimeout(() => { if (contenedor.clientWidth) setActual(Math.round(contenedor.scrollLeft / contenedor.clientWidth)); }, 120);
    };
    contenedor.addEventListener('scroll', alDeslizar, { passive: true });
    return () => { clearTimeout(reloj); contenedor.removeEventListener('scroll', alDeslizar); };
  }, []);

  const ir = useCallback((i: number) => {
    const contenedor = pista.current;
    if (!contenedor) return;
    const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
    contenedor.scrollTo({ left: i * contenedor.clientWidth, behavior: reducido ? 'instant' : 'smooth' });
    setActual(i);
  }, []);

  return (
    <section className="seccion" id="modulos" ref={seccion} data-mundo={mundo} aria-roledescription="carrusel" aria-label="Módulos de Tabi">
      <div className="contenedor">
        <div className="carrusel-cabeza">
          {titulo}
          <div className="carrusel-controles">
            <button type="button" className="carrusel-flecha" aria-label="Módulo anterior" disabled={actual === 0} onClick={() => ir(actual - 1)}>←</button>
            <button type="button" className="carrusel-flecha" aria-label="Módulo siguiente" disabled={actual === diapositivas.length - 1} onClick={() => ir(actual + 1)}>→</button>
          </div>
        </div>
        <div className="carrusel-pestanas" ref={pestanas}>
          {diapositivas.map((d, i) => (
            <button key={d.id} type="button" className="carrusel-pestana" aria-current={i === actual} onClick={() => ir(i)}>{d.nombre}</button>
          ))}
        </div>
        <div className="carrusel" ref={pista} tabIndex={-1}>
          {diapositivas.map((d, i) => (
            <div key={d.id} className="slide" role="group" aria-roledescription="diapositiva"
              aria-label={`${i + 1} de ${diapositivas.length}: ${d.nombre}`} inert={i !== actual}>
              {d.contenido}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
