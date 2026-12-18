import { createClient } from "@/lib/supabase/server";
import type {
  AdCampaign,
  BusinessUnit,
  Competitor,
  CompetitorAd,
  CompetitorAlert,
  CompetitorFinancing,
  CompetitorOrganicPost,
  CompetitorProductPrice,
  CompetitorSnapshot,
  CompetitorSocialProfile,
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
    { data: socialProfiles, error: socialProfilesError },
    { data: organicPosts, error: organicPostsError },
    { data: financing, error: financingError },
    { data: productPrices, error: productPricesError },
    { data: alerts, error: alertsError },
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
    supabase.from("competitor_social_profiles").select("*"),
    supabase
      .from("competitor_organic_posts")
      .select("*")
      .order("posted_at", { ascending: false }),
    supabase.from("competitor_financing").select("*"),
    supabase.from("competitor_product_prices").select("*"),
    supabase
      .from("competitor_alerts")
      .select("*")
      .order("detected_at", { ascending: false }),
  ]);

  const competenciaError =
    competitorsError ??
    competitorAdsError ??
    socialProfilesError ??
    organicPostsError ??
    financingError ??
    productPricesError ??
    alertsError;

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
      {competenciaError && (
        <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">
          Error al cargar la Competencia: {competenciaError.message}
        </p>
      )}
      <MarketingView
        posts={(posts ?? []) as MarketingPost[]}
        campaigns={(campaigns ?? []) as AdCampaign[]}
        businessUnits={(businessUnits ?? []) as BusinessUnit[]}
        competitors={(competitors ?? []) as Competitor[]}
        competitorAds={(competitorAds ?? []) as CompetitorAd[]}
        competitorSnapshots={(competitorSnapshots ?? []) as CompetitorSnapshot[]}
        competitorSocialProfiles={(socialProfiles ?? []) as CompetitorSocialProfile[]}
        competitorOrganicPosts={(organicPosts ?? []) as CompetitorOrganicPost[]}
        competitorFinancing={(financing ?? []) as CompetitorFinancing[]}
        competitorProductPrices={(productPrices ?? []) as CompetitorProductPrice[]}
        competitorAlerts={(alerts ?? []) as CompetitorAlert[]}
      />
    </div>
  );
}
