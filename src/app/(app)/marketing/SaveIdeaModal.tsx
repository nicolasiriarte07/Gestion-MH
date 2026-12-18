"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";
import type { ContentType, MarketingFormat, MarketingPost, MarketingResponsible } from "@/lib/types";
import { createMarketingPost } from "./actions";
import { CONTENT_LABELS, FORMAT_OPTIONS, RESPONSIBLE_OPTIONS } from "./marketingLabels";
import {
  BUSINESS_RULES_REMINDER,
  EQUIPAMIENTOS_MH_ID,
  MUNDO_HOGAR_ID,
  isSundayISO,
  mapToMarketingFormat,
  nextAvailablePublishDate,
  suggestConcept,
  suggestContentType,
  suggestIdeaDescription,
} from "./competitorHelpers";

const inputClass =
  "font-inter w-full rounded-xl border border-mh-border px-3 py-2 text-sm text-mh-ink focus:border-mh-pink focus:outline-none";
const labelClass = "mb-1 block text-xs font-semibold text-mh-ink-muted";

const CONTENT_TYPE_OPTIONS: ContentType[] = ["comercial", "educacional", "marca"];

export type IdeaSource = {
  competitorName: string;
  businessUnitId: string;
  headline: string | null;
  bodyText: string | null;
  tags: string[] | null;
  sourceFormat: "image" | "video" | "carousel" | "reel";
  referenceUrl: string | null;
};

// Modal compartido por las tarjetas de Ads y de Orgánico: convierte el
// anuncio/posteo de la competencia en un borrador de marketing_posts
// (is_scheduled/is_published en false, investment_ars en 0), con todos
// los campos prellenados pero editables antes de guardar.
export default function SaveIdeaModal({
  source,
  onClose,
  onSaved,
}: {
  source: IdeaSource;
  onClose: () => void;
  onSaved: (post: MarketingPost) => void;
}) {
  const [businessUnitId, setBusinessUnitId] = useState(source.businessUnitId);
  const [concept, setConcept] = useState(() => suggestConcept(source));
  const [format, setFormat] = useState<MarketingFormat>(() => mapToMarketingFormat(source.sourceFormat));
  const [contentType, setContentType] = useState<ContentType>(() => suggestContentType(source.tags));
  const [responsible, setResponsible] = useState<MarketingResponsible>("Nico");
  const [publishDate, setPublishDate] = useState(() => nextAvailablePublishDate());
  const [pieceUrl, setPieceUrl] = useState(source.referenceUrl ?? "");
  const [description, setDescription] = useState(() => suggestIdeaDescription(source));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave() {
    if (!concept.trim()) {
      setError("El concepto es obligatorio.");
      return;
    }
    setSaving(true);
    setError(null);

    const result = await createMarketingPost({
      concept: concept.trim(),
      description: description.trim() || null,
      business_unit_id: businessUnitId || null,
      publish_date: publishDate,
      content_type: contentType,
      is_scheduled: false,
      is_published: false,
      investment_ars: 0,
      responsible,
      format,
      piece_url: pieceUrl.trim() || null,
    });

    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    onSaved(result.data as MarketingPost);
  }

  return (
    <Modal title="Guardar como idea en el calendario" onClose={onClose}>
      <div className="font-inter space-y-4">
        {error && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-sm font-medium text-red-700">{error}</p>
        )}

        <div>
          <label className={labelClass}>Negocio</label>
          <Select value={businessUnitId} onChange={(e) => setBusinessUnitId(e.target.value)}>
            <option value={EQUIPAMIENTOS_MH_ID}>MH Equipamientos</option>
            <option value={MUNDO_HOGAR_ID}>Mundo Hogar</option>
          </Select>
        </div>

        {BUSINESS_RULES_REMINDER[businessUnitId] && (
          <p className="rounded-xl bg-mh-bg px-3 py-2 text-xs text-mh-ink-muted">
            {BUSINESS_RULES_REMINDER[businessUnitId]}
          </p>
        )}

        <div>
          <label className={labelClass}>Concepto</label>
          <Input autoFocus value={concept} onChange={(e) => setConcept(e.target.value)} maxLength={80} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Formato</label>
            <Select value={format} onChange={(e) => setFormat(e.target.value as MarketingFormat)}>
              {FORMAT_OPTIONS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className={labelClass}>Tipo de contenido</label>
            <Select value={contentType} onChange={(e) => setContentType(e.target.value as ContentType)}>
              {CONTENT_TYPE_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {CONTENT_LABELS[c]}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Responsable</label>
            <Select value={responsible} onChange={(e) => setResponsible(e.target.value as MarketingResponsible)}>
              {RESPONSIBLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className={labelClass}>Fecha tentativa</label>
            <Input type="date" value={publishDate} onChange={(e) => setPublishDate(e.target.value)} />
            {isSundayISO(publishDate) && (
              <p className="mt-1 text-xs font-medium text-amber-700">Recordá que no publicamos los domingos.</p>
            )}
          </div>
        </div>

        <div>
          <label className={labelClass}>URL de referencia</label>
          <Input value={pieceUrl} onChange={(e) => setPieceUrl(e.target.value)} />
        </div>

        <div>
          <label className={labelClass}>Descripción / bajada</label>
          <textarea
            className={inputClass}
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-mh-border pt-4">
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button disabled={saving} onClick={handleSave}>
            {saving ? "Guardando..." : "Guardar borrador"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
