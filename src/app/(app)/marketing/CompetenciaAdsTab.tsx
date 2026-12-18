"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Image as ImageIcon, Megaphone, Radar, Search, TrendingUp } from "lucide-react";
import Card from "@/components/ds/Card";
import KpiCard from "@/components/ds/KpiCard";
import Button from "@/components/ds/Button";
import EmptyState from "@/components/ds/EmptyState";
import type { Competitor, CompetitorAd, CompetitorSnapshot, MarketingPost } from "@/lib/types";
import {
  EQUIPAMIENTOS_MH_ID,
  MUNDO_HOGAR_ID,
  classifyOfferTag,
  colorForIndex,
  competitorVariation,
  formatDateAR,
  type OfferTagFamily,
} from "./competitorHelpers";
import CompetitorBarChart, { type CompetitorBarRow } from "./CompetitorBarChart";
import CompetitorTrendChart, { type TrendSeries } from "./CompetitorTrendChart";
import CompetitorFilterBar from "./CompetitorFilterBar";
import CompetitorAdCard from "./CompetitorAdCard";
import CompetitorChangesPanel from "./CompetitorChangesPanel";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.16 } } };

// Pestaña "Ads" de Competencia: mismo contenido que ya existía antes de
// que Competencia tuviera sub-pestañas (KPIs, ranking, evolución,
// filtros, grilla y qué cambió), solo que ahora recibe el filtro de
// negocio por prop en vez de manejar su propio selector.
export default function CompetenciaAdsTab({
  competitors,
  ads,
  snapshots,
  businessUnitFilter,
  marketingPosts,
  onGoToCalendar,
}: {
  competitors: Competitor[];
  ads: CompetitorAd[];
  snapshots: CompetitorSnapshot[];
  businessUnitFilter: string;
  marketingPosts: MarketingPost[];
  onGoToCalendar: () => void;
}) {
  const [competitorId, setCompetitorId] = useState("");
  const [offerFamily, setOfferFamily] = useState<OfferTagFamily | "">("");
  const [search, setSearch] = useState("");
  const [showInactive, setShowInactive] = useState(false);

  const competitorById = useMemo(() => new Map(competitors.map((c) => [c.id, c])), [competitors]);

  const filteredCompetitors = useMemo(
    () =>
      (businessUnitFilter
        ? competitors.filter((c) => c.business_unit_id === businessUnitFilter)
        : competitors
      ).slice().sort((a, b) => b.active_ads_count - a.active_ads_count),
    [competitors, businessUnitFilter]
  );

  const competitorIds = useMemo(() => new Set(filteredCompetitors.map((c) => c.id)), [filteredCompetitors]);

  const lastChecked = useMemo(() => {
    const dates = filteredCompetitors.map((c) => c.last_checked_at).filter(Boolean);
    if (dates.length === 0) return null;
    return dates.reduce((latest, d) => (d > latest ? d : latest));
  }, [filteredCompetitors]);

  const monitoredCount = filteredCompetitors.filter((c) => c.is_active).length;
  const advertisingCount = filteredCompetitors.filter((c) => c.active_ads_count > 0).length;
  const totalActiveAds = filteredCompetitors.reduce((sum, c) => sum + c.active_ads_count, 0);
  const sampleAdsCount = ads.filter((a) => competitorIds.has(a.competitor_id)).length;

  const competitorColor = useMemo(() => {
    const map = new Map<string, string>();
    filteredCompetitors.forEach((c, i) => map.set(c.id, colorForIndex(i)));
    return map;
  }, [filteredCompetitors]);

  const barRows: CompetitorBarRow[] = filteredCompetitors.map((c) => ({
    id: c.id,
    label: c.name,
    value: c.active_ads_count,
    variation: competitorVariation(c),
    color: competitorColor.get(c.id) ?? "#94a3b8",
  }));

  const trendSeries: TrendSeries[] = useMemo(() => {
    const byCompetitor = new Map<string, { date: string; value: number }[]>();
    for (const s of snapshots) {
      if (!competitorIds.has(s.competitor_id)) continue;
      const list = byCompetitor.get(s.competitor_id) ?? [];
      list.push({ date: s.checked_at.slice(0, 10), value: s.active_ads_count });
      byCompetitor.set(s.competitor_id, list);
    }
    return filteredCompetitors
      .filter((c) => byCompetitor.has(c.id))
      .map((c) => ({
        id: c.id,
        label: c.name,
        color: competitorColor.get(c.id) ?? "#94a3b8",
        points: (byCompetitor.get(c.id) ?? []).sort((a, b) => a.date.localeCompare(b.date)),
      }));
  }, [snapshots, competitorIds, filteredCompetitors, competitorColor]);

  function clearFilters() {
    setCompetitorId("");
    setOfferFamily("");
    setSearch("");
    setShowInactive(false);
  }

  const visibleAds = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return ads
      .filter((a) => competitorIds.has(a.competitor_id) && competitorById.has(a.competitor_id))
      .filter((a) => showInactive || a.is_active)
      .filter((a) => !competitorId || a.competitor_id === competitorId)
      .filter((a) => !offerFamily || (a.offer_tags ?? []).some((t) => classifyOfferTag(t) === offerFamily))
      .filter((a) => {
        if (!needle) return true;
        const competitor = competitorById.get(a.competitor_id);
        return (
          (a.ad_text ?? "").toLowerCase().includes(needle) ||
          (a.headline ?? "").toLowerCase().includes(needle) ||
          (competitor?.name ?? "").toLowerCase().includes(needle)
        );
      })
      .sort((a, b) => b.started_at.localeCompare(a.started_at));
  }, [ads, competitorIds, competitorById, showInactive, competitorId, offerFamily, search]);

  const equipamientosCompetitors = competitors.filter((c) => c.business_unit_id === EQUIPAMIENTOS_MH_ID);
  const mundoHogarCompetitors = competitors.filter((c) => c.business_unit_id === MUNDO_HOGAR_ID);

  const hasAdFilters = competitorId !== "" || offerFamily !== "" || search !== "" || showInactive;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-mh-ink">Ads</h3>
        <p className="text-sm text-mh-ink-muted">
          {lastChecked ? `Actualizado el ${formatDateAR(lastChecked)}` : "Todavía no hay relevamientos cargados."}
        </p>
      </div>

      {competitors.length === 0 ? (
        <EmptyState
          icon={Radar}
          title="Todavía no hay competidores cargados"
          description="Los datos de la Biblioteca de anuncios de Meta se cargan automáticamente una vez por semana desde afuera de la app."
        />
      ) : (
        <>
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <motion.div variants={item}>
              <KpiCard icon={Radar} tone="blue-light" label="Competidores monitoreados" value={String(monitoredCount)} />
            </motion.div>
            <motion.div variants={item}>
              <KpiCard icon={Megaphone} tone="pink" label="Pautando ahora" value={String(advertisingCount)} />
            </motion.div>
            <motion.div variants={item}>
              <KpiCard icon={TrendingUp} tone="blue" label="Anuncios activos" value={String(totalActiveAds)} />
            </motion.div>
            <motion.div variants={item}>
              <KpiCard icon={ImageIcon} tone="gray" label="Anuncios de ejemplo cargados" value={String(sampleAdsCount)} />
            </motion.div>
          </motion.div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
              <p className="mb-4 text-sm font-bold text-mh-ink">Anuncios activos por competidor</p>
              <CompetitorBarChart rows={barRows} />
            </Card>
            <Card>
              <p className="mb-4 text-sm font-bold text-mh-ink">Evolución semanal</p>
              <CompetitorTrendChart series={trendSeries} />
            </Card>
          </div>

          <CompetitorFilterBar
            competitors={filteredCompetitors.map((c) => ({ id: c.id, name: c.name }))}
            competitorId={competitorId}
            onCompetitorChange={setCompetitorId}
            offerFamily={offerFamily}
            onOfferFamilyChange={setOfferFamily}
            search={search}
            onSearchChange={setSearch}
            showInactive={showInactive}
            onShowInactiveChange={setShowInactive}
            onClear={clearFilters}
          />

          {visibleAds.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No hay anuncios que coincidan con los filtros"
              description={hasAdFilters ? "Probá con otra búsqueda o limpiá los filtros." : undefined}
              action={
                hasAdFilters ? (
                  <Button variant="secondary" onClick={clearFilters}>
                    Limpiar filtros
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibleAds.map((ad) => (
                <CompetitorAdCard
                  key={ad.id}
                  ad={ad}
                  competitor={competitorById.get(ad.competitor_id)!}
                  marketingPosts={marketingPosts}
                  onGoToCalendar={onGoToCalendar}
                />
              ))}
            </div>
          )}

          <CompetitorChangesPanel
            businessUnitFilter={businessUnitFilter}
            equipamientosCompetitors={equipamientosCompetitors}
            mundoHogarCompetitors={mundoHogarCompetitors}
          />
        </>
      )}
    </div>
  );
}
