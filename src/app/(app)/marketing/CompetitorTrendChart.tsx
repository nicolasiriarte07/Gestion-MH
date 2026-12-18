const CHART_WIDTH = 640;
const CHART_HEIGHT = 220;
const PADDING_LEFT = 32;
const PADDING_BOTTOM = 24;
const PADDING_TOP = 12;
const PADDING_RIGHT = 10;
const GRID_STEPS = 4;

export type TrendSeries = {
  id: string;
  label: string;
  color: string;
  points: { date: string; value: number }[];
};

function formatDayLabel(iso: string): string {
  const date = new Date(`${iso}T00:00:00`);
  return date.toLocaleDateString("es-AR", { day: "2-digit", month: "short" });
}

// Evolución de anuncios activos por competidor a lo largo de los
// relevamientos semanales: mismo esqueleto SVG que AreaLineChart.tsx,
// pero varias series sin relleno (el relleno de varias áreas
// superpuestas se ve sucio) y con leyenda abajo — una línea por
// competidor, mismo color que su barra en CompetitorBarChart.
export default function CompetitorTrendChart({ series }: { series: TrendSeries[] }) {
  const allDates = [...new Set(series.flatMap((s) => s.points.map((p) => p.date)))].sort();

  if (allDates.length < 2) {
    return (
      <div className="flex h-56 items-center justify-center text-sm text-mh-ink-muted">
        Todavía no hay suficiente historial para graficar una evolución.
      </div>
    );
  }

  const plotWidth = CHART_WIDTH - PADDING_LEFT - PADDING_RIGHT;
  const plotHeight = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  const max = Math.max(...series.flatMap((s) => s.points.map((p) => p.value)), 1);

  function xFor(dateIndex: number): number {
    return allDates.length > 1
      ? PADDING_LEFT + (dateIndex / (allDates.length - 1)) * plotWidth
      : PADDING_LEFT + plotWidth / 2;
  }
  function yFor(value: number): number {
    return PADDING_TOP + plotHeight - (value / max) * plotHeight;
  }

  const gridValues = Array.from({ length: GRID_STEPS + 1 }, (_, i) => Math.round((max / GRID_STEPS) * i));
  const labelStride = Math.max(1, Math.ceil(allDates.length / 7));

  const plottedSeries = series.map((s) => {
    const points = s.points
      .map((p) => ({ ...p, dateIndex: allDates.indexOf(p.date) }))
      .sort((a, b) => a.dateIndex - b.dateIndex);
    const path = points
      .map((p, i) => `${i === 0 ? "M" : "L"} ${xFor(p.dateIndex).toFixed(1)} ${yFor(p.value).toFixed(1)}`)
      .join(" ");
    return { ...s, points, path };
  });

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <svg
          width={CHART_WIDTH}
          height={CHART_HEIGHT}
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          className="min-w-[480px]"
        >
          {gridValues.map((g) => (
            <g key={g}>
              <line
                x1={PADDING_LEFT}
                x2={CHART_WIDTH - PADDING_RIGHT}
                y1={yFor(g)}
                y2={yFor(g)}
                stroke="#eef0f4"
                strokeDasharray="4 4"
              />
              <text x={PADDING_LEFT - 6} y={yFor(g) + 3} textAnchor="end" fontSize={10} fill="#9aa1ae">
                {g}
              </text>
            </g>
          ))}

          {plottedSeries.map((s) => (
            <g key={s.id}>
              <path d={s.path} fill="none" stroke={s.color} strokeWidth={2.25} strokeLinejoin="round" strokeLinecap="round" />
              {s.points.map((p) => (
                <circle key={`${s.id}-${p.date}`} cx={xFor(p.dateIndex)} cy={yFor(p.value)} r={3} fill={s.color}>
                  <title>{`${s.label} · ${formatDayLabel(p.date)}: ${p.value}`}</title>
                </circle>
              ))}
            </g>
          ))}

          {allDates.map((date, i) => {
            if (i % labelStride !== 0 && i !== allDates.length - 1) return null;
            const anchor = i === 0 ? "start" : i === allDates.length - 1 ? "end" : "middle";
            return (
              <text key={date} x={xFor(i)} y={CHART_HEIGHT - 6} textAnchor={anchor} fontSize={10} fill="#9aa1ae">
                {formatDayLabel(date)}
              </text>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {series.map((s) => (
          <div key={s.id} className="flex items-center gap-1.5 text-xs font-medium text-mh-ink-muted">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
            {s.label}
          </div>
        ))}
      </div>
    </div>
  );
}
