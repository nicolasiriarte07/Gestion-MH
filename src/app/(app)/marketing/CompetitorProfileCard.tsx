import { ExternalLink, Info } from "lucide-react";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import type { Competitor, CompetitorSocialProfile } from "@/lib/types";
import {
  EQUIPAMIENTOS_MH_ID,
  ORGANIC_FORMAT_LABELS,
  businessUnitLabel,
  formatCountOrDash,
  formatPerWeekOrDash,
} from "./competitorHelpers";

export default function CompetitorProfileCard({
  competitor,
  profile,
  hasPosts,
}: {
  competitor: Competitor;
  profile: CompetitorSocialProfile | null;
  hasPosts: boolean;
}) {
  return (
    <Card className="font-inter space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate font-bold text-mh-ink">{competitor.name}</p>
        <Badge tone={competitor.business_unit_id === EQUIPAMIENTOS_MH_ID ? "blue" : "pink"}>
          {businessUnitLabel(competitor.business_unit_id)}
        </Badge>
      </div>

      {!profile?.handle ? (
        <p className="text-sm font-medium text-mh-ink-muted">Cuenta de Instagram sin confirmar</p>
      ) : profile.profile_url ? (
        <a
          href={profile.profile_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-semibold text-mh-pink hover:underline"
        >
          {profile.handle}
          <ExternalLink size={12} />
        </a>
      ) : (
        <p className="text-sm font-semibold text-mh-ink">{profile.handle}</p>
      )}

      {profile && (
        <>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <p className="text-xs font-semibold text-mh-ink-muted">Seguidores</p>
              <p className="tabular-nums-mh font-bold text-mh-ink">{formatCountOrDash(profile.followers_count)}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-mh-ink-muted">Posteos totales</p>
              <p className="tabular-nums-mh font-bold text-mh-ink">{formatCountOrDash(profile.posts_count)}</p>
            </div>
          </div>

          <p className="text-sm">
            <span className="font-semibold text-mh-ink">{formatPerWeekOrDash(profile.posts_per_week)}</span>
          </p>

          {(profile.top_formats ?? []).length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {(profile.top_formats ?? []).map((f) => (
                <Badge key={f} tone="gray">
                  {ORGANIC_FORMAT_LABELS[f]}
                </Badge>
              ))}
            </div>
          )}

          {(profile.main_themes ?? []).length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {(profile.main_themes ?? []).map((t) => (
                <span
                  key={t}
                  className="rounded-full bg-mh-pink-light px-2 py-0.5 text-[11px] font-semibold text-mh-pink"
                >
                  {t}
                </span>
              ))}
            </div>
          )}

          {profile.organic_summary && <p className="text-sm text-mh-ink-muted">{profile.organic_summary}</p>}

          {profile.notes && (
            <p className="flex items-start gap-1 text-xs text-mh-ink-muted">
              <Info size={12} className="mt-0.5 shrink-0" />
              {profile.notes}
            </p>
          )}
        </>
      )}

      {!hasPosts && (
        <p className="border-t border-mh-border pt-2 text-xs text-mh-ink-muted">
          Todavía no hay posteos orgánicos cargados.
        </p>
      )}
    </Card>
  );
}
