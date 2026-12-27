// Los precios se guardan en centavos (enteros) para no arrastrar errores de coma flotante.
const pesos = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
const entero = new Intl.NumberFormat('es-CO');

export const precio = (centavos: number) => pesos.format((centavos || 0) / 100);
export const numero = (valor: number) => entero.format(valor || 0);
// Un plato dividido entre cuentas suma fracciones: se muestra con un decimal a lo sumo.
export const unidades = (valor: number) => numero(Math.round(valor * 10) / 10);
export const aCentavos = (texto: string | number) =>
  Math.round(Number(String(texto).replace(/[^\d.-]/g, '') || 0) * 100);
export const aPesos = (centavos: number) => (centavos || 0) / 100;

// Medianoche (hora del aparato) de hoy, o de hace o dentro de unos días.
export const inicioDelDia = (dias = 0) => {
  const fecha = new Date();
  fecha.setHours(0, 0, 0, 0);
  fecha.setDate(fecha.getDate() + dias);
  return fecha;
};

export const fechaCorta = (fecha: string | Date) =>
  new Date(fecha).toLocaleDateString('es-CO', { day: '2-digit', month: 'short' });

export const fechaHora = (fecha: string | Date) =>
  new Date(fecha).toLocaleString('es-CO', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

export const soloTelefono = (texto: string | null | undefined) => String(texto || '').replace(/\D/g, '');

// Un celular colombiano escrito sin indicativo (10 dígitos) necesita el 57 para WhatsApp.
export const enlaceWhatsapp = (telefono: string) => {
  const digitos = soloTelefono(telefono);
  return `https://wa.me/${digitos.length === 10 ? `57${digitos}` : digitos}`;
};
