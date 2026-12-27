export const soloTelefono = (texto: string | null | undefined) => String(texto || '').replace(/\D/g, '');

// Pesos colombianos sin decimales: 14000 → "$14.000".
export const pesos = (valor: number) => `$${String(Math.round(valor)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

// Número de WhatsApp para leer: 573001112233 → "+57 300 111 2233".
export const telefonoLegible = (numero: string) =>
  soloTelefono(numero).replace(/^(57)(\d{3})(\d{3})(\d{4})$/, '+$1 $2 $3 $4');
