"use client";

import { useMemo, useState } from "react";
import Card from "@/components/ds/Card";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import { formatCurrency } from "@/lib/currency";
import { parseFlexibleNumber } from "@/lib/excel";

const COMISION_TIENDANUBE_PCT = 1;
const IIBB_PCT = 3;

const FINANCIAL_COST_OPTIONS = [
  { key: "mp_debito", label: "MP tarjeta de débito", pct: 4.3 },
  { key: "mp_credito_contado", label: "MP tarjeta de crédito contado", pct: 4.3 },
  { key: "mp_credito_2_si", label: "MP tarjeta de crédito 2 cuotas S/I", pct: 15.78 },
  { key: "mp_credito_3_si", label: "MP tarjeta de crédito 3 cuotas S/I", pct: 18.7 },
  { key: "go_cuotas", label: "GO Cuotas", pct: 9.9 },
  { key: "transferencia", label: "Transferencia", pct: 10 },
] as const;

type FinancialCostKey = (typeof FINANCIAL_COST_OPTIONS)[number]["key"];

const FIXED_COST_DEFAULTS = [
  { key: "publicidad", label: "Publicidad", amount: 500000 },
  { key: "plan_tn", label: "Plan TN", amount: 73000 },
  { key: "herramientas", label: "Herramientas digitales", amount: 8000 },
] as const;

type FixedCostKey = (typeof FIXED_COST_DEFAULTS)[number]["key"];

function formatPct(value: number): string {
  return `${value.toFixed(1).replace(".", ",")}%`;
}

