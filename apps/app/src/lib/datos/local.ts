// Fuente de datos en el navegador. El día que haya backend solo se cambia de fuente
// en .env (las funciones ya devuelven promesas).
// Atiende un solo restaurante, el de la semilla: cualquier otro slug no existe.
import { almacen, CLAVES } from '../almacenamiento';
import type { DatosRestaurante, FuenteDatos, Producto, Restaurante, Seccion, Venta } from '../tipos';
import { restauranteSemilla, seccionesSemilla, productosSemilla, ventasSemilla } from './semilla';

type Carta = { secciones: Seccion[]; productos: Producto[] };

function cartaActual(): Carta {
  let carta = almacen.leer<Carta | null>(CLAVES.carta, null);
  if (!carta) carta = almacen.escribir(CLAVES.carta, { secciones: seccionesSemilla, productos: productosSemilla });
  return carta;
}

const guardarCarta = (carta: Carta) => almacen.escribir(CLAVES.carta, carta);

const nuevoId = (prefijo: string) => `${prefijo}-${Date.now().toString(36)}`;

async function todasLasVentas() {
  let ventas = almacen.leer<Venta[] | null>(CLAVES.ventas, null);
  if (!ventas) ventas = almacen.escribir(CLAVES.ventas, ventasSemilla());
  return [...ventas].sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
}

// Lo guardado por versiones anteriores no tenía slug: la semilla lo completa.
async function obtenerRestaurante() {
  let datos = almacen.leer<Restaurante | null>(CLAVES.restaurante, null);
  if (!datos) datos = almacen.escribir(CLAVES.restaurante, restauranteSemilla);
  return { ...restauranteSemilla, ...datos };
}

const datosLocales: DatosRestaurante = {
  /* Restaurante ---------------------------------------------------------- */
  obtenerRestaurante,

  async guardarRestaurante(datos) {
    const actual = await obtenerRestaurante();
    return almacen.escribir(CLAVES.restaurante, { ...actual, ...datos });
  },

  /* Secciones ------------------------------------------------------------ */
  async obtenerSecciones({ soloActivas = false } = {}) {
    return cartaActual().secciones
      .filter((s) => (soloActivas ? s.activa : true))
      .sort((a, b) => a.orden - b.orden);
  },

  async guardarSeccion(seccion) {
    const carta = cartaActual();
    if (seccion.id) {
      carta.secciones = carta.secciones.map((s) => (s.id === seccion.id ? { ...s, ...seccion } : s));
    } else {
      carta.secciones.push({
        nombre: '', activa: true, ...seccion, id: nuevoId('sec'), orden: carta.secciones.length + 1
      });
    }
    guardarCarta(carta);
    return seccion;
  },

  async eliminarSeccion(id) {
    const carta = cartaActual();
    carta.secciones = carta.secciones.filter((s) => s.id !== id);
    carta.productos = carta.productos.filter((p) => p.seccionId !== id);
    guardarCarta(carta);
  },

  /* Productos ------------------------------------------------------------ */
  async obtenerProductos({ seccionId = null, soloDisponibles = false } = {}) {
    return cartaActual().productos.filter((p) =>
      (seccionId ? p.seccionId === seccionId : true) && (soloDisponibles ? p.disponible : true));
  },

  async obtenerProducto(id) {
    return cartaActual().productos.find((p) => p.id === id) || null;
  },

  async guardarProducto(producto) {
    const carta = cartaActual();
    if (producto.id) {
      carta.productos = carta.productos.map((p) => (p.id === producto.id ? { ...p, ...producto } : p));
    } else {
      carta.productos.push({
        seccionId: '', nombre: '', descripcion: '', precio: 0, imagen: '', disponible: true,
        ...producto, id: nuevoId('prod')
      });
    }
    guardarCarta(carta);
    return producto;
  },

  async eliminarProducto(id) {
    const carta = cartaActual();
    carta.productos = carta.productos.filter((p) => p.id !== id);
    guardarCarta(carta);
  },

  /* Ventas y pedidos ------------------------------------------------------ */
  async obtenerVentas(desde, hasta) {
    return (await todasLasVentas()).filter((v) => new Date(v.fecha) >= desde && new Date(v.fecha) < hasta);
  },

  // Sin base de datos no hay quién acepte ni cobre: el pedido entra directo como venta.
  async crearPedido(pedido) {
    const ventas = await todasLasVentas();
    const codigo = `PD-${String(ventas.length + 1).padStart(4, '0')}`;
    const total = pedido.lineas.reduce((suma, l) => suma + l.precio * l.cantidad, 0);
    almacen.escribir(CLAVES.ventas, [{
      id: codigo, fecha: new Date().toISOString(), origen: 'domicilio', titulo: `${codigo} · ${pedido.cliente}`,
      total, propina: 0, metodos: [],
      lineas: pedido.lineas.map((l) => ({ seccionId: l.seccionId, nombre: l.nombre, unidades: l.cantidad, total: l.precio * l.cantidad }))
    } satisfies Venta, ...ventas]);
    return { codigo, total };
  },

  /* Utilidad para volver a los datos de ejemplo (no toca la sesión) */
  async reiniciarDatos() {
    [CLAVES.carta, CLAVES.restaurante, `${CLAVES.carrito}.${restauranteSemilla.slug}`, CLAVES.ventas]
      .forEach((clave) => almacen.borrar(clave));
  }
};

const noEncontrado = () => Promise.reject(new Error('No se pudo cargar el restaurante'));
const datosAjenos: DatosRestaurante = { ...datosLocales, obtenerRestaurante: noEncontrado };

export const fuenteLocal: FuenteDatos = {
  misRestaurantes: async () => [await obtenerRestaurante()],
  restaurante: (slug) => (slug === restauranteSemilla.slug ? datosLocales : datosAjenos)
};
