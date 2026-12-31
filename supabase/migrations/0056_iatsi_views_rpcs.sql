-- Módulo "IATSI" (datos del sistema de gestión del negocio, cargados
-- todas las noches desde afuera): esta migración SOLO agrega vistas y
-- funciones de lectura nuevas (prefijo iatsi_v_ / iatsi_rpc_), para
-- evitar traer tablas completas al navegador (PostgREST corta en 1000
-- filas). No modifica ni borra ninguna tabla, vista, política ni
-- función existente.
--
-- Todas las vistas usan security_invoker = true y todas las funciones
-- son security invoker + stable, para respetar el RLS ya aplicado
-- sobre las tablas iatsi_* (solo admin via auth.uid()/app_metadata).

-- 1) Ventas día a día, en pesos SIN IVA, con el costo sin IVA — para el
--    KPI de margen y el gráfico de evolución de la pestaña Ventas.
--    Solo renglones FV/NC (CI y AJ quedan afuera: no son ventas).
create or replace view public.iatsi_v_ventas_margen_diarias
with (security_invoker = true) as
with base as (
  select
    vi.fecha_documento as fecha,
    v.business_unit_id,
    v.equipamiento,
    vi.cantidad,
    vi.precio_costo,
    vi.importe_linea,
    case when vi.tipo_documento = 'FV' then 1 else -1 end as signo,
    case when coalesce(vi.letra, '') = 'A' then 1
         else 1 + coalesce(vi.tasa_iva, 0) / 100.0
    end as iva_factor
  from public.iatsi_ventas_items vi
  join public.iatsi_ventas v
    on v.tipo_documento = vi.tipo_documento
   and v.numero = vi.numero
   and coalesce(v.letra, '') = coalesce(vi.letra, '')
  where vi.tipo_documento in ('FV', 'NC')
)
select
  fecha,
  business_unit_id,
  equipamiento,
  sum(signo * (-cantidad)) as unidades_netas,
  sum(signo * importe_linea / iva_factor) as venta_sin_iva,
  sum(
    case when precio_costo is not null and precio_costo <> 0
      then signo * precio_costo * abs(cantidad) / iva_factor
      else 0
    end
  ) as costo_sin_iva,
  sum(
    case when precio_costo is not null and precio_costo <> 0
      then signo * importe_linea / iva_factor
      else 0
    end
  ) as venta_sin_iva_con_costo
from base
group by fecha, business_unit_id, equipamiento;

comment on view public.iatsi_v_ventas_margen_diarias is
  'Ventas (FV/NC) por día y unidad, llevadas a sin IVA, con el costo sin IVA de los renglones que tienen precio_costo cargado. venta_sin_iva_con_costo es la porción de venta_sin_iva que sí tiene costo (para el margen y el aviso de cobertura).';

-- 2) Antigüedad de deuda agregada por tramo y unidad (para el gráfico
--    de aging de Cobranza). Una fila de iatsi_ctacte con saldo > 0.01
--    es una cuota/documento abierto; se agrupa por vencimiento.
create or replace view public.iatsi_v_ctacte_aging
with (security_invoker = true) as
select
  business_unit_id,
  case
    when fecha_vencimiento is null or fecha_vencimiento >= current_date then 'por_vencer'
    when current_date - fecha_vencimiento <= 30 then 'd1_30'
    when current_date - fecha_vencimiento <= 60 then 'd31_60'
    when current_date - fecha_vencimiento <= 90 then 'd61_90'
    else 'd90_mas'
  end as tramo,
  count(*) as cantidad,
  sum(saldo) as saldo
from public.iatsi_ctacte
where saldo > 0.01
group by business_unit_id, tramo;

comment on view public.iatsi_v_ctacte_aging is
  'Saldo abierto de iatsi_ctacte (saldo > 0.01) agrupado por tramo de atraso (por_vencer, d1_30, d31_60, d61_90, d90_mas) y unidad de negocio.';

