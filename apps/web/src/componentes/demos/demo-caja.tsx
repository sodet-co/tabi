'use client';

// Cierre del día: se cobran las mesas que faltan y sale el resumen impreso.
import { useState } from 'react';
import { pesos } from '@/lib/formato';
import { CifraAnimada } from './cifra-animada';

const MESAS = [
  { mesa: 2, metodo: 'Tarjeta', valor: 86000 },
  { mesa: 7, metodo: 'Efectivo', valor: 124500 },
  { mesa: 11, metodo: 'Nequi', valor: 58000 }
];
const YA_COBRADO = { Efectivo: 612000, Tarjeta: 830000, Nequi: 400000 };
const PROPINAS = [{ nombre: 'Pedro', valor: 104000 }, { nombre: 'Lucía', valor: 88500 }];
const TOTAL_INICIAL = Object.values(YA_COBRADO).reduce((s, v) => s + v, 0);

export function DemoCaja() {
  const [cobradas, setCobradas] = useState<number[]>([]);
  const [cerrado, setCerrado] = useState(false);
  const ventas = TOTAL_INICIAL + MESAS.filter((m) => cobradas.includes(m.mesa)).reduce((s, m) => s + m.valor, 0);
  const faltan = MESAS.length - cobradas.length;

  if (cerrado) {
    return (
      <div className="recibo-marco">
        <div className="recibo" role="status">
          <p className="recibo-titulo">La Cocina de Ana<small>Cierre del día</small></p>
          <dl>
            {Object.entries(YA_COBRADO).map(([metodo, base]) => (
              <div key={metodo}><dt>{metodo}</dt><dd>{pesos(base + MESAS.filter((m) => m.metodo === metodo).reduce((s, m) => s + m.valor, 0))}</dd></div>
            ))}
            <div className="recibo-total"><dt>Ventas</dt><dd>{pesos(ventas)}</dd></div>
            {PROPINAS.map((p) => <div key={p.nombre}><dt>Propinas de {p.nombre}</dt><dd>{pesos(p.valor)}</dd></div>)}
          </dl>
          <p className="recibo-sello">El efectivo cuadra exacto</p>
        </div>
        <button type="button" className="boton boton-borde boton-chico" onClick={() => { setCerrado(false); setCobradas([]); }}>Abrir otro día</button>
      </div>
    );
  }

  return (
    <div className="demo-tarjeta">
      <p className="demo-titulo">Ventas de hoy</p>
      <p className="caja-total"><CifraAnimada valor={ventas} /></p>
      <ul className="caja-mesas">
        {MESAS.map((m) => {
          const lista = cobradas.includes(m.mesa);
          return (
            <li key={m.mesa}>
              <button type="button" disabled={lista} onClick={() => setCobradas((cs) => [...cs, m.mesa])}>
                <b>Mesa {m.mesa}</b><span>{m.metodo}</span><strong>{pesos(m.valor)}</strong><em>{lista ? 'Cobrada' : 'Cobrar'}</em>
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" className="boton boton-demo boton-ancho" disabled={faltan > 0} onClick={() => setCerrado(true)}>
        {faltan ? `Falta${faltan > 1 ? 'n' : ''} ${faltan} mesa${faltan > 1 ? 's' : ''} por cobrar` : 'Cerrar el día'}
      </button>
    </div>
  );
}
