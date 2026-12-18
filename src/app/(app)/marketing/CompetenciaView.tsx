"use client";

import { useState } from "react";
import Select from "@/components/ds/Select";
import type {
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
import { EQUIPAMIENTOS_MH_ID, MUNDO_HOGAR_ID } from "./competitorHelpers";
import CompetenciaTabs, { type CompetenciaTab } from "./CompetenciaTabs";
import CompetenciaAdsTab from "./CompetenciaAdsTab";
import CompetenciaOrganicTab from "./CompetenciaOrganicTab";
import CompetenciaFinancingTab from "./CompetenciaFinancingTab";
import CompetitorAlertsPanel from "./CompetitorAlertsPanel";

// Sección "Competencia" del módulo Marketing: 3 sub-pestañas de solo
// lectura (Ads, Orgánico, Financiación y precios) que comparten el
// selector de negocio de arriba — cambiar de pestaña no reinicia el
// negocio elegido porque ambos viven acá, un nivel por encima de cada
// pestaña.
export default function CompetenciaView({
  competitors,
  ads,
  snapshots,
  socialProfiles,
  organicPosts,
  financing,
  productPrices,
  alerts,
  marketingPosts,
  onGoToCalendar,
}: {
  competitors: Competitor[];
  ads: CompetitorAd[];
  snapshots: CompetitorSnapshot[];
  socialProfiles: CompetitorSocialProfile[];
  organicPosts: CompetitorOrganicPost[];
  financing: CompetitorFinancing[];
  productPrices: CompetitorProductPrice[];
  alerts: CompetitorAlert[];
  marketingPosts: MarketingPost[];
  onGoToCalendar: () => void;
}) {
  const [tab, setTab] = useState<CompetenciaTab>("ads");
  const [businessUnitFilter, setBusinessUnitFilter] = useState("");

  return (
    <div className="font-inter space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CompetenciaTabs active={tab} onSelect={setTab} />
        <div className="w-52">
          <Select value={businessUnitFilter} onChange={(e) => setBusinessUnitFilter(e.target.value)}>
            <option value="">Todos</option>
            <option value={EQUIPAMIENTOS_MH_ID}>MH Equipamientos</option>
            <option value={MUNDO_HOGAR_ID}>Mundo Hogar</option>
          </Select>
        </div>
      </div>

      <CompetitorAlertsPanel alerts={alerts} competitors={competitors} businessUnitFilter={businessUnitFilter} />

      {tab === "ads" && (
        <CompetenciaAdsTab
          competitors={competitors}
          ads={ads}
          snapshots={snapshots}
          businessUnitFilter={businessUnitFilter}
          marketingPosts={marketingPosts}
          onGoToCalendar={onGoToCalendar}
        />
      )}
      {tab === "organico" && (
        <CompetenciaOrganicTab
          competitors={competitors}
          profiles={socialProfiles}
          posts={organicPosts}
          businessUnitFilter={businessUnitFilter}
          marketingPosts={marketingPosts}
          onGoToCalendar={onGoToCalendar}
        />
      )}
      {tab === "financiacion" && (
        <CompetenciaFinancingTab
          competitors={competitors}
          financing={financing}
          productPrices={productPrices}
          businessUnitFilter={businessUnitFilter}
        />
      )}
    </div>
  );
}
