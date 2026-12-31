-- Abre a TODO el equipo (no solo admins) los datos de ventas de IATSI
-- que NO son confidenciales: totales de facturación, comprobantes,
-- ticket promedio, unidades y rankings de producto/categoría/marca.
-- Nunca exponen costo ni margen (esos quedan solo para admin, en
-- iatsi_v_ventas_margen_diarias / iatsi_rpc_top_* sin tocar).
--
-- Las tablas base (iatsi_ventas, iatsi_ventas_items, etc.) siguen con
-- RLS solo-admin, sin cambios. Para esto, a diferencia de las vistas y
-- funciones "security invoker" de 0056_iatsi_views_rpcs.sql, acá se
-- usa security_invoker = false / security definer a propósito: la
-- vista o función corre con los permisos de quien la creó (bypassea el
-- RLS de las tablas de base), pero su SELECT nunca incluye
-- precio_costo ni margen — la confidencialidad se garantiza no
-- calculando esos valores, no ocultándolos en la pantalla.
--
-- No modifica ni borra ninguna tabla, vista, política ni función
-- existente.

-- 1) Ventas diarias sin margen/costo, para todo el equipo.
create or replace view public.iatsi_v_ventas_diarias_equipo
with (security_invoker = false) as
select
  fecha,
  business_unit_id,
  unidad_negocio,
  equipamiento,
  cant_facturas,
  cant_notas_credito,
  cant_notas_debito,
  venta_bruta,
  notas_credito,
  venta_neta,
  ticket_promedio
from public.iatsi_v_ventas_diarias;

comment on view public.iatsi_v_ventas_diarias_equipo is
  'Copia de iatsi_v_ventas_diarias sin columnas confidenciales, abierta a todo el equipo autenticado (no solo admin).';

grant select on public.iatsi_v_ventas_diarias_equipo to authenticated;

-- 2) Unidades vendidas por día, sin montos de costo/margen (de
--    iatsi_v_ventas_margen_diarias, que sí es solo-admin).
create or replace view public.iatsi_v_ventas_unidades_equipo
with (security_invoker = false) as
select
  fecha,
  business_unit_id,
  unidades_netas
from public.iatsi_v_ventas_margen_diarias;

comment on view public.iatsi_v_ventas_unidades_equipo is
  'Solo unidades_netas de iatsi_v_ventas_margen_diarias (sin venta/costo), abierta a todo el equipo.';

grant select on public.iatsi_v_ventas_unidades_equipo to authenticated;

-- 3) Rankings de producto/categoría/marca sin margen — mismo cálculo
--    que iatsi_rpc_top_productos/categorias/marcas (0056), sin
--    precio_costo ni margen_pct.

create or replace function public.iatsi_rpc_top_productos_equipo(
  p_desde date,
  p_hasta date,
  p_business_unit_id uuid default null
)
returns table (
  codigo_articulo text,
  descripcion text,
  marca_nombre text,
  unidades_netas numeric,
  venta_sin_iva numeric
)
language sql
stable
security definer
set search_path = public
as $$
  with base as (
    select
      vi.codigo_articulo,
      vi.cantidad,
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
      sum(signo * importe_linea / iva_factor) as venta_sin_iva
    from base b
    group by b.codigo_articulo
  )
  select
    a.codigo_articulo,
    art.descripcion,
    m.descripcion as marca_nombre,
    a.unidades_netas,
    a.venta_sin_iva
  from agg a
  left join public.iatsi_articulos art on art.codigo_articulo = a.codigo_articulo
  left join public.iatsi_marcas m on m.codigo_marca = art.marca
  order by a.venta_sin_iva desc
  limit 200;
$$;

grant execute on function public.iatsi_rpc_top_productos_equipo(date, date, uuid) to authenticated;

create or replace function public.iatsi_rpc_top_categorias_equipo(
  p_desde date,
  p_hasta date,
  p_business_unit_id uuid default null
)
returns table (
  categoria_nombre text,
  unidades_netas numeric,
  venta_sin_iva numeric
)
language sql
stable
security definer
set search_path = public
as $$
  with base as (
    select
      art.categoria,
      vi.cantidad,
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
      sum(signo * importe_linea / iva_factor) as venta_sin_iva
    from base b
    group by b.categoria
  )
  select
    coalesce(c.descripcion, 'Sin categoría') as categoria_nombre,
    a.unidades_netas,
    a.venta_sin_iva
  from agg a
  left join public.iatsi_categorias c on c.codigo_categoria = a.categoria
  order by a.venta_sin_iva desc
  limit 200;
$$;

grant execute on function public.iatsi_rpc_top_categorias_equipo(date, date, uuid) to authenticated;

create or replace function public.iatsi_rpc_top_marcas_equipo(
  p_desde date,
  p_hasta date,
  p_business_unit_id uuid default null
)
returns table (
  marca_nombre text,
  unidades_netas numeric,
  venta_sin_iva numeric
)
language sql
stable
security definer
set search_path = public
as $$
  with base as (
    select
      art.marca,
      vi.cantidad,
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
      sum(signo * importe_linea / iva_factor) as venta_sin_iva
    from base b
    group by b.marca
  )
  select
    coalesce(m.descripcion, 'Sin marca') as marca_nombre,
    a.unidades_netas,
    a.venta_sin_iva
  from agg a
  left join public.iatsi_marcas m on m.codigo_marca = a.marca
  order by a.venta_sin_iva desc
  limit 200;
$$;

grant execute on function public.iatsi_rpc_top_marcas_equipo(date, date, uuid) to authenticated;
