"use client";

import { Search, X } from "lucide-react";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";
import type { ClienteStatus } from "./aggregate";
import { clienteStatusLabel } from "./clienteStatus";

export type ClienteSort = "facturacion" | "nombre" | "ultima_compra";

const STATUS_OPTIONS: ClienteStatus[] = ["vip", "frecuente", "nuevo", "activo", "inactivo"];

export default function ClienteFilterBar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  onClear,
}: {
  search: string;
  onSearchChange: (v: string) => void;
  status: ClienteStatus | "";
  onStatusChange: (v: ClienteStatus | "") => void;
  sort: ClienteSort;
  onSortChange: (v: ClienteSort) => void;
  onClear: () => void;
}) {
  const hasFilters = search !== "" || status !== "" || sort !== "facturacion";

  return (
    <div className="font-inter flex flex-wrap items-center gap-3 rounded-2xl border border-mh-border bg-mh-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="min-w-[240px] flex-1">
        <Input
          icon={<Search size={16} />}
          type="text"
          placeholder="Buscar cliente..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
      </div>

      <div className="w-48">
        <Select value={status} onChange={(e) => onStatusChange(e.target.value as ClienteStatus | "")}>
          <option value="">Estado: todos</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {clienteStatusLabel(s)}
            </option>
          ))}
        </Select>
      </div>

      <div className="w-56">
        <Select value={sort} onChange={(e) => onSortChange(e.target.value as ClienteSort)}>
          <option value="facturacion">Ordenar: mayor facturación</option>
          <option value="nombre">Ordenar: nombre (A-Z)</option>
          <option value="ultima_compra">Ordenar: última compra</option>
        </Select>
      </div>

      {hasFilters && (
        <Button variant="ghost" icon={<X size={14} />} onClick={onClear}>
          Limpiar filtros
        </Button>
      )}
    </div>
  );
}
