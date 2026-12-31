import type { IatsiAgingTramo } from "@/lib/types";

// Mismos IDs fijos de unidad de negocio que ya usan Marketing/Precios.
export const MUNDO_HOGAR_ID = "aee0ae1d-6929-475f-8da7-46800c96082b";
export const EQUIPAMIENTOS_MH_ID = "8a4f2e11-6274-4e4d-9a97-641ddfe4592b";

export function businessUnitLabel(businessUnitId: string | null): string {
  if (businessUnitId === MUNDO_HOGAR_ID) return "Mundo Hogar";
  if (businessUnitId === EQUIPAMIENTOS_MH_ID) return "MH Equipamientos";
  return "Sin asignar";
}

const arsFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export function formatArs(value: number): string {
  return arsFormatter.format(value);
}

// Versión abreviada para KPIs grandes ($119,4 M / $850 K), con el monto
// completo quedando disponible en el title (tooltip nativo).
export function formatArsCompact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `$${(value / 1_000_000).toLocaleString("es-AR", { maximumFractionDigits: 1 })} M`;
  if (abs >= 1_000) return `$${(value / 1_000).toLocaleString("es-AR", { maximumFractionDigits: 0 })} K`;
  return formatArs(value);
}

const pctSignedFormatter = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});

const pctPlainFormatter = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatPctSigned(value: number): string {
  return `${pctSignedFormatter.format(value)}%`;
}

export function formatPctPlain(value: number): string {
  return `${pctPlainFormatter.format(value)}%`;
}

const integerFormatterAR = new Intl.NumberFormat("es-AR");

export function formatInt(value: number): string {
  return integerFormatterAR.format(Math.round(value));
}

