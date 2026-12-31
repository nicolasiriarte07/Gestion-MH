import { createClient } from "@/lib/supabase/server";
import { previousMonthRange } from "@/lib/dates";
import { isAdminUser } from "@/lib/auth";
import type { BusinessUnit } from "@/lib/types";
import type { BreakdownRow } from "./BreakdownCard";
import VentasDashboard from "./VentasDashboard";
import IatsiModuleToggle from "../_iatsi/IatsiModuleToggle";
import IatsiAccessRestricted from "../_iatsi/IatsiAccessRestricted";
import IatsiErrorState from "../_iatsi/IatsiErrorState";
import IatsiBoundary from "../_iatsi/IatsiBoundary";
import IatsiVentasTab from "../_iatsi/IatsiVentasTab";
import { fetchIatsiVentas } from "../_iatsi/fetchIatsiVentas";
import { fetchIatsiVentasEquipo } from "../_iatsi/fetchIatsiVentasEquipo";
import { rangeForShortcut, type DateRangeShortcutKey } from "../_iatsi/iatsiHelpers";

// Rango de día/mes para el gráfico de evolución: igual que antes, un
// rango corto se agrupa por día y uno largo por mes.
function pickChartBucket(from: string, to: string): "dia" | "mes" {
  const days =
    (new Date(`${to}T00:00:00`).getTime() -
      new Date(`${from}T00:00:00`).getTime()) /
    86_400_000;
  return days <= 31 ? "dia" : "mes";
}

export default async function VentasPage({
  searchParams,
}: {
  searchParams: Promise<{
    from?: string;
    to?: string;
    metric?: string;
    currency?: string;
    compare?: string;
    compareMode?: string;
    tab?: string;
    ishortcut?: string;
    ifrom?: string;
    ito?: string;
    iunidad?: string;
    ibucket?: string;
  }>;
}) {
  const params = await searchParams;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const isAdmin = isAdminUser(user);
  const tab = params.tab === "iatsi" ? "iatsi" : "propio";

  // Rama IATSI: se resuelve antes de cualquier query/estado de la
  // pestaña "Reportes propios" (que sigue exactamente igual que antes
  // de este cambio, tanto para admin como para no-admin).
  if (tab === "iatsi") {
    if (!isAdmin) {
      return (
        <div className="font-inter space-y-6">
          <IatsiModuleToggle active="iatsi" propioLabel="Reportes propios" propioIcon="ventas" />
          <IatsiAccessRestricted />
        </div>
      );
    }

    const ishortcut = (params.ishortcut as DateRangeShortcutKey) || "este_mes";
    const defaultRange = rangeForShortcut(ishortcut === "personalizado" ? "este_mes" : ishortcut);
    const ifrom = params.ifrom || defaultRange.from;
    const ito = params.ito || defaultRange.to;
    const iunidad = params.iunidad || "";
    const ibucket: "dia" | "mes" = params.ibucket === "mes" ? "mes" : "dia";

    let iatsiData;
    try {
      iatsiData = await fetchIatsiVentas(supabase, {
        from: ifrom,
        to: ito,
        businessUnitFilter: iunidad,
        bucket: ibucket,
      });
    } catch (err) {
      return (
        <div className="font-inter space-y-6">
          <IatsiModuleToggle active="iatsi" propioLabel="Reportes propios" propioIcon="ventas" />
          <IatsiErrorState detail={err instanceof Error ? err.message : String(err)} />
        </div>
      );
    }

    return (
      <div className="font-inter space-y-6">
        <IatsiModuleToggle active="iatsi" propioLabel="Reportes propios" propioIcon="ventas" />
        <IatsiBoundary>
          <IatsiVentasTab
            lastRunFinishedAt={iatsiData.lastRunFinishedAt}
            shortcut={ishortcut}
            from={ifrom}
            to={ito}
            businessUnitFilter={iunidad}
            bucket={ibucket}
            kpis={iatsiData.kpis}
            chartBars={iatsiData.chartBars}
            topProductos={iatsiData.topProductos}
            topCategorias={iatsiData.topCategorias}
            topMarcas={iatsiData.topMarcas}
          />
        </IatsiBoundary>
      </div>
    );
  }

  const def = previousMonthRange();
  const from = params.from || def.from;
  const to = params.to || def.to;
  const chartBucket = pickChartBucket(from, to);

  const [{ count: totalLines }, { data: businessUnits }] = await Promise.all([
    supabase.from("sale_items").select("id", { count: "exact", head: true }),
    supabase.from("business_units").select("id, name"),
  ]);

  const businessUnitName = new Map(
    ((businessUnits ?? []) as BusinessUnit[]).map((bu) => [bu.id, bu.name])
  );

  // Los totales de Ventas se alimentan de IATSI (abierto a todo el
  // equipo para estos campos no confidenciales — ver
  // 0057_iatsi_ventas_equipo.sql). Si esa migración todavía no se
  // corrió en Supabase, mostramos un aviso en vez de romper la
  // pantalla para todo el mundo.
  let equipoData: Awaited<ReturnType<typeof fetchIatsiVentasEquipo>> | null = null;
  let equipoError: string | null = null;
  try {
    equipoData = await fetchIatsiVentasEquipo(supabase, { from, to, bucket: chartBucket });
  } catch (err) {
    equipoError = err instanceof Error ? err.message : String(err);
  }

  const dashboard = !equipoData ? (
    <div className="font-inter space-y-4">
      <h1 className="text-[1.75rem] leading-tight font-extrabold tracking-tight text-mh-ink">Ventas</h1>
      <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm font-medium text-red-700">
        No se pudieron cargar los datos de ventas.{isAdmin && equipoError ? ` (${equipoError})` : ""}
      </div>
    </div>
  ) : (
    <VentasDashboard
      totalLines={totalLines ?? 0}
      from={from}
      to={to}
      kpis={equipoData.kpis}
      chartBars={equipoData.chartBars}
      byBusinessUnitRows={equipoData.porUnidad.map((p): BreakdownRow => ({
        label: p.businessUnitId ? (businessUnitName.get(p.businessUnitId) ?? "Desconocida") : "Sin asignar",
        total_ars: p.ventaNeta,
        total_usd: 0,
        line_count: p.cantFacturas,
      }))}
      topProductos={equipoData.topProductos}
      topCategorias={equipoData.topCategorias}
      topMarcas={equipoData.topMarcas}
    />
  );

  // Para un usuario no-admin, el módulo queda exactamente como antes de
  // este cambio: ni siquiera se agrega el selector de pestaña.
  if (!isAdmin) return dashboard;

  return (
    <div className="font-inter space-y-6">
      <IatsiModuleToggle active="propio" propioLabel="Reportes propios" propioIcon="ventas" />
      {dashboard}
    </div>
  );
}
