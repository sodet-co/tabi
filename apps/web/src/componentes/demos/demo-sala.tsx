'use client';

// Dividir la cuenta: cada plato va a la cuenta a, a la b, o por mitades.
import { useState } from 'react';
import { pesos } from '@/lib/formato';
import { CifraAnimada } from './cifra-animada';

type Cuenta = 'a' | 'b';
type Reparto = Cuenta | 'mitad';

const PLATOS = [
  { nombre: 'Lomo al trapo', valor: 42000 },
  { nombre: 'Pechuga gratinada', valor: 31000 },
  { nombre: 'Croquetas de yuca', valor: 16000 },
  { nombre: 'Jugo natural', valor: 9000 }
];
const INICIO: Reparto[] = ['a', 'a', 'mitad', 'a'];
const OPCIONES: { valor: Reparto; texto: string; nombre: string }[] = [
  { valor: 'a', texto: 'a', nombre: 'cuenta a' },
  { valor: 'mitad', texto: '½', nombre: 'mitad para cada cuenta' },
  { valor: 'b', texto: 'b', nombre: 'cuenta b' }
];

export function DemoSala() {
  const [reparto, setReparto] = useState(INICIO);
  const [pagadas, setPagadas] = useState<Cuenta[]>([]);

  const total = (c: Cuenta) => PLATOS.reduce((s, p, i) => s + (reparto[i] === c ? p.valor : reparto[i] === 'mitad' ? p.valor / 2 : 0), 0);
  const resuelta = (c: Cuenta) => pagadas.includes(c) || total(c) === 0;
  const libre = pagadas.length > 0 && resuelta('a') && resuelta('b');

  return (
    <div className="demo-tarjeta">
      <div className="demo-cabeza">
        <p className="demo-titulo">Mesa 7</p>
        <span className={`sello ${libre ? 'sello-ok' : ''}`}>{libre ? 'Libre' : 'Por cobrar'}</span>
      </div>
      <ul className="sala-platos">
        {PLATOS.map((p, i) => (
          <li key={p.nombre}>
            <span><b>{p.nombre}</b><small>{pesos(p.valor)}</small></span>
            <span className="reparto" role="group" aria-label={`¿Quién paga ${p.nombre}?`} data-valor={reparto[i]}>
              {OPCIONES.map((o) => (
                <button key={o.valor} type="button" aria-pressed={reparto[i] === o.valor} aria-label={o.nombre} disabled={pagadas.length > 0}
                  onClick={() => setReparto((r) => r.map((v, k) => (k === i ? o.valor : v)))}>{o.texto}</button>
              ))}
            </span>
          </li>
        ))}
      </ul>
      <div className="sala-cuentas">
        {(['a', 'b'] as const).map((c) => {
          const pagada = pagadas.includes(c);
          return (
            <div key={c} className={pagada ? 'pagada' : ''}>
              <small>Cuenta {c}</small>
              <strong><CifraAnimada valor={total(c)} /></strong>
              <button type="button" className="boton boton-demo" disabled={pagada || total(c) === 0} onClick={() => setPagadas((ps) => [...ps, c])}>
                {pagada ? 'Pagada ✓' : 'Cobrar'}
              </button>
            </div>
          );
        })}
      </div>
      <div className="demo-fin">
        <p className="demo-aviso" role="status">
          {libre ? 'Cada quien pagó lo suyo. La mesa 7 quedó libre.' : pagadas.length ? 'Falta una cuenta por cobrar.' : 'Pasa platos de una cuenta a la otra y cobra.'}
        </p>
        {libre && <button type="button" className="repetir" onClick={() => { setPagadas([]); setReparto(INICIO); }}>Repetir</button>}
      </div>
    </div>
  );
}
