import { createClient } from "@/lib/supabase/server";
import type {
  AdCampaign,
  BusinessUnit,
  Competitor,
  CompetitorAd,
  CompetitorSnapshot,
  MarketingPost,
} from "@/lib/types";
import MarketingView from "./MarketingView";

export default async function MarketingPage() {
  const supabase = await createClient();

  const [
    { data: posts, error: postsError },
    { data: businessUnits },
    { data: campaigns, error: campaignsError },
    { data: competitors, error: competitorsError },
    { data: competitorAds, error: competitorAdsError },
    { data: competitorSnapshots },
  ] = await Promise.all([
    supabase
      .from("marketing_posts")
      .select("*")
      .order("publish_date", { ascending: true }),
    supabase.from("business_units").select("id, name").order("name"),
    supabase
      .from("ad_campaigns")
      .select("*")
      .order("start_date", { ascending: true }),
    supabase.from("competitors").select("*"),
    supabase.from("competitor_ads").select("*"),
    supabase
      .from("competitor_snapshots")
      .select("*")
      .order("checked_at", { ascending: true }),
  ]);

  return (
    <div className="font-inter space-y-4">
      {postsError && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          Error al cargar las acciones: {postsError.message}
        </p>
      )}
      {campaignsError && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          Error al cargar las campañas: {campaignsError.message}
        </p>
      )}
      {(competitorsError || competitorAdsError) && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          Error al cargar la Competencia: {(competitorsError ?? competitorAdsError)?.message}
        </p>
      )}
      <MarketingView
        posts={(posts ?? []) as MarketingPost[]}
        campaigns={(campaigns ?? []) as AdCampaign[]}
        businessUnits={(businessUnits ?? []) as BusinessUnit[]}
        competitors={(competitors ?? []) as Competitor[]}
        competitorAds={(competitorAds ?? []) as CompetitorAd[]}
        competitorSnapshots={(competitorSnapshots ?? []) as CompetitorSnapshot[]}
      />
    </div>
  );
}
