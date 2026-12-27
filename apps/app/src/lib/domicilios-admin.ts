// Domicilios desde el panel: lo que está por aceptar, con la sesión del administrador. El resto
// del recorrido (despachar, cobrar, entregar) se hace en la app del equipo.
import { CONFIG } from './config';
import { supabase, revisar } from './datos/cliente-supabase';

export type DomicilioPorAceptar = {
  id: string; codigo: string; cliente: string; telefono: string; direccion: string; nota: string;
  total: number; fecha: string; lineas: { nombre: string; cantidad: number }[];
};

export async function cargarPorAceptar(restauranteId: string): Promise<DomicilioPorAceptar[]> {
  if (CONFIG.FUENTE !== 'supabase') return [];
  const filas = revisar(
    await supabase().from('pedidos')
      .select('id, codigo, cliente, telefono, direccion, nota, total_centavos, creado_en, pedido_items(nombre, cantidad)')
      .eq('restaurante_id', restauranteId).eq('estado', 'recibido').order('creado_en'),
    'No se pudieron cargar los domicilios'
  );
  return filas.map((p) => ({
    id: p.id, codigo: p.codigo, cliente: p.cliente, telefono: p.telefono ?? '', direccion: p.direccion ?? '', nota: p.nota ?? '',
    total: p.total_centavos, fecha: p.creado_en, lineas: p.pedido_items
  }));
}

async function responder(funcion: 'aceptar_pedido' | 'rechazar_pedido', pedidoId: string) {
  const { error } = await supabase().rpc(funcion, { p_pedido_id: pedidoId });
  if (error) throw new Error(error.message || 'No se pudo responder el pedido');
}
export const aceptarDomicilio = (id: string) => responder('aceptar_pedido', id);
export const rechazarDomicilio = (id: string) => responder('rechazar_pedido', id);
