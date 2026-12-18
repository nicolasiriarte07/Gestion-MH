"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, ChevronDown, ChevronUp, ExternalLink, History } from "lucide-react";
import Card from "@/components/ds/Card";
import Badge, { type BadgeTone } from "@/components/ds/Badge";
import Button from "@/components/ds/Button";
import IconTile from "@/components/ds/IconTile";
import type { Competitor, CompetitorAlert, CompetitorAlertSeverity } from "@/lib/types";
import { ALERT_TYPE_LABELS, businessUnitLabel, formatDateTimeAR } from "./competitorHelpers";
import { setCompetitorAlertRead } from "./actions";

const SEVERITY_ORDER: Record<CompetitorAlertSeverity, number> = { alta: 0, media: 1 };
const SEVERITY_BADGE_TONE: Record<CompetitorAlertSeverity, BadgeTone> = { alta: "red", media: "amber" };
// Tokens mh-danger-light/mh-warning-light (no bg-red-50/bg-amber-50
// fijos): esos son estáticos y no se repintan en modo oscuro, lo que
// dejaba el título (text-mh-ink, casi blanco en oscuro) invisible sobre
// un rosado/amarillo que seguía siendo claro.
const SEVERITY_CARD_CLASSES: Record<CompetitorAlertSeverity, string> = {
  alta: "border-mh-danger/25 bg-mh-danger-light",
  media: "border-mh-warning/25 bg-mh-warning-light",
};

