import type { CSSProperties } from 'react';
import Link from 'next/link';
import logo from '@tabi/ui/assets/tabi-logo.svg';

// El logotipo original tiene las letras en rojo y no se lee sobre fondos oscuros. Aquí se usa
// como máscara: el símbolo queda naranja y las letras, claras.
export function Marca() {
  return (
    <Link className="marca" href="/" aria-label="Tabi, ir al inicio">
      <span className="marca-logo" style={{ '--logo': `url("${logo.src}")` } as CSSProperties} />
    </Link>
  );
}
