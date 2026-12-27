// Los cuatro módulos que presenta el sitio. El inicio y las páginas internas leen de aquí.
// Cada afirmación corresponde a algo que el producto ya hace: si cambia allá, se cambia aquí.
export type Mundo = 'tomate' | 'vino' | 'maiz' | 'hoja' | 'durazno';
export type IdModulo = 'carta' | 'sala' | 'cocina' | 'caja';

export type Modulo = {
  id: IdModulo;
  nombre: string;
  mundo: Mundo;
  para: string;
  intro: string;
  beneficios: string[];
  prueba: string;
  descripcion: string;
  tituloDetalle: string;
  detalle: { titulo: string; texto: string }[];
};

export const MODULOS: Modulo[] = [
  {
    id: 'carta', nombre: 'Carta', mundo: 'maiz',
    para: 'Para tus clientes',
    intro: 'Cada mesa abre tu carta con fotos y precios del momento. Si algo se acaba, lo marcas una vez y todas las mesas lo saben.',
    beneficios: ['Precios al instante', 'Agotados en un clic', 'Un QR por mesa', 'Domicilios por WhatsApp'],
    prueba: 'Pruébalo: agota un plato',
    descripcion: 'Carta digital con fotos para cada mesa. Cambia precios, marca agotados y recibe domicilios por WhatsApp.',
    tituloDetalle: 'Tu carta nunca queda vieja',
    detalle: [
      { titulo: 'Cambias un precio y ya está', texto: 'Lo editas en tu panel y la carta queda publicada en todas las mesas. No vuelves a imprimir menús.' },
      { titulo: 'Se abre sin descargar nada', texto: 'El cliente escanea el código de su mesa o acerca el celular, y la carta abre en el navegador.' },
      { titulo: 'Domicilios a tu WhatsApp', texto: 'Pones el enlace en tu Instagram. El cliente arma el pedido y te llega escrito, con cantidades y total. No cobramos comisión.' },
      { titulo: 'Se ve como tu restaurante', texto: 'Tu logo, tus fotos y tus secciones, en el orden que tú decidas.' }
    ]
  },
  {
    id: 'sala', nombre: 'Sala', mundo: 'tomate',
    para: 'Para tus meseros',
    intro: 'El mesero abre la mesa, toma el pedido y cobra desde su celular. Dividir la cuenta deja de ser un problema de matemáticas.',
    beneficios: ['Pedidos desde el celular', 'Cuentas divididas', 'Llamados de cada mesa', 'PIN por persona'],
    prueba: 'Pruébalo: divide la cuenta',
    descripcion: 'Toma pedidos, divide cuentas y cobra desde el celular del mesero, con un PIN por persona.',
    tituloDetalle: 'Todas las mesas en la mano',
    detalle: [
      { titulo: 'Cada quien paga lo suyo', texto: 'Pasas platos de una cuenta a otra, partes uno entre varios o vuelves a juntar todo. Los totales se calculan solos.' },
      { titulo: 'La mesa llama, el mesero se entera', texto: 'El cliente toca “Llamar al mesero” o “Pedir la cuenta”, y el aviso llega al celular del equipo con el número de mesa.' },
      { titulo: 'Siempre se sabe quién hizo qué', texto: 'Cada persona usa un PIN de 4 números. Para anular un plato que ya está en cocina hace falta también el del administrador.' },
      { titulo: 'La propina la decide el cliente', texto: 'Tabi sugiere un porcentaje y el mesero lo cambia o lo quita al cobrar. Queda a nombre de quien atendió.' }
    ]
  },
  {
    id: 'cocina', nombre: 'Cocina', mundo: 'hoja',
    para: 'Para tus cocineros',
    intro: 'Los pedidos llegan a una pantalla, en orden y con sus notas. Un toque avisa que el plato está listo.',
    beneficios: ['Comandas en orden', 'Notas a la vista', 'Aviso de demoras', 'El mesero sabe cuándo recoger'],
    prueba: 'Pruébalo: saca los platos',
    descripcion: 'Pantalla de cocina con las comandas en orden, notas y aviso al mesero cuando el plato está listo.',
    tituloDetalle: 'Sin papelitos ni gritos',
    detalle: [
      { titulo: 'Un toque por plato', texto: 'Por preparar, preparando, listo. Si alguien se equivoca, vuelve a tocar y lo corrige.' },
      { titulo: 'Lo urgente se nota', texto: 'La comanda más vieja va primero. A los 12 minutos cambia de color y a los 20 se pone en rojo.' },
      { titulo: 'Solo lo que se cocina', texto: 'Tú eliges qué secciones pasan por cocina. Las bebidas, por ejemplo, se quedan con el mesero.' },
      { titulo: 'El cliente también puede verlo', texto: 'Si lo activas, cada mesa ve en su cuenta cuándo se está preparando su plato y cuándo está listo.' }
    ]
  },
  {
    id: 'caja', nombre: 'Caja', mundo: 'vino',
    para: 'Para ti',
    intro: 'Al final de la noche ya está todo sumado: ventas, propinas y cuánto efectivo debería haber en el cajón.',
    beneficios: ['Cierre del día', 'Propinas por mesero', 'Nequi, tarjeta y efectivo', 'Reporte de ventas'],
    prueba: 'Pruébalo: cierra el día',
    descripcion: 'Cierra el día con las ventas, las propinas y el efectivo ya sumados.',
    tituloDetalle: 'Cerrar sin calculadora',
    detalle: [
      { titulo: 'Ninguna mesa queda olvidada', texto: 'El día solo se cierra cuando todas las mesas están resueltas. Si una se va sin cobrar, queda escrito el motivo.' },
      { titulo: 'El efectivo cuadra o te dice cuánto falta', texto: 'Escribes lo que contaste y Tabi lo compara con la base y los cobros en efectivo.' },
      { titulo: 'Propinas repartidas', texto: 'Ves cuánto recogió cada mesero, separado de las ventas.' },
      { titulo: 'Convive con tu facturación', texto: 'Tabi registra cómo te pagaron. La factura la sigues haciendo en el sistema que ya usas.' }
    ]
  }
];

export const moduloDe = (id: IdModulo) => MODULOS.find((m) => m.id === id)!;
