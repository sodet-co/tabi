import type { Metadata } from 'next';
import { PaginaModulo } from '@/componentes/sitio/pagina-modulo';
import { moduloDe } from '@/lib/modulos';

export const metadata: Metadata = { title: 'Caja', description: moduloDe('caja').descripcion };

export default function PaginaCaja() {
  return <PaginaModulo id="caja" />;
}
