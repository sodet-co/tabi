-- Domicilios en la cuenta: toda venta es una cuenta, venga de una mesa o de un domicilio.
--
-- Antes los pedidos de la carta vivían aparte (pedidos / pedido_items): no llegaban a la
-- cocina, no se cobraban y los reportes solo los veían a ellos. Ahora:
--
-- · El pedido llega como una SOLICITUD (recibido). Lo manda cualquiera desde internet, así
--   que no toca la cocina ni la caja hasta que alguien del equipo lo acepta.
-- · Al aceptarlo nace una ocupación sin mesa, con su cuenta "a" y sus productos. Desde ahí
--   usa lo mismo que una mesa: cocina, cobro, impuestos, cierre del día.
-- · recibido → aceptado → en_camino → entregado. O rechazado (no se aceptó) o cancelado (se
--   aceptó pero se cerró sin cobrar nada).
--
-- Los pedidos anteriores a este cambio nunca se cobraron en Tabi: se conservan, pero no
-- cuentan como ventas.

-- El pedido -------------------------------------------------------------------------------
alter table public.pedidos
  add column telefono       text check (telefono is null or length(telefono) between 7 and 20),
  add column direccion      text check (direccion is null or length(direccion) between 3 and 200),
  add column motivo_rechazo text check (motivo_rechazo is null or length(motivo_rechazo) <= 200),
  add column respondido_en  timestamptz,
  add column respondido_por uuid,
  add foreign key (restaurante_id, respondido_por) references public.equipo (restaurante_id, id) on delete set null (respondido_por);

alter table public.pedidos drop constraint pedidos_estado_check;
-- Los que quedaron sin responder no deben aparecer hoy como pedidos nuevos.
update public.pedidos
   set estado = 'rechazado', motivo_rechazo = 'Anterior a los domicilios con cocina y caja', respondido_en = now()
 where estado in ('recibido', 'preparando');
alter table public.pedidos add constraint pedidos_estado_check
  check (estado in ('recibido', 'aceptado', 'en_camino', 'entregado', 'rechazado', 'cancelado'));
create index pedidos_por_responder_idx on public.pedidos (restaurante_id, creado_en) where estado = 'recibido';

-- El estado ya no se cambia a mano: lo mueven las funciones de abajo.
drop policy "pedidos: los miembros cambian el estado" on public.pedidos;

-- La ocupación: una mesa o un domicilio, nunca las dos ---------------------------------------
alter table public.ocupaciones
  alter column mesa_id drop not null,
  add column pedido_id uuid unique,
  add foreign key (restaurante_id, pedido_id) references public.pedidos (restaurante_id, id),
  add constraint ocupaciones_mesa_o_domicilio check ((mesa_id is null) <> (pedido_id is null));

-- Un domicilio usa el número de su pedido (PD-0012 → 12).
create or replace function public.asignar_consecutivo() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.mesa_id is null then
    select substring(codigo from '[0-9]+$')::integer into new.consecutivo
      from public.pedidos where id = new.pedido_id and restaurante_id = new.restaurante_id;
    if not found then
      raise exception 'El pedido no existe en este restaurante';
    end if;
    return new;
  end if;
  update public.mesas
     set ultimo_consecutivo = ultimo_consecutivo + 1
   where id = new.mesa_id and restaurante_id = new.restaurante_id
  returning ultimo_consecutivo into new.consecutivo;
  if not found then
    raise exception 'La mesa no existe en este restaurante';
  end if;
  return new;
end;
$$;

create or replace function public.proteger_ocupacion() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.consecutivo <> old.consecutivo or new.mesa_id is distinct from old.mesa_id
     or new.pedido_id is distinct from old.pedido_id then
    raise exception 'El consecutivo y el origen de una ocupación no se pueden cambiar';
  end if;
  return new;
end;
$$;

-- Al cerrar o reabrir la cuenta, el pedido la sigue.
create function public.seguir_pedido() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.pedido_id is null or (new.estado = 'cerrada') = (old.estado = 'cerrada') then
    return new;
  end if;
  update public.pedidos set estado = case
      when new.estado = 'cerrada' then
        case when exists (select 1 from public.cuentas c where c.ocupacion_id = new.id and c.estado = 'pagada')
             then 'entregado' else 'cancelado' end
      when exists (select 1 from public.cuenta_items i join public.cuentas c on c.id = i.cuenta_id
                    where c.ocupacion_id = new.id and i.estado in ('pendiente', 'preparando', 'listo'))
        then 'aceptado'
      else 'en_camino' end
   where id = new.pedido_id;
  return new;
