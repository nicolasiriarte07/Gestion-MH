import type { CompetitorAlertType, ContentType, MarketingFormat } from "@/lib/types";

// IDs fijos de unidad de negocio (dados por el relevamiento, mismos
// valores que usa business_units en el resto de la app).
export const EQUIPAMIENTOS_MH_ID = "8a4f2e11-6274-4e4d-9a97-641ddfe4592b";
export const MUNDO_HOGAR_ID = "aee0ae1d-6929-475f-8da7-46800c96082b";

export function businessUnitLabel(businessUnitId: string | null): string {
  if (businessUnitId === EQUIPAMIENTOS_MH_ID) return "MH Equipamientos";
  if (businessUnitId === MUNDO_HOGAR_ID) return "Mundo Hogar";
  return "—";
}

const dateFormatterAR = new Intl.DateTimeFormat("es-AR", {
  timeZone: "America/Argentina/Buenos_Aires",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

export function formatDateAR(isoTimestamp: string): string {
  return dateFormatterAR.format(new Date(isoTimestamp));
}

// Sirve tanto para columnas `date` (started_at) como `timestamptz`
// (posted_at): se queda solo con la parte YYYY-MM-DD antes de separar,
// así un timestamp completo no arrastra la hora al día.
export function formatDateDMY(isoDate: string | null): string {
  if (!isoDate) return "—";
  const [y, m, d] = isoDate.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

export type OfferTagFamily =
  | "cuotas"
  | "descuento"
  | "envio"
  | "combos"
  | "navidad"
  | "precio"
  | "otras";

export const OFFER_TAG_FAMILIES: OfferTagFamily[] = [
  "cuotas",
  "descuento",
  "envio",
  "combos",
  "navidad",
  "precio",
  "otras",
];

export const OFFER_TAG_FAMILY_LABELS: Record<OfferTagFamily, string> = {
  cuotas: "Cuotas",
  descuento: "Descuento",
  envio: "Envío y retiro",
  combos: "Combos",
  navidad: "Navidad",
  precio: "Precio visible",
  otras: "Otras",
};

// Clasifica una etiqueta libre de oferta (offer_tags) en una familia,
// por coincidencia de palabras clave (sin distinguir mayúsculas/acentos
// no es necesario: los datos vienen en español sin acentuar raro).
export function classifyOfferTag(tag: string): OfferTagFamily {
  const t = tag.toLowerCase();
  if (/cuota|pago por d|pago x d|pago diario|pago semanal|financia/.test(t)) return "cuotas";
  if (/off|descuento|contado|transferencia/.test(t)) return "descuento";
  if (/env[ií]o|retir/.test(t)) return "envio";
  if (/combo/.test(t)) return "combos";
  if (/navidad|reyes/.test(t)) return "navidad";
  if (/precio/.test(t)) return "precio";
  return "otras";
}

export type AdVariation =
  | { kind: "nuevo" }
  | { kind: "sin_cambios" }
  | { kind: "subio"; diff: number }
  | { kind: "bajo"; diff: number };

export function competitorVariation(competitor: {
  active_ads_count: number;
  previous_ads_count: number | null;
}): AdVariation {
  if (competitor.previous_ads_count === null) return { kind: "nuevo" };
  const diff = competitor.active_ads_count - competitor.previous_ads_count;
  if (diff > 0) return { kind: "subio", diff };
  if (diff < 0) return { kind: "bajo", diff };
  return { kind: "sin_cambios" };
}

// Misma paleta fija (rosa/azul MH + grises) que ya usa Donut.tsx para
// gráficos categóricos: orden fijo, nunca se cicla por serie — a partir
// de la 6ª categoría todas comparten el último gris.
export const CATEGORICAL_COLORS = ["#f3437e", "#00429c", "#94a3b8", "#cbd5e1", "#e2e8f0"];

export function colorForIndex(index: number): string {
  return CATEGORICAL_COLORS[Math.min(index, CATEGORICAL_COLORS.length - 1)];
}

export const ORGANIC_FORMAT_LABELS: Record<"reel" | "carousel" | "image", string> = {
  reel: "Reel",
  carousel: "Carrusel",
  image: "Imagen",
};

const integerFormatterAR = new Intl.NumberFormat("es-AR");

// Nunca "0" para un dato que en realidad no se relevó: null siempre se
// muestra como "—"/"Sin dato", nunca como cero.
export function formatCountOrDash(value: number | null): string {
  return value === null ? "—" : integerFormatterAR.format(value);
}

export function formatPerWeekOrDash(value: number | null): string {
  return value === null ? "—" : `${value.toFixed(1)}/sem`;
}

export function formatPercentOrDash(value: number | null): string {
  return value === null ? "—" : `${value}%`;
}

export function formatLikesOrHidden(value: number | null): string {
  return value === null ? "Likes ocultos" : integerFormatterAR.format(value);
}

export function formatCommentsOrDash(value: number | null): string {
  return value === null ? "—" : integerFormatterAR.format(value);
}

// financing_methods es texto libre cargado a mano: buscamos por
// coincidencia en vez de un valor fijo, para no depender de que el
// relevamiento lo escriba siempre igual ("Cuotas diarias", "Pago por
// día", etc.)
export function hasDailyInstallments(methods: string[] | null): boolean {
  return (methods ?? []).some((m) => /cuota.*diaria|pago por d[ií]a/i.test(m));
}

export type PricePositioningKind = "mas_barato" | "mas_caro" | "otro";

// Los textos de price_positioning siempre arrancan con "Más barato
// que..." o "Más caro que..." (dato del relevamiento); cualquier otra
// redacción queda en "otro" y no suma a ninguno de los dos conteos.
export function pricePositioningKind(text: string | null): PricePositioningKind | null {
  if (!text) return null;
  const t = text.trim().toLowerCase();
  if (t.startsWith("más barato") || t.startsWith("mas barato")) return "mas_barato";
  if (t.startsWith("más caro") || t.startsWith("mas caro")) return "mas_caro";
  return "otro";
}

// Comparador para columnas numéricas nullable: los null siempre quedan
// al final, sea cual sea el sentido del orden (asc o desc).
export function compareNullableNumeric(
  a: number | null,
  b: number | null,
  direction: "asc" | "desc"
): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return direction === "asc" ? a - b : b - a;
}

function dateToISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// Próximo día hábil para "Guardar como idea": arranca mañana; si cae
// domingo, pasa a lunes. Los sábados sí se permiten (el negocio publica
// los sábados, solo no los domingos).
export function nextAvailablePublishDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  if (d.getDay() === 0) d.setDate(d.getDate() + 1);
  return dateToISO(d);
}

export function isSundayISO(dateISO: string): boolean {
  const [y, m, d] = dateISO.split("-").map(Number);
  return new Date(y, m - 1, d).getDay() === 0;
}

// Unifica el formato de ads (image/video/carousel) y de orgánico
// (reel/carousel/image) al vocabulario de marketing_posts.format.
export function mapToMarketingFormat(sourceFormat: string): MarketingFormat {
  return sourceFormat === "video" || sourceFormat === "reel" ? "Reel" : "Feed";
}

// Comercial si alguna etiqueta (offer_tags o theme_tags) cae en una
// familia de oferta/cuotas/descuento/precio; si no, arranca en
// educacional (el usuario lo puede cambiar a mano en el modal).
export function suggestContentType(tags: string[] | null): ContentType {
  const hasCommercialTag = (tags ?? []).some((t) => {
    const family = classifyOfferTag(t);
    return family === "cuotas" || family === "descuento" || family === "precio";
  });
  return hasCommercialTag ? "comercial" : "educacional";
}

export function suggestConcept(input: {
  headline: string | null;
  bodyText: string | null;
  tags: string[] | null;
  competitorName: string;
}): string {
  const base =
    input.headline?.trim() ||
    (input.tags ?? [])[0] ||
    input.bodyText?.trim() ||
    `Idea inspirada en ${input.competitorName}`;
  return base.length > 60 ? `${base.slice(0, 57).trimEnd()}...` : base;
}

function referenceSnippet(headline: string | null, bodyText: string | null): string {
  const text = (headline || bodyText || "").trim();
  return text.length > 140 ? `${text.slice(0, 140).trimEnd()}...` : text;
}

const WEEKLY_OR_DAILY_RE = /cuota semanal|pago semanal|pago por d[ií]a|cuota diaria/i;

// Plantilla editable de la bajada: el ángulo cambia según el negocio
// (ver OPPORTUNITIES más abajo, misma lógica de reglas) y siempre
// termina con una línea de referencia al competidor original.
export function suggestIdeaDescription(input: {
  businessUnitId: string;
  competitorName: string;
  headline: string | null;
  bodyText: string | null;
  tags: string[] | null;
}): string {
  const combinedText = `${input.bodyText ?? ""} ${(input.tags ?? []).join(" ")}`;
  const mentionsDailyOrWeekly = WEEKLY_OR_DAILY_RE.test(combinedText);

  const angle =
    input.businessUnitId === EQUIPAMIENTOS_MH_ID
      ? [
          "Enfoque: combo armado por rubro (kiosco, carnicería, heladería), destacando entrega, garantía y asesoramiento. Botón principal a WhatsApp. Mencionar Carhué y el oeste bonaerense.",
          mentionsDailyOrWeekly
            ? "El competidor ofrece cuota semanal / pago por día: en nuestra pieza, reemplazar esa condición por nuestra financiación real o un combo armado."
            : null,
        ]
          .filter((line): line is string => !!line)
          .join("\n")
      : "Enfoque: 3 cuotas sin interés (sumar el valor de la cuota si se conoce). Retiro en el local o envío en Carhué y la zona.";

  const snippet = referenceSnippet(input.headline, input.bodyText);
  const reference = `Referencia: ${input.competitorName}${snippet ? ` — "${snippet}"` : ""}`;

  return `${angle}\n\n${reference}`;
}

export const BUSINESS_RULES_REMINDER: Record<string, string> = {
  [EQUIPAMIENTOS_MH_ID]:
    "Reglas MH: no ofrecemos cuotas semanales ni pago por día; destacar garantía, asesoramiento, WhatsApp y envío a Carhué y la zona; no publicar domingos.",
  [MUNDO_HOGAR_ID]:
    "Reglas Mundo Hogar: destacar 3 cuotas sin interés, retiro en local y envío en Carhué y la zona; no prometer stock si quedan 2 unidades o menos; no publicar domingos.",
};

export const ALERT_TYPE_LABELS: Record<CompetitorAlertType, string> = {
  promo_agresiva: "Promo agresiva",
  pico_anuncios: "Pico de anuncios",
  competidor_nuevo: "Competidor nuevo",
  baja_precio: "Baja de precio",
  organico_viral: "Orgánico destacado",
};

const dateTimeFormatterAR = new Intl.DateTimeFormat("es-AR", {
  timeZone: "America/Argentina/Buenos_Aires",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

// Igual que formatDateAR, nombre más explícito para detected_at (que
// siempre es timestamptz) en el panel de alertas.
export function formatDateTimeAR(isoTimestamp: string): string {
  return dateTimeFormatterAR.format(new Date(isoTimestamp));
}

const arsFormatterInteger = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  maximumFractionDigits: 0,
});

export function formatArsOrDash(value: number | null): string {
  return value === null ? "—" : arsFormatterInteger.format(value);
}

const percentFormatterOneDecimal = new Intl.NumberFormat("es-AR", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "always",
});

