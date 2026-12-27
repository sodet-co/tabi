// Platos dibujados desde arriba. Se usan en la mesa de la portada y en la carta de ejemplo.
export type TipoPlato = 'patacon' | 'lomo' | 'ceviche' | 'limonada';

export function DibujoPlato({ tipo }: { tipo: TipoPlato }) {
  if (tipo === 'limonada') {
    return (
      <g>
        <circle cx="50" cy="50" r="34" fill="#FFFFFF" />
        <circle cx="50" cy="50" r="29" fill="#EAF3D2" />
        <circle cx="45" cy="54" r="17" fill="#B9D46A" />
        <circle cx="45" cy="54" r="14" fill="#E4F0B4" />
        <path d="M45 41v26M32 54h26M36 45l18 18M54 45L36 63" stroke="#B9D46A" strokeWidth="1.8" />
        <path d="M56 46L78 20" stroke="#D42029" strokeWidth="5" strokeLinecap="round" />
      </g>
    );
  }
  return (
    <g>
      <circle cx="50" cy="50" r="46" fill="#FFFFFF" />
      <circle cx="50" cy="50" r="35" fill="#FBEFE6" />
      {tipo === 'patacon' && (
        <>
          <circle cx="41" cy="43" r="16" fill="#E9AE3F" /><circle cx="60" cy="56" r="16" fill="#F2BF58" />
          <path d="M33 41c5-5 12-4 15 1s-3 9-8 8-10-5-7-9z" fill="#D9482B" /><path d="M53 55c4-6 12-5 14 0s-3 9-8 8-9-4-6-8z" fill="#D9482B" />
          <circle cx="43" cy="40" r="2" fill="#FFF4EE" /><circle cx="61" cy="55" r="2" fill="#FFF4EE" />
          <circle cx="37" cy="45" r="1.6" fill="#7BAA3F" /><circle cx="57" cy="60" r="1.6" fill="#7BAA3F" />
        </>
      )}
      {tipo === 'lomo' && (
        <>
          <path d="M27 45c3-12 19-16 29-9s7 22-5 25-27-4-24-16z" fill="#7A3322" />
          <path d="M32 45c3-8 14-10 21-5" fill="none" stroke="#A9543C" strokeWidth="3" strokeLinecap="round" />
          <circle cx="66" cy="57" r="7" fill="#F2BF58" /><circle cx="57" cy="68" r="6.5" fill="#E9AE3F" /><circle cx="69" cy="44" r="5" fill="#F2BF58" />
          <path d="M33 66c5-4 10-3 13 2-5 4-10 3-13-2z" fill="#5E9440" />
        </>
      )}
      {tipo === 'ceviche' && (
        <>
          <path d="M33 42a11 11 0 1 1 10 13" fill="none" stroke="#FF9A7A" strokeWidth="7" strokeLinecap="round" />
          <path d="M54 62a10 10 0 1 1 12-9" fill="none" stroke="#F7813F" strokeWidth="7" strokeLinecap="round" />
          <path d="M38 64c6-3 11-2 14 3" fill="none" stroke="#B04A7B" strokeWidth="3" strokeLinecap="round" />
          <path d="M57 33c5 0 8 2 10 6" fill="none" stroke="#B04A7B" strokeWidth="3" strokeLinecap="round" />
          <circle cx="50" cy="48" r="3" fill="#7BAA3F" /><circle cx="36" cy="57" r="2.4" fill="#7BAA3F" />
        </>
      )}
    </g>
  );
}

export const FotoPlato = ({ tipo }: { tipo: TipoPlato }) => (
  <svg className="foto-plato" viewBox="0 0 100 100" aria-hidden="true"><DibujoPlato tipo={tipo} /></svg>
);