end;
$$;
create trigger ocupaciones_seguir_pedido after update of estado on public.ocupaciones
  for each row execute function public.seguir_pedido();

-- Pedir desde la carta -----------------------------------------------------------------------
-- Igual que antes (precios, nombres y disponibilidad salen de la base), ahora con el teléfono
-- y la dirección: sin ellos no hay a dónde llevarlo.
drop function public.crear_pedido(text, text, text, jsonb);
create function public.crear_pedido(
  p_restaurante_slug text,
  p_cliente text,
  p_telefono text,
  p_direccion text,
  p_nota text,
  p_items jsonb
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_restaurante public.restaurantes%rowtype;
  v_pedido_id   uuid;
  v_codigo      text;
  v_total       integer := 0;
  v_item        jsonb;
  v_producto    public.productos%rowtype;
  v_cantidad    integer;
  v_telefono    text := regexp_replace(coalesce(p_telefono, ''), '[^0-9+]', '', 'g');
begin
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 50 then
    raise exception 'El pedido debe tener entre 1 y 50 platos';
  end if;
  if length(trim(coalesce(p_cliente, ''))) not between 1 and 80 then
    raise exception 'Escribe tu nombre';
  end if;
  if length(v_telefono) not between 7 and 20 then
    raise exception 'Escribe un teléfono válido';
  end if;
  if length(trim(coalesce(p_direccion, ''))) not between 3 and 200 then
    raise exception 'Escribe la dirección de entrega';
  end if;
  if length(p_nota) > 500 then
    raise exception 'La nota es muy larga';
  end if;

  update public.restaurantes
     set ultimo_pedido = ultimo_pedido + 1
   where slug = p_restaurante_slug
  returning * into v_restaurante;
  if not found then
    raise exception 'Restaurante no encontrado';
  end if;

  v_codigo := 'PD-' || lpad(v_restaurante.ultimo_pedido::text, greatest(4, length(v_restaurante.ultimo_pedido::text)), '0');

  insert into public.pedidos (restaurante_id, codigo, cliente, telefono, direccion, nota, total_centavos)
  values (v_restaurante.id, v_codigo, trim(p_cliente), v_telefono, trim(p_direccion), nullif(trim(p_nota), ''), 0)
  returning id into v_pedido_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_cantidad := (v_item ->> 'cantidad')::integer;
    if v_cantidad is null or v_cantidad < 1 or v_cantidad > 50 then
      raise exception 'Cantidad no válida';
    end if;

    select * into v_producto
      from public.productos
     where id = (v_item ->> 'productoId')::uuid
       and restaurante_id = v_restaurante.id
       and disponible;
    if not found then
      raise exception 'Uno de los platos ya no está disponible';
    end if;

    insert into public.pedido_items (pedido_id, producto_id, seccion_id, nombre, precio_centavos, cantidad)
    values (v_pedido_id, v_producto.id, v_producto.seccion_id, v_producto.nombre, v_producto.precio_centavos, v_cantidad);

    v_total := v_total + v_producto.precio_centavos * v_cantidad;
  end loop;

  update public.pedidos set total_centavos = v_total where id = v_pedido_id;

  return jsonb_build_object('codigo', v_codigo, 'total_centavos', v_total);
end;
$$;

-- Responder y despachar ------------------------------------------------------------------------
-- No tocan plata, así que no piden PIN: queda a nombre de quien está en turno en el aparato o
-- del administrador que entró al panel.
create function public.quien_atiende(p_restaurante_id uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_turno public.turnos;
  v_rol   text;
  a       record;
begin
  v_turno := public.turno_actual();
  if v_turno.id is not null then
    select rol into v_rol from public.equipo where id = v_turno.equipo_id;
    if v_turno.restaurante_id <> p_restaurante_id then
      raise exception 'Eso es de otro restaurante';
    end if;
    if v_rol not in ('mesero', 'admin') then
      raise exception 'Tu rol no permite hacer esto';
    end if;
    update public.dispositivos set ultimo_uso = now() where id = v_turno.dispositivo_id;
    return v_turno.equipo_id;
  end if;
  a := public.actor(p_restaurante_id, null, array['admin']);
  if a.p_error is not null then
    raise exception '%', a.p_error;
  end if;
  return a.p_equipo_id;
end;
$$;

-- El pedido, bloqueado y con permiso revisado. Dos personas pueden tocarlo a la vez.
create function public.pedido_para_atender(p_pedido_id uuid, p_estado text, out p_pedido public.pedidos, out p_equipo_id uuid)
language plpgsql security definer set search_path = '' as $$
begin
  select * into p_pedido from public.pedidos where id = p_pedido_id for update;
  if not found then
    raise exception 'Ese pedido no existe';
  end if;
  p_equipo_id := public.quien_atiende(p_pedido.restaurante_id);
  if p_pedido.estado <> p_estado then
    raise exception 'El pedido % ya está %', p_pedido.codigo, replace(p_pedido.estado, '_', ' ');
  end if;
end;
$$;

-- Aceptar: nace la cuenta con los precios que vio el cliente y la cocina recibe la comanda.
create function public.aceptar_pedido(p_pedido_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  a           record;
  v_pedido    public.pedidos;
  v_ocupacion uuid;
  v_cuenta    uuid;
begin
  a := public.pedido_para_atender(p_pedido_id, 'recibido');
  v_pedido := a.p_pedido;

  insert into public.ocupaciones (restaurante_id, pedido_id, abierta_por)
  values (v_pedido.restaurante_id, v_pedido.id, a.p_equipo_id) returning id into v_ocupacion;
  insert into public.cuentas (restaurante_id, ocupacion_id)
  values (v_pedido.restaurante_id, v_ocupacion) returning id into v_cuenta;
  insert into public.cuenta_items (restaurante_id, cuenta_id, producto_id, seccion_id, nombre,
                                    precio_centavos, cantidad, subtotal_centavos, agregado_por)
  select v_pedido.restaurante_id, v_cuenta, producto_id, seccion_id, nombre,
         precio_centavos, cantidad, precio_centavos * cantidad, a.p_equipo_id
    from public.pedido_items where pedido_id = v_pedido.id;

  update public.pedidos set estado = 'aceptado', respondido_en = now(), respondido_por = a.p_equipo_id
   where id = v_pedido.id;
  return jsonb_build_object('ok', true, 'ocupacion_id', v_ocupacion);
end;
$$;

create function public.rechazar_pedido(p_pedido_id uuid, p_motivo text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  a record;
begin
  a := public.pedido_para_atender(p_pedido_id, 'recibido');
  if length(p_motivo) > 200 then
    raise exception 'El motivo es muy largo';
  end if;
  update public.pedidos
     set estado = 'rechazado', motivo_rechazo = nullif(trim(p_motivo), ''), respondido_en = now(), respondido_por = a.p_equipo_id
   where id = p_pedido_id;
  return jsonb_build_object('ok', true);
end;
$$;

-- Salió a entregar: todo lo del pedido va en camino. Sirve también si el local no usa la
-- pantalla de cocina (nadie marcó los platos como listos).
create function public.despachar_pedido(p_pedido_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  perform public.pedido_para_atender(p_pedido_id, 'aceptado');
  update public.cuenta_items i set estado = 'entregado'
    from public.cuentas c join public.ocupaciones o on o.id = c.ocupacion_id
   where i.cuenta_id = c.id and o.pedido_id = p_pedido_id and i.estado in ('pendiente', 'preparando', 'listo');
  update public.pedidos set estado = 'en_camino' where id = p_pedido_id;
  return jsonb_build_object('ok', true);
end;
$$;

-- Reabrir: ahora también un domicilio -------------------------------------------------------------
create or replace function public.reabrir_mesa(p_ocupacion_id uuid, p_pin text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  a           record;
  v_ocupacion public.ocupaciones%rowtype;
  v_lugar     text;
begin
  a := public.accion_equipo(p_pin, array['mesero', 'admin']);
  if a.p_error is not null then
    return jsonb_build_object('ok', false, 'error', a.p_error);
  end if;

  select * into v_ocupacion from public.ocupaciones
   where id = p_ocupacion_id and restaurante_id = a.p_restaurante_id for update;
  if not found then
    raise exception 'Esa cuenta no existe en este restaurante';
  end if;
  -- "mesa 4" o "PD-0012", para los mensajes.
  select coalesce((select 'mesa ' || nombre from public.mesas where id = v_ocupacion.mesa_id),
                  (select codigo from public.pedidos where id = v_ocupacion.pedido_id)) into v_lugar;
  if v_ocupacion.estado <> 'cerrada' then
    raise exception 'La cuenta de % no está cerrada', v_lugar;
  end if;
  if v_ocupacion.cerrada_en < now() - interval '12 hours' then
    raise exception 'Solo se puede reabrir una cuenta cerrada en las últimas 12 horas';
  end if;
  if exists (select 1 from public.jornadas j where j.id = v_ocupacion.jornada_id and j.cerrada_en is not null) then
    raise exception 'El día de esa cuenta ya se cerró: no se puede reabrir';
  end if;

  begin
    update public.ocupaciones
       set estado = 'abierta', cerrada_en = null, cerrada_por = null,
           cerrada_sin_cobro = false, motivo_sin_cobro = null,
           reabierta_en = now(), reabierta_por = a.p_equipo_id, veces_reabierta = veces_reabierta + 1
     where id = p_ocupacion_id;
  exception when unique_violation then
    raise exception 'La % ya está ocupada otra vez. Ciérrala antes de reabrir esta cuenta', v_lugar;
  end;

  return jsonb_build_object('ok', true, 'mesa_id', v_ocupacion.mesa_id, 'ocupacion_id', v_ocupacion.id);
end;
$$;

-- El día tampoco se cierra con domicilios sin terminar ----------------------------------------------
create or replace function public.cerrar_jornada(p_jornada_id uuid, p_efectivo_contado integer, p_notas text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_jornada public.jornadas;
  a         record;
  v_n       integer;
begin
  if (public.turno_actual()).id is not null then
    raise exception 'El día se cierra desde el panel del administrador';
  end if;
  select * into v_jornada from public.jornadas where id = p_jornada_id for update;
  if not found or v_jornada.cerrada_en is not null then
    raise exception 'Ese día no existe o ya se cerró';
  end if;
  a := public.actor(v_jornada.restaurante_id, null, array['admin']);
  if a.p_error is not null then
    raise exception '%', a.p_error;
  end if;
  select count(*) into v_n from public.ocupaciones where jornada_id = p_jornada_id and estado <> 'cerrada';
  if v_n > 0 then
    raise exception '%: cóbralas o ciérralas sin cobrar',
      case when v_n = 1 then 'Todavía hay 1 cuenta abierta' else 'Todavía hay ' || v_n || ' cuentas abiertas' end;
  end if;
  if p_efectivo_contado is not null and p_efectivo_contado < 0 then
    raise exception 'El efectivo contado no es válido';
  end if;
  update public.jornadas
     set cerrada_en = now(), cerrada_por = a.p_equipo_id,
         efectivo_contado_centavos = p_efectivo_contado, notas = nullif(trim(p_notas), '')
   where id = p_jornada_id;
  return jsonb_build_object('ok', true);
end;
$$;

-- La sala: ahora con los domicilios ---------------------------------------------------------------
create or replace function public.sala_actual(p_restaurante_id uuid default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v_turno public.turnos;
  r       uuid;
  v_rest  public.restaurantes;
begin
  v_turno := public.turno_actual();
  if v_turno.id is not null then
    r := v_turno.restaurante_id;
  elsif p_restaurante_id is not null and public.es_miembro(p_restaurante_id) then
    r := p_restaurante_id;
  else
    raise exception 'No hay nadie en turno en este aparato';
  end if;
  select * into v_rest from public.restaurantes where id = r;

  return jsonb_build_object(
    'config', jsonb_build_object('propina_sugerida', v_rest.propina_sugerida, 'zona_horaria', v_rest.zona_horaria,
                                 'impuesto_nombre', v_rest.impuesto_nombre, 'impuesto_porcentaje', v_rest.impuesto_porcentaje),
    'jornada', (
      select jsonb_build_object('id', j.id, 'abierta_en', j.abierta_en,
               'de_otro_dia', (j.abierta_en at time zone v_rest.zona_horaria)::date < (now() at time zone v_rest.zona_horaria)::date)
        from public.jornadas j where j.restaurante_id = r and j.cerrada_en is null),
    'metodos_pago', coalesce((
      select jsonb_agg(jsonb_build_object('id', m.id, 'nombre', m.nombre, 'efectivo', m.efectivo) order by m.orden, m.nombre)
        from public.metodos_pago m where m.restaurante_id = r and m.activo), '[]'::jsonb),
    'ambientes', coalesce((
      select jsonb_agg(jsonb_build_object('id', a.id, 'nombre', a.nombre, 'orden', a.orden) order by a.orden, a.nombre)
        from public.ambientes a where a.restaurante_id = r), '[]'::jsonb),
    'mesas', coalesce((
      select jsonb_agg(jsonb_build_object('id', m.id, 'ambiente_id', m.ambiente_id, 'nombre', m.nombre, 'orden', m.orden)
                       order by m.orden, m.nombre)
        from public.mesas m where m.restaurante_id = r and m.activa), '[]'::jsonb),
    'ocupaciones', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', o.id, 'mesa_id', o.mesa_id, 'pedido_id', o.pedido_id, 'consecutivo', o.consecutivo, 'estado', o.estado,
               'codigo_acceso', o.codigo_acceso, 'abierta_en', o.abierta_en, 'abierta_por', o.abierta_por,
               'cerrada_en', o.cerrada_en, 'cerrada_por', o.cerrada_por, 'veces_reabierta', o.veces_reabierta,
               'jornada_id', o.jornada_id))
        from public.ocupaciones o where o.restaurante_id = r and o.estado <> 'cerrada'), '[]'::jsonb),
    -- Domicilios por responder (con lo que piden) y los que ya tienen cuenta abierta.
    'pedidos', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', p.id, 'codigo', p.codigo, 'cliente', p.cliente, 'telefono', p.telefono, 'direccion', p.direccion,
               'nota', p.nota, 'estado', p.estado, 'total', p.total_centavos, 'creado_en', p.creado_en,
               'lineas', case when p.estado = 'recibido' then (
                 select jsonb_agg(jsonb_build_object('nombre', x.nombre, 'cantidad', x.cantidad) order by x.nombre)
                   from public.pedido_items x where x.pedido_id = p.id) end)
             order by p.creado_en)
        from public.pedidos p
       where p.restaurante_id = r
         and (p.estado = 'recibido'
              or exists (select 1 from public.ocupaciones o where o.pedido_id = p.id and o.estado <> 'cerrada'))), '[]'::jsonb),
    'cuentas', coalesce((
      select jsonb_agg(jsonb_build_object('id', c.id, 'ocupacion_id', c.ocupacion_id, 'particion', c.particion, 'estado', c.estado)
                       order by c.particion)
        from public.cuentas c join public.ocupaciones o on o.id = c.ocupacion_id
       where c.restaurante_id = r and o.estado <> 'cerrada'), '[]'::jsonb),
    'items', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', i.id, 'cuenta_id', i.cuenta_id, 'seccion_id', i.seccion_id, 'nombre', i.nombre,
               'precio_centavos', i.precio_centavos, 'cantidad', i.cantidad, 'subtotal_centavos', i.subtotal_centavos,
               'division_id', i.division_id, 'nota', i.nota, 'estado', i.estado, 'agregado_por', i.agregado_por,
               'creado_en', i.creado_en, 'actualizado_en', i.actualizado_en, 'anulado_en', i.anulado_en,
               'a_cocina', coalesce(s.a_cocina, true),
               'impuesto_nombre', coalesce(p.impuesto_nombre, v_rest.impuesto_nombre),
               'impuesto_porcentaje', coalesce(p.impuesto_porcentaje, v_rest.impuesto_porcentaje))
             order by i.creado_en, i.id)
        from public.cuenta_items i
        join public.cuentas c on c.id = i.cuenta_id
        join public.ocupaciones o on o.id = c.ocupacion_id
        left join public.secciones s on s.id = i.seccion_id
        left join public.productos p on p.id = i.producto_id
       where i.restaurante_id = r and o.estado <> 'cerrada'), '[]'::jsonb),
    'cobros', coalesce((
      select jsonb_agg(jsonb_build_object(
               'id', b.id, 'cuenta_id', b.cuenta_id, 'subtotal', b.subtotal_centavos, 'propina', b.propina_centavos,
               'total', b.total_centavos, 'creado_en', b.creado_en,
               'pagos', (select jsonb_agg(jsonb_build_object('metodo', p.metodo_nombre, 'monto', p.monto_centavos,
                                                             'recibido', p.recibido_centavos))
                           from public.cobro_pagos p where p.cobro_id = b.id)))
        from public.cobros b
        join public.cuentas c on c.id = b.cuenta_id
        join public.ocupaciones o on o.id = c.ocupacion_id
       where b.restaurante_id = r and b.anulado_en is null and o.estado <> 'cerrada'), '[]'::jsonb),
    'equipo', coalesce((
      select jsonb_agg(jsonb_build_object('id', e.id, 'nombre', e.nombre, 'rol', e.rol, 'tiene_pin', e.tiene_pin) order by e.nombre)
        from public.equipo e where e.restaurante_id = r and e.activo), '[]'::jsonb),
    'llamados', coalesce((
      select jsonb_agg(jsonb_build_object('id', l.id, 'ocupacion_id', l.ocupacion_id, 'motivo', l.motivo, 'creado_en', l.creado_en)
                       order by l.creado_en)
        from public.llamados l where l.restaurante_id = r and l.atendido_en is null), '[]'::jsonb)
  );
