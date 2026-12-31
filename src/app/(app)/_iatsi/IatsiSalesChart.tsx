const CHART_WIDTH = 720;
const CHART_HEIGHT = 240;
const PADDING_LEFT = 50;
const PADDING_BOTTOM = 28;
const PADDING_TOP = 12;
const PADDING_RIGHT = 10;
const GRID_STEPS = 4;

export type SalesChartBar = { label: string; value: number; comparisonValue?: number };

function formatAxisValue(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(0)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value.toFixed(0)}`;
}

// Barras de facturación neta por día o mes (según el bucket que elija
// el que llama), con una línea punteada opcional superpuesta para "el
// mismo período del año anterior".
export default function IatsiSalesChart({ bars }: { bars: SalesChartBar[] }) {
  if (bars.length === 0) {
    return (
      <div className="flex h-60 items-center justify-center text-sm text-mh-ink-muted">
        Todavía no hay ventas cargadas para este período.
      </div>
    );
  }

  const plotWidth = CHART_WIDTH - PADDING_LEFT - PADDING_RIGHT;
  const plotHeight = CHART_HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  const max = Math.max(...bars.map((b) => Math.max(b.value, b.comparisonValue ?? 0)), 1);
  const hasComparison = bars.some((b) => b.comparisonValue !== undefined);

  const slotWidth = plotWidth / bars.length;
  const barWidth = Math.min(32, slotWidth * 0.55);

  function xCenterFor(i: number): number {
    return PADDING_LEFT + slotWidth * i + slotWidth / 2;
  }
  function yFor(value: number): number {
    return PADDING_TOP + plotHeight - (value / max) * plotHeight;
  }

  const gridValues = Array.from({ length: GRID_STEPS + 1 }, (_, i) => (max / GRID_STEPS) * i);
  const labelStride = Math.max(1, Math.ceil(bars.length / 10));

  const linePath = hasComparison
    ? bars
        .map((b, i) => `${i === 0 ? "M" : "L"} ${xCenterFor(i).toFixed(1)} ${yFor(b.comparisonValue ?? 0).toFixed(1)}`)
        .join(" ")
    : "";

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <svg width={CHART_WIDTH} height={CHART_HEIGHT} viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="min-w-[560px]">
          {gridValues.map((g, i) => (
            <g key={`grid-${i}`}>
              <line
                x1={PADDING_LEFT}
                x2={CHART_WIDTH - PADDING_RIGHT}
                y1={yFor(g)}
                y2={yFor(g)}
                stroke="#eef0f4"
                strokeDasharray="4 4"
              />
              <text x={PADDING_LEFT - 8} y={yFor(g) + 3} textAnchor="end" fontSize={10} fill="#9aa1ae">
                {formatAxisValue(g)}
              </text>
            </g>
          ))}

          {bars.map((b, i) => {
            const barHeight = Math.max(1, plotHeight - (yFor(b.value) - PADDING_TOP));
            return (
              <rect
                key={`bar-${i}`}
                x={xCenterFor(i) - barWidth / 2}
                y={yFor(b.value)}
                width={barWidth}
                height={barHeight}
                rx={3}
                fill="#f3437e"
              >
                <title>{`${b.label}: ${formatAxisValue(b.value)}`}</title>
              </rect>
            );
          })}

          {hasComparison && (
            <path d={linePath} fill="none" stroke="#00429c" strokeWidth={2} strokeDasharray="5 3" strokeLinecap="round" />
          )}

          {bars.map((b, i) => {
            if (i % labelStride !== 0 && i !== bars.length - 1) return null;
            return (
              <text key={`label-${i}`} x={xCenterFor(i)} y={CHART_HEIGHT - 8} textAnchor="middle" fontSize={10} fill="#9aa1ae">
                {b.label}
              </text>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-mh-ink-muted">
          <span className="h-2.5 w-2.5 shrink-0 rounded-sm bg-mh-pink" />
          Facturación neta
        </div>
        {hasComparison && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-mh-ink-muted">
            <span className="h-0.5 w-3 shrink-0 bg-mh-blue" />
            Mismo período año anterior
          </div>
        )}
      </div>
    </div>
  );
}
