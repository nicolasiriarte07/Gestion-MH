"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Info } from "lucide-react";

// Botón desplegable con el aviso de metodología: siempre muestra las 2
// aclaraciones fijas pedidas, más las methodology_notes de la corrida
// (texto libre cargado desde afuera) si existen.
export default function PriceMethodologyNote({ methodologyNotes }: { methodologyNotes: string | null }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-sm font-semibold text-mh-ink-muted hover:text-mh-ink"
      >
        <Info size={14} />
        Metodología y aclaraciones
        {open ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
      </button>

      {open && (
        <div className="mt-2 space-y-2 rounded-xl border border-mh-border bg-mh-bg p-4 text-sm text-mh-ink-muted">
          <ul className="list-disc space-y-1.5 pl-4">
            <li>
              Los precios web de la competencia suelen ser en 1 pago o con tarjeta; los nuestros son de contado
              (esto puede inflar levemente las Oportunidades).
            </li>
            <li>
              Solo se incluyen productos con stock mayor a 0. Coincidencia <strong>directo</strong> = mismo código
              de modelo; <strong>equivalente</strong> = mismo producto sin código exacto (revisar antes de decidir).
            </li>
          </ul>
          {methodologyNotes && <p className="border-t border-mh-border pt-2">{methodologyNotes}</p>}
        </div>
      )}
    </div>
  );
}
