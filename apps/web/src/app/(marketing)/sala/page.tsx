import type { Metadata } from 'next';
import { PaginaModulo } from '@/componentes/sitio/pagina-modulo';
import { moduloDe } from '@/lib/modulos';

export const metadata: Metadata = { title: 'Sala', description: moduloDe('sala').descripcion };

export default function PaginaSala() {
  return <PaginaModulo id="sala" />;
}