end;
$$;

-- Ventas: todo lo cobrado, de mesas y domicilios ---------------------------------------------------
-- Para el inicio y los reportes del panel. Va en una función (y no en consultas sueltas) para
-- que ningún total quede corto por el límite de filas de la API. La propina va aparte: no es
-- venta. Un plato dividido cuenta la fracción que pagó cada cuenta.
create function public.ventas(p_restaurante_id uuid, p_desde timestamptz, p_hasta timestamptz) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.es_miembro(p_restaurante_id) then
    raise exception 'No tienes permiso para ver las ventas';
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
             'id', b.id,
             'fecha', b.creado_en,
             'origen', case when o.pedido_id is null then 'mesa' else 'domicilio' end,
             'mesa', m.nombre,
             'consecutivo', o.consecutivo,
             'particion', c.particion,
             'codigo', p.codigo,
             'cliente', p.cliente,
             'total', b.subtotal_centavos,
             'propina', b.propina_centavos,
             'metodos', (select jsonb_agg(distinct g.metodo_nombre) from public.cobro_pagos g where g.cobro_id = b.id),
             'lineas', (
               select jsonb_agg(jsonb_build_object(
                        'nombre', i.nombre, 'seccion_id', i.seccion_id, 'cantidad', i.cantidad, 'subtotal', i.subtotal_centavos,
                        'partes', case when i.division_id is null then 1
                                       else (select count(*) from public.cuenta_items d
                                              where d.division_id = i.division_id and d.estado <> 'anulado') end)
                      order by i.creado_en, i.id)
                 from public.cuenta_items i where i.cuenta_id = c.id and i.estado <> 'anulado'))
           order by b.creado_en desc)
      from public.cobros b
      join public.cuentas c on c.id = b.cuenta_id
      join public.ocupaciones o on o.id = c.ocupacion_id
      left join public.mesas m on m.id = o.mesa_id
      left join public.pedidos p on p.id = o.pedido_id
     where b.restaurante_id = p_restaurante_id and b.anulado_en is null
       and b.creado_en >= p_desde and b.creado_en < p_hasta), '[]'::jsonb);
end;
$$;
create index cobros_restaurante_fecha_idx on public.cobros (restaurante_id, creado_en desc) where anulado_en is null;

-- Permisos ---------------------------------------------------------------------------------------
revoke all on function public.crear_pedido(text, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.crear_pedido(text, text, text, text, text, jsonb) to anon, authenticated;
revoke all on function public.seguir_pedido() from public, anon, authenticated;
revoke all on function public.quien_atiende(uuid) from public, anon, authenticated;
revoke all on function public.pedido_para_atender(uuid, text) from public, anon, authenticated;
revoke all on function public.aceptar_pedido(uuid) from public, anon, authenticated;
revoke all on function public.rechazar_pedido(uuid, text) from public, anon, authenticated;
revoke all on function public.despachar_pedido(uuid) from public, anon, authenticated;
revoke all on function public.ventas(uuid, timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.aceptar_pedido(uuid) to authenticated;
grant execute on function public.rechazar_pedido(uuid, text) to authenticated;
grant execute on function public.despachar_pedido(uuid) to authenticated;
grant execute on function public.ventas(uuid, timestamptz, timestamptz) to authenticated;