function AlertRow({
  alert,
  competitorName,
  showBusinessBadge,
  muted,
  saving,
  error,
  onToggleRead,
}: {
  alert: CompetitorAlert;
  competitorName: string | null;
  showBusinessBadge: boolean;
  muted: boolean;
  saving: boolean;
  error: string | null;
  onToggleRead: () => void;
}) {
  return (
    <div
      className={`rounded-xl border p-4 ${muted ? "border-mh-border bg-mh-bg opacity-75" : SEVERITY_CARD_CLASSES[alert.severity]}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="gray">{ALERT_TYPE_LABELS[alert.alert_type]}</Badge>
            <Badge tone={SEVERITY_BADGE_TONE[alert.severity]}>{alert.severity === "alta" ? "Alta" : "Media"}</Badge>
            {showBusinessBadge && <Badge tone="blue">{businessUnitLabel(alert.business_unit_id)}</Badge>}
            {competitorName && <span className="text-sm font-semibold text-mh-ink">{competitorName}</span>}
          </div>
          <p className="text-sm font-bold text-mh-ink">{alert.title}</p>
          {alert.detail && <p className="text-sm text-mh-ink-muted">{alert.detail}</p>}
          <div className="flex flex-wrap items-center gap-3 text-xs text-mh-ink-muted">
            <span>{formatDateTimeAR(alert.detected_at)}</span>
            {alert.source_url && (
              <a
                href={alert.source_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-mh-pink hover:underline"
              >
                <ExternalLink size={12} /> Ver fuente
              </a>
            )}
          </div>
          {error && <p className="text-xs font-medium text-red-700">{error}</p>}
        </div>
        <Button variant="secondary" size="sm" disabled={saving} onClick={onToggleRead} className="shrink-0">
          {saving ? "Guardando..." : alert.is_read ? "Marcar como no leída" : "Marcar como leída"}
        </Button>
      </div>
    </div>
  );
}

// Panel de alertas fuertes, arriba de las sub-pestañas de Competencia:
// respeta el selector de negocio compartido, pero vive un nivel por
// encima de las pestañas para verse desde cualquiera de las tres. Única
// escritura permitida en toda la sección Competencia: is_read.
export default function CompetitorAlertsPanel({
  alerts,
  competitors,
  businessUnitFilter,
}: {
  alerts: CompetitorAlert[];
  competitors: Competitor[];
  businessUnitFilter: string;
}) {
  const [rows, setRows] = useState<CompetitorAlert[]>(alerts);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const [showAllUnread, setShowAllUnread] = useState(false);
  const [showRead, setShowRead] = useState(false);

  const competitorById = useMemo(() => new Map(competitors.map((c) => [c.id, c])), [competitors]);

  const filteredRows = useMemo(
    () => (businessUnitFilter ? rows.filter((a) => a.business_unit_id === businessUnitFilter) : rows),
    [rows, businessUnitFilter]
  );

  const unread = useMemo(
    () =>
      filteredRows
        .filter((a) => !a.is_read)
        .sort(
          (a, b) =>
            SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity] || b.detected_at.localeCompare(a.detected_at)
        ),
    [filteredRows]
  );

  const read = useMemo(
    () => filteredRows.filter((a) => a.is_read).sort((a, b) => b.detected_at.localeCompare(a.detected_at)),
    [filteredRows]
  );

  const visibleUnread = showAllUnread ? unread : unread.slice(0, 3);
  const showBusinessBadge = businessUnitFilter === "";

  function setSaving(id: string, saving: boolean) {
    setSavingIds((prev) => {
      const next = new Set(prev);
      if (saving) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function setRowError(id: string, message: string | null) {
    setErrors((prev) => {
      const next = { ...prev };
      if (message) next[id] = message;
      else delete next[id];
      return next;
    });
  }

  async function handleToggleRead(alert: CompetitorAlert) {
    setSaving(alert.id, true);
    setRowError(alert.id, null);
    const result = await setCompetitorAlertRead(alert.id, !alert.is_read);
    setSaving(alert.id, false);

    if (result.error) {
      setRowError(alert.id, "No se pudo guardar el cambio. Probá de nuevo.");
      return;
    }
    setRows((prev) => prev.map((a) => (a.id === alert.id ? { ...a, is_read: !alert.is_read } : a)));
  }

  return (
    <Card className="font-inter">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <IconTile icon={AlertTriangle} tone={unread.length > 0 ? "red" : "gray"} size={40} />
          <div>
            <p className="text-sm font-bold text-mh-ink">Alertas fuertes</p>
            <p className="text-xs text-mh-ink-muted">
              {unread.length > 0 ? `${unread.length} sin leer` : "Sin alertas nuevas"}
            </p>
          </div>
        </div>
        {read.length > 0 && (
          <Button variant="ghost" size="sm" icon={<History size={14} />} onClick={() => setShowRead((v) => !v)}>
            {showRead ? "Ocultar alertas leídas" : "Ver alertas leídas"}
          </Button>
        )}
      </div>

      {unread.length === 0 ? (
        <p className="text-sm text-mh-ink-muted">No hay alertas nuevas de la competencia.</p>
      ) : (
        <div className="space-y-3">
          {visibleUnread.map((alert) => (
            <AlertRow
              key={alert.id}
              alert={alert}
              competitorName={alert.competitor_id ? (competitorById.get(alert.competitor_id)?.name ?? null) : null}
              showBusinessBadge={showBusinessBadge}
              muted={false}
              saving={savingIds.has(alert.id)}
              error={errors[alert.id] ?? null}
              onToggleRead={() => handleToggleRead(alert)}
            />
          ))}
          {unread.length > 3 && (
            <Button
              variant="secondary"
              size="sm"
              icon={showAllUnread ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              onClick={() => setShowAllUnread((v) => !v)}
            >
              {showAllUnread ? "Ver menos" : `Ver todas (${unread.length})`}
            </Button>
          )}
        </div>
      )}

      {showRead && (
        <div className="mt-5 space-y-3 border-t border-mh-border pt-4">
          <p className="text-xs font-semibold tracking-wide text-mh-ink-muted uppercase">Alertas leídas</p>
          {read.length === 0 ? (
            <p className="text-sm text-mh-ink-muted">Todavía no marcaste ninguna alerta como leída.</p>
          ) : (
            read.map((alert) => (
              <AlertRow
                key={alert.id}
                alert={alert}
                competitorName={alert.competitor_id ? (competitorById.get(alert.competitor_id)?.name ?? null) : null}
                showBusinessBadge={showBusinessBadge}
                muted
                saving={savingIds.has(alert.id)}
                error={errors[alert.id] ?? null}
                onToggleRead={() => handleToggleRead(alert)}
              />
            ))
          )}
        </div>
      )}
    </Card>
  );
}
