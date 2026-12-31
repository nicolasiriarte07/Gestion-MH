import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchAllRows } from "@/lib/supabase/fetchAll";
import type {
  IatsiTopCategoriaEquipo,
  IatsiTopMarcaEquipo,
  IatsiTopProductoEquipo,
  IatsiVentaDiaria,
  IatsiVentaUnidadDiaria,
} from "@/lib/types";
import { yearAgoRange } from "./iatsiHelpers";
import { buildChartBars } from "./fetchIatsiVentas";
import type { SalesChartBar } from "./IatsiSalesChart";

// Mismos KPIs que la pestaña IATSI de Ventas, pero sin costo ni margen
// — esta versión alimenta la pantalla principal de Ventas, que ve todo
// el equipo (no solo admin). Lee de las vistas/funciones "_equipo" de
// 0057_iatsi_ventas_equipo.sql, que nunca calculan margen/costo.
export type VentasEquipoKpis = {
  facturacionNeta: number;
  facturacionNetaDeltaPct: number | null;
  cantFacturas: number;
  cantNotasCredito: number;
  ticketPromedio: number;
  unidadesVendidas: number;
};

export type VentasEquipoPorUnidad = {
  businessUnitId: string | null;
  ventaNeta: number;
  cantFacturas: number;
};

export async function fetchIatsiVentasEquipo(
  supabase: SupabaseClient,
  params: { from: string; to: string; bucket: "dia" | "mes" }
) {
  const { from, to, bucket } = params;
  const compareRange = yearAgoRange(from, to);

  const [
    { data: currentDiarias },
    { data: compareDiarias },
    { data: unidadesDiarias },
    { data: topProductosData },
    { data: topCategoriasData },
    { data: topMarcasData },
  ] = await Promise.all([
    fetchAllRows<IatsiVentaDiaria>((f, t) =>
      supabase.from("iatsi_v_ventas_diarias_equipo").select("*").gte("fecha", from).lte("fecha", to).range(f, t)
    ),
    fetchAllRows<IatsiVentaDiaria>((f, t) =>
      supabase
        .from("iatsi_v_ventas_diarias_equipo")
        .select("*")
        .gte("fecha", compareRange.from)
        .lte("fecha", compareRange.to)
        .range(f, t)
    ),
    fetchAllRows<IatsiVentaUnidadDiaria>((f, t) =>
      supabase.from("iatsi_v_ventas_unidades_equipo").select("*").gte("fecha", from).lte("fecha", to).range(f, t)
    ),
    supabase.rpc("iatsi_rpc_top_productos_equipo", { p_desde: from, p_hasta: to, p_business_unit_id: null }),
    supabase.rpc("iatsi_rpc_top_categorias_equipo", { p_desde: from, p_hasta: to, p_business_unit_id: null }),
    supabase.rpc("iatsi_rpc_top_marcas_equipo", { p_desde: from, p_hasta: to, p_business_unit_id: null }),
  ]);

  const currentRows = currentDiarias ?? [];
  const compareRows = compareDiarias ?? [];
  const unidadesRows = unidadesDiarias ?? [];

  const facturacionNeta = currentRows.reduce((s, r) => s + r.venta_neta, 0);
  const facturacionNetaCompare = compareRows.reduce((s, r) => s + r.venta_neta, 0);
  const cantFacturas = currentRows.reduce((s, r) => s + r.cant_facturas, 0);
  const cantNotasCredito = currentRows.reduce((s, r) => s + r.cant_notas_credito, 0);
  const ventaBruta = currentRows.reduce((s, r) => s + r.venta_bruta, 0);
  const ticketPromedio = cantFacturas > 0 ? ventaBruta / cantFacturas : 0;
  const unidadesVendidas = unidadesRows.reduce((s, r) => s + r.unidades_netas, 0);

  const kpis: VentasEquipoKpis = {
    facturacionNeta,
    facturacionNetaDeltaPct: facturacionNetaCompare > 0 ? ((facturacionNeta - facturacionNetaCompare) / facturacionNetaCompare) * 100 : null,
    cantFacturas,
    cantNotasCredito,
    ticketPromedio,
    unidadesVendidas,
  };

  const porUnidadMap = new Map<string | null, VentasEquipoPorUnidad>();
  for (const r of currentRows) {
    const key = r.business_unit_id;
    const prev = porUnidadMap.get(key) ?? { businessUnitId: key, ventaNeta: 0, cantFacturas: 0 };
    prev.ventaNeta += r.venta_neta;
    prev.cantFacturas += r.cant_facturas;
    porUnidadMap.set(key, prev);
  }

  const chartBars: SalesChartBar[] = buildChartBars(currentRows, compareRows, bucket);

  return {
    kpis,
    chartBars,
    porUnidad: [...porUnidadMap.values()],
    topProductos: (topProductosData ?? []) as IatsiTopProductoEquipo[],
    topCategorias: (topCategoriasData ?? []) as IatsiTopCategoriaEquipo[],
    topMarcas: (topMarcasData ?? []) as IatsiTopMarcaEquipo[],
  };
}
