import type { LucideIcon } from "lucide-react";
import Card from "@/components/ds/Card";
import IconTile, { type IconTone } from "@/components/ds/IconTile";

// Igual peso visual que ds/KpiCard, pero con el número grande en un
// color a elección (ds/KpiCard siempre lo deja en text-mh-ink): acá
// necesitamos verde/rojo/azul/neutro para que el signo del KPI
// (Oportunidad = bueno, A rever = atención) se lea de un vistazo, igual
// criterio que ya usó Competencia para "más baratos"/"más caros".
const VALUE_TONE_CLASSES: Record<"green" | "red" | "blue" | "neutral", string> = {
  green: "text-emerald-600",
  red: "text-red-600",
  blue: "text-mh-blue",
  neutral: "text-mh-ink",
};

export default function PriceKpiCard({
  icon,
  iconTone,
  valueTone,
  label,
  value,
  sublabel,
}: {
  icon: LucideIcon;
  iconTone: IconTone;
  valueTone: "green" | "red" | "blue" | "neutral";
  label: string;
  value: string;
  sublabel?: string;
}) {
  return (
    <Card className="font-inter">
      <div className="flex items-center gap-4">
        <IconTile icon={icon} tone={iconTone} />
        <p className="text-sm font-medium text-mh-ink-muted">{label}</p>
      </div>
      <p className={`tabular-nums-mh mt-4 text-[2rem] leading-none font-extrabold tracking-tight ${VALUE_TONE_CLASSES[valueTone]}`}>
        {value}
      </p>
      {sublabel && <p className="mt-3 text-sm text-mh-ink-muted">{sublabel}</p>}
    </Card>
  );
}
