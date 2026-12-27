'use client';

// A la izquierda el panel del restaurante; a la derecha, lo que ve la mesa en ese instante.
import { useState } from 'react';
import { pesos } from '@/lib/formato';
import { FotoPlato, type TipoPlato } from './platos';

type Plato = { tipo: TipoPlato; nombre: string; precio: number; disponible: boolean };

const INICIO: Plato[] = [
  { tipo: 'lomo', nombre: 'Lomo al trapo', precio: 42000, disponible: true },
  { tipo: 'ceviche', nombre: 'Ceviche de camarón', precio: 26000, disponible: false },
  { tipo: 'patacon', nombre: 'Patacón con hogao', precio: 14000, disponible: true }
];
const PASO = 1000;

export function DemoCarta() {
  const [platos, setPlatos] = useState(INICIO);
  const [aviso, setAviso] = useState('');

  function cambiar(i: number, cambio: Partial<Plato>, texto: string) {
    setPlatos((ps) => ps.map((p, k) => (k === i ? { ...p, ...cambio } : p)));
    setAviso(texto);
  }

  return (
    <div className="demo-tarjeta carta">
      <div className="carta-panel">
        <p className="demo-titulo">Tu panel</p>
        <ul>
          {platos.map((p, i) => (
            <li key={p.nombre}>
              <div className="carta-fila">
                <b>{p.nombre}</b>
                <button type="button" className="conmutador" role="switch" aria-checked={p.disponible} aria-label={`${p.nombre} disponible`}
                  onClick={() => cambiar(i, { disponible: !p.disponible }, p.disponible ? `${p.nombre} ya sale agotado en todas las mesas.` : `${p.nombre} volvió a la carta.`)} />
              </div>
              <div className="paso-precio">
                <button type="button" aria-label={`Bajar precio de ${p.nombre}`} disabled={p.precio <= PASO}
                  onClick={() => cambiar(i, { precio: p.precio - PASO }, `${p.nombre} ahora vale ${pesos(p.precio - PASO)}.`)}>−</button>
                <span>{pesos(p.precio)}</span>
                <button type="button" aria-label={`Subir precio de ${p.nombre}`}
                  onClick={() => cambiar(i, { precio: p.precio + PASO }, `${p.nombre} ahora vale ${pesos(p.precio + PASO)}.`)}>+</button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <div className="carta-movil">
        <div className="carta-movil-cabeza"><small>La Cocina de Ana</small><strong>Mesa 4</strong></div>
        <ul>
          {platos.map((p) => (
            <li key={p.nombre} className={p.disponible ? '' : 'agotado'}>
              <FotoPlato tipo={p.tipo} />
              <span><b>{p.nombre}</b><span className="carta-precio" key={`${p.precio}${p.disponible}`}>{p.disponible ? pesos(p.precio) : 'Agotado'}</span></span>
            </li>
          ))}
        </ul>
      </div>
      <p className="demo-aviso" role="status">{aviso || 'Apaga un plato o cámbiale el precio.'}</p>
    </div>
  );
}