// fecha/fecha_documento son columnas `date`: se arma dd/mm/aaaa cortando
// el string, sin pasar por Date/Intl con huso horario.
export function formatDateDMY(isoDate: string | null): string {
  if (!isoDate) return "—";
  const [y, m, d] = isoDate.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

const dateTimeFormatterAR = new Intl.DateTimeFormat("es-AR", {
  timeZone: "America/Argentina/Buenos_Aires",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function formatDateTimeAR(isoTimestamp: string): string {
  return dateTimeFormatterAR.format(new Date(isoTimestamp));
}

function toISO(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export type DateRangeShortcutKey =
  | "hoy"
  | "ayer"
  | "ultimos_7"
  | "este_mes"
  | "mes_anterior"
  | "este_anio"
  | "personalizado";

export const DATE_RANGE_SHORTCUT_LABELS: Record<DateRangeShortcutKey, string> = {
  hoy: "Hoy",
  ayer: "Ayer",
  ultimos_7: "Últimos 7 días",
  este_mes: "Este mes",
  mes_anterior: "Mes anterior",
  este_anio: "Este año",
  personalizado: "Personalizado",
};

export const DATE_RANGE_SHORTCUTS: DateRangeShortcutKey[] = [
  "hoy",
  "ayer",
  "ultimos_7",
  "este_mes",
  "mes_anterior",
  "este_anio",
];

export function rangeForShortcut(key: DateRangeShortcutKey): { from: string; to: string } {
  const now = new Date();
  const today = toISO(now);

  if (key === "hoy") return { from: today, to: today };

  if (key === "ayer") {
    const d = new Date(now);
    d.setDate(d.getDate() - 1);
    const iso = toISO(d);
    return { from: iso, to: iso };
  }

  if (key === "ultimos_7") {
    const from = new Date(now);
    from.setDate(from.getDate() - 6);
    return { from: toISO(from), to: today };
  }

  if (key === "este_mes") {
    const first = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    return { from: toISO(first), to: today };
  }

  if (key === "mes_anterior") {
    const firstThisMonth = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
    const lastPrevMonth = new Date(firstThisMonth - 1);
    const firstPrevMonth = new Date(Date.UTC(lastPrevMonth.getUTCFullYear(), lastPrevMonth.getUTCMonth(), 1));
    return { from: toISO(firstPrevMonth), to: toISO(lastPrevMonth) };
  }

  // este_anio
  const firstOfYear = new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  return { from: toISO(firstOfYear), to: today };
}

// Mismo rango, un año antes (para "vs. mismo período del año anterior").
export function yearAgoRange(from: string, to: string): { from: string; to: string } {
  const fromD = new Date(`${from}T00:00:00Z`);
  const toD = new Date(`${to}T00:00:00Z`);
  fromD.setUTCFullYear(fromD.getUTCFullYear() - 1);
  toD.setUTCFullYear(toD.getUTCFullYear() - 1);
  return { from: toISO(fromD), to: toISO(toD) };
}

export function computeDeltaPct(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

export const CAJA_TIPO_DOCUMENTO_LABELS: Record<string, string> = {
  FV: "Venta contado",
  RC: "Recibo",
  IN: "Ingreso",
  NC: "Nota de crédito",
  GT: "Gasto",
  RT: "Retiro",
  OP: "Pago a proveedor",
};

export function cajaTipoDocumentoLabel(tipo: string): string {
  return CAJA_TIPO_DOCUMENTO_LABELS[tipo] ?? tipo;
}

export const CTACTE_TIPO_DOCUMENTO_LABELS: Record<string, string> = {
  FV: "Factura",
  RC: "Recibo",
  NC: "Nota de crédito",
  ND: "Nota de débito",
  OP: "Orden de pago",
  CA: "Ajuste de cuenta",
};

export function ctacteTipoDocumentoLabel(tipo: string): string {
  return CTACTE_TIPO_DOCUMENTO_LABELS[tipo] ?? tipo;
}

export const AGING_TRAMO_LABELS: Record<IatsiAgingTramo, string> = {
  por_vencer: "Por vencer",
  d1_30: "1-30 días",
  d31_60: "31-60 días",
  d61_90: "61-90 días",
  d90_mas: "+90 días",
};

export const AGING_TRAMO_ORDER: IatsiAgingTramo[] = ["por_vencer", "d1_30", "d31_60", "d61_90", "d90_mas"];

export const AGING_TRAMO_COLORS: Record<IatsiAgingTramo, string> = {
  por_vencer: "#94a3b8",
  d1_30: "#f59e0b",
  d31_60: "#f97316",
  d61_90: "#ef4444",
  d90_mas: "#b91c1c",
};

// Mismo criterio que pidió el documento: 0 días neutro, 1-30 ámbar,
// 31-90 naranja, +90 rojo. Badge (ds) no tiene un tono "naranja"
// separado del ámbar, así que esto se pinta con clases propias en vez
// de Badge (ver AtrasoBadge en IatsiDeudoresTable.tsx).
export type DiasAtrasoTone = "gray" | "amber" | "orange" | "red";

export function diasAtrasoTone(dias: number): DiasAtrasoTone {
  if (dias <= 0) return "gray";
  if (dias <= 30) return "amber";
  if (dias <= 90) return "orange";
  return "red";
}

export const DIAS_ATRASO_TONE_CLASSES: Record<DiasAtrasoTone, string> = {
  gray: "bg-slate-100 text-slate-600",
  amber: "bg-amber-100 text-amber-700",
  orange: "bg-orange-100 text-orange-700",
  red: "bg-red-100 text-red-700",
};

// Normaliza un teléfono argentino a formato E.164 sin "+" (549...), para
// armar el link de WhatsApp. Devuelve null si no hay suficientes dígitos
// como para considerarlo un teléfono válido.
export function normalizePhone(raw: string | null): string | null {
  if (!raw) return null;
  let digits = raw.replace(/\D/g, "");
  if (digits.length < 8) return null;

  if (digits.startsWith("54")) {
    digits = digits.slice(2);
  }
  if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  if (digits.startsWith("15")) {
    digits = digits.slice(2);
  }
  if (digits.length < 8) return null;
  return `549${digits}`;
}

export function whatsappUrl(normalizedPhone: string, message: string): string {
  return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}

// Mensaje sugerido (editable antes de copiar/enviar): si tiene algo
// vencido habla de las cuotas vencidas; si no, del próximo vencimiento.
export function buildWhatsappMessage(deudor: {
  razon_social: string | null;
  business_unit_id: string | null;
  cuotas_vencidas: number;
  saldo_vencido: number;
  saldo_total: number;
  primer_vencimiento: string | null;
}): string {
  const nombre = deudor.razon_social ?? "";
  const negocio = businessUnitLabel(deudor.business_unit_id);

  if (deudor.cuotas_vencidas > 0) {
    return `Hola ${nombre}! ¿Cómo estás? Te escribo de ${negocio} para recordarte que tenés ${deudor.cuotas_vencidas} cuota${
      deudor.cuotas_vencidas === 1 ? "" : "s"
    } pendiente${deudor.cuotas_vencidas === 1 ? "" : "s"} por un total de ${formatArs(
      deudor.saldo_vencido
    )}. Cuando puedas, avisame así lo vemos juntos. ¡Muchas gracias!`;
  }

  return `Hola ${nombre}! ¿Cómo estás? Te escribo de ${negocio} para contarte que tenés un próximo vencimiento${
    deudor.primer_vencimiento ? ` el ${formatDateDMY(deudor.primer_vencimiento)}` : ""
  } por ${formatArs(deudor.saldo_total)}. Cuando puedas, avisame así lo vemos juntos. ¡Muchas gracias!`;
}