-- 3) Caja día a día (ingresos/egresos), sin distinguir unidad (la caja
--    de IATSI no tiene business_unit_id).
create or replace view public.iatsi_v_caja_diaria
with (security_invoker = true) as
select
  c.fecha_emision as fecha,
  c.tipo_documento,
  sum(coalesce(m.debe, 0)) as debe,
  sum(coalesce(m.haber, 0)) as haber
from public.iatsi_caja_mov m
join public.iatsi_caja c on c.contador_id = m.contador_id
group by c.fecha_emision, c.tipo_documento;

comment on view public.iatsi_v_caja_diaria is
  'Movimientos de caja (iatsi_caja_mov + iatsi_caja) sumados por día y tipo de documento. Ingresos = debe de FV/RC/IN; egresos = haber de NC/GT/RT/OP.';

-- 4) Rankings de ventas (producto / categoría / marca) para un rango de
--    fechas y una unidad opcional, agregados en el servidor (nunca se
--    trae iatsi_ventas_items completo al navegador).

create or replace function public.iatsi_rpc_top_productos(
  p_desde date,
  p_hasta date,
  p_business_unit_id uuid default null
)
returns table (
  codigo_articulo text,
  descripcion text,
  marca_nombre text,
  unidades_netas numeric,
  venta_sin_iva numeric,
  margen_pct numeric
)
language sql
stable
security invoker
as $$
  with base as (
    select
      vi.codigo_articulo,
      vi.cantidad,
      vi.precio_costo,
      vi.importe_linea,
      case when vi.tipo_documento = 'FV' then 1 else -1 end as signo,
      case when coalesce(vi.letra, '') = 'A' then 1
           else 1 + coalesce(vi.tasa_iva, 0) / 100.0
      end as iva_factor
    from public.iatsi_ventas_items vi
    join public.iatsi_ventas v
      on v.tipo_documento = vi.tipo_documento
     and v.numero = vi.numero
     and coalesce(v.letra, '') = coalesce(vi.letra, '')
    where vi.tipo_documento in ('FV', 'NC')
      and v.fecha_documento between p_desde and p_hasta
      and (p_business_unit_id is null or v.business_unit_id = p_business_unit_id)
  ),
  agg as (
    select
      b.codigo_articulo,
      sum(signo * (-cantidad)) as unidades_netas,
      sum(signo * importe_linea / iva_factor) as venta_sin_iva,
      sum(case when precio_costo is not null and precio_costo <> 0
            then signo * precio_costo * abs(cantidad) / iva_factor else 0 end) as costo_sin_iva,
      sum(case when precio_costo is not null and precio_costo <> 0
            then signo * importe_linea / iva_factor else 0 end) as venta_con_costo
    from base b
    group by b.codigo_articulo
  )
  select
    a.codigo_articulo,
    art.descripcion,
    m.descripcion as marca_nombre,
    a.unidades_netas,
    a.venta_sin_iva,
    case when a.venta_con_costo <> 0 then (a.venta_con_costo - a.costo_sin_iva) / a.venta_con_costo * 100 else null end as margen_pct
  from agg a
  left join public.iatsi_articulos art on art.codigo_articulo = a.codigo_articulo
  left join public.iatsi_marcas m on m.codigo_marca = art.marca
  order by a.venta_sin_iva desc
  limit 200;
$$;

grant execute on function public.iatsi_rpc_top_productos(date, date, uuid) to authenticated;

