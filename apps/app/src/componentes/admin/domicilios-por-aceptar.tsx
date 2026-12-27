'use client';

// Los domicilios que nadie ha respondido, en el inicio del panel: así no se pierde un pedido
// aunque ningún celular del equipo esté en turno. Si no hay ninguno, no ocupa espacio.
import { useEffect, useState } from 'react';
import { aceptarDomicilio, cargarPorAceptar, rechazarDomicilio, type DomicilioPorAceptar } from '@/lib/domicilios-admin';
import { enlaceWhatsapp, fechaHora, precio } from '@/lib/formato';
import { useDatos } from '@/lib/usar-datos';
import { aviso } from '@/componentes/ui/aviso';

const CADA = 30_000;

export function DomiciliosPorAceptar({ restauranteId }: { restauranteId: string }) {
  const { datos, recargar } = useDatos(() => cargarPorAceptar(restauranteId), [restauranteId]);
  const [enviando, setEnviando] = useState<string | null>(null);

  useEffect(() => {
    const reloj = setInterval(recargar, CADA);
    return () => clearInterval(reloj);
  }, [recargar]);

  if (!datos?.length) return null;

  async function responder(pedido: DomicilioPorAceptar, acepta: boolean) {
    if (!acepta && !confirm(`¿Rechazar ${pedido.codigo} de ${pedido.cliente}? Tabi no le avisa: escríbele por WhatsApp.`)) return;
    setEnviando(pedido.id);
    try {
      await (acepta ? aceptarDomicilio(pedido.id) : rechazarDomicilio(pedido.id));
      aviso(acepta ? `${pedido.codigo} aceptado: ya está en cocina` : `${pedido.codigo} rechazado`);
    } catch (e) {
      aviso((e as Error).message);
    } finally {
      setEnviando(null);
      recargar();
    }
  }

  return (
    <section className="tarjeta bloque cierre__pendiente domicilios-nuevos">
      <div className="bloque__titulo">
        <h3>Domicilios por aceptar</h3>
        <span className="texto-pequeno texto-suave">Al aceptarlos pasan a la cocina; se despachan y cobran desde un celular del equipo</span>
      </div>
      <ul className="cierre__mesas">
        {datos.map((p) => (
          <li key={p.id} className="cierre__mesa">
            <div>
              <strong>{p.codigo} · {p.cliente} · {precio(p.total)}</strong>
              <div className="texto-pequeno">{p.lineas.map((l) => `${l.cantidad}x ${l.nombre}`).join(', ')}</div>
              <div className="texto-pequeno texto-suave">
                {fechaHora(p.fecha)} · {p.direccion} · <a href={enlaceWhatsapp(p.telefono)} target="_blank" rel="noopener noreferrer">{p.telefono}</a>
              </div>
              {p.nota && <div className="texto-pequeno">Nota: {p.nota}</div>}
            </div>
            <div className="cierre__motivo">
              <button className="boton boton--marca boton--pequeno" disabled={enviando !== null} onClick={() => responder(p, true)}>Aceptar</button>
              <button className="boton boton--fantasma boton--pequeno" disabled={enviando !== null} onClick={() => responder(p, false)}>Rechazar</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
