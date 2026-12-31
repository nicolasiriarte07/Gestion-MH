const CHART_WIDTH = 640;
const CHART_HEIGHT = 200;
const PADDING_LEFT = 50;
const PADDING_BOTTOM = 26;
const PADDING_TOP = 12;
const PADDING_RIGHT = 10;
const GRID_STEPS = 4;

export type CajaChartBar = { label: string; ingresos: number; egresos: number };

function formatAxisValue(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(0)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

// Barras agrupadas (ingresos verde, egresos rojo) por día.
export default function IatsiCajaChart({ bars }: { bars: CajaChartBar[] }) {
  if (bars.length === 0) {
    return (
      <div className="flex h-52 items-center justify-center text-sm text-mh-ink-muted">
        Sin movimientos de caja en este período.
      </div>
    );
  }

  const plotWidth = CHART_WIDTH - PADDING_LEFT - PADDING_RIGHT;
  const plotHeight = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  const max = Math.max(...bars.map((b) => Math.max(b.ingresos, b.egresos)), 1);

  const slotWidth = plotWidth / bars.length;
  const barWidth = Math.min(14, slotWidth * 0.28);

  function yFor(value: number): number {
    return PADDING_TOP + plotHeight - (value / max) * plotHeight;
  }

  const gridValues = Array.from({ length: GRID_STEPS + 1 }, (_, i) => (max / GRID_STEPS) * i);
  const labelStride = Math.max(1, Math.ceil(bars.length / 10));

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <svg width={CHART_WIDTH} height={CHART_HEIGHT} viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="min-w-[560px]">
          {gridValues.map((g, i) => (
            <g key={`grid-${i}`}>
              <line x1={PADDING_LEFT} x2={CHART_WIDTH - PADDING_RIGHT} y1={yFor(g)} y2={yFor(g)} stroke="#eef0f4" strokeDasharray="4 4" />
              <text x={PADDING_LEFT - 8} y={yFor(g) + 3} textAnchor="end" fontSize={10} fill="#9aa1ae">
                {formatAxisValue(g)}
              </text>
            </g>
          ))}

          {bars.map((b, i) => {
            const slotCenter = PADDING_LEFT + slotWidth * i + slotWidth / 2;
            const ingresoHeight = Math.max(1, plotHeight - (yFor(b.ingresos) - PADDING_TOP));
            const egresoHeight = Math.max(1, plotHeight - (yFor(b.egresos) - PADDING_TOP));
            return (
              <g key={`bars-${i}`}>
                <rect x={slotCenter - barWidth - 1} y={yFor(b.ingresos)} width={barWidth} height={ingresoHeight} rx={2} fill="#059669">
                  <title>{`${b.label} · Ingresos: ${formatAxisValue(b.ingresos)}`}</title>
                </rect>
                <rect x={slotCenter + 1} y={yFor(b.egresos)} width={barWidth} height={egresoHeight} rx={2} fill="#dc2626">
                  <title>{`${b.label} · Egresos: ${formatAxisValue(b.egresos)}`}</title>
                </rect>
              </g>
            );
          })}

          {bars.map((b, i) => {
            if (i % labelStride !== 0 && i !== bars.length - 1) return null;
            const slotCenter = PADDING_LEFT + slotWidth * i + slotWidth / 2;
            return (
              <text key={`label-${i}`} x={slotCenter} y={CHART_HEIGHT - 8} textAnchor="middle" fontSize={10} fill="#9aa1ae">
                {b.label}
              </text>
            );
          })}
        </svg>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-mh-ink-muted">
          <span className="h-2.5 w-2.5 shrink-0 rounded-sm bg-emerald-600" /> Ingresos
        </div>
        <div className="flex items-center gap-1.5 text-xs font-medium text-mh-ink-muted">
          <span className="h-2.5 w-2.5 shrink-0 rounded-sm bg-red-600" /> Egresos
        </div>
      </div>
    </div>
  );
}
