"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck, ExternalLink, Image as ImageIcon, Layers3, Video } from "lucide-react";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import Button from "@/components/ds/Button";
import { useToast } from "@/components/ds/Toast";
import type { Competitor, CompetitorAd, CompetitorAdFormat, MarketingPost } from "@/lib/types";
import { EQUIPAMIENTOS_MH_ID, businessUnitLabel, formatDateDMY } from "./competitorHelpers";
import CompetitorAdLightbox from "./CompetitorAdLightbox";
import SaveIdeaModal from "./SaveIdeaModal";

const FORMAT_LABELS: Record<CompetitorAdFormat, string> = {
  image: "Imagen",
  video: "Video",
  carousel: "Carrusel",
};

const FORMAT_ICONS: Record<CompetitorAdFormat, typeof ImageIcon> = {
  image: ImageIcon,
  video: Video,
  carousel: Layers3,
};

export default function CompetitorAdCard({
  ad,
  competitor,
  marketingPosts,
  onGoToCalendar,
}: {
  ad: CompetitorAd;
  competitor: Competitor;
  marketingPosts: MarketingPost[];
  onGoToCalendar: () => void;
}) {
  const router = useRouter();
  const showToast = useToast();
  const [expanded, setExpanded] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [ideaModalOpen, setIdeaModalOpen] = useState(false);
  const FormatIcon = FORMAT_ICONS[ad.format];
  const adLibraryUrl = ad.ad_library_url ?? competitor.ad_library_url;
  const alreadySaved = !!adLibraryUrl && marketingPosts.some((p) => p.piece_url === adLibraryUrl);

  function handleIdeaSaved() {
    setIdeaModalOpen(false);
    router.refresh();
    showToast({
      message: "Idea guardada como borrador en el calendario.",
      tone: "success",
      actionLabel: "Ir al calendario",
      onAction: onGoToCalendar,
    });
  }

  return (
    <Card padding="none" className={`font-inter overflow-hidden ${!ad.is_active ? "opacity-70" : ""}`}>
      <div className="relative">
        {ad.image_url ? (
          <button type="button" onClick={() => setLightboxOpen(true)} className="block w-full bg-mh-bg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={ad.image_url}
              alt={ad.headline ?? ad.ad_text ?? competitor.name}
              className="max-h-72 w-full object-contain"
            />
          </button>
        ) : (
          <div className="flex min-h-[160px] flex-col justify-center gap-2 bg-mh-bg p-5">
            <p className="text-sm text-mh-ink">{ad.ad_text ?? "Sin texto cargado."}</p>
            <p className="text-xs font-semibold text-mh-ink-muted">Sin imagen</p>
          </div>
        )}
        {!ad.is_active && (
          <span className="absolute top-2 left-2 rounded-full bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-white">
            Ya no está activo
          </span>
        )}
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate font-bold text-mh-ink">{competitor.name}</p>
          <Badge tone={competitor.business_unit_id === EQUIPAMIENTOS_MH_ID ? "blue" : "pink"}>
            {businessUnitLabel(competitor.business_unit_id)}
          </Badge>
        </div>

        {ad.headline && <p className="text-sm font-semibold text-mh-ink">{ad.headline}</p>}

        {ad.ad_text && (
          <div>
            <p className={`text-sm text-mh-ink-muted ${expanded ? "" : "line-clamp-4"}`}>{ad.ad_text}</p>
            <button
              onClick={() => setExpanded((v) => !v)}
              className="mt-1 text-xs font-semibold text-mh-pink hover:underline"
            >
              {expanded ? "Ver menos" : "Ver más"}
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="gray">
            <FormatIcon size={11} className="mr-1" />
            {FORMAT_LABELS[ad.format]}
          </Badge>
          {(ad.platforms ?? []).map((p) => (
            <Badge key={p} tone="blue">
              {p}
            </Badge>
          ))}
          {ad.cta && <Badge tone="pink">{ad.cta}</Badge>}
        </div>

        {(ad.offer_tags ?? []).length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {(ad.offer_tags ?? []).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-mh-pink-light px-2 py-0.5 text-[11px] font-semibold text-mh-pink"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-mh-border pt-3">
          <span className="text-xs text-mh-ink-muted">Desde {formatDateDMY(ad.started_at)}</span>
          {adLibraryUrl && (
            <a
              href={adLibraryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs font-semibold text-mh-pink hover:underline"
            >
              <ExternalLink size={12} />
              Ver en Meta
            </a>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <Button variant="secondary" size="sm" icon={<Bookmark size={13} />} onClick={() => setIdeaModalOpen(true)}>
            Guardar como idea
          </Button>
          {alreadySaved && (
            <span className="flex items-center gap-1 text-[11px] font-semibold text-mh-ink-muted">
              <BookmarkCheck size={13} />
              Ya guardada como idea
            </span>
          )}
        </div>
      </div>

      {lightboxOpen && ad.image_url && (
        <CompetitorAdLightbox
          imageUrl={ad.image_url}
          alt={ad.headline ?? competitor.name}
          onClose={() => setLightboxOpen(false)}
        />
      )}

      {ideaModalOpen && (
        <SaveIdeaModal
          source={{
            competitorName: competitor.name,
            businessUnitId: competitor.business_unit_id,
            headline: ad.headline,
            bodyText: ad.ad_text,
            tags: ad.offer_tags,
            sourceFormat: ad.format,
            referenceUrl: adLibraryUrl,
          }}
          onClose={() => setIdeaModalOpen(false)}
          onSaved={handleIdeaSaved}
        />
      )}
    </Card>
  );
}
