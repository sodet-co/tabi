'use client';

// Demo de la portada: se arrastra el celular hasta el chip de la mesa y aparece la cuenta.
// También sirve tocar el celular o usar el botón de abajo (teclado y lectores de pantalla).
import { useRef, useState, type PointerEvent } from 'react';
import { pesos } from '@/lib/formato';
import { DibujoPlato } from './platos';

const CUENTA = [
  { nombre: 'Patacón con hogao', valor: 14000, estado: 'Entregado' },
  { nombre: 'Lomo al trapo', valor: 42000, estado: 'Preparando' },
  { nombre: '2× Limonada de coco', valor: 22000, estado: 'Entregado' }
];
const SUBTOTAL = CUENTA.reduce((s, i) => s + i.valor, 0);
const PROPINA = SUBTOTAL * 0.1;

type Paso = 'lejos' | 'cuenta' | 'pedida';

export function TocarMesa() {
  const [paso, setPaso] = useState<Paso>('lejos');
  const [arrastrando, setArrastrando] = useState(false);
  const celular = useRef<HTMLDivElement>(null);
  const chip = useRef<HTMLDivElement>(null);
  const origen = useRef<{ x: number; y: number } | null>(null);

  const mover = (x: number, y: number) => {
    celular.current?.style.setProperty('--dx', `${x}px`);
    celular.current?.style.setProperty('--dy', `${y}px`);
  };
  const soltar = () => { origen.current = null; setArrastrando(false); mover(0, 0); };
  const conectar = () => { soltar(); setPaso('cuenta'); };

  function alBajar(e: PointerEvent<HTMLDivElement>) {
    if (paso !== 'lejos') return;
    e.currentTarget.setPointerCapture(e.pointerId);
    origen.current = { x: e.clientX, y: e.clientY };
    setArrastrando(true);
  }
  function alMover(e: PointerEvent<HTMLDivElement>) {
    if (!origen.current || !chip.current) return;
    mover(e.clientX - origen.current.x, e.clientY - origen.current.y);
    // Conecta cuando el celular queda encima del chip.
    const c = e.currentTarget.getBoundingClientRect();
    const m = chip.current.getBoundingClientRect();
    const x = m.left + m.width / 2;
    const y = m.top + m.height / 2;
    const aire = c.width * 0.22;
    if (x > c.left + aire && x < c.right - aire && y > c.top && y < c.bottom) conectar();
  }
  function alSubir(e: PointerEvent<HTMLDivElement>) {
    if (!origen.current) return;
    const quieto = Math.hypot(e.clientX - origen.current.x, e.clientY - origen.current.y) < 6;
    if (quieto) conectar(); else soltar();
  }

  return (
    <div className="tocar">
      <p className="demo-etiqueta">Pruébalo: lleva el celular al chip</p>
      <div className={`tocar-escena ${paso !== 'lejos' ? 'conectado' : ''}`}>
        <svg className="tocar-mesa" viewBox="0 0 600 600" aria-hidden="true">
          <circle cx="300" cy="312" r="284" fill="rgba(53,9,15,.28)" />
          <circle cx="300" cy="300" r="284" fill="#FFE3CC" />
          <circle cx="300" cy="300" r="272" fill="#FFF1E4" />
          <path d="M60 210q240-40 478-6M36 330q250 34 528-4M74 436q220 30 452 0" fill="none" stroke="#FBE2CF" strokeWidth="3" />
          <g transform="translate(212 28) scale(1.55)"><DibujoPlato tipo="lomo" /></g>
          <path d="M192 66v88M180 66v26q0 10 12 10t12-10V66" fill="none" stroke="#DDB9A2" strokeWidth="6" strokeLinecap="round" />
          <path d="M392 64c12 14 10 38 0 44v46" fill="none" stroke="#DDB9A2" strokeWidth="6" strokeLinecap="round" />
          <g transform="translate(196 418) scale(1.4)"><DibujoPlato tipo="patacon" /></g>
          <g transform="translate(86 392) scale(1.02)"><DibujoPlato tipo="limonada" /></g>
          <g transform="translate(424 396) scale(1.02)"><DibujoPlato tipo="limonada" /></g>
        </svg>
        <div className="tocar-chip" ref={chip} aria-hidden="true">
          <i /><i />
          <svg viewBox="-10 0 120 120"><path d="M6,0 Q0,0 0,6 L0,50 C0,72 30,92 50,120 C70,92 100,72 100,50 L100,6 Q100,0 94,0 L64,7 C58,9 57,13 57,20 L57,58 Q57,65 50,65 Q43,65 43,58 L43,20 C43,13 42,9 36,7 Z" fill="#FFF9F5" /></svg>
          <span>Mesa 4</span>
        </div>

        <div className={`tocar-celular ${arrastrando ? 'arrastrando' : ''}`} ref={celular}
          onPointerDown={alBajar} onPointerMove={alMover} onPointerUp={alSubir} onPointerCancel={soltar}>
          <div className="tocar-pantalla">
            {paso === 'lejos' ? (
              <div className="tocar-espera">
                <svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 18c4 4 4 8 0 12M22 13c7 7 7 15 0 22M30 8c10 10 10 22 0 32" /></svg>
                <strong>Acércame<br />a la mesa</strong>
              </div>
            ) : (
              <div className="tocar-cuenta">
                <header><small>La Cocina de Ana</small><strong>Mesa 4</strong></header>
                <ul>
                  {CUENTA.map((i) => (
                    <li key={i.nombre}><span>{i.nombre}<small data-estado={i.estado}>{i.estado}</small></span><b>{pesos(i.valor)}</b></li>
                  ))}
                </ul>
                <p><span>Propina sugerida (10 %)</span><span>{pesos(PROPINA)}</span></p>
                <p className="tocar-total"><span>Total</span><span>{pesos(SUBTOTAL + PROPINA)}</span></p>
                <button type="button" disabled={paso === 'pedida'} onClick={() => setPaso('pedida')}>
                  {paso === 'pedida' ? 'Ya pediste la cuenta' : 'Pedir la cuenta'}
                </button>
              </div>
            )}
          </div>
        </div>

        {paso === 'pedida' && (
          <div className="tocar-aviso"><small>Celular de Pedro, mesero</small><strong>Mesa 4 pide la cuenta</strong></div>
        )}
      </div>
      <div className="tocar-pie">
        <button type="button" className="boton boton-borde boton-chico" onClick={() => (paso === 'lejos' ? conectar() : setPaso('lejos'))}>
          {paso === 'lejos' ? 'Acercar por mí' : 'Repetir'}
        </button>
        <p role="status">
          {paso === 'lejos' ? '' : paso === 'cuenta' ? 'Esta es la cuenta de la mesa 4. Ahora pídela.' : 'Pedro ya sabe que la mesa 4 quiere pagar.'}
        </p>
      </div>
    </div>
  );
}
