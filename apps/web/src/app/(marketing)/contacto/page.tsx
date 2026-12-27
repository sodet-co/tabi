import type { Metadata } from 'next';
import { CONFIG, enWhatsapp } from '@/lib/config';
import { telefonoLegible } from '@/lib/formato';
import { Comanda } from '@/componentes/contacto/comanda';
import { Pagina } from '@/componentes/sitio/pagina';

export const metadata: Metadata = {
  title: 'Agenda una demo',
  description: 'Cuéntanos cómo es tu restaurante y te mostramos tu carta funcionando en Tabi.'
};

export default function Contacto() {
  return (
    <Pagina mundo="maiz">
      <section className="seccion pagina-inicio" data-mundo="maiz">
        <div className="contenedor contacto">
          <div>
            <h1 className="titulo-xl entrada-solida">¿Qué te servimos?</h1>
            <p className="intro">Cuatro preguntas cortas. Con eso te preparamos una demo con tu propia carta.</p>
            <ul className="contacto-puntos">
              <li>Te respondemos el mismo día por WhatsApp.</li>
              <li>La demo es gratis y no te compromete a nada.</li>
              <li>No necesitas saber de tecnología.</li>
            </ul>
            <p className="contacto-directo">
              ¿Prefieres escribir de una vez? <a href={enWhatsapp()} target="_blank" rel="noopener">{telefonoLegible(CONFIG.WHATSAPP_VENTAS)}</a>
            </p>
          </div>
          <Comanda />
        </div>
      </section>
    </Pagina>
  );
}
