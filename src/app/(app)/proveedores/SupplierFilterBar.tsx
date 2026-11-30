"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useTransition } from "react";
import { Search, X } from "lucide-react";
import type { Brand } from "@/lib/types";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";

export default function SupplierFilterBar({
  categories,
  brands,
  cities,
}: {
  categories: string[];
  brands: Brand[];
  cities: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();

  function setParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    startTransition(() => {
      router.push(`${pathname}?${params.toString()}`);
    });
  }

  const hasFilters =
    searchParams.get("q") ||
    searchParams.get("cat") ||
    searchParams.get("brand") ||
    searchParams.get("city") ||
    searchParams.get("status") ||
    searchParams.get("sort");

  return (
    <div className="font-inter flex flex-wrap items-center gap-3 rounded-2xl border border-mh-border bg-mh-surface p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="min-w-[240px] flex-1">
        <Input
          icon={<Search size={16} />}
          type="text"
          placeholder="Buscar proveedor, razón social o CUIT..."
          defaultValue={searchParams.get("q") ?? ""}
          onChange={(e) => setParam("q", e.target.value)}
        />
      </div>

      <div className="w-40">
        <Select defaultValue={searchParams.get("brand") ?? ""} onChange={(e) => setParam("brand", e.target.value)}>
          <option value="">Marca: todas</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </Select>
      </div>

      <div className="w-48">
        <Select defaultValue={searchParams.get("cat") ?? ""} onChange={(e) => setParam("cat", e.target.value)}>
          <option value="">Categoría: todas</option>
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </Select>
      </div>

      <div className="w-44">
        <Select defaultValue={searchParams.get("status") ?? ""} onChange={(e) => setParam("status", e.target.value)}>
          <option value="">Estado: todos</option>
          <option value="active">Activo</option>
          <option value="inactive">Inactivo</option>
          <option value="con_deuda">Con deuda</option>
          <option value="al_dia">Al día</option>
        </Select>
      </div>

      <div className="w-44">
        <Select defaultValue={searchParams.get("city") ?? ""} onChange={(e) => setParam("city", e.target.value)}>
          <option value="">Localidad: todas</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>
      </div>

      <div className="w-56">
        <Select defaultValue={searchParams.get("sort") ?? ""} onChange={(e) => setParam("sort", e.target.value)}>
          <option value="">Ordenar por...</option>
          <option value="nombre">Nombre (A-Z)</option>
          <option value="deuda">Deuda (mayor a menor)</option>
          <option value="ultima_compra">Última compra (más reciente)</option>
        </Select>
      </div>

      {hasFilters && (
        <Button variant="ghost" icon={<X size={14} />} onClick={() => router.push(pathname)}>
          Limpiar filtros
        </Button>
      )}
    </div>
  );
}
