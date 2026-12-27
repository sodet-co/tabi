import type { Metadata } from 'next';
import { PaginaModulo } from '@/componentes/sitio/pagina-modulo';
import { moduloDe } from '@/lib/modulos';

export const metadata: Metadata = { title: 'Cocina', description: moduloDe('cocina').descripcion };

export default function PaginaCocina() {
  return <PaginaModulo id="cocina" />;
}
