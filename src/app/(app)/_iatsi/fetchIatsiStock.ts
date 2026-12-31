import type { SupabaseClient } from "@supabase/supabase-js";
import { fetchAllRows } from "@/lib/supabase/fetchAll";
import type { IatsiStockItem } from "@/lib/types";

export async function fetchIatsiStock(supabase: SupabaseClient) {
  const [{ data: runs }, { data: stockData }] = await Promise.all([
    supabase.from("iatsi_sync_runs").select("finished_at, status").eq("status", "completed").order("finished_at", { ascending: false }).limit(1),
    fetchAllRows<IatsiStockItem>((from, to) => supabase.from("iatsi_v_stock_actual").select("*").range(from, to)),
  ]);

  return {
    lastRunFinishedAt: runs?.[0]?.finished_at ?? null,
    stock: stockData,
  };
}
