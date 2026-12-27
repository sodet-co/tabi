// Formas de los datos tal como las ven las pantallas. Las dos fuentes (local y
// Supabase) traducen a estas formas; ninguna vista conoce las columnas de Postgres.
// Precios siempre en centavos (enteros).

export type Restaurante = {
  id: string;
  slug: string;
  nombre: string;
  lema: string;
  logo: string;
  whatsapp: string;
  direccion: string;
  mapa: string;
  horario: string;
};

export type Seccion = {
  id: string;
  nombre: string;
  orden: number;
  activa: boolean;
  // false: la cocina no lo ve (bebidas…); el mesero lo lleva directo.
  aCocina?: boolean;
};

export type Producto = {
  id: string;
  seccionId: string;
  nombre: string;
  descripcion: string;
  precio: number;
  imagen: string;
  disponible: boolean;
  // null: usa el impuesto general del restaurante. Porcentaje 0: exento.
  impuesto?: { nombre: string; porcentaje: number } | null;
};

export type LineaPedido = {
  productoId: string;
  seccionId: string;
  nombre: string;
  precio: number;
  cantidad: number;
};

// Lo que manda la carta al pedir un domicilio. El total lo calcula la base.
export type PedidoNuevo = {
  cliente: string;
  telefono: string;
  direccion: string;
  nota: string;
  lineas: LineaPedido[];
};

// Una cuenta cobrada, de una mesa o de un domicilio. Es la única fuente de los reportes.
export type Venta = {
  id: string;
  fecha: string;
  origen: 'mesa' | 'domicilio';
  // "Mesa 4 #0012 · b" o "PD-0012 · Ana".
  titulo: string;
  // Sin la propina, que no es venta.
  total: number;
  propina: number;
  metodos: string[];
  lineas: LineaVenta[];
};
// unidades puede ser una fracción: un plato dividido entre tres cuentas suma 1/3 en cada una.
export type LineaVenta = { seccionId: string; nombre: string; unidades: number; total: number };

// Una fuente atiende a varios restaurantes: cada uno se pide por su slug (el de la URL).
export type FuenteDatos = {
  // Los restaurantes que administra el usuario con sesión iniciada.
  misRestaurantes(): Promise<Restaurante[]>;
  restaurante(slug: string): DatosRestaurante;
};

// Todo lo de un solo restaurante: su ficha, su carta y sus ventas.
export type DatosRestaurante = {
  obtenerRestaurante(): Promise<Restaurante>;
  guardarRestaurante(datos: Partial<Restaurante>): Promise<Restaurante>;

  obtenerSecciones(opciones?: { soloActivas?: boolean }): Promise<Seccion[]>;
  guardarSeccion(seccion: Partial<Seccion>): Promise<Partial<Seccion>>;
  eliminarSeccion(id: string): Promise<void>;

  obtenerProductos(opciones?: { seccionId?: string | null; soloDisponibles?: boolean }): Promise<Producto[]>;
  obtenerProducto(id: string): Promise<Producto | null>;
  guardarProducto(producto: Partial<Producto>): Promise<Partial<Producto>>;
  eliminarProducto(id: string): Promise<void>;

  // Ventas cobradas desde una fecha (incluida) hasta otra (sin incluirla), la más nueva primero.
  obtenerVentas(desde: Date, hasta: Date): Promise<Venta[]>;
  crearPedido(pedido: PedidoNuevo): Promise<{ codigo: string; total: number }>;

  reiniciarDatos(): Promise<void>;
};

export type Usuario = {
  correo: string;
  nombre: string;
  rol: string;
};

export type FuenteSesion = {
  iniciar(correo: string, clave: string): Promise<Usuario | null>;
  activa(): Promise<boolean>;
  usuario(): Usuario | null;
  cerrar(): Promise<void>;
};
