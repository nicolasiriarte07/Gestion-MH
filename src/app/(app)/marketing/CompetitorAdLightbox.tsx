"use client";

import { X } from "lucide-react";

// Igual criterio visual que Modal.tsx (overlay oscuro + click afuera
// cierra), pero sin el ancho acotado: acá lo que importa es que la
// imagen del creativo se vea grande.
export default function CompetitorAdLightbox({
  imageUrl,
  alt,
  onClose,
}: {
  imageUrl: string;
  alt: string;
  onClose: () => void;
}) {
  return (
    <div
      className="font-inter fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 p-4"
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="absolute top-5 right-5 rounded-lg bg-mh-surface/90 p-2 text-mh-ink hover:bg-mh-surface"
      >
        <X size={20} />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageUrl}
        alt={alt}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[88vh] max-w-full rounded-xl object-contain shadow-2xl"
      />
    </div>
  );
}
