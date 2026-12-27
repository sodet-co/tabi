import type { Metadata } from 'next';
import { PaginaModulo } from '@/componentes/sitio/pagina-modulo';
import { moduloDe } from '@/lib/modulos';

export const metadata: Metadata = { title: 'Carta', description: moduloDe('carta').descripcion };

export default function PaginaCarta() {
  return <PaginaModulo id="carta" />;
}
