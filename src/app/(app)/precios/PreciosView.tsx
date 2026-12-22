"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Equal, Gem, ShieldCheck, TrendingDown, TrendingUp } from "lucide-react";
import Select from "@/components/ds/Select";
import Badge from "@/components/ds/Badge";
import type {
  PriceAnalysisCompetitor,
  PriceAnalysisDetail,
  PriceAnalysisHistoryRow,
  PriceAnalysisProduct,
  PriceAnalysisRun,
} from "@/lib/types";
import {
  EQUIPAMIENTOS_MH_ID,
  MUNDO_HOGAR_ID,
  findRunForFilter,
  formatCountOrDash,
  formatDateDMY,
  latestRunDate,
} from "./priceHelpers";
import PriceKpiCard from "./PriceKpiCard";
import PriceMethodologyNote from "./PriceMethodologyNote";
import PreciosTabs, { type PreciosTab } from "./PreciosTabs";
import PriceClassificationTab from "./PriceClassificationTab";
import PriceDetailsTab from "./PriceDetailsTab";
import PriceHistoryTab from "./PriceHistoryTab";
import PriceCompetitorsTab from "./PriceCompetitorsTab";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.16 } } };

export default function PreciosView({
  runs,
  products,
  details,
  history,
  competitors,
}: {
  runs: PriceAnalysisRun[];
  products: PriceAnalysisProduct[];
  details: PriceAnalysisDetail[];
  history: PriceAnalysisHistoryRow[];
  competitors: PriceAnalysisCompetitor[];
}) {
  const [tab, setTab] = useState<PreciosTab>("oportunidades");
  const [businessUnitFilter, setBusinessUnitFilter] = useState("");

  const runDate = useMemo(() => latestRunDate(runs), [runs]);
  const activeRun = useMemo(() => findRunForFilter(runs, runDate, businessUnitFilter), [runs, runDate, businessUnitFilter]);
  const showBusinessBadge = businessUnitFilter === "";

  const filteredProducts = useMemo(
    () => (businessUnitFilter ? products.filter((p) => p.business_unit_id === businessUnitFilter) : products),
    [products, businessUnitFilter]
  );
  const filteredDetails = useMemo(
    () => (businessUnitFilter ? details.filter((d) => d.business_unit_id === businessUnitFilter) : details),
    [details, businessUnitFilter]
  );
  const filteredCompetitors = useMemo(
    () => (businessUnitFilter ? competitors.filter((c) => c.business_unit_id === businessUnitFilter) : competitors),
    [competitors, businessUnitFilter]
  );
  const filteredHistory = useMemo(
    () => (businessUnitFilter ? history.filter((h) => h.business_unit_id === businessUnitFilter) : history),
    [history, businessUnitFilter]
  );

  return (
    <div className="font-inter space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[1.75rem] leading-tight font-extrabold tracking-tight text-mh-ink">Precios</h1>
            <Badge tone="blue">Solo admin</Badge>
          </div>
          <p className="mt-1 text-sm font-medium text-mh-ink-muted">Análisis de precios vs competencia</p>
          <p className="mt-1 text-sm text-mh-ink-muted">
            {runDate ? `Actualizado el ${formatDateDMY(runDate)}` : "Todavía no hay corridas cargadas."}
          </p>
        </div>
        <div className="w-52">
          <Select value={businessUnitFilter} onChange={(e) => setBusinessUnitFilter(e.target.value)}>
            <option value="">Todas</option>
            <option value={MUNDO_HOGAR_ID}>Mundo Hogar</option>
            <option value={EQUIPAMIENTOS_MH_ID}>MH Equipamientos</option>
          </Select>
        </div>
      </div>

      {activeRun && (
        <>
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <motion.div variants={item}>
              <PriceKpiCard
                icon={TrendingDown}
                iconTone="blue-light"
                valueTone="green"
                label="Oportunidades"
                value={formatCountOrDash(activeRun.opportunities_count)}
                sublabel=">10% debajo de la mediana"
              />
            </motion.div>
            <motion.div variants={item}>
              <PriceKpiCard
                icon={TrendingUp}
                iconTone="red"
                valueTone="red"
                label="A rever"
                value={formatCountOrDash(activeRun.to_review_count)}
                sublabel=">10% encima de la mediana"
              />
            </motion.div>
            <motion.div variants={item}>
              <PriceKpiCard
                icon={Gem}
                iconTone="blue"
                valueTone="blue"
                label="Alta rentabilidad + competitivo"
                value={formatCountOrDash(activeRun.high_margin_competitive_count)}
                sublabel="margen ≥ 32% y precio ≤ mediana"
              />
            </motion.div>
            <motion.div variants={item}>
              <PriceKpiCard
                icon={Equal}
                iconTone="gray"
                valueTone="neutral"
                label="En línea"
                value={formatCountOrDash(activeRun.in_line_count)}
                sublabel="dentro de ±10% de la mediana"
              />
            </motion.div>
          </motion.div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-mh-border bg-mh-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <ShieldCheck size={16} className="text-mh-ink-muted" />
              <span className="font-semibold text-mh-ink">
                {formatCountOrDash(activeRun.products_compared_count)} productos comparados
              </span>
              <span className="text-mh-ink-muted">·</span>
              <span className="font-semibold text-mh-ink">
                {formatCountOrDash(activeRun.competitor_prices_count)} precios de competencia relevados
              </span>
            </div>
            <PriceMethodologyNote methodologyNotes={activeRun.methodology_notes} />
          </div>
        </>
      )}

      <PreciosTabs active={tab} onSelect={setTab} />

      {tab === "oportunidades" && (
        <PriceClassificationTab products={filteredProducts} showBusinessBadge={showBusinessBadge} mode="oportunidad" />
      )}
      {tab === "a_rever" && (
        <PriceClassificationTab products={filteredProducts} showBusinessBadge={showBusinessBadge} mode="a_rever" />
      )}
      {tab === "alta_rentabilidad" && (
        <PriceClassificationTab products={filteredProducts} showBusinessBadge={showBusinessBadge} mode="alta_rentabilidad" />
      )}
      {tab === "detalle" && <PriceDetailsTab details={filteredDetails} showBusinessBadge={showBusinessBadge} />}
      {tab === "historial" && <PriceHistoryTab history={filteredHistory} />}
      {tab === "competidores" && (
        <PriceCompetitorsTab competitors={filteredCompetitors} showBusinessBadge={showBusinessBadge} />
      )}
    </div>
  );
}
