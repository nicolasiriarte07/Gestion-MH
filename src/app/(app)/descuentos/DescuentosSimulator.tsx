"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Card from "@/components/ds/Card";
import Input from "@/components/ds/Input";
import type { Product } from "@/lib/types";
import { formatCurrency } from "@/lib/currency";

const COMISION_TIENDANUBE_PCT = 1;
const IIBB_PCT = 3;

const FINANCIAL_COST_OPTIONS = [
  { key: "mp_debito", label: "MP débito", pct: 4.3 },
  { key: "mp_2_cuotas", label: "MP 2 cuotas", pct: 15.78 },
  { key: "mp_3_cuotas", label: "MP 3 cuotas", pct: 18.7 },
  { key: "go_cuotas", label: "GO Cuotas", pct: 9.9 },
  { key: "transferencia", label: "Transferencia", pct: 10 },
] as const;

const PRODUCTS_PER_PAGE = 20;

function formatPct(value: number): string {
  return `${value.toFixed(1).replace(".", ",")}%`;
}

function netProfitFor(
  priceWeb: number,
  cost: number,
  discountPct: number,
  financialPct: number
): { amount: number; marginPct: number } {
  const discountedPrice = priceWeb * (1 - discountPct / 100);
  const tn = (discountedPrice * COMISION_TIENDANUBE_PCT) / 100;
  const iibb = (discountedPrice * IIBB_PCT) / 100;
  const financial = (discountedPrice * financialPct) / 100;
  const amount = discountedPrice - cost - tn - iibb - financial;
  const marginPct = discountedPrice > 0 ? (amount / discountedPrice) * 100 : 0;
  return { amount, marginPct };
}

export default function DescuentosSimulator({
  products,
}: {
  products: Product[];
}) {
  const [discountPct, setDiscountPct] = useState(0);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase();
    if (!needle) return products;
    return products.filter(
      (p) =>
        p.sku.toLowerCase().includes(needle) ||
        p.description.toLowerCase().includes(needle)
    );
  }, [products, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pagedProducts = filtered.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  );

  return (
    <div className="font-inter space-y-4">
      <Card padding="sm" className="flex flex-wrap items-end gap-4">
        <label className="block text-sm">
          <span className="mb-1 block font-semibold text-mh-ink">
            Descuento a aplicar (%)
          </span>
          <div className="w-32">
            <Input
              type="number"
              step="1"
              min="0"
              max="100"
              value={discountPct}
              onChange={(e) => setDiscountPct(Number(e.target.value) || 0)}
            />
          </div>
        </label>
        <label className="block flex-1 text-sm">
          <span className="mb-1 block font-semibold text-mh-ink">
            Buscar producto
          </span>
          <div className="max-w-md">
            <Input
              type="text"
              placeholder="Buscar por código o descripción..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </label>
        <p className="text-sm text-mh-ink-muted">
          {filtered.length} producto(s) con Costo cargado
        </p>
      </Card>

      <Card padding="none" className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-mh-border bg-mh-bg text-left text-xs font-semibold tracking-wide text-mh-ink-muted uppercase">
                <th className="px-4 py-2">Producto</th>
                <th className="px-4 py-2 text-right">Costo</th>
                <th className="px-4 py-2 text-right">P. Web</th>
                {FINANCIAL_COST_OPTIONS.map((option) => (
                  <th key={option.key} className="px-4 py-2 text-right">
                    {option.label} ({formatPct(option.pct)})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pagedProducts.map((product) => (
                <tr key={product.id} className="border-b border-mh-border/70">
                  <td className="px-4 py-2">
                    <p className="font-bold text-mh-ink">
                      {product.description}
                    </p>
                    <p className="text-xs text-mh-ink-muted">{product.sku}</p>
                  </td>
                  <td className="tabular-nums-mh px-4 py-2 text-right text-mh-ink">
                    {formatCurrency(product.cost)}
                  </td>
                  <td className="tabular-nums-mh px-4 py-2 text-right text-mh-ink">
                    {formatCurrency(product.price_web)}
                  </td>
                  {FINANCIAL_COST_OPTIONS.map((option) => {
                    const { amount, marginPct } = netProfitFor(
                      product.price_web,
                      product.cost,
                      discountPct,
                      option.pct
                    );
                    const colorClass =
                      amount >= 0 ? "text-emerald-600" : "text-red-600";
                    return (
                      <td key={option.key} className="tabular-nums-mh px-4 py-2 text-right">
                        <p className={`font-semibold ${colorClass}`}>
                          {formatCurrency(amount)}
                        </p>
                        <p className={`text-xs ${colorClass}`}>
                          {formatPct(marginPct)}
                        </p>
                      </td>
                    );
                  })}
                </tr>
              ))}
              {pagedProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={3 + FINANCIAL_COST_OPTIONS.length}
                    className="px-4 py-8 text-center text-mh-ink-muted"
                  >
                    No hay productos que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <div className="flex items-center justify-between border-t border-mh-border px-4 py-3 text-xs text-mh-ink-muted">
            <span>
              Mostrando {(currentPage - 1) * PRODUCTS_PER_PAGE + 1}–
              {Math.min(currentPage * PRODUCTS_PER_PAGE, filtered.length)} de{" "}
              {filtered.length} producto(s)
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="rounded-lg p-1.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="px-2 text-sm font-semibold text-mh-ink">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className="rounded-lg p-1.5 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-30"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
