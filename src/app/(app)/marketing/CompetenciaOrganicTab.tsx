"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Camera, Image as ImageIcon, Repeat, Search, Users } from "lucide-react";
import Card from "@/components/ds/Card";
import KpiCard from "@/components/ds/KpiCard";
import Button from "@/components/ds/Button";
import EmptyState from "@/components/ds/EmptyState";
import BarList from "@/components/ds/BarList";
import type {
  Competitor,
  CompetitorOrganicPost,
  CompetitorSocialProfile,
  MarketingPost,
  OrganicPostFormat,
} from "@/lib/types";
import {
  compareNullableNumeric,
  formatDateAR,
  formatPerWeekOrDash,
} from "./competitorHelpers";
import CompetitorProfileCard from "./CompetitorProfileCard";
import CompetitorOrganicFilterBar, { type OrganicSort } from "./CompetitorOrganicFilterBar";
import CompetitorOrganicPostCard from "./CompetitorOrganicPostCard";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.16 } } };

export default function CompetenciaOrganicTab({
  competitors,
  profiles,
  posts,
  businessUnitFilter,
  marketingPosts,
  onGoToCalendar,
}: {
  competitors: Competitor[];
  profiles: CompetitorSocialProfile[];
  posts: CompetitorOrganicPost[];
  businessUnitFilter: string;
  marketingPosts: MarketingPost[];
  onGoToCalendar: () => void;
}) {
  const [competitorId, setCompetitorId] = useState("");
  const [format, setFormat] = useState<OrganicPostFormat | "">("");
  const [theme, setTheme] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<OrganicSort>("recientes");

  const profileByCompetitor = useMemo(() => {
    const map = new Map<string, CompetitorSocialProfile>();
    for (const p of profiles) map.set(p.competitor_id, p);
    return map;
  }, [profiles]);

  const filteredCompetitors = useMemo(
    () => (businessUnitFilter ? competitors.filter((c) => c.business_unit_id === businessUnitFilter) : competitors),
    [competitors, businessUnitFilter]
  );

  const competitorIds = useMemo(() => new Set(filteredCompetitors.map((c) => c.id)), [filteredCompetitors]);

  const sortedByFollowers = useMemo(
    () =>
      [...filteredCompetitors].sort((a, b) =>
        compareNullableNumeric(
          profileByCompetitor.get(a.id)?.followers_count ?? null,
          profileByCompetitor.get(b.id)?.followers_count ?? null,
          "desc"
        )
      ),
    [filteredCompetitors, profileByCompetitor]
  );

  const postsByCompetitor = useMemo(() => {
    const map = new Map<string, CompetitorOrganicPost[]>();
    for (const p of posts) {
      const list = map.get(p.competitor_id) ?? [];
      list.push(p);
      map.set(p.competitor_id, list);
    }
    return map;
  }, [posts]);

  const lastChecked = useMemo(() => {
    const dates = filteredCompetitors
      .map((c) => profileByCompetitor.get(c.id)?.last_checked_at)
      .filter((d): d is string => !!d);
    if (dates.length === 0) return null;
    return dates.reduce((latest, d) => (d > latest ? d : latest));
  }, [filteredCompetitors, profileByCompetitor]);

  const confirmedProfiles = filteredCompetitors
    .map((c) => profileByCompetitor.get(c.id))
    .filter((p): p is CompetitorSocialProfile => !!p?.handle);
  const totalFollowers = confirmedProfiles.reduce((sum, p) => sum + (p.followers_count ?? 0), 0);
  const perWeekValues = confirmedProfiles
    .map((p) => p.posts_per_week)
    .filter((v): v is number => v !== null);
  const avgPostsPerWeek =
    perWeekValues.length > 0 ? perWeekValues.reduce((sum, v) => sum + v, 0) / perWeekValues.length : null;
  const totalOrganicPosts = posts.filter((p) => competitorIds.has(p.competitor_id)).length;

  const barRows = sortedByFollowers
    .map((c) => ({ label: c.name, value: profileByCompetitor.get(c.id)?.posts_per_week ?? null }))
    .filter((r): r is { label: string; value: number } => r.value !== null)
    .sort((a, b) => b.value - a.value);

  const themes = useMemo(() => {
    const set = new Set<string>();
    for (const p of posts) {
      if (!competitorIds.has(p.competitor_id)) continue;
      for (const t of p.theme_tags ?? []) set.add(t);
    }
    return [...set].sort();
  }, [posts, competitorIds]);

  function clearFilters() {
    setCompetitorId("");
    setFormat("");
    setTheme("");
    setSearch("");
    setSort("recientes");
  }

  const competitorById = useMemo(() => new Map(competitors.map((c) => [c.id, c])), [competitors]);

  const visiblePosts = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const filtered = posts
      .filter((p) => competitorIds.has(p.competitor_id) && competitorById.has(p.competitor_id))
      .filter((p) => !competitorId || p.competitor_id === competitorId)
      .filter((p) => !format || p.format === format)
      .filter((p) => !theme || (p.theme_tags ?? []).includes(theme))
      .filter((p) => {
        if (!needle) return true;
        const competitor = competitorById.get(p.competitor_id);
        return (
          (p.caption ?? "").toLowerCase().includes(needle) ||
          (p.hook ?? "").toLowerCase().includes(needle) ||
          (competitor?.name ?? "").toLowerCase().includes(needle)
        );
      });

    return filtered.sort((a, b) =>
      sort === "likes"
        ? compareNullableNumeric(a.likes_count, b.likes_count, "desc")
        : (b.posted_at ?? "").localeCompare(a.posted_at ?? "")
    );
  }, [posts, competitorIds, competitorById, competitorId, format, theme, search, sort]);

  const hasPostFilters = competitorId !== "" || format !== "" || theme !== "" || search !== "";

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-base font-bold text-mh-ink">Orgánico (Instagram)</h3>
        <p className="text-sm text-mh-ink-muted">
          {lastChecked ? `Actualizado el ${formatDateAR(lastChecked)}` : "Todavía no hay relevamientos cargados."}
        </p>
      </div>

      {competitors.length === 0 ? (
        <EmptyState
          icon={Camera}
          title="Todavía no hay perfiles cargados"
          description="Los datos de Instagram se cargan automáticamente una vez por semana desde afuera de la app."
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
              <KpiCard
                icon={Camera}
                tone="blue-light"
                label="Con Instagram confirmado"
                value={String(confirmedProfiles.length)}
              />
            </motion.div>
            <motion.div variants={item}>
              <KpiCard icon={Users} tone="pink" label="Seguidores sumados" value={totalFollowers.toLocaleString("es-AR")} />
            </motion.div>
            <motion.div variants={item}>
              <KpiCard
                icon={Repeat}
                tone="blue"
                label="Promedio posteos/semana"
                value={formatPerWeekOrDash(avgPostsPerWeek)}
              />
            </motion.div>
            <motion.div variants={item}>
              <KpiCard icon={ImageIcon} tone="gray" label="Posteos orgánicos cargados" value={String(totalOrganicPosts)} />
            </motion.div>
          </motion.div>

          {barRows.length > 0 && (
            <Card>
              <p className="mb-4 text-sm font-bold text-mh-ink">Posteos por semana por competidor</p>
              <BarList rows={barRows} formatValue={(v) => `${v.toFixed(1)}/sem`} />
            </Card>
          )}

          <div>
            <p className="mb-3 text-sm font-bold text-mh-ink">Perfiles</p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {sortedByFollowers.map((c) => (
                <CompetitorProfileCard
                  key={c.id}
                  competitor={c}
                  profile={profileByCompetitor.get(c.id) ?? null}
                  hasPosts={(postsByCompetitor.get(c.id)?.length ?? 0) > 0}
                />
              ))}
            </div>
          </div>

          <div>
            <p className="mb-3 text-sm font-bold text-mh-ink">Posteos orgánicos</p>
            <div className="space-y-4">
              <CompetitorOrganicFilterBar
                competitors={filteredCompetitors.map((c) => ({ id: c.id, name: c.name }))}
                competitorId={competitorId}
                onCompetitorChange={setCompetitorId}
                format={format}
                onFormatChange={setFormat}
                theme={theme}
                onThemeChange={setTheme}
                themes={themes}
                search={search}
                onSearchChange={setSearch}
                sort={sort}
                onSortChange={setSort}
                onClear={clearFilters}
              />

              {visiblePosts.length === 0 ? (
                <EmptyState
                  icon={Search}
                  title="No hay posteos que coincidan con los filtros"
                  description={hasPostFilters ? "Probá con otra búsqueda o limpiá los filtros." : undefined}
                  action={
                    hasPostFilters ? (
                      <Button variant="secondary" onClick={clearFilters}>
                        Limpiar filtros
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {visiblePosts.map((post) => (
                    <CompetitorOrganicPostCard
                      key={post.id}
                      post={post}
                      competitor={competitorById.get(post.competitor_id)!}
                      marketingPosts={marketingPosts}
                      onGoToCalendar={onGoToCalendar}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
