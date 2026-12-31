import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchAllRows } from "@/lib/supabase/fetchAll";
import type { IatsiTopCategoria, IatsiTopMarca, IatsiTopProducto, IatsiVentaDiaria, IatsiVentaMargenDiaria } from "@/lib/types";
import { yearAgoRange } from "./iatsiHelpers";
import type { SalesChartBar } from "./IatsiSalesChart";
import type { VentasKpis } from "./IatsiVentasTab";

function monthKey(dateISO: string): string {
  return dateISO.slice(0, 7);
}

const MONTH_LABELS = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

function monthLabel(key: string): string {
  const [y, m] = key.split("-");
  return `${MONTH_LABELS[Number(m) - 1]} ${y}`;
}

function dayLabel(dateISO: string): string {
  const [, m, d] = dateISO.split("-");
  return `${d}/${m}`;
}

function sumVentaNetaByBucket(rows: IatsiVentaDiaria[], bucket: "dia" | "mes"): Map<string, number> {
  const map = new Map<string, number>();
  for (const r of rows) {
    const key = bucket === "dia" ? r.fecha : monthKey(r.fecha);
    map.set(key, (map.get(key) ?? 0) + r.venta_neta);
  }
  return map;
}

export function buildChartBars(
  currentRows: IatsiVentaDiaria[],
  compareRows: IatsiVentaDiaria[],
  bucket: "dia" | "mes"
): SalesChartBar[] {
  const currentMap = sumVentaNetaByBucket(currentRows, bucket);
  const compareMap = sumVentaNetaByBucket(compareRows, bucket);

  const keys = [...currentMap.keys()].sort();
  const compareValues = [...compareMap.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([, v]) => v);
  const hasCompare = compareValues.length > 0;

  return keys.map((key, i) => ({
    label: bucket === "dia" ? dayLabel(key) : monthLabel(key),
    value: currentMap.get(key) ?? 0,
    comparisonValue: hasCompare ? (compareValues[i] ?? undefined) : undefined,
  }));
}

export async function fetchIatsiVentas(
  supabase: SupabaseClient,
  params: { from: string; to: string; businessUnitFilter: string; bucket: "dia" | "mes" }
) {
  const { from, to, businessUnitFilter, bucket } = params;
  const compareRange = yearAgoRange(from, to);

  const [
    { data: runs },
    { data: currentDiarias },
    { data: compareDiarias },
    { data: margenDiarias },
    { data: topProductosData },
    { data: topCategoriasData },
    { data: topMarcasData },
  ] = await Promise.all([
    supabase.from("iatsi_sync_runs").select("finished_at, status").eq("status", "completed").order("finished_at", { ascending: false }).limit(1),
    fetchAllRows<IatsiVentaDiaria>((f, t) => {
      let q = supabase.from("iatsi_v_ventas_diarias").select("*").gte("fecha", from).lte("fecha", to).range(f, t);
      if (businessUnitFilter) q = q.eq("business_unit_id", businessUnitFilter);
      return q;
    }),
    fetchAllRows<IatsiVentaDiaria>((f, t) => {
      let q = supabase
        .from("iatsi_v_ventas_diarias")
        .select("*")
        .gte("fecha", compareRange.from)
        .lte("fecha", compareRange.to)
        .range(f, t);
      if (businessUnitFilter) q = q.eq("business_unit_id", businessUnitFilter);
      return q;
    }),
    fetchAllRows<IatsiVentaMargenDiaria>((f, t) => {
      let q = supabase.from("iatsi_v_ventas_margen_diarias").select("*").gte("fecha", from).lte("fecha", to).range(f, t);
      if (businessUnitFilter) q = q.eq("business_unit_id", businessUnitFilter);
      return q;
    }),
    supabase.rpc("iatsi_rpc_top_productos", { p_desde: from, p_hasta: to, p_business_unit_id: businessUnitFilter || null }),
    supabase.rpc("iatsi_rpc_top_categorias", { p_desde: from, p_hasta: to, p_business_unit_id: businessUnitFilter || null }),
    supabase.rpc("iatsi_rpc_top_marcas", { p_desde: from, p_hasta: to, p_business_unit_id: businessUnitFilter || null }),
  ]);

  const currentRows = currentDiarias ?? [];
  const compareRows = compareDiarias ?? [];
  const margenRows = margenDiarias ?? [];

  const facturacionNeta = currentRows.reduce((s, r) => s + r.venta_neta, 0);
  const facturacionNetaCompare = compareRows.reduce((s, r) => s + r.venta_neta, 0);
  const cantFacturas = currentRows.reduce((s, r) => s + r.cant_facturas, 0);
  const cantNotasCredito = currentRows.reduce((s, r) => s + r.cant_notas_credito, 0);
  const ventaBruta = currentRows.reduce((s, r) => s + r.venta_bruta, 0);
  const ticketPromedio = cantFacturas > 0 ? ventaBruta / cantFacturas : 0;

  const ventaSinIva = margenRows.reduce((s, r) => s + r.venta_sin_iva, 0);
  const ventaConCosto = margenRows.reduce((s, r) => s + r.venta_sin_iva_con_costo, 0);
  const costoSinIva = margenRows.reduce((s, r) => s + r.costo_sin_iva, 0);
  const margenArs = ventaConCosto !== 0 ? ventaConCosto - costoSinIva : null;
  const margenPct = ventaConCosto !== 0 ? ((ventaConCosto - costoSinIva) / ventaConCosto) * 100 : null;
  const pctVentaConCosto = ventaSinIva !== 0 ? (ventaConCosto / ventaSinIva) * 100 : null;

  const kpis: VentasKpis = {
    facturacionNeta,
    facturacionNetaDeltaPct: facturacionNetaCompare > 0 ? ((facturacionNeta - facturacionNetaCompare) / facturacionNetaCompare) * 100 : null,
    cantFacturas,
    cantNotasCredito,
    ticketPromedio,
    margenArs,
    margenPct,
    pctVentaConCosto,
  };

  return {
    lastRunFinishedAt: runs?.[0]?.finished_at ?? null,
    kpis,
    chartBars: buildChartBars(currentRows, compareRows, bucket),
    topProductos: (topProductosData ?? []) as IatsiTopProducto[],
    topCategorias: (topCategoriasData ?? []) as IatsiTopCategoria[],
    topMarcas: (topMarcasData ?? []) as IatsiTopMarca[],
  };
}
