import Link from 'next/link';
import { MODULOS, moduloDe, type IdModulo } from '@/lib/modulos';
import { Demo } from '@/componentes/demos';
import { Cierre } from './cierre';
import { Pagina } from './pagina';
import { Palabras } from './palabras';

export function PaginaModulo({ id }: { id: IdModulo }) {
  const m = moduloDe(id);
  return (
    <Pagina mundo={m.mundo}>
      <section className="seccion pagina-inicio" data-mundo={m.mundo}>
        <div className="contenedor">
          <div className="modulo">
            <div>
              <Link className="volver" href="/#modulos"><span aria-hidden="true">←</span> Todo Tabi</Link>
              <p className="kicker">{m.para}</p>
              <h1 className="modulo-nombre entrada-solida">{m.nombre}</h1>
              <p className="intro">{m.intro}</p>
              <ul className="pildoras">{m.beneficios.map((b) => <li key={b}>{b}</li>)}</ul>
              <Link className="boton boton-acento" href="/contacto">Agenda una demo <span className="flecha" aria-hidden="true">→</span></Link>
            </div>
            <div className="modulo-demo entrada" style={{ '--retraso': '.15s' } as React.CSSProperties}>
              <div><p className="demo-etiqueta">{m.prueba}</p><Demo id={id} /></div>
            </div>
          </div>
        </div>
      </section>

      <section className="seccion" data-mundo={m.mundo === 'durazno' ? 'maiz' : 'durazno'}>
        <div className="contenedor">
          <div className="cabecera"><Palabras className="titulo-xl" texto={m.tituloDetalle} /></div>
          <dl className="detalle">
            {m.detalle.map((d) => <div key={d.titulo} data-revelar=""><dt>{d.titulo}</dt><dd>{d.texto}</dd></div>)}
          </dl>
        </div>
      </section>

      <section className="seccion" data-mundo="vino">
        <div className="contenedor">
          <p className="intro">También hace parte de Tabi</p>
          <nav className="otros" aria-label="Otros módulos">
            {MODULOS.filter((o) => o.id !== id).map((o) => <Link key={o.id} href={`/${o.id}`}>{o.nombre}</Link>)}
          </nav>
        </div>
      </section>
      <Cierre />
    </Pagina>
  );
}
