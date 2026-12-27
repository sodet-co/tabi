'use client';

// Pantalla 4: revisar el pedido, decir a dónde va y enviarlo. Queda registrado en Tabi (el
// restaurante lo acepta y pasa a cocina) y se abre WhatsApp para hablar con el restaurante.
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { carritoDe, total, unidades, useCarrito, type Carrito, type LineaCarrito } from '@/lib/carrito';
import { enlaceWhatsapp, precio } from '@/lib/formato';
import { useFuente, useSlug } from '@/lib/restaurante-actual';
import type { Restaurante } from '@/lib/tipos';
import { Cabecera, useRestaurante } from '@/componentes/carta/piezas';
import { aviso } from '@/componentes/ui/aviso';
import { Foto, fotoProducto } from '@/componentes/ui/foto';
import { IconoCarrito, IconoWhatsapp } from '@tabi/ui/iconos';

type DatosPedido = { cliente: string; telefono: string; direccion: string; nota: string };

function mensajeWhatsApp(restaurante: Restaurante, lineas: LineaCarrito[], datos: DatosPedido, registrado: { codigo: string; total: number }) {
  const detalle = lineas
    .map((l) => `• ${l.cantidad} x ${l.nombre} — ${precio(l.precio * l.cantidad)}`)
    .join('\n');
  const partes = [
    `*Pedido ${registrado.codigo} para ${restaurante.nombre}*`,
    `Cliente: ${datos.cliente}`,
    `Teléfono: ${datos.telefono}`,
    `Dirección: ${datos.direccion}`,
    '',
    detalle,
    '',
    `*Total: ${precio(registrado.total)}*`
  ];
  if (datos.nota) partes.push(`Nota: ${datos.nota}`);
  return partes.join('\n');
}

function Linea({ linea, carrito }: { linea: LineaCarrito; carrito: Carrito }) {
  return (
    <article className="tarjeta linea">
      <Foto className="linea__foto" src={fotoProducto(linea)} />
      <div>
        <h2 className="linea__nombre">{linea.nombre}</h2>
        <p className="linea__precio">{precio(linea.precio)} c/u · {precio(linea.precio * linea.cantidad)}</p>
      </div>
      <div className="contador">
        <button onClick={() => carrito.cambiarCantidad(linea.productoId, linea.cantidad - 1)} aria-label="Quitar uno">−</button>
        <span>{linea.cantidad}</span>
        <button onClick={() => carrito.cambiarCantidad(linea.productoId, linea.cantidad + 1)} aria-label="Agregar uno">+</button>
      </div>
    </article>
  );
}

export default function Canasta() {
  const router = useRouter();
  const slug = useSlug();
  const fuente = useFuente();
  const carrito = carritoDe(slug);
  const restaurante = useRestaurante();
  const lineas = useCarrito(slug);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!restaurante) return;
    const datos = Object.fromEntries(new FormData(evento.currentTarget)) as DatosPedido;

    // Se registra el pedido antes de saltar a WhatsApp para que le aparezca al equipo.
    setEnviando(true);
    let registrado: { codigo: string; total: number };
    try {
      registrado = await fuente.crearPedido({
        ...datos,
        lineas: lineas.map(({ productoId, nombre, seccionId, precio, cantidad }) => ({ productoId, nombre, seccionId, precio, cantidad }))
      });
    } catch (e) {
      aviso((e as Error).message);
      setEnviando(false);
      return;
    }

    const url = `${enlaceWhatsapp(restaurante.whatsapp)}?text=${encodeURIComponent(mensajeWhatsApp(restaurante, lineas, datos, registrado))}`;
    carrito.vaciar();
    window.open(url, '_blank', 'noopener');
    router.push(`/${slug}`);
  }

  return (
    <>
      <Cabecera volverA="/menu" />
      <main className="contenido">
        <h1 className="titulo-pantalla">Tu pedido</h1>

        {!lineas.length ? (
          <div className="vacio">
            <IconoCarrito />
            <p>Tu pedido está vacío.</p>
            <Link className="boton boton--marca" href={`/${slug}/menu`}>Ver el menú</Link>
          </div>
        ) : (
          <>
            <div className="lineas">
              {lineas.map((linea) => <Linea key={linea.productoId} linea={linea} carrito={carrito} />)}
            </div>

            <div className="tarjeta resumen">
              <div className="resumen__fila"><span>Productos</span><span>{unidades(lineas)}</span></div>
              <div className="resumen__fila resumen__fila--total"><span>Total</span><span>{precio(total(lineas))}</span></div>
            </div>

            <form className="formulario-pedido" onSubmit={enviar}>
              <label className="campo"><span>Tu nombre</span><input name="cliente" required maxLength={80} autoComplete="name" placeholder="Ana" /></label>
              <label className="campo"><span>Teléfono</span>
                <input name="telefono" type="tel" required minLength={7} maxLength={20} pattern="[0-9+ \(\)\-]{7,20}"
                  title="Solo números, por ejemplo 300 123 4567" autoComplete="tel" placeholder="300 123 4567" /></label>
              <label className="campo"><span>Dirección de entrega</span>
                <input name="direccion" required minLength={3} maxLength={200} autoComplete="street-address" placeholder="Calle 10 # 5-20, apto 301" /></label>
              <label className="campo"><span>Nota</span><textarea name="nota" maxLength={500} placeholder="Sin cebolla, por favor" /></label>
              <button className="boton boton--marca boton--bloque" type="submit" disabled={enviando || !restaurante}>
                <IconoWhatsapp /><span>{enviando ? 'Enviando…' : 'Enviar pedido por WhatsApp'}</span>
              </button>
              <button className="boton boton--contorno boton--bloque" type="button" onClick={() => carrito.vaciar()}>
                Vaciar pedido
              </button>
            </form>
          </>
        )}
      </main>
    </>
  );
}