create or replace function public.iatsi_rpc_top_categorias(
  p_desde date,
  p_hasta date,
  p_business_unit_id uuid default null
)
returns table (
  categoria_nombre text,
  unidades_netas numeric,
  venta_sin_iva numeric,
  margen_pct numeric
)
language sql
stable
security invoker
as $$
  with base as (
    select
      art.categoria,
      vi.cantidad,
      vi.precio_costo,
      vi.importe_linea,
      case when vi.tipo_documento = 'FV' then 1 else -1 end as signo,
      case when coalesce(vi.letra, '') = 'A' then 1
           else 1 + coalesce(vi.tasa_iva, 0) / 100.0
      end as iva_factor
    from public.iatsi_ventas_items vi
    join public.iatsi_ventas v
      on v.tipo_documento = vi.tipo_documento
     and v.numero = vi.numero
     and coalesce(v.letra, '') = coalesce(vi.letra, '')
    left join public.iatsi_articulos art on art.codigo_articulo = vi.codigo_articulo
    where vi.tipo_documento in ('FV', 'NC')
      and v.fecha_documento between p_desde and p_hasta
      and (p_business_unit_id is null or v.business_unit_id = p_business_unit_id)
  ),
  agg as (
    select
      b.categoria,
      sum(signo * (-cantidad)) as unidades_netas,
      sum(signo * importe_linea / iva_factor) as venta_sin_iva,
      sum(case when precio_costo is not null and precio_costo <> 0
            then signo * precio_costo * abs(cantidad) / iva_factor else 0 end) as costo_sin_iva,
      sum(case when precio_costo is not null and precio_costo <> 0
            then signo * importe_linea / iva_factor else 0 end) as venta_con_costo
    from base b
    group by b.categoria
  )
  select
    coalesce(c.descripcion, 'Sin categoría') as categoria_nombre,
    a.unidades_netas,
    a.venta_sin_iva,
    case when a.venta_con_costo <> 0 then (a.venta_con_costo - a.costo_sin_iva) / a.venta_con_costo * 100 else null end as margen_pct
  from agg a
  left join public.iatsi_categorias c on c.codigo_categoria = a.categoria
  order by a.venta_sin_iva desc
  limit 200;
$$;

grant execute on function public.iatsi_rpc_top_categorias(date, date, uuid) to authenticated;

create or replace function public.iatsi_rpc_top_marcas(
  p_desde date,
  p_hasta date,
  p_business_unit_id uuid default null
)
returns table (
  marca_nombre text,
  unidades_netas numeric,
  venta_sin_iva numeric,
  margen_pct numeric
)
language sql
stable
security invoker
as $$
  with base as (
    select
      art.marca,
      vi.cantidad,
      vi.precio_costo,
      vi.importe_linea,
      case when vi.tipo_documento = 'FV' then 1 else -1 end as signo,
      case when coalesce(vi.letra, '') = 'A' then 1
           else 1 + coalesce(vi.tasa_iva, 0) / 100.0
      end as iva_factor
    from public.iatsi_ventas_items vi
    join public.iatsi_ventas v
      on v.tipo_documento = vi.tipo_documento
     and v.numero = vi.numero
     and coalesce(v.letra, '') = coalesce(vi.letra, '')
    left join public.iatsi_articulos art on art.codigo_articulo = vi.codigo_articulo
    where vi.tipo_documento in ('FV', 'NC')
      and v.fecha_documento between p_desde and p_hasta
      and (p_business_unit_id is null or v.business_unit_id = p_business_unit_id)
  ),
  agg as (
    select
      b.marca,
      sum(signo * (-cantidad)) as unidades_netas,
      sum(signo * importe_linea / iva_factor) as venta_sin_iva,
      sum(case when precio_costo is not null and precio_costo <> 0
            then signo * precio_costo * abs(cantidad) / iva_factor else 0 end) as costo_sin_iva,
      sum(case when precio_costo is not null and precio_costo <> 0
            then signo * importe_linea / iva_factor else 0 end) as venta_con_costo
    from base b
    group by b.marca
  )
  select
    coalesce(m.descripcion, 'Sin marca') as marca_nombre,
    a.unidades_netas,
    a.venta_sin_iva,
    case when a.venta_con_costo <> 0 then (a.venta_con_costo - a.costo_sin_iva) / a.venta_con_costo * 100 else null end as margen_pct
  from agg a
  left join public.iatsi_marcas m on m.codigo_marca = a.marca
  order by a.venta_sin_iva desc
  limit 200;
$$;

grant execute on function public.iatsi_rpc_top_marcas(date, date, uuid) to authenticated;
