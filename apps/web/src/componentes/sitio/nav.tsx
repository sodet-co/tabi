'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { enApp } from '@/lib/config';
import { MODULOS } from '@/lib/modulos';
import { Marca } from './marca';

export function Nav() {
  const ruta = usePathname();
  const [abierto, setAbierto] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const actual = (href: string) => (ruta === href ? 'page' as const : undefined);

  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setAbierto(false);
      boton.current?.focus();
    };
    addEventListener('keydown', alTeclear);
    return () => removeEventListener('keydown', alTeclear);
  }, [abierto]);

  return (
    <header className="nav">
      <div className="contenedor">
        <div className="nav-pildora">
          <Marca />
          <nav className="nav-links" aria-label="Principal">
            {MODULOS.map((m) => <Link key={m.id} href={`/${m.id}`} aria-current={actual(`/${m.id}`)}>{m.nombre}</Link>)}
            <a className="nav-entrar" href={enApp('/login')}>Entrar</a>
          </nav>
          <Link className="boton boton-acento" href="/contacto">Agenda una demo</Link>
          <button ref={boton} className="nav-toggle" type="button" aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={abierto} aria-controls="nav-movil" onClick={() => setAbierto((v) => !v)}>
            <span /><span /><span />
          </button>
        </div>
        <nav className={`nav-movil ${abierto ? 'abierto' : ''}`} id="nav-movil" aria-label="Menú"
          onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setAbierto(false); }}>
          <Link href="/" aria-current={actual('/')}>Inicio</Link>
          {MODULOS.map((m) => <Link key={m.id} href={`/${m.id}`} aria-current={actual(`/${m.id}`)}>{m.nombre}</Link>)}
          <a href={enApp('/login')}>Entrar al panel</a>
          <Link className="boton boton-acento" href="/contacto">Agenda una demo</Link>
        </nav>
      </div>
    </header>
  );
}
