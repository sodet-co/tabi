import type { Metadata, Viewport } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import '@tabi/ui/estilos/tokens.css';
import '@tabi/ui/estilos/base.css';
import '@/estilos/sitio.css';
import '@/estilos/demos.css';
import '@/estilos/comanda.css';

// Fuente variable (200 a 800): títulos en 800 muy apretados y párrafos en 300.
const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--fuente-jakarta'
});

export const metadata: Metadata = {
  title: {
    default: 'Tabi · Todo tu restaurante, desde la mesa',
    template: '%s · Tabi'
  },
  description:
    'Tabi conecta la carta, los pedidos, la cocina y la caja de tu restaurante. El cliente ve su cuenta con un toque y tu equipo trabaja desde el celular.'
};

export const viewport: Viewport = {
  themeColor: '#35090F',
  viewportFit: 'cover'
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    // data-scroll-behavior: Next apaga el desplazamiento suave al cambiar de página.
    <html lang="es" className={jakarta.variable} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
