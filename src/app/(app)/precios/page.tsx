import { ShieldAlert } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { fetchAllRows } from "@/lib/supabase/fetchAll";
import { isAdminUser } from "@/lib/auth";
import EmptyState from "@/components/ds/EmptyState";
import type {
  PriceAnalysisCompetitor,
  PriceAnalysisDetail,
  PriceAnalysisHistoryRow,
  PriceAnalysisProduct,
  PriceAnalysisRun,
} from "@/lib/types";
import PreciosView from "./PreciosView";

export default async function PreciosPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Bloqueo real: ni siquiera se intenta consultar price_analysis_* si
  // el usuario no es admin (el RLS de Supabase además lo rechazaría).
  if (!isAdminUser(user)) {
    return (
      <div className="font-inter flex min-h-[60vh] items-center justify-center">
        <EmptyState
          icon={ShieldAlert}
          title="Acceso restringido a administradores"
          description="Esta sección muestra costos y márgenes confidenciales. Si creés que deberías tener acceso, pedile a un administrador que te lo habilite."
        />
      </div>
    );
  }

  const { data: runs, error: runsError } = await supabase
    .from("price_analysis_runs")
    .select("*")
    .order("run_date", { ascending: false });

  const latestDate = runs?.[0]?.run_date ?? null;

  const [
    { data: products, error: productsError },
    { data: details, error: detailsError },
    { data: competitors, error: competitorsError },
    { data: history, error: historyError },
  ] = await Promise.all([
    latestDate
      ? supabase.from("price_analysis_products").select("*").eq("run_date", latestDate)
      : Promise.resolve({ data: [] as PriceAnalysisProduct[], error: null }),
    latestDate
      ? supabase.from("price_analysis_details").select("*").eq("run_date", latestDate)
      : Promise.resolve({ data: [] as PriceAnalysisDetail[], error: null }),
    latestDate
      ? supabase.from("price_analysis_competitors").select("*").eq("run_date", latestDate)
      : Promise.resolve({ data: [] as PriceAnalysisCompetitor[], error: null }),
    fetchAllRows<PriceAnalysisHistoryRow>((from, to) =>
      supabase
        .from("price_analysis_history")
        .select("*")
        .order("sku", { ascending: true })
        .order("run_date", { ascending: true })
        .range(from, to)
    ),
  ]);

  const error = runsError ?? productsError ?? detailsError ?? competitorsError ?? historyError;

  if (error) {
    return (
      <p className="font-inter rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
        Error al cargar el análisis de precios: {error.message}
      </p>
    );
  }

  return (
    <PreciosView
      runs={(runs ?? []) as PriceAnalysisRun[]}
      products={(products ?? []) as PriceAnalysisProduct[]}
      details={(details ?? []) as PriceAnalysisDetail[]}
      history={history}
      competitors={(competitors ?? []) as PriceAnalysisCompetitor[]}
    />
  );
}
