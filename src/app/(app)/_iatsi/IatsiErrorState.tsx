import { AlertTriangle } from "lucide-react";

// Mensaje de error de IATSI, siempre en español y con el detalle
// técnico visible (no un mensaje genérico): así, si algo falla, se
// puede diagnosticar directo desde la captura de pantalla.
export default function IatsiErrorState({ detail }: { detail: string }) {
  return (
    <div className="font-inter rounded-2xl border border-red-200 bg-red-50 p-6">
      <div className="flex items-start gap-3">
        <AlertTriangle size={20} className="mt-0.5 shrink-0 text-red-600" />
        <div>
          <p className="text-sm font-bold text-red-700">No se pudieron cargar los datos de IATSI.</p>
          <p className="mt-1 text-sm text-red-700">{detail}</p>
        </div>
      </div>
    </div>
  );
}
