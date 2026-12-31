export type BusinessUnit = {
  id: string;
  name: string;
};

export type Category = {
  id: string;
  name: string;
};

export type Subcategory = {
  id: string;
  category_id: string;
  name: string;
};

export type Brand = {
  id: string;
  name: string;
};

export type Product = {
  id: string;
  sku: string;
  description: string;
  cost: number;
  iva_rate: number;
  price_cash: number;
  price_web: number;
  stock: number;
  is_web: boolean;
  business_unit_id: string | null;
  category_id: string | null;
  subcategory_id: string | null;
  brand_id: string | null;
  created_at: string;
  updated_at: string;
};

export type ContentType = "educacional" | "marca" | "comercial";
export type MarketingResponsible = "Nico" | "Jesi" | "Axel";
export type MarketingFormat = "Reel" | "Historia" | "Feed";

export type MarketingPost = {
  id: string;
  concept: string;
  description: string | null;
  business_unit_id: string | null;
  publish_date: string;
  content_type: ContentType | null;
  is_scheduled: boolean;
  is_published: boolean;
  investment_ars: number;
  responsible: MarketingResponsible | null;
  format: MarketingFormat | null;
  piece_url: string | null;
  created_at: string;
  updated_at: string;
};

export const COMPETITOR_AD_FORMATS = ["image", "video", "carousel"] as const;
export type CompetitorAdFormat = (typeof COMPETITOR_AD_FORMATS)[number];

