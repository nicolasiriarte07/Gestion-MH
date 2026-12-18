import Card from "@/components/ds/Card";
import type { Competitor } from "@/lib/types";
import { EQUIPAMIENTOS_MH_ID, MUNDO_HOGAR_ID, OPPORTUNITIES } from "./competitorHelpers";

function BusinessBlock({
  title,
  competitors,
  opportunities,
}: {
  title: string;
  competitors: Competitor[];
  opportunities: string[];
}) {
  const changed = competitors.filter((c) => c.change_summary?.trim());
  const inactive = competitors.filter((c) => c.active_ads_count === 0);

  return (
    <Card className="font-inter">
      <p className="mb-3 text-base font-bold text-mh-ink">{title}</p>

      <div className="space-y-3">
        <p className="text-xs font-semibold text-mh-ink-muted uppercase">Qué cambió</p>
        {changed.length === 0 ? (
          <p className="text-sm text-mh-ink-muted">Sin cambios relevantes en el último relevamiento.</p>
        ) : (
          <ul className="space-y-2">
            {changed.map((c) => (
              <li key={c.id} className="text-sm">
                <span className="font-semibold text-mh-ink">{c.name}: </span>
                <span className="text-mh-ink-muted">{c.change_summary}</span>
              </li>
            ))}
          </ul>
        )}

        {inactive.length > 0 && (
          <p className="text-sm text-mh-ink-muted">
            <span className="font-semibold text-mh-ink">Sin anuncios activos: </span>
            {inactive.map((c) => c.name).join(", ")}
          </p>
        )}
      </div>

      <div className="mt-5 space-y-2 border-t border-mh-border pt-4">
        <p className="text-xs font-semibold text-mh-ink-muted uppercase">Oportunidades</p>
        <ul className="list-disc space-y-1.5 pl-4 text-sm text-mh-ink-muted">
          {opportunities.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

export default function CompetitorChangesPanel({
  businessUnitFilter,
  equipamientosCompetitors,
  mundoHogarCompetitors,
}: {
  businessUnitFilter: string;
  equipamientosCompetitors: Competitor[];
  mundoHogarCompetitors: Competitor[];
}) {
  const showEquipamientos = businessUnitFilter === "" || businessUnitFilter === EQUIPAMIENTOS_MH_ID;
  const showMundoHogar = businessUnitFilter === "" || businessUnitFilter === MUNDO_HOGAR_ID;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {showEquipamientos && (
        <BusinessBlock
          title="MH Equipamientos"
          competitors={equipamientosCompetitors}
          opportunities={OPPORTUNITIES.equipamientos}
        />
      )}
      {showMundoHogar && (
        <BusinessBlock
          title="Mundo Hogar"
          competitors={mundoHogarCompetitors}
          opportunities={OPPORTUNITIES.mundoHogar}
        />
      )}
    </div>
  );
}
