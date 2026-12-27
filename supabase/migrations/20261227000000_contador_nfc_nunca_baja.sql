-- El contador del chip nunca baja al confirmar una grabación.
-- El arreglo se hizo editando 20261105000000_grabador_nfc.sql después de aplicarla, así que
-- las bases que ya la tenían se quedaron con la versión vieja. Aquí se vuelve a definir la
-- función con el arreglo. create or replace conserva los permisos que ya tenía.
-- Después de grabar: verifica el toque que el grabador leyó del chip y lo deja en la mesa
-- (si estaba en otra, se mueve), con su contador y la llave al día.
create or replace function public.nfc_confirmar_grabacion(p_mesa_id uuid, p_uid text, p_e text, p_c text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_mesa    public.mesas%rowtype;
  v_llave   bytea;
  v_lectura jsonb;
begin
  select * into v_mesa from public.mesas where id = p_mesa_id;
  if v_mesa.id is null or not public.es_miembro(v_mesa.restaurante_id) then
    raise exception 'Solo un administrador del restaurante puede grabar chips';
  end if;
  select llave into v_llave from public.nfc_llaves where restaurante_id = v_mesa.restaurante_id;
  v_lectura := public.nfc_leer(v_llave, p_e, p_c);
  if v_lectura is null then
    raise exception 'La firma del chip no cuadra con la llave del restaurante';
  end if;
  if v_lectura ->> 'uid' <> public.nfc_uid(p_uid) then
    raise exception 'El chip leído no es el que se grabó';
  end if;
  insert into public.chips_nfc as ch (restaurante_id, mesa_id, uid, ultimo_contador, ultimo_toque, grabado_en)
  values (v_mesa.restaurante_id, v_mesa.id, v_lectura ->> 'uid', (v_lectura ->> 'contador')::integer, now(), now())
  on conflict (restaurante_id, uid) do update
    -- El contador nunca baja: confirmar con un toque viejo no puede revivir enlaces ya usados.
    set mesa_id = excluded.mesa_id, ultimo_contador = greatest(ch.ultimo_contador, excluded.ultimo_contador), ultimo_toque = now(),
        vinculado_en = case when ch.mesa_id = excluded.mesa_id then ch.vinculado_en else now() end,
        grabado_en = now(), llave_vieja = false;
  update public.mesas set nfc_vincular_hasta = null where id = v_mesa.id;
  return jsonb_build_object('ok', true, 'mesa', v_mesa.nombre, 'contador', (v_lectura ->> 'contador')::integer);
end;
$$;
