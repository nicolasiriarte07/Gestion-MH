import type { SupabaseClient } from "@supabase/supabase-js";
import type { IatsiCtacteAging, IatsiDeudor } from "@/lib/types";

// Trae deudores (385 filas hoy) y aging (~15 filas) completos, sin
// filtrar por unidad: son chicos (bien debajo del límite de 1000 filas
// de PostgREST), así que el selector de negocio filtra al instante en
// el cliente, sin ida y vuelta al servidor.
export async function fetchIatsiCobranza(supabase: SupabaseClient) {
  const [{ data: runs }, { data: deudoresData }, { data: agingData }] = await Promise.all([
    supabase
      .from("iatsi_sync_runs")
      .select("finished_at, status")
      .eq("status", "completed")
      .order("finished_at", { ascending: false })
      .limit(1),
    supabase.from("iatsi_v_deudores_ctacte").select("*").order("saldo_vencido", { ascending: false }),
    supabase.from("iatsi_v_ctacte_aging").select("*"),
  ]);

  return {
    lastRunFinishedAt: runs?.[0]?.finished_at ?? null,
    deudores: (deudoresData ?? []) as IatsiDeudor[],
    aging: (agingData ?? []) as IatsiCtacteAging[],
  };
}