// price_diff_pct con signo y un decimal, por ejemplo "+20,1%"/"-8,9%".
export function formatPriceDiffPct(value: number | null): string {
  return value === null ? "—" : `${percentFormatterOneDecimal.format(value)}%`;
}

// "we_cheaper": el competidor es más caro, nosotros estamos más baratos
// (price_diff_pct positivo) -> verde. "competitor_cheaper": el
// competidor es más barato (negativo) -> rojo. |valor| < 1% -> neutro.
export type PriceDiffTone = "we_cheaper" | "competitor_cheaper" | "neutral" | "unknown";

export function priceDiffTone(value: number | null): PriceDiffTone {
  if (value === null) return "unknown";
  if (Math.abs(value) < 1) return "neutral";
  return value > 0 ? "we_cheaper" : "competitor_cheaper";
}

export const OPPORTUNITIES: Record<"equipamientos" | "mundoHogar", string[]> = {
  equipamientos: [
    "Mostrar la financiación y los precios directo en el creativo.",
    "Video de producto en uso y testimonios de clientes.",
    "WhatsApp como botón principal.",
    "Nombrar Carhué y el oeste bonaerense, que ningún competidor menciona.",
    "Combos armados por rubro (kiosco, carnicería, heladería).",
    "Contar en el anuncio la entrega, la garantía y el asesoramiento.",
  ],
  mundoHogar: [
    '"Regalo de Navidad en 3 cuotas sin interés" con el precio por cuota.',
    '"Retirá en el local o te lo llevamos en Carhué y la zona".',
    'Carrusel "Para el verano" con aire, ventilador y freezer.',
    'Reel "Tu primer depto equipado" con combo.',
    "Vender las 3 cuotas junto con la atención y el envío en la zona.",
  ],
};
