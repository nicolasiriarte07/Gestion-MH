"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, BookmarkCheck, Camera, ExternalLink, Heart, MessageCircle } from "lucide-react";
import Card from "@/components/ds/Card";
import Badge from "@/components/ds/Badge";
import Button from "@/components/ds/Button";
import { useToast } from "@/components/ds/Toast";
import type { Competitor, CompetitorOrganicPost, MarketingPost } from "@/lib/types";
import {
  EQUIPAMIENTOS_MH_ID,
  ORGANIC_FORMAT_LABELS,
  businessUnitLabel,
  formatCommentsOrDash,
  formatDateDMY,
  formatLikesOrHidden,
} from "./competitorHelpers";
import CompetitorAdLightbox from "./CompetitorAdLightbox";
import SaveIdeaModal from "./SaveIdeaModal";

export default function CompetitorOrganicPostCard({
  post,
  competitor,
  marketingPosts,
  onGoToCalendar,
}: {
  post: CompetitorOrganicPost;
  competitor: Competitor;
  marketingPosts: MarketingPost[];
  onGoToCalendar: () => void;
}) {
  const router = useRouter();
  const showToast = useToast();
  const [expanded, setExpanded] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [ideaModalOpen, setIdeaModalOpen] = useState(false);
  const alreadySaved = marketingPosts.some((p) => p.piece_url === post.post_url);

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
    <Card padding="none" className="font-inter overflow-hidden">
      <div className="relative">
        {post.image_url ? (
          <button type="button" onClick={() => setLightboxOpen(true)} className="block w-full bg-mh-bg">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={post.image_url}
              alt={post.hook ?? post.caption ?? competitor.name}
              className="max-h-72 w-full object-contain"
            />
          </button>
        ) : (
          <div className="flex min-h-[140px] flex-col justify-center gap-2 bg-mh-bg p-5">
            <p className="text-sm font-semibold text-mh-ink">{post.hook ?? "Sin gancho cargado."}</p>
            <p className="text-xs font-semibold text-mh-ink-muted">Sin imagen</p>
          </div>
        )}
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate font-bold text-mh-ink">{competitor.name}</p>
          <Badge tone={competitor.business_unit_id === EQUIPAMIENTOS_MH_ID ? "blue" : "pink"}>
            {businessUnitLabel(competitor.business_unit_id)}
          </Badge>
        </div>

        <Badge tone="gray">
          <Camera size={11} className="mr-1" />
          {ORGANIC_FORMAT_LABELS[post.format]}
        </Badge>

        {post.hook && <p className="text-sm font-semibold text-mh-ink">{post.hook}</p>}

        {post.caption && (
          <div>
            <p className={`text-sm text-mh-ink-muted ${expanded ? "" : "line-clamp-4"}`}>{post.caption}</p>
            <button
              onClick={() => setExpanded((v) => !v)}
              className="mt-1 text-xs font-semibold text-mh-pink hover:underline"
            >
              {expanded ? "Ver menos" : "Ver más"}
            </button>
          </div>
        )}

        <div className="flex items-center gap-4 text-sm text-mh-ink-muted">
          <span className="flex items-center gap-1">
            <Heart size={13} />
            {formatLikesOrHidden(post.likes_count)}
          </span>
          <span className="flex items-center gap-1">
            <MessageCircle size={13} />
            {formatCommentsOrDash(post.comments_count)}
          </span>
        </div>

        {(post.theme_tags ?? []).length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {(post.theme_tags ?? []).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-mh-pink-light px-2 py-0.5 text-[11px] font-semibold text-mh-pink"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {post.notes && <p className="text-xs text-mh-ink-muted">{post.notes}</p>}

        <div className="flex items-center justify-between border-t border-mh-border pt-3">
          <span className="text-xs text-mh-ink-muted">{formatDateDMY(post.posted_at)}</span>
          <a
            href={post.post_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs font-semibold text-mh-pink hover:underline"
          >
            <ExternalLink size={12} />
            Ver en Instagram
          </a>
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

      {lightboxOpen && post.image_url && (
        <CompetitorAdLightbox
          imageUrl={post.image_url}
          alt={post.hook ?? competitor.name}
          onClose={() => setLightboxOpen(false)}
        />
      )}

      {ideaModalOpen && (
        <SaveIdeaModal
          source={{
            competitorName: competitor.name,
            businessUnitId: competitor.business_unit_id,
            headline: post.hook,
            bodyText: post.caption,
            tags: post.theme_tags,
            sourceFormat: post.format,
            referenceUrl: post.post_url,
          }}
          onClose={() => setIdeaModalOpen(false)}
          onSaved={handleIdeaSaved}
        />
      )}
    </Card>
  );
}
