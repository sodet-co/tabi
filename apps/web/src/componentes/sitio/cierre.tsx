import Link from 'next/link';
import { enWhatsapp } from '@/lib/config';

export function Cierre({ titulo = '¿Montamos tu primera mesa?' }: { titulo?: string }) {
  return (
    <section className="cierre" data-mundo="vino">
      <div className="contenedor">
        <div className="cierre-caja" data-revelar="escala">
          <div>
            <h2>{titulo}</h2>
            <p>Cuéntanos cómo es tu restaurante y te mostramos tu propia carta funcionando en Tabi.</p>
          </div>
          <div className="botones">
            <Link className="boton boton-acento" href="/contacto">Agenda una demo <span className="flecha" aria-hidden="true">→</span></Link>
            <a className="boton boton-borde" href={enWhatsapp('Hola, quiero conocer Tabi para mi restaurante.')} target="_blank" rel="noopener">Escribir por WhatsApp</a>
          </div>
        </div>
      </div>
    </section>
  );
}
