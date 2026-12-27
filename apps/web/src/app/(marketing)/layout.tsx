import { Nav } from '@/componentes/sitio/nav';
import { Pie } from '@/componentes/sitio/pie';

export default function MarketingLayout({ children }: LayoutProps<'/'>) {
  return (
    <>
      <a className="solo-lectores saltar" href="#contenido">Saltar al contenido</a>
      <Nav />
      <main id="contenido">{children}</main>
      <Pie />
    </>
  );
}
