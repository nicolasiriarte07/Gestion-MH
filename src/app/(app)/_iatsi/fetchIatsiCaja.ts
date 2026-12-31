import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchAllRows } from "@/lib/supabase/fetchAll";
import type { IatsiCajaDiaria } from "@/lib/types";

const INGRESO_TIPOS = new Set(["FV", "RC", "IN"]);
const EGRESO_TIPOS = new Set(["NC", "GT", "RT", "OP"]);

export async function fetchIatsiCaja(supabase: SupabaseClient, from: string, to: string) {
  const { data } = await fetchAllRows<IatsiCajaDiaria>((f, t) =>
    supabase.from("iatsi_v_caja_diaria").select("*").gte("fecha", from).lte("fecha", to).range(f, t)
  );

  const rows = data;
  let ingresos = 0;
  let egresos = 0;
  for (const r of rows) {
    if (INGRESO_TIPOS.has(r.tipo_documento)) ingresos += r.debe;
    if (EGRESO_TIPOS.has(r.tipo_documento)) egresos += r.haber;
  }

  return { rows, ingresos, egresos, neto: ingresos - egresos };
}