export default function SimuladorWeb({
  defaultCogsPct,
}: {
  defaultCogsPct: number;
}) {
  const [price, setPrice] = useState(200000);
  const [cogsPct, setCogsPct] = useState(Number(defaultCogsPct.toFixed(1)));
  const [financialKey, setFinancialKey] = useState<FinancialCostKey>(
    FINANCIAL_COST_OPTIONS[0].key
  );
  const [fixedCosts, setFixedCosts] = useState<Record<FixedCostKey, number>>(
    () =>
      Object.fromEntries(
        FIXED_COST_DEFAULTS.map((c) => [c.key, c.amount])
      ) as Record<FixedCostKey, number>
  );

  const financialOption = FINANCIAL_COST_OPTIONS.find(
    (o) => o.key === financialKey
  )!;

  const rows = useMemo(
    () => [
      { label: "COGS — Costo del producto", pct: cogsPct },
      { label: "Comisión Tiendanube", pct: COMISION_TIENDANUBE_PCT },
      { label: "IIBB — Ingresos Brutos", pct: IIBB_PCT },
      {
        label: `Costo financiero — ${financialOption.label}`,
        pct: financialOption.pct,
      },
    ],
    [cogsPct, financialOption]
  );

  const totalVariablePct = rows.reduce((sum, r) => sum + r.pct, 0);
  const netProfitPct = 100 - totalVariablePct;
  const totalVariableAmount = (price * totalVariablePct) / 100;
  const netProfitAmount = price - totalVariableAmount;

  const totalFixedCosts = FIXED_COST_DEFAULTS.reduce(
    (sum, c) => sum + fixedCosts[c.key],
    0
  );
  const canBreakEven = netProfitAmount > 0;
  const breakEvenUnits = canBreakEven
    ? Math.ceil(totalFixedCosts / netProfitAmount)
    : null;
  const breakEvenRevenue =
    breakEvenUnits !== null ? breakEvenUnits * price : null;

  function handlePriceBlur(e: React.FocusEvent<HTMLInputElement>) {
    const value = parseFlexibleNumber(e.target.value);
    setPrice(value);
    e.target.value = formatCurrency(value);
  }

  function handleFixedCostBlur(
    key: FixedCostKey,
    e: React.FocusEvent<HTMLInputElement>
  ) {
    const value = parseFlexibleNumber(e.target.value);
    setFixedCosts((prev) => ({ ...prev, [key]: value }));
    e.target.value = formatCurrency(value);
  }

  return (
    <div className="font-inter space-y-4">
      <Card padding="sm" className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-mh-ink">
            Precio de venta
          </span>
          <Input
            type="text"
            inputMode="numeric"
            defaultValue={formatCurrency(price)}
            onFocus={(e) => e.target.select()}
            onBlur={handlePriceBlur}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-mh-ink">
            COGS (%)
          </span>
          <Input
            type="number"
            step="0.1"
            value={cogsPct}
            onChange={(e) => setCogsPct(Number(e.target.value) || 0)}
          />
        </label>
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-mh-ink">
            Costo financiero
          </span>
          <Select
            value={financialKey}
            onChange={(e) => setFinancialKey(e.target.value as FinancialCostKey)}
          >
            {FINANCIAL_COST_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label} ({formatPct(o.pct)})
              </option>
            ))}
          </Select>
        </label>
      </Card>

      <Card padding="none" className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold tracking-wide text-mh-ink-muted uppercase">
              <th className="px-4 py-2">Concepto</th>
              <th className="px-4 py-2 text-right">
                % s/ precio de venta
              </th>
              <th className="px-4 py-2 text-right">Monto ($)</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-mh-border/70 bg-mh-bg/60">
              <td className="px-4 py-2 font-bold text-mh-ink">
                Precio de venta
              </td>
              <td className="tabular-nums-mh px-4 py-2 text-right font-bold text-mh-ink">
                100,0%
              </td>
              <td className="tabular-nums-mh px-4 py-2 text-right font-bold text-mh-ink">
                {formatCurrency(price)}
              </td>
            </tr>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-mh-border/70">
                <td className="px-4 py-2 text-mh-ink">{r.label}</td>
                <td className="tabular-nums-mh px-4 py-2 text-right text-mh-ink">
                  {formatPct(r.pct)}
                </td>
                <td className="tabular-nums-mh px-4 py-2 text-right text-mh-ink">
                  {formatCurrency((price * r.pct) / 100)}
                </td>
              </tr>
            ))}
            <tr className="border-b border-mh-border/70 bg-mh-bg">
              <td className="px-4 py-2 font-bold text-mh-ink">
                Total costos variables
              </td>
              <td className="tabular-nums-mh px-4 py-2 text-right font-bold text-mh-ink">
                {formatPct(totalVariablePct)}
              </td>
              <td className="tabular-nums-mh px-4 py-2 text-right font-bold text-mh-ink">
                {formatCurrency(totalVariableAmount)}
              </td>
            </tr>
            <tr>
              <td className="px-4 py-2 font-bold text-mh-ink">
                Ganancia neta
              </td>
              <td
                className={`tabular-nums-mh px-4 py-2 text-right font-bold ${
                  netProfitPct >= 0 ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {formatPct(netProfitPct)}
              </td>
              <td
                className={`tabular-nums-mh px-4 py-2 text-right font-bold ${
                  netProfitAmount >= 0 ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {formatCurrency(netProfitAmount)}
              </td>
            </tr>
          </tbody>
        </table>
      </Card>

      <Card padding="none" className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold tracking-wide text-mh-ink-muted uppercase">
              <th className="px-4 py-2" colSpan={2}>
                Costos fijos mensuales
              </th>
            </tr>
          </thead>
          <tbody>
            {FIXED_COST_DEFAULTS.map((c) => (
              <tr key={c.key} className="border-b border-mh-border/70">
                <td className="px-4 py-2 text-mh-ink">{c.label}</td>
                <td className="px-4 py-2 text-right">
                  <input
                    type="text"
                    inputMode="numeric"
                    defaultValue={formatCurrency(fixedCosts[c.key])}
                    onFocus={(e) => e.target.select()}
                    onBlur={(e) => handleFixedCostBlur(c.key, e)}
                    className="tabular-nums-mh w-40 rounded-lg border border-transparent px-2 py-1 text-right text-mh-ink hover:border-mh-border focus:border-mh-pink focus:bg-mh-surface focus:outline-none"
                  />
                </td>
              </tr>
            ))}
            <tr className="bg-mh-bg">
              <td className="px-4 py-2 font-bold text-mh-ink">
                Total costos fijos
              </td>
              <td className="tabular-nums-mh px-4 py-2 text-right font-bold text-mh-ink">
                {formatCurrency(totalFixedCosts)}
              </td>
            </tr>
          </tbody>
        </table>
      </Card>

      <Card padding="none" className="overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold tracking-wide text-mh-ink-muted uppercase">
              <th className="px-4 py-2" colSpan={2}>
                Punto de equilibrio mensual
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-mh-border/70">
              <td className="px-4 py-2 text-mh-ink">
                Ganancia neta por unidad vendida
              </td>
              <td
                className={`tabular-nums-mh px-4 py-2 text-right font-bold ${
                  netProfitAmount >= 0 ? "text-emerald-600" : "text-red-600"
                }`}
              >
                {formatCurrency(netProfitAmount)}
              </td>
            </tr>
            {canBreakEven ? (
              <>
                <tr className="border-b border-mh-border/70">
                  <td className="px-4 py-2 font-bold text-mh-ink">
                    Unidades mínimas para cubrir costos fijos
                  </td>
                  <td className="tabular-nums-mh px-4 py-2 text-right font-bold text-mh-ink">
                    {breakEvenUnits} unid./mes
                  </td>
                </tr>
                <tr>
                  <td className="px-4 py-2 font-bold text-mh-ink">
                    Facturación mínima mensual
                  </td>
                  <td className="tabular-nums-mh px-4 py-2 text-right font-bold text-mh-ink">
                    {formatCurrency(breakEvenRevenue ?? 0)}
                  </td>
                </tr>
              </>
            ) : (
              <tr>
                <td className="px-4 py-2 text-red-600" colSpan={2}>
                  Con estos parámetros, cada venta da pérdida — no hay punto
                  de equilibrio posible. Ajustá el precio, el COGS o el
                  costo financiero.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
