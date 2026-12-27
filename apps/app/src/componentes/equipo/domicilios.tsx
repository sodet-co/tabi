'use client';

// Domicilios en la app del equipo. Llegan de la carta como solicitud; al aceptarlos nace su
// cuenta y la cocina recibe la comanda. De ahí en adelante se manejan en el mismo detalle de
// una mesa (agregar, quitar, cobrar), con estos datos de entrega arriba.
import { useState } from 'react';
import { enlaceWhatsapp, precio } from '@/lib/formato';
import { aceptarPedido, rechazarPedido, totalDe, vigentes, type PedidoSala, type Sala } from '@/lib/equipo/mesero';
import { aviso } from '@/componentes/ui/aviso';
import { minutos, useAhora } from './tiempo';

// En qué va un domicilio aceptado, en palabras del restaurante.
export function avanceDe(sala: Sala, pedido: PedidoSala) {
  const ocupacion = sala.ocupaciones.find((o) => o.pedidoId === pedido.id);
  const cuentas = sala.cuentas.filter((c) => c.ocupacionId === ocupacion?.id);
  const items = vigentes(sala.items.filter((i) => cuentas.some((c) => c.id === i.cuentaId)));
  const deCocina = items.filter((i) => i.aCocina);
  const faltan = deCocina.filter((i) => i.estado === 'pendiente' || i.estado === 'preparando').length;
  return {
    ocupacion,
    total: totalDe(items),
    pagado: cuentas.length > 0 && cuentas.every((c) => c.estado === 'pagada'),
    listoParaSalir: pedido.estado === 'aceptado' && faltan === 0,
    texto: pedido.estado === 'en_camino' ? 'En camino'
      : faltan === 0 ? 'Listo para salir'
      : `En cocina · ${deCocina.length - faltan} de ${deCocina.length} listos`
  };
}

export function DatosEntrega({ pedido }: { pedido: PedidoSala }) {
  return (
    <dl className="entrega">
      <div><dt>Cliente</dt><dd>{pedido.cliente}</dd></div>
      {pedido.direccion && (
        <div><dt>Dirección</dt><dd>
          <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(pedido.direccion)}`} target="_blank" rel="noopener noreferrer">
            {pedido.direccion}
          </a>
        </dd></div>
      )}
      {pedido.telefono && (
        <div><dt>Teléfono</dt><dd>
          <a href={`tel:${pedido.telefono}`}>{pedido.telefono}</a>
          {' · '}<a href={enlaceWhatsapp(pedido.telefono)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </dd></div>
      )}
      {pedido.nota && <div className="entrega__nota"><dt>Nota</dt><dd>{pedido.nota}</dd></div>}
    </dl>
  );
}

function PorResponder({ pedido, ahora, alCambiar }: { pedido: PedidoSala; ahora: number; alCambiar: () => void }) {
  const [motivo, setMotivo] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function responder(accion: () => Promise<unknown>, exito: string) {
    setEnviando(true);
    try {
      await accion();
      aviso(exito);
    } catch (e) {
      // Casi siempre es que otra persona lo respondió primero: se recarga para verlo.
      aviso((e as Error).message);
    } finally {
      setEnviando(false);
      alCambiar();
    }
  }

  return (
    <li className="cuenta domicilio domicilio--nuevo">
      <div className="cuenta__cabecera">
        <h3>{pedido.codigo} <span className="texto-suave texto-pequeno">hace {minutos(pedido.creadoEn, ahora)}</span></h3>
        <span className="cuenta__total">{precio(pedido.total)}</span>
      </div>
      <ul className="domicilio__lineas">
        {pedido.lineas.map((l, n) => <li key={n}><strong>{l.cantidad}</strong> {l.nombre}</li>)}
      </ul>
      <DatosEntrega pedido={pedido} />
      {motivo === null ? (
        <div className="cuenta__acciones">
          <button className="boton boton--marca" disabled={enviando}
            onClick={() => responder(() => aceptarPedido(pedido.id), `${pedido.codigo} aceptado: ya está en cocina`)}>
            {enviando ? 'Enviando…' : 'Aceptar y mandar a cocina'}
          </button>
          <button className="boton boton--fantasma" disabled={enviando} onClick={() => setMotivo('')}>Rechazar</button>
        </div>
      ) : (
        <div className="domicilio__rechazo">
          <label className="campo"><span>Motivo (opcional, queda en el registro)</span>
            <input id={`rechazo-${pedido.id}`} value={motivo} maxLength={200} onChange={(e) => setMotivo(e.target.value)}
              placeholder="Ej. Fuera de la zona de entrega" /></label>
          <p className="texto-pequeno texto-suave">Tabi no le avisa al cliente: escríbele por WhatsApp.</p>
          <div className="cuenta__acciones">
            <button className="boton boton--peligro" disabled={enviando}
              onClick={() => responder(() => rechazarPedido(pedido.id, motivo), `${pedido.codigo} rechazado`)}>Rechazar pedido</button>
            <button className="boton boton--fantasma" disabled={enviando} onClick={() => setMotivo(null)}>Volver</button>
          </div>
        </div>
      )}
    </li>
  );
}

export function VistaDomicilios({ sala, alElegir, alCambiar }: {
  sala: Sala; alElegir: (ocupacionId: string) => void; alCambiar: () => void;
}) {
  const ahora = useAhora();
  const nuevos = sala.pedidos.filter((p) => p.estado === 'recibido');
  const activos = sala.pedidos.filter((p) => p.estado !== 'recibido')
    .map((pedido) => ({ pedido, ...avanceDe(sala, pedido) }));
  const grupos = [
    { titulo: 'Para preparar y despachar', lista: activos.filter((d) => d.pedido.estado !== 'en_camino') },
    { titulo: 'En camino', lista: activos.filter((d) => d.pedido.estado === 'en_camino') }
  ];

  if (!sala.pedidos.length) {
    return <p className="sala__resumen">No hay domicilios por ahora. Cuando un cliente pida desde la carta, aparece aquí.</p>;
  }

  return (
    <div className="sala">
      {nuevos.length > 0 && (
        <section className="sala__ambiente">
          <h2>Por aceptar</h2>
          <ul className="cerradas">
            {nuevos.map((p) => <PorResponder key={p.id} pedido={p} ahora={ahora} alCambiar={alCambiar} />)}
          </ul>
        </section>
      )}
      {grupos.filter((g) => g.lista.length).map((g) => (
        <section key={g.titulo} className="sala__ambiente">
          <h2>{g.titulo}</h2>
          <ul className="cerradas">
            {g.lista.map(({ pedido, ocupacion, texto, total, pagado, listoParaSalir }) => (
              <li key={pedido.id} className={`cerrada ${listoParaSalir ? 'domicilio--listo' : ''}`}>
                <button className="cerrada__fila" onClick={() => ocupacion && alElegir(ocupacion.id)}>
                  <span className="cerrada__mesa">{pedido.codigo} <span className="texto-suave">{pedido.cliente}</span></span>
                  <span className="cerrada__detalle">{texto} · {pagado ? 'Pagado' : 'Por cobrar'} · {pedido.direccion}</span>
                  <span className="cerrada__total">{precio(total)}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
