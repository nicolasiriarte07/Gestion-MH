import type { BadgeTone } from "@/components/ds/Badge";
import type {
  PriceAnalysisActionTag,
  PriceAnalysisClassification,
  PriceAnalysisMatchType,
  PriceAnalysisRun,
} from "@/lib/types";

// IDs fijos de unidad de negocio (mismos valores que usa business_units
// en el resto de la app). Se redeclaran acá en vez de importarlos del
// módulo Marketing para mantener Precios desacoplado de ese módulo.
export const EQUIPAMIENTOS_MH_ID = "8a4f2e11-6274-4e4d-9a97-641ddfe4592b";
export const MUNDO_HOGAR_ID = "aee0ae1d-6929-475f-8da7-46800c96082b";

export function businessUnitLabel(businessUnitId: string | null): string {
  if (businessUnitId === EQUIPAMIENTOS_MH_ID) return "MH Equipamientos";
  if (businessUnitId === MUNDO_HOGAR_ID) return "Mundo Hogar";
  return "—";
}

// run_date es una columna `date` (no timestamptz): se arma dd/mm/aaaa
// cortando el string directo, sin pasar por Date/Intl con huso horario
// (eso podría correr un día para atrás contra UTC-3).
export function formatDateDMY(isoDate: string | null): string {
  if (!isoDate) return "—";
  const [y, m, d] = isoDate.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

const integerFormatterAR = new Intl.NumberFormat("es-AR");

export function formatCountOrDash(value: number | null): string {
  return value === null ? "—" : integerFormatterAR.format(value);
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

// Para diferencias vs mediana/competidor: siempre con signo (-37,8% /
// +30,6%), para que no haga falta leer el contexto para saber el sentido.
export function formatDiffPct(value: number | null): string {
  return value === null ? "—" : `${pctSignedFormatter.format(value)}%`;
}

// Para Margen %: sin signo forzado (siempre se lee como "cuánto deja",
// no como una variación).
export function formatMarginPct(value: number | null): string {
  return value === null ? "—" : `${pctPlainFormatter.format(value)}%`;
}

export const HIGH_MARGIN_THRESHOLD_PCT = 32;

export const CLASSIFICATION_BADGE_TONE: Record<PriceAnalysisClassification, BadgeTone> = {
  Oportunidad: "green",
  "En línea": "gray",
  "A rever": "red",
};

export const MATCH_TYPE_BADGE_TONE: Record<PriceAnalysisMatchType, BadgeTone> = {
  directo: "gray",
  equivalente: "amber",
};

export const ACTION_TAG_BADGE_TONE: Record<PriceAnalysisActionTag, BadgeTone> = {
  "CREAR OFERTA": "green",
  "BAJAR PRECIO": "red",
  "SUBIR PRECIO": "amber",
};

// El signo de diff_vs_median_pct/diff_vs_competitor_pct ya dice todo:
// negativo = estamos más baratos (bueno, verde); positivo = más caros
// (atención, rojo). |valor| chico queda neutro.
export function diffBadgeTone(value: number): BadgeTone {
  if (Math.abs(value) < 1) return "gray";
  return value < 0 ? "green" : "red";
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

// Los 5 estados conocidos de price_analysis_competitors.analysis_status,
// mapeados a un tono; cualquier otro texto cae en "gray" (no se rompe
// si el relevamiento externo agrega una redacción nueva).
const COMPETITOR_STATUS_BADGE_TONE: Record<string, BadgeTone> = {
  "Con precios relevados": "green",
  "Catálogo leído – sin coincidencias": "amber",
  "Sin precios publicados": "gray",
  "Solo redes / sin tienda": "gray",
  "Fuera del análisis de precios (referente exterior)": "blue",
};

export function competitorStatusBadgeTone(status: string): BadgeTone {
  return COMPETITOR_STATUS_BADGE_TONE[status] ?? "gray";
}

export function uniqueSorted(values: (string | null)[]): string[] {
  return [...new Set(values.filter((v): v is string => !!v))].sort((a, b) => a.localeCompare(b));
}

export function latestRunDate(runs: PriceAnalysisRun[]): string | null {
  if (runs.length === 0) return null;
  return runs.reduce((latest, r) => (r.run_date > latest ? r.run_date : latest), runs[0].run_date);
}

// La corrida (fila de price_analysis_runs) que corresponde al filtro de
// negocio actual: "Total" cuando no hay unidad elegida ("Todas"), o la
// fila de esa unidad puntual.
export function findRunForFilter(
  runs: PriceAnalysisRun[],
  runDate: string | null,
  businessUnitFilter: string
): PriceAnalysisRun | null {
  if (!runDate) return null;
  const candidates = runs.filter((r) => r.run_date === runDate);
  if (!businessUnitFilter) return candidates.find((r) => r.unit_name === "Total") ?? null;
  return candidates.find((r) => r.business_unit_id === businessUnitFilter) ?? null;
}
