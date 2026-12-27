'use client';

// Pantalla de cocina: cada toque avanza un plato. Con la comanda lista, el mesero se entera.
import { useState } from 'react';

type Estado = 'pendiente' | 'preparando' | 'listo';
type Comanda = { mesa: number; espera: string; tarde?: boolean; mesero: string; platos: { nombre: string; cantidad: number; nota?: string; estado: Estado }[] };

const INICIO: Comanda[] = [
  {
    mesa: 4, espera: '13 min', tarde: true, mesero: 'Pedro', platos: [
      { nombre: 'Lomo al trapo', cantidad: 1, nota: 'Término medio', estado: 'preparando' },
      { nombre: 'Patacón con hogao', cantidad: 2, estado: 'listo' }
    ]
  },
  {
    mesa: 9, espera: '2 min', mesero: 'Lucía', platos: [
      { nombre: 'Costillas BBQ', cantidad: 1, estado: 'pendiente' },
      { nombre: 'Croquetas de yuca', cantidad: 1, nota: 'Sin ají', estado: 'pendiente' }
    ]
  }
];
// Igual que en el producto: tocar un plato listo lo devuelve a preparando.
const SIGUIENTE: Record<Estado, Estado> = { pendiente: 'preparando', preparando: 'listo', listo: 'preparando' };
const TEXTO: Record<Estado, string> = { pendiente: 'Por preparar', preparando: 'Preparando', listo: 'Listo' };
const lista = (c: Comanda) => c.platos.every((p) => p.estado === 'listo');

export function DemoCocina() {
  const [comandas, setComandas] = useState(INICIO);
  const [ultima, setUltima] = useState<Comanda | null>(null);
  const todas = comandas.every(lista);

  function tocar(ic: number, ip: number) {
    const nueva = { ...comandas[ic], platos: comandas[ic].platos.map((p, k) => (k === ip ? { ...p, estado: SIGUIENTE[p.estado] } : p)) };
    setComandas(comandas.map((c, k) => (k === ic ? nueva : c)));
    if (lista(nueva)) setUltima(nueva);
    else if (ultima?.mesa === nueva.mesa) setUltima(null);
  }

  return (
    <div className="cocina">
      <div className="comandas">
        {comandas.map((c, ic) => (
          <article key={c.mesa} className={`ticket ${c.tarde && !lista(c) ? 'ticket-tarde' : ''} ${lista(c) ? 'ticket-lista' : ''}`}>
            <header><h4>Mesa {c.mesa}</h4><span>{lista(c) ? 'Lista' : c.espera}</span></header>
            <ul>
              {c.platos.map((p, ip) => (
                <li key={p.nombre}>
                  <button type="button" data-estado={p.estado} onClick={() => tocar(ic, ip)}
                    aria-label={`${p.cantidad} ${p.nombre}, ${TEXTO[p.estado]}. Tocar para pasar a ${TEXTO[SIGUIENTE[p.estado]]}`}>
                    <b>{p.cantidad}</b>
                    <span>{p.nombre}{p.nota && <small>{p.nota}</small>}</span>
                    <em>{TEXTO[p.estado]}</em>
                  </button>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <div className="cocina-aviso" data-activo={ultima ? '' : undefined}>
        <div role="status">
          {ultima
            ? <p key={ultima.mesa}><small>Celular de {ultima.mesero}</small><strong>Mesa {ultima.mesa} lista para llevar</strong></p>
            : <p><small>Celular del mesero</small><strong>Nada por llevar todavía</strong></p>}
        </div>
        {todas && <button type="button" className="repetir" onClick={() => { setComandas(INICIO); setUltima(null); }}>Repetir</button>}
      </div>
    </div>
  );
}
