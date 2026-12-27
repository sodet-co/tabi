import type { CSSProperties } from 'react';
import Link from 'next/link';
import { MODULOS } from '@/lib/modulos';
import { Camino } from '@/componentes/sitio/camino';
import { Carrusel } from '@/componentes/sitio/carrusel';
import { Cierre } from '@/componentes/sitio/cierre';
import { Pagina } from '@/componentes/sitio/pagina';
import { Palabras } from '@/componentes/sitio/palabras';
import { Demo } from '@/componentes/demos';
import { TocarMesa } from '@/componentes/demos/tocar-mesa';

const CIFRAS = [
  { numero: '1', titulo: 'toque para ver la cuenta', texto: 'Cada mesa tiene su chip. El cliente acerca el celular y ve qué lleva y cuánto va.' },
  { numero: '0', titulo: 'apps por descargar', texto: 'La carta y la cuenta abren en el navegador. Tu equipo también entra desde ahí.' },
  { numero: '$0', titulo: 'de comisión por pedido', texto: 'Los domicilios llegan directo a tu WhatsApp. Lo que vendes es tuyo.' }
];

const PASOS = [
  { titulo: 'Nos pasas tu carta', texto: 'En foto, PDF o como la tengas. La dejamos montada con secciones, precios y fotos.' },
  { titulo: 'Marcamos tus mesas', texto: 'Cada mesa recibe su código QR y, si quieres, su chip para abrir la cuenta con un toque.' },
  { titulo: 'Entra tu equipo', texto: 'Vinculas los celulares una sola vez. Cada persona empieza turno con su nombre y su PIN.' },
  { titulo: 'Abres y atiendes', texto: 'El día empieza solo con la primera mesa. Al cerrar, las cuentas ya están hechas.' }
];

const retraso = (s: string) => ({ '--retraso': s }) as CSSProperties;

export default function Inicio() {
  return (
    <Pagina mundo="tomate">
      <section className="portada" data-mundo="tomate">
        <div className="portada-glow" aria-hidden="true" />
        <div className="contenedor">
          <div className="portada-grid">
            <div>
              <h1 className="entrada-solida" style={retraso('.05s')}>
                Todo pasa en la{' '}
                <span className="subrayar">
                  mesa
                  <svg viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M4 20 C 60 8, 120 26, 180 14 S 270 10, 296 18" /></svg>
                </span>
              </h1>
              <div className="entrada" style={retraso('.25s')}>
                <p className="intro">
                  Tabi conecta la carta, los pedidos, la cocina y la caja de tu restaurante.
                  Tu cliente ve su cuenta con un toque y tu equipo atiende desde el celular.
                </p>
                <div className="botones">
                  <Link className="boton boton-acento" href="/contacto">Agenda una demo <span className="flecha" aria-hidden="true">→</span></Link>
                  <a className="boton boton-borde" href="#modulos">Ver cómo funciona</a>
                </div>
              </div>
            </div>
            <div className="entrada" style={retraso('.4s')}><TocarMesa /></div>
          </div>
        </div>
      </section>

      <section className="seccion" data-mundo="vino">
        <div className="contenedor">
          <div className="cabecera">
            <Palabras className="titulo-l" texto="Tan fácil como sentarse a comer" />
            <p className="intro" data-revelar="">Hecho para restaurantes que no tienen a nadie dedicado a la tecnología.</p>
          </div>
          <div className="cifras" data-escalonado="">
            {CIFRAS.map((c) => (
              <div className="cifra" data-item="" key={c.titulo}>
                <p className="cifra-num">{c.numero}</p>
                <h3>{c.titulo}</h3>
                <p>{c.texto}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Carrusel
        titulo={<Palabras className="titulo-l" texto="De la carta a la caja" />}
        diapositivas={MODULOS.map((m, i) => ({
          id: m.id, nombre: m.nombre, mundo: m.mundo,
          contenido: (
            <div className={`modulo ${i % 2 ? 'modulo-rev' : ''}`}>
              <div>
                <p className="kicker">{m.para}</p>
                <h3 className="modulo-nombre">{m.nombre}</h3>
                <p className="intro">{m.intro}</p>
                <ul className="pildoras">{m.beneficios.map((b) => <li key={b}>{b}</li>)}</ul>
                <Link className="boton boton-acento" href={`/${m.id}`}>Conocer {m.nombre} <span className="flecha" aria-hidden="true">→</span></Link>
              </div>
              <div className="modulo-demo"><div><p className="demo-etiqueta">{m.prueba}</p><Demo id={m.id} /></div></div>
            </div>
          )
        }))}
      />

      <section className="seccion" id="proceso" data-mundo="durazno">
        <div className="contenedor">
          <div className="cabecera">
            <Palabras className="titulo-xl" texto="Montado en la misma semana" />
            <p className="intro" data-revelar="">De la carta impresa a la primera mesa atendida con Tabi. Nosotros te acompañamos.</p>
          </div>
          <Camino pasos={PASOS} />
        </div>
      </section>

      <Cierre />
    </Pagina>
  );
}