// Monitoreo semanal de la competencia (Meta Ads), cargado desde afuera
// de la app: acá solo se lee, nunca se crea/edita/borra.
export type Competitor = {
  id: string;
  name: string;
  business_unit_id: string;
  facebook_page_name: string | null;
  ad_library_url: string | null;
  active_ads_count: number;
  previous_ads_count: number | null;
  previous_checked_at: string | null;
  change_summary: string | null;
  main_offers: string[] | null;
  last_checked_at: string;
  is_active: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type CompetitorAd = {
  id: string;
  competitor_id: string;
  meta_ad_id: string | null;
  ad_text: string | null;
  headline: string | null;
  format: CompetitorAdFormat;
  platforms: string[] | null;
  cta: string | null;
  offer_tags: string[] | null;
  started_at: string;
  ad_library_url: string | null;
  image_url: string | null;
  is_active: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type CompetitorSnapshot = {
  id: string;
  competitor_id: string;
  checked_at: string;
  active_ads_count: number;
  created_at: string;
};

export const ORGANIC_POST_FORMATS = ["reel", "carousel", "image"] as const;
export type OrganicPostFormat = (typeof ORGANIC_POST_FORMATS)[number];

export type CompetitorSocialProfile = {
  id: string;
  competitor_id: string;
  platform: string;
  handle: string | null;
  profile_url: string | null;
  followers_count: number | null;
  posts_count: number | null;
  posts_per_week: number | null;
  top_formats: OrganicPostFormat[] | null;
  main_themes: string[] | null;
  organic_summary: string | null;
  notes: string | null;
  last_checked_at: string;
  created_at: string;
  updated_at: string;
};

export type CompetitorOrganicPost = {
  id: string;
  competitor_id: string;
  platform: string;
  post_url: string;
  format: OrganicPostFormat;
  caption: string | null;
  hook: string | null;
  theme_tags: string[] | null;
  likes_count: number | null;
  comments_count: number | null;
  posted_at: string | null;
  image_url: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type CompetitorFinancing = {
  id: string;
  competitor_id: string;
  max_installments: number | null;
  interest_free_installments: number | null;
  cash_discount_pct: number | null;
  financing_methods: string[] | null;
  financing_summary: string | null;
  shipping_summary: string | null;
  price_positioning: string | null;
  promo_highlight: string | null;
  source: string | null;
  last_checked_at: string;
  created_at: string;
  updated_at: string;
};

export const COMPETITOR_ALERT_TYPES = [
  "promo_agresiva",
  "pico_anuncios",
  "competidor_nuevo",
  "baja_precio",
  "organico_viral",
] as const;
export type CompetitorAlertType = (typeof COMPETITOR_ALERT_TYPES)[number];

export type CompetitorAlertSeverity = "alta" | "media";

export type CompetitorAlert = {
  id: string;
  competitor_id: string | null;
  business_unit_id: string;
  alert_type: CompetitorAlertType;
  severity: CompetitorAlertSeverity;
  title: string;
  detail: string | null;
  source_url: string | null;
  detected_at: string;
  is_read: boolean;
  created_at: string;
  updated_at: string;
};

export type CompetitorProductPrice = {
  id: string;
  business_unit_id: string;
  product_id: string | null;
  product_name: string;
  category: string | null;
  our_price_ars: number | null;
  our_financing: string | null;
  competitor_id: string;
  competitor_product_name: string | null;
  competitor_price_ars: number | null;
  competitor_financing: string | null;
  competitor_url: string | null;
  price_diff_pct: number | null;
  is_watched: boolean;
  source: string | null;
  last_checked_at: string;
  created_at: string;
  updated_at: string;
};

export type AdCampaign = {
  id: string;
  campaign_name: string;
  investment_ars: number;
  reach: number;
  start_date: string;
  end_date: string;
  created_at: string;
  updated_at: string;
};

export type Supplier = {
  id: string;
  trade_name: string;
  legal_name: string | null;
  cuit: string | null;
  vat_condition: string | null;
  gross_income: string | null;
  address: string | null;
  city: string | null;
  province: string | null;
  postal_code: string | null;
  country: string;
  contact_name: string | null;
  contact_role: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  category: string | null;
  price_list: string | null;
  delivery_time: string | null;
  min_order: string | null;
  usual_discount: number | null;
  cash_discount: number | null;
  payment_cash: boolean;
  payment_7d: boolean;
  payment_15d: boolean;
  payment_30d: boolean;
  payment_60d: boolean;
  payment_transfer: boolean;
  payment_check: boolean;
  payment_card: boolean;
  payment_notes: string | null;
  is_active: boolean;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type SupplierBalance = {
  supplier_id: string;
  balance: number;
  last_purchase_date: string | null;
  purchase_count: number;
};

export type SupplierProduct = {
  id: string;
  supplier_id: string;
  product_id: string;
  supplier_cost: number | null;
  last_purchase_date: string | null;
  created_at: string;
};

export type LedgerKind = "compra" | "pago" | "ajuste" | "nota_credito";

export type SupplierLedgerEntry = {
  id: string;
  supplier_id: string;
  entry_date: string;
  kind: LedgerKind;
  concept: string;
  debit: number;
  credit: number;
  status: string | null;
  payment_method: string | null;
  receipt_number: string | null;
  notes: string | null;
  created_at: string;
};

export type SupplierDocType = "factura" | "nota_credito" | "lista_precios" | "otro";

export type SupplierDocument = {
  id: string;
  supplier_id: string;
  doc_type: SupplierDocType | null;
  file_name: string;
  storage_path: string;
  mime_type: string | null;
  file_size: number | null;
  uploaded_at: string;
};

export type SupplierHistoryEntry = {
  id: string;
  supplier_id: string;
  event_type: string;
  description: string;
  occurred_at: string;
};

export type MatchStatus = "pending" | "confirmed" | "rejected" | "no_match";

export type SaleItem = {
  id: string;
  receipt_letter: string | null;
  receipt_number: string | null;
  sale_date: string;
  weekday_label: string | null;
  customer_code: string | null;
  customer_name: string | null;
  payment_method: string | null;
  product_description_raw: string;
  category_raw: string | null;
  quantity: number;
  iva: number | null;
  subtotal_with_iva: number;
  amount_usd: number | null;
  product_id: string | null;
  business_unit_id: string | null;
  source_article_code: string | null;
  match_status: MatchStatus;
  match_confidence: number | null;
  created_at: string;
};

export const CONTACT_CATEGORIES = [
  "Carnicería",
  "Panadería",
  "Restaurant",
  "Almacén",
  "Supermercado",
  "Otro",
] as const;

export type ContactCategory = (typeof CONTACT_CATEGORIES)[number];

export const CONTACT_STAGES = [
  "lead",
  "contactado",
  "cotizado",
  "cliente",
  "perdido",
] as const;

export type ContactStage = (typeof CONTACT_STAGES)[number];

export type EquipamientoContact = {
  id: string;
  name: string;
  business_name: string | null;
  city: string | null;
  phone: string | null;
  category: ContactCategory;
  last_contact_date: string | null;
  etapa: ContactStage;
  es_cliente: boolean;
  equipo_interes: string | null;
  proximo_seguimiento: string | null;
  notas_seguimiento: string | null;
  created_at: string;
  updated_at: string;
};

export const SALE_PAYMENT_METHODS = [
  "contado",
  "pago semanal",
  "tarjeta",
  "cheque",
] as const;

export type SalePaymentMethod = (typeof SALE_PAYMENT_METHODS)[number];

export type EquipamientoSale = {
  id: string;
  cliente: string;
  comercio: string | null;
  contact_id: string | null;
  mes: string | null;
  fecha: string | null;
  producto: string;
  categoria: string | null;
  monto: number;
  metodo_pago: SalePaymentMethod | null;
  entrega_inicial: number;
  cuota_semanal: number | null;
  semanas_pagadas: number;
  comentario: string | null;
  cobrado: boolean;
  entregado: boolean;
  created_at: string;
  updated_at: string;
};

export const INSTALLMENT_FREQUENCIES = ["diaria", "semanal", "mensual"] as const;
export type InstallmentFrequency = (typeof INSTALLMENT_FREQUENCIES)[number];

export type CrmInstallmentSale = {
  id: string;
  client_name: string;
  product: string;
  sale_date: string;
  down_payment: number;
  installment_frequency: InstallmentFrequency;
  installment_amount: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type CrmInstallment = {
  id: string;
  sale_id: string;
  installment_number: number;
  due_date: string;
  amount: number;
  paid: boolean;
  paid_date: string | null;
  created_at: string;
  updated_at: string;
};

export const PURCHASE_ORDER_ESTADOS = ["pedido", "confirmado", "en_camino", "recibido"] as const;
export type PurchaseOrderEstado = (typeof PURCHASE_ORDER_ESTADOS)[number];

export type PurchaseOrder = {
  id: string;
  business_unit_id: string | null;
  order_date: string;
  brand_id: string | null;
  traveler: string | null;
  traveler_phone: string | null;
  payment_type: string | null;
  confirmed: boolean;
  estado: PurchaseOrderEstado;
  arrival_date: string | null;
  amount_paid: number;
  stock_loaded: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type PurchaseOrderStageEvent = {
  id: string;
  purchase_order_id: string;
  estado: PurchaseOrderEstado;
  changed_at: string;
};

export type PurchaseOrderItem = {
  id: string;
  purchase_order_id: string;
  product_id: string | null;
  product_description: string;
  quantity: number;
  amount: number;
  created_at: string;
};

export type Employee = {
  id: string;
  name: string;
  role: string | null;
  start_date: string | null;
  base_salary: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export const TASK_STATUSES = ["por_hacer", "en_progreso", "hecho"] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export type EquipoTask = {
  id: string;
  title: string;
  description: string | null;
  assignee_id: string | null;
  status: TaskStatus;
  due_date: string | null;
  created_at: string;
  updated_at: string;
};

export const VACATION_STATUSES = ["pendiente", "aprobada", "rechazada"] as const;
export type VacationStatus = (typeof VACATION_STATUSES)[number];

export type VacationRequest = {
  id: string;
  employee_id: string;
  start_date: string;
  end_date: string;
  status: VacationStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type SalaryPayment = {
  id: string;
  employee_id: string;
  payment_date: string;
  amount: number;
  period: string | null;
  notes: string | null;
  created_at: string;
};

export const TN_SYNC_ESTADOS = ["critico", "desincronizado", "stock_bajo"] as const;
export type TnSyncEstado = (typeof TN_SYNC_ESTADOS)[number];

export type TnSyncStatus = {
  id: string;
  fecha: string | null;
  sku: string | null;
  producto: string | null;
  stock_gestion: number | null;
  stock_tn: number | null;
  estado: TnSyncEstado | null;
  accion: string | null;
  created_at: string;
};

// Módulo "Precios" (solo admin): análisis semanal de precios propios vs
// competencia, cargado desde afuera de la app — acá solo se lee.
export type PriceAnalysisClassification = "Oportunidad" | "En línea" | "A rever";
export type PriceAnalysisMatchType = "directo" | "equivalente";
export type PriceAnalysisActionTag = "CREAR OFERTA" | "BAJAR PRECIO" | "SUBIR PRECIO";

export type PriceAnalysisRun = {
  id: string;
  run_date: string;
  unit_name: string;
  business_unit_id: string | null;
  opportunities_count: number;
  in_line_count: number;
  to_review_count: number;
  high_margin_competitive_count: number;
  products_compared_count: number;
  competitor_prices_count: number;
  methodology_notes: string | null;
  created_at: string;
  updated_at: string;
};

export type PriceAnalysisProduct = {
  id: string;
  run_date: string;
  unit_name: string;
  business_unit_id: string;
  brand: string | null;
  product_name: string;
  category: string | null;
  sku: string;
  our_price: number;
  best_competitor_price: number;
  best_competitor_name: string;
  best_competitor_url: string | null;
  median_competitor_price: number;
  diff_vs_median_pct: number;
  classification: PriceAnalysisClassification;
  is_high_margin_competitive: boolean;
  cost_price: number | null;
  margin_pct: number | null;
  match_type: PriceAnalysisMatchType | null;
  stock: number | null;
  competitors_count: number;
  action_tag: PriceAnalysisActionTag | null;
  note: string | null;
  created_at: string;
  updated_at: string;
};

export type PriceAnalysisDetail = {
  id: string;
  run_date: string;
  unit_name: string;
  business_unit_id: string;
  brand: string | null;
  product_name: string;
  category: string | null;
  sku: string;
  our_price: number;
  competitor_name: string;
  competitor_price: number;
  diff_vs_competitor_pct: number;
  price_type: string | null;
  competitor_url: string;
  match_type: PriceAnalysisMatchType | null;
  median_competitor_price: number;
  diff_vs_median_pct: number;
  classification_raw: string;
  classification: PriceAnalysisClassification;
  is_high_margin_competitive: boolean;
  cost_price: number | null;
  margin_pct: number | null;
  stock: number | null;
  note: string | null;
  created_at: string;
  updated_at: string;
};

export type PriceAnalysisHistoryRow = {
  id: string;
  run_date: string;
  unit_name: string;
  business_unit_id: string;
  brand: string | null;
  product_name: string;
  category: string | null;
  sku: string;
  our_price: number;
  median_competitor_price: number;
  diff_vs_median_pct: number;
  classification_raw: string;
  classification: PriceAnalysisClassification;
  is_high_margin_competitive: boolean;
  margin_pct: number | null;
  created_at: string;
  updated_at: string;
};

export type PriceAnalysisCompetitor = {
  id: string;
  run_date: string;
  unit_name: string;
  business_unit_id: string;
  competitor_name: string;
  website: string | null;
  location_scope: string | null;
  analysis_status: string;
  prices_collected_count: number;
  products_compared_count: number;
  note: string | null;
  created_at: string;
  updated_at: string;
};

// Datos del sistema de gestión IATSI (Mundo Hogar + MH Equipamientos),
// cargados todas las noches desde afuera — acá solo se lee, solo admin.
export type IatsiSyncRun = {
  id: string;
  started_at: string;
  finished_at: string | null;
  status: string;
  row_counts: Record<string, number> | null;
  source_counts: Record<string, number> | null;
  duration_ms: number | null;
  error: string | null;
  created_at: string;
};

export type IatsiVentaDiaria = {
  fecha: string;
  business_unit_id: string | null;
  unidad_negocio: string;
  equipamiento: string;
  cant_facturas: number;
  cant_notas_credito: number;
  cant_notas_debito: number;
  venta_bruta: number;
  notas_credito: number;
  venta_neta: number;
  ticket_promedio: number;
};

export type IatsiVentaMargenDiaria = {
  fecha: string;
  business_unit_id: string | null;
  equipamiento: string;
  unidades_netas: number;
  venta_sin_iva: number;
  costo_sin_iva: number;
  venta_sin_iva_con_costo: number;
};

export type IatsiTopProducto = {
  codigo_articulo: string;
  descripcion: string | null;
  marca_nombre: string | null;
  unidades_netas: number;
  venta_sin_iva: number;
  margen_pct: number | null;
};

export type IatsiTopCategoria = {
  categoria_nombre: string;
  unidades_netas: number;
  venta_sin_iva: number;
  margen_pct: number | null;
};

export type IatsiTopMarca = {
  marca_nombre: string;
  unidades_netas: number;
  venta_sin_iva: number;
  margen_pct: number | null;
};

// Equivalentes sin margen/costo de los 3 tipos de arriba, para la
// pantalla principal de Ventas (abierta a todo el equipo, no solo
// admin) — ver iatsi_rpc_top_*_equipo en 0057_iatsi_ventas_equipo.sql.
export type IatsiTopProductoEquipo = {
  codigo_articulo: string;
  descripcion: string | null;
  marca_nombre: string | null;
  unidades_netas: number;
  venta_sin_iva: number;
};

export type IatsiTopCategoriaEquipo = {
  categoria_nombre: string;
  unidades_netas: number;
  venta_sin_iva: number;
};

export type IatsiTopMarcaEquipo = {
  marca_nombre: string;
  unidades_netas: number;
  venta_sin_iva: number;
};

export type IatsiVentaUnidadDiaria = {
  fecha: string;
  business_unit_id: string | null;
  unidades_netas: number;
};

export type IatsiCliente = {
  codigo: string;
  razon_social: string | null;
  direccion: string | null;
  localidad: string | null;
  provincia: string | null;
  telefono: string | null;
};

export type IatsiDeudor = {
  codigo_cliente: string;
  razon_social: string | null;
  telefono: string | null;
  localidad: string | null;
  business_unit_id: string | null;
  unidad_negocio: string;
  cuotas_abiertas: number;
  cuotas_vencidas: number;
  saldo_total: number;
  saldo_vencido: number;
  primer_vencimiento: string | null;
  dias_atraso_max: number;
};

export type IatsiCtacteMovimiento = {
  id: number;
  codigo_cliente: string;
  fecha_ingreso: string;
  fecha_vencimiento: string | null;
  fecha_pago: string | null;
  tipo_documento: string;
  numero_documento: string | null;
  letra_documento: string | null;
  numero_cuota: string | null;
  importe: number;
  saldo: number;
  detalle: string | null;
  business_unit_id: string | null;
  equipamiento: string | null;
};

export type IatsiAgingTramo = "por_vencer" | "d1_30" | "d31_60" | "d61_90" | "d90_mas";

export type IatsiCtacteAging = {
  business_unit_id: string | null;
  tramo: IatsiAgingTramo;
  cantidad: number;
  saldo: number;
};

export type IatsiStockItem = {
  codigo_articulo: string;
  descripcion: string | null;
  adicional: string | null;
  codigo_marca: string | null;
  marca_nombre: string | null;
  codigo_categoria: string | null;
  categoria_nombre: string | null;
  stock_real: number;
  punto_pedido: number | null;
  stock_critico: number | null;
  precio_costo_actual: number | null;
  precio_venta_actual: number | null;
  precio_oferta: number | null;
  precio_oferta_desde: string | null;
  precio_oferta_hasta: string | null;
  fecha_ult_venta: string | null;
  lleva_stock: string | null;
  margen_sobre_venta_pct: number | null;
  valor_stock_costo: number;
  estado_stock: "sin_stock" | "critico" | "reponer" | "ok";
};

export type IatsiCajaDiaria = {
  fecha: string;
  tipo_documento: string;
  debe: number;
  haber: number;
};
