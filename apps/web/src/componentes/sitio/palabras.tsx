import { Fragment, type CSSProperties } from 'react';

// Título que aparece palabra por palabra. Los lectores de pantalla reciben la frase completa.
export function Palabras({ texto, nivel: Nivel = 'h2', className }: { texto: string; nivel?: 'h1' | 'h2'; className?: string }) {
  return (
    <Nivel className={className} data-palabras="">
      <span className="solo-lectores">{texto}</span>
      <span aria-hidden="true">
        {texto.split(' ').map((palabra, i) => (
          <Fragment key={i}>{i > 0 && ' '}<span className="palabra" style={{ '--i': i } as CSSProperties}>{palabra}</span></Fragment>
        ))}
      </span>
    </Nivel>
  );
}
