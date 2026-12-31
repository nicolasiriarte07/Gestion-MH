"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUp, ArrowDown, Wallet, ShoppingBag, Receipt, Package, Upload, ListChecks, type LucideIcon } from "lucide-react";
import { formatCurrency } from "@/lib/currency";
import { BUSINESS_UNIT_COLORS } from "@/lib/businessUnitColors";
import IconTile, { type IconTone } from "@/components/ds/IconTile";
import { buttonClasses } from "@/components/ds/Button";
import PeriodFilter from "./PeriodFilter";
import { PieChart } from "./PieChart";
import type { BreakdownRow } from "./BreakdownCard";
import type { VentasEquipoKpis } from "../_iatsi/fetchIatsiVentasEquipo";
import type { IatsiTopCategoriaEquipo, IatsiTopMarcaEquipo, IatsiTopProductoEquipo } from "@/lib/types";
import IatsiSalesChart, { type SalesChartBar } from "../_iatsi/IatsiSalesChart";
import IatsiRankingTable, { type IatsiRankingRow } from "../_iatsi/IatsiRankingTable";
import { formatInt } from "../_iatsi/iatsiHelpers";

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.16 } } };

function DeltaBadge({ delta }: { delta: number | null }) {
  if (delta === null) return null;
  const rounded = Math.round(delta);
  const isPositive = rounded > 0;
  const isNegative = rounded < 0;

  return (
    <span
      className={`inline-flex items-center gap-0.5 text-sm font-semibold ${
        isPositive ? "text-emerald-600" : isNegative ? "text-red-500" : "text-mh-ink-muted"
      }`}
    >
      {isPositive && <ArrowUp size={14} />}
      {isNegative && <ArrowDown size={14} />}
      {Math.abs(rounded)}%
    </span>
  );
}

function StatTile({
  icon,
  tone,
  label,
  value,
  delta,
  sublabel,
}: {
  icon: LucideIcon;
  tone: IconTone;
  label: string;
  value: string;
  delta?: number | null;
  sublabel?: string;
}) {
  return (
    <div className="font-inter min-w-0 rounded-2xl border border-mh-border bg-mh-surface p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-center gap-4">
        <IconTile icon={icon} tone={tone} />
        <p className="text-sm font-medium text-mh-ink-muted">{label}</p>
      </div>
      <p className="tabular-nums-mh mt-4 text-[2rem] leading-none font-extrabold tracking-tight text-mh-ink">{value}</p>
      {sublabel && <p className="mt-2 text-xs font-medium text-mh-ink-muted">{sublabel}</p>}
      {delta !== undefined && delta !== null && (
        <div className="mt-3">
          <DeltaBadge delta={delta} />
        </div>
      )}
    </div>
  );
}

export default function VentasDashboard({
  totalLines,
  from,
  to,
  kpis,
  chartBars,
  byBusinessUnitRows,
  topProductos,
  topCategorias,
  topMarcas,
}: {
  totalLines: number;
  from: string;
  to: string;
  kpis: VentasEquipoKpis;
  chartBars: SalesChartBar[];
  byBusinessUnitRows: BreakdownRow[];
  topProductos: IatsiTopProductoEquipo[];
  topCategorias: IatsiTopCategoriaEquipo[];
  topMarcas: IatsiTopMarcaEquipo[];
}) {
  const [rankingTab, setRankingTab] = useState<"productos" | "categorias" | "marcas">("productos");

  const rankingRows: IatsiRankingRow[] = useMemo(() => {
    if (rankingTab === "productos") {
      return topProductos.map((p) => ({
        key: p.codigo_articulo,
        label: p.descripcion ?? p.codigo_articulo,
        sublabel: [p.marca_nombre, p.codigo_articulo].filter(Boolean).join(" · "),
        unidades_netas: p.unidades_netas,
        venta_sin_iva: p.venta_sin_iva,
        margen_pct: null,
      }));
    }
    if (rankingTab === "categorias") {
      return topCategorias.map((c) => ({
        key: c.categoria_nombre,
        label: c.categoria_nombre,
        unidades_netas: c.unidades_netas,
        venta_sin_iva: c.venta_sin_iva,
        margen_pct: null,
      }));
    }
    return topMarcas.map((m) => ({
      key: m.marca_nombre,
      label: m.marca_nombre,
      unidades_netas: m.unidades_netas,
      venta_sin_iva: m.venta_sin_iva,
      margen_pct: null,
    }));
  }, [rankingTab, topProductos, topCategorias, topMarcas]);

  return (
    <div className="font-inter space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] leading-tight font-extrabold tracking-tight text-mh-ink">Ventas</h1>
          <p className="mt-1 text-sm font-medium text-mh-ink-muted">{totalLines} línea(s) de venta importadas</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/ventas/revisar" className={buttonClasses("secondary")}>
            <ListChecks size={16} />
            Revisar coincidencias
          </Link>
          <Link href="/ventas/import" className={buttonClasses("primary")}>
            <Upload size={16} />
            Importar ventas
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        <PeriodFilter from={from} to={to} />
      </div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
      >
        <motion.div variants={item}>
          <StatTile
            icon={Wallet}
            tone="pink"
            label="Facturación neta"
            value={formatCurrency(kpis.facturacionNeta, "ars")}
            delta={kpis.facturacionNetaDeltaPct}
            sublabel={kpis.facturacionNetaDeltaPct === null ? "Sin datos del año anterior" : "vs. mismo período año anterior"}
          />
        </motion.div>
        <motion.div variants={item}>
          <StatTile
            icon={Receipt}
            tone="blue-light"
            label="Comprobantes"
            value={formatInt(kpis.cantFacturas)}
            sublabel={kpis.cantNotasCredito > 0 ? `${formatInt(kpis.cantNotasCredito)} nota(s) de crédito` : undefined}
          />
        </motion.div>
        <motion.div variants={item}>
          <StatTile
            icon={ShoppingBag}
            tone="blue"
            label="Ticket promedio"
            value={formatCurrency(kpis.ticketPromedio, "ars")}
          />
        </motion.div>
        <motion.div variants={item}>
          <StatTile icon={Package} tone="gray" label="Unidades vendidas" value={formatInt(kpis.unidadesVendidas)} />
        </motion.div>
      </motion.div>

      <div className="font-inter rounded-2xl border border-mh-border bg-mh-surface p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <p className="mb-4 text-sm font-bold text-mh-ink">Evolución de facturación neta</p>
        <IatsiSalesChart bars={chartBars} />
      </div>

      <PieChart
        title="Por unidad de negocio"
        rows={byBusinessUnitRows}
        metric="facturacion"
        currency="ars"
        colorMap={BUSINESS_UNIT_COLORS}
      />

      <div className="space-y-3">
        <div className="font-inter inline-flex gap-1 rounded-2xl border border-mh-border bg-mh-surface p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          {(
            [
              { key: "productos", label: "Top productos" },
              { key: "categorias", label: "Top rubros" },
              { key: "marcas", label: "Top marcas" },
            ] as const
          ).map((t) => (
            <button
              key={t.key}
              onClick={() => setRankingTab(t.key)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
                rankingTab === t.key ? "bg-mh-pink text-white" : "text-mh-ink-muted hover:bg-slate-50 hover:text-mh-ink"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <IatsiRankingTable
          title={rankingTab === "productos" ? "Top productos" : rankingTab === "categorias" ? "Top rubros" : "Top marcas"}
          rows={rankingRows}
          showMargin={false}
        />
      </div>
    </div>
  );
}
