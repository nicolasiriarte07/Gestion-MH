"use client";

import { useState } from "react";
import { Plus, Sparkles, Tag, CheckSquare, Upload, Download } from "lucide-react";
import type { BusinessUnit } from "@/lib/types";
import Button from "@/components/ds/Button";
import MarketingQuickCreateModal from "./MarketingQuickCreateModal";
import { itemTitle, itemStartDate, itemEndDate, itemInvestment, itemStatus, statusLabel, todayISO, type MarketingItem } from "./normalize";

function toCsvValue(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function exportCsv(items: MarketingItem[]) {
  const today = todayISO();
  const header = ["Tipo", "Nombre", "Inicio", "Fin", "Inversión", "Estado"];
  const lines = items.map((item) =>
    [
      item.kind === "post" ? "Orgánico" : "Pauta",
      itemTitle(item),
      itemStartDate(item),
      itemEndDate(item),
      itemInvestment(item),
      statusLabel(itemStatus(item, today)),
    ]
      .map(toCsvValue)
      .join(",")
  );
  const csv = [header.join(","), ...lines].join("\n");
  const blob = new Blob([`﻿${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `marketing-${today}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// "Nueva promoción" y "Nueva tarea" quedan deshabilitadas: no existe
// ninguna de las dos entidades en la base (Descuentos es un módulo
// aparte, y no hay una tabla de tareas). "Importar calendario" también
// queda deshabilitado: no hay un formato de importación definido para
// posts/campañas (a diferencia de Ventas/Inventario, que sí importan
// desde Excel).
export default function MarketingToolbar({
  items,
  businessUnits,
}: {
  items: MarketingItem[];
  businessUnits: BusinessUnit[];
}) {
  const [creating, setCreating] = useState<"post" | "campaign" | null>(null);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <Button variant="secondary" icon={<Plus size={16} />} onClick={() => setCreating("campaign")}>
          Nueva campaña
        </Button>
        <Button variant="secondary" icon={<Sparkles size={16} />} onClick={() => setCreating("post")}>
          Nueva publicación
        </Button>
        <Button
          variant="secondary"
          icon={<Tag size={16} />}
          disabled
          title="Próximamente: Descuentos es un módulo aparte"
        >
          Nueva promoción
        </Button>
        <Button
          variant="secondary"
          icon={<CheckSquare size={16} />}
          disabled
          title="Próximamente: no existe una entidad de tareas"
        >
          Nueva tarea
        </Button>
        <Button variant="secondary" icon={<Upload size={16} />} disabled title="Próximamente">
          Importar calendario
        </Button>
        <Button variant="secondary" icon={<Download size={16} />} onClick={() => exportCsv(items)}>
          Exportar
        </Button>
      </div>

      {creating && (
        <MarketingQuickCreateModal
          kind={creating}
          businessUnits={businessUnits}
          onClose={() => setCreating(null)}
        />
      )}
    </>
  );
}
