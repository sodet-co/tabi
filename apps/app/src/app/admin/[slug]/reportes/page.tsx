'use client';

// Reportes de lo cobrado, de mesas y domicilios juntos. Lo que sigue abierto no aparece hasta
// que se cobra; el cuadre por método y por mesero de cada día está en Cerrar el día.
import { useState } from 'react';
import { aPesos, fechaHora, inicioDelDia, numero, precio, unidades } from '@/lib/formato';
import { useFuente } from '@/lib/restaurante-actual';
import type { Venta } from '@/lib/tipos';
import { useDatos } from '@/lib/usar-datos';

// Fecha local (no UTC): en Colombia, después de las 7 p. m. toISOString ya marca el día siguiente.
const isoCorto = (fecha: Date) =>
  `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}-${String(fecha.getDate()).padStart(2, '0')}`;

type Filtros = { desde: string; hasta: string; origen: '' | Venta['origen'] };

// Por defecto, los últimos 14 días contando hoy.
const filtrosIniciales = (): Filtros => ({ desde: isoCorto(inicioDelDia(-13)), hasta: isoCorto(new Date()), origen: '' });

// "Hasta" incluye ese día completo: se busca hasta el comienzo del siguiente.
function rango({ desde, hasta }: Filtros): [Date, Date] {
  const fin = hasta ? new Date(`${hasta}T00:00:00`) : new Date();
  fin.setDate(fin.getDate() + 1);
  return [desde ? new Date(`${desde}T00:00:00`) : new Date(0), fin];
}

const platosDe = (venta: Venta) => venta.lineas.map((l) => `${unidades(l.unidades)}x ${l.nombre}`);

function descargarCSV(lista: Venta[]) {
  const filas: (string | number)[][] = [['Cuenta', 'Origen', 'Fecha', 'Pago', 'Platos', 'Venta COP', 'Propina COP']];
  lista.forEach((venta) => filas.push([
    venta.titulo,
    venta.origen === 'mesa' ? 'Mesa' : 'Domicilio',
    new Date(venta.fecha).toLocaleString('es-CO'),
    venta.metodos.join(' + '),
    platosDe(venta).join(' | '),
    aPesos(venta.total),
    aPesos(venta.propina)
  ]));

  // El nombre lo escribe el cliente: una celda que empieza por = + - @ sería una fórmula en Excel.
  const celda = (valor: string | number) => {
    const texto = typeof valor === 'string' && /^[=+\-@\t\r]/.test(valor) ? `'${valor}` : String(valor);
    return `"${texto.replace(/"/g, '""')}"`;
  };
  // Separador ; y BOM para que Excel en español lo abra en columnas.
  const csv = '\uFEFF' + filas.map((fila) => fila.map(celda).join(';')).join('\n');
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  enlace.download = `ventas-${isoCorto(new Date())}.csv`;
  enlace.click();
  URL.revokeObjectURL(enlace.href);
}

function Indicador({ titulo, valor }: { titulo: string; valor: string }) {
  return (
    <article className="tarjeta indicador">
      <span className="indicador__titulo">{titulo}</span><span className="indicador__valor">{valor}</span>
    </article>
  );
}

export default function Reportes() {
  const fuente = useFuente();
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const { datos: ventas, error } = useDatos(() => fuente.obtenerVentas(...rango(filtros)), [fuente, filtros.desde, filtros.hasta]);
  const cambiar = (campo: keyof Filtros) => (evento: { target: { value: string } }) =>
    setFiltros((previos) => ({ ...previos, [campo]: evento.target.value }));

  const lista = (ventas ?? []).filter((v) => !filtros.origen || v.origen === filtros.origen);
  const platos = lista.reduce((suma, v) => suma + v.lineas.reduce((s, l) => s + l.unidades, 0), 0);

  return (
    <main className="panel">
      <div className="panel__cabecera"><h1 className="panel__saludo">Ventas</h1></div>

      <section className="tarjeta bloque">
        <div className="filtros">
          <label className="campo"><span>Desde</span><input type="date" value={filtros.desde} onChange={cambiar('desde')} /></label>
          <label className="campo"><span>Hasta</span><input type="date" value={filtros.hasta} onChange={cambiar('hasta')} /></label>
          <label className="campo"><span>Origen</span>
            <select value={filtros.origen} onChange={cambiar('origen')}>
              <option value="">Mesas y domicilios</option><option value="mesa">Mesas</option><option value="domicilio">Domicilios</option>
            </select>
          </label>
          <button className="boton boton--contorno" onClick={() => descargarCSV(lista)} disabled={!lista.length}>Descargar CSV</button>
        </div>
        <div className="rejilla rejilla--4">
          <Indicador titulo="Ventas" valor={precio(lista.reduce((suma, v) => suma + v.total, 0))} />
          <Indicador titulo="Propinas" valor={precio(lista.reduce((suma, v) => suma + v.propina, 0))} />
          <Indicador titulo="Cuentas cobradas" valor={numero(lista.length)} />
          <Indicador titulo="Platos vendidos" valor={unidades(platos)} />
        </div>
      </section>

      <section className="tarjeta bloque">
        <div className="bloque__titulo">
          <h3>Cuentas cobradas</h3>
          <span className="texto-pequeno texto-suave">
            {lista.length > 200 ? `Las 200 más recientes de ${numero(lista.length)}; el CSV las trae todas` : `${lista.length} en el filtro`}
          </span>
        </div>
        <div className="tabla-envoltura">
          <table className="tabla">
            <thead><tr><th>Cuenta</th><th>Fecha</th><th>Platos</th><th>Pago</th><th>Propina</th><th>Venta</th></tr></thead>
            <tbody aria-busy={!ventas && !error}>
              {lista.slice(0, 200).map((venta) => (
                <tr key={venta.id}>
                  <td><strong>{venta.titulo}</strong></td>
                  <td>{fechaHora(venta.fecha)}</td>
                  <td>{platosDe(venta).join(', ')}</td>
                  <td>{venta.metodos.join(' + ')}</td>
                  <td>{precio(venta.propina)}</td>
                  <td><strong>{precio(venta.total)}</strong></td>
                </tr>
              ))}
              {error && <tr><td colSpan={6} className="texto-suave">{error}</td></tr>}
              {ventas && !lista.length && <tr><td colSpan={6} className="texto-suave">No hay cuentas cobradas en ese rango.</td></tr>}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
