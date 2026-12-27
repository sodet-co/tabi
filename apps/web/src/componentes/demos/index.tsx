import type { IdModulo } from '@/lib/modulos';
import { DemoCaja } from './demo-caja';
import { DemoCarta } from './demo-carta';
import { DemoCocina } from './demo-cocina';
import { DemoSala } from './demo-sala';

// Cada demo muestra un solo momento del producto, con datos inventados y sin servidor.
const DEMOS = { carta: DemoCarta, sala: DemoSala, cocina: DemoCocina, caja: DemoCaja };

export function Demo({ id }: { id: IdModulo }) {
  const Componente = DEMOS[id];
  return <Componente />;
}
