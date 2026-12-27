import Link from 'next/link';
import { AnioActual } from '@tabi/ui/anio';
import { CONFIG, enApp, enWhatsapp } from '@/lib/config';
import { telefonoLegible } from '@/lib/formato';
import { MODULOS } from '@/lib/modulos';
import { Marca } from './marca';

export function Pie() {
  return (
    <footer className="pie" data-mundo="vino">
      <div className="contenedor">
        <Marca />
        <div className="pie-cols">
          <p>Carta, sala, cocina y caja para restaurantes, bares y cafés en Colombia.</p>
          <div className="pie-col">
            <h2>Tabi</h2>
            {MODULOS.map((m) => <Link key={m.id} href={`/${m.id}`}>{m.nombre}</Link>)}
          </div>
          <div className="pie-col">
            <h2>Empezar</h2>
            <Link href="/#proceso">Cómo se monta</Link>
            <Link href="/contacto">Agenda una demo</Link>
            <a href={enApp('/login')}>Entrar al panel</a>
          </div>
          <div className="pie-col">
            <h2>Escríbenos</h2>
            <a href={enWhatsapp()} target="_blank" rel="noopener">{telefonoLegible(CONFIG.WHATSAPP_VENTAS)}</a>
            <a href="mailto:hola@tabi.co">hola@tabi.co</a>
            <span>Valledupar, Colombia</span>
          </div>
        </div>
        <div className="pie-fin">© <AnioActual /> Tabi. Todos los derechos reservados.</div>
      </div>
    </footer>
  );
}
