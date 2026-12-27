'use client';

import Link from 'next/link';
import { fechaCorta, fechaHora, inicioDelDia, numero, precio, unidades } from '@/lib/formato';
import { useFuente, useSlug } from '@/lib/restaurante-actual';
import type { LineaVenta, Venta } from '@/lib/tipos';
import { useDatos } from '@/lib/usar-datos';
import { DomiciliosPorAceptar } from '@/componentes/admin/domicilios-por-aceptar';
import { Barras, BarrasHorizontales, Dona, Leyenda } from '@/componentes/admin/graficos';

const DIAS = 14;
const mismoDia = (iso: string, fecha: Date) => new Date(iso).toDateString() === fecha.toDateString();
const sumar = (ventas: Venta[]) => ventas.reduce((suma, v) => suma + v.total, 0);

function Indicador({ titulo, valor, detalle, texto = false }: { titulo: string; valor: string; detalle: string; texto?: boolean }) {
  return (
    <article className="tarjeta indicador">
      <span className="indicador__titulo">{titulo}</span>
      <span className={`indicador__valor ${texto ? 'indicador__valor--texto' : ''}`}>{valor}</span>
      <span className="indicador__detalle">{detalle}</span>
    </article>
  );
}

function porDia(ventas: Venta[]) {
  return Array.from({ length: DIAS }, (_, i) => {
    const fecha = inicioDelDia(i - DIAS + 1);
    return { etiqueta: fechaCorta(fecha), valor: sumar(ventas.filter((v) => mismoDia(v.fecha, fecha))) };
  });
}

function agrupar(ventas: Venta[], clave: (linea: LineaVenta) => string) {
  const mapa = new Map<string, { unidades: number; ingresos: number }>();
  ventas.forEach((venta) => venta.lineas.forEach((linea) => {
    const previo = mapa.get(clave(linea)) || { unidades: 0, ingresos: 0 };
    mapa.set(clave(linea), { unidades: previo.unidades + linea.unidades, ingresos: previo.ingresos + linea.total });
  }));
  return mapa;
}

export default function Dashboard() {
  const slug = useSlug();
  const fuente = useFuente();
  const { datos, error } = useDatos(
    () => Promise.all([fuente.obtenerRestaurante(), fuente.obtenerVentas(inicioDelDia(1 - DIAS), inicioDelDia(1)), fuente.obtenerSecciones()]),
    [fuente]
  );
  if (error) return <main className="panel"><p className="texto-suave">{error}</p></main>;
  if (!datos) return <main className="panel" aria-busy="true" />;

  const [restaurante, ventas, secciones] = datos;
  const hoy = new Date();
  const deHoy = ventas.filter((v) => mismoDia(v.fecha, hoy));
  const domicilios = ventas.filter((v) => v.origen === 'domicilio');
  const vendido = sumar(ventas);
  const ticket = ventas.length ? Math.round(vendido / ventas.length) : 0;

  const porProducto = [...agrupar(ventas, (l) => l.nombre)].sort((a, b) => b[1].unidades - a[1].unidades);
  const estrella = porProducto[0];

  const ingresosSeccion = agrupar(ventas, (l) => l.seccionId);
  const porSeccion = secciones
    .map((seccion) => ({ etiqueta: seccion.nombre, valor: ingresosSeccion.get(seccion.id)?.ingresos || 0 }))
    .filter((dato) => dato.valor > 0)
    .sort((a, b) => b.valor - a.valor);

  return (
    <main className="panel">
      <div className="panel__cabecera">
        <h1 className="panel__saludo">¡Hola, {restaurante.nombre}!</h1>
        <div className="pastilla">Últimos {DIAS} días</div>
      </div>

      <DomiciliosPorAceptar restauranteId={restaurante.id} />

      <section className="rejilla rejilla--4">
        <Indicador titulo="Ventas de hoy" valor={precio(sumar(deHoy))} detalle={`${deHoy.length} ${deHoy.length === 1 ? 'cuenta cobrada' : 'cuentas cobradas'}`} />
        <Indicador titulo={`Ventas ${DIAS} días`} valor={precio(vendido)}
          detalle={`Mesas ${precio(vendido - sumar(domicilios))} · domicilios ${precio(sumar(domicilios))}`} />
        <Indicador titulo="Ticket promedio" valor={precio(ticket)} detalle="Por cuenta" />
        <Indicador titulo="Plato estrella" valor={estrella?.[0] ?? 'Sin datos'} texto
          detalle={`${unidades(estrella?.[1].unidades ?? 0)} unidades vendidas`} />
      </section>

      <section className="tarjeta bloque">
        <div className="bloque__titulo"><h3>Ventas por día</h3><span className="texto-pequeno texto-suave">Mesas y domicilios, sin propinas</span></div>
        <div className="grafico">
          <Barras datos={porDia(ventas)} formato={(v) => precio(v).replace('COP', '').trim()} />
        </div>
      </section>

      <div className="rejilla rejilla--2">
        <section className="tarjeta bloque">
          <div className="bloque__titulo"><h3>Ventas por sección</h3></div>
          <div className="grafico"><Dona datos={porSeccion} centro={numero(ventas.length)} subtitulo="cuentas" /></div>
          <Leyenda datos={porSeccion} />
        </section>
        <section className="tarjeta bloque">
          <div className="bloque__titulo"><h3>Platos más vendidos</h3></div>
          <div className="grafico">
            <BarrasHorizontales
              datos={porProducto.slice(0, 5).map(([nombre, d]) => ({ etiqueta: nombre, valor: d.unidades }))}
              formato={(v) => `${unidades(v)} u.`} />
          </div>
        </section>
      </div>

      <section className="tarjeta bloque">
        <div className="bloque__titulo">
          <h3>Cuentas recientes</h3>
          <Link className="boton boton--contorno boton--pequeno" href={`/admin/${slug}/reportes`}>Ver ventas</Link>
        </div>
        <div className="tabla-envoltura">
          <table className="tabla">
            <tbody>
              {ventas.slice(0, 6).map((venta) => (
                <tr key={venta.id}>
                  <td><strong>{venta.titulo}</strong></td>
                  <td>{fechaHora(venta.fecha)}</td>
                  <td>{venta.metodos.join(' + ')}</td>
                  <td><strong>{precio(venta.total)}</strong></td>
                </tr>
              ))}
              {!ventas.length && <tr><td className="texto-suave">Todavía no hay cuentas cobradas en estos días.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
