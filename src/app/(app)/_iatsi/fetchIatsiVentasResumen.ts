import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchAllRows } from "@/lib/supabase/fetchAll";
import type { IatsiVentaDiaria, IatsiVentaMargenDiaria } from "@/lib/types";

export type IatsiVentasResumen = {
  facturacionNeta: number;
  cantFacturas: number;
  cantNotasCredito: number;
  margenPct: number | null;
};

// Resumen liviano (sin rankings) para el bloque mínimo de Ventas IATSI
// en Inicio: "ayer" y "este mes", sumando todas las unidades.
export async function fetchIatsiVentasResumen(supabase: SupabaseClient, from: string, to: string): Promise<IatsiVentasResumen> {
  const [{ data: diarias }, { data: margenRows }] = await Promise.all([
    fetchAllRows<IatsiVentaDiaria>((f, t) => supabase.from("iatsi_v_ventas_diarias").select("*").gte("fecha", from).lte("fecha", to).range(f, t)),
    fetchAllRows<IatsiVentaMargenDiaria>((f, t) =>
      supabase.from("iatsi_v_ventas_margen_diarias").select("*").gte("fecha", from).lte("fecha", to).range(f, t)
    ),
  ]);

  const facturacionNeta = diarias.reduce((s, r) => s + r.venta_neta, 0);
  const cantFacturas = diarias.reduce((s, r) => s + r.cant_facturas, 0);
  const cantNotasCredito = diarias.reduce((s, r) => s + r.cant_notas_credito, 0);
  const ventaConCosto = margenRows.reduce((s, r) => s + r.venta_sin_iva_con_costo, 0);
  const costoSinIva = margenRows.reduce((s, r) => s + r.costo_sin_iva, 0);
  const margenPct = ventaConCosto !== 0 ? ((ventaConCosto - costoSinIva) / ventaConCosto) * 100 : null;

  return { facturacionNeta, cantFacturas, cantNotasCredito, margenPct };
}
