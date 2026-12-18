"use client";

import Drawer from "@/components/ds/Drawer";
import Badge from "@/components/ds/Badge";
import type { Competitor, CompetitorFinancing } from "@/lib/types";
import { EQUIPAMIENTOS_MH_ID, businessUnitLabel } from "./competitorHelpers";

function DetailBlock({ title, text }: { title: string; text: string | null }) {
  return (
    <div>
      <p className="text-xs font-semibold text-mh-ink-muted uppercase">{title}</p>
      <p className="mt-1 text-sm text-mh-ink">{text ?? "—"}</p>
    </div>
  );
}

export default function CompetitorFinancingDetail({
  competitor,
  financing,
  onClose,
}: {
  competitor: Competitor | null;
  financing: CompetitorFinancing | null;
  onClose: () => void;
}) {
  return (
    <Drawer open={competitor !== null} onClose={onClose}>
      {competitor && (
        <div className="flex h-full flex-col">
          <div className="border-b border-mh-border p-6">
            <Badge tone={competitor.business_unit_id === EQUIPAMIENTOS_MH_ID ? "blue" : "pink"}>
              {businessUnitLabel(competitor.business_unit_id)}
            </Badge>
            <p className="mt-2 text-lg font-extrabold text-mh-ink">{competitor.name}</p>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-6">
            {!financing ? (
              <p className="text-sm text-mh-ink-muted">
                Todavía no hay datos de financiación cargados para este competidor.
              </p>
            ) : (
              <>
                <DetailBlock title="Financiación" text={financing.financing_summary} />
                <DetailBlock title="Envío" text={financing.shipping_summary} />
                <DetailBlock title="Posicionamiento de precios" text={financing.price_positioning} />
                <DetailBlock title="Promo destacada" text={financing.promo_highlight} />
                <DetailBlock title="Fuente" text={financing.source} />
              </>
            )}
          </div>
        </div>
      )}
    </Drawer>
  );
}
