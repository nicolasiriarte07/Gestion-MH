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

// started_at es `date` (no timestamptz): se arma a mediodía UTC para no
// correr de día por el huso horario, igual criterio que el resto de la
// app con fechas "date".
export function formatDateDMY(isoDate: string | null): string {
  if (!isoDate) return "—";
  const [y, m, d] = isoDate.split("-");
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
  if (/cuota|pago por d|pago x d|pago diario|financia/.test(t)) return "cuotas";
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
