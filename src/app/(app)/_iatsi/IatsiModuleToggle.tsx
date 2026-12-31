"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BadgeDollarSign, Package, ShoppingCart, Users } from "lucide-react";

const PROPIO_ICONS = {
  ventas: ShoppingCart,
  clientes: Users,
  inventario: Package,
};

// Alterna entre la vista propia de un módulo (Ventas/Clientes/
// Inventario) y su pestaña "IATSI", vía ?tab=iatsi — mismo patrón de
// searchParams que ya usan esos módulos para sus propios filtros, así
// el Server Component recarga con los datos correctos. Solo se
// renderiza cuando el usuario es admin (se decide en el page.tsx del
// módulo): para un no-admin, esta pestaña directamente no existe.
//
// propioIcon recibe una clave (no el componente) porque este toggle es
// un Client Component: un ícono de lucide-react es una función, y una
// función no se puede pasar como prop desde un Server Component.
export default function IatsiModuleToggle({
  active,
  propioLabel,
  propioIcon,
}: {
  active: "propio" | "iatsi";
  propioLabel: string;
  propioIcon: keyof typeof PROPIO_ICONS;
}) {
  const PropioIcon = PROPIO_ICONS[propioIcon];
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function goTo(tab: "propio" | "iatsi") {
    const next = new URLSearchParams(searchParams.toString());
    if (tab === "propio") next.delete("tab");
    else next.set("tab", "iatsi");
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  return (
    <div className="font-inter inline-flex gap-1 rounded-2xl border border-mh-border bg-mh-surface p-1.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <button
        onClick={() => goTo("propio")}
        className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
          active === "propio" ? "bg-mh-pink text-white" : "text-mh-ink-muted hover:bg-slate-50 hover:text-mh-ink"
        }`}
      >
        <PropioIcon size={16} strokeWidth={2} />
        {propioLabel}
      </button>
      <button
        onClick={() => goTo("iatsi")}
        className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
          active === "iatsi" ? "bg-mh-blue text-white" : "text-mh-ink-muted hover:bg-slate-50 hover:text-mh-ink"
        }`}
      >
        <BadgeDollarSign size={16} strokeWidth={2} />
        IATSI
      </button>
    </div>
  );
}
