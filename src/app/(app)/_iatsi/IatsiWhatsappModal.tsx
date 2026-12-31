"use client";

import { useState } from "react";
import { Copy, MessageCircle } from "lucide-react";
import Modal from "@/components/Modal";
import Button from "@/components/ds/Button";
import { buildWhatsappMessage, normalizePhone, whatsappUrl } from "./iatsiHelpers";
import type { IatsiDeudor } from "@/lib/types";

const textareaClass =
  "font-inter w-full rounded-xl border border-mh-border px-3 py-2 text-sm text-mh-ink focus:border-mh-pink focus:outline-none";

// Modal de recordatorio por WhatsApp: copia el mensaje al portapapeles y
// abre wa.me en una pestaña nueva para que un humano revise y envíe —
// nunca se manda nada automáticamente desde acá.
export default function IatsiWhatsappModal({
  deudor,
  onClose,
}: {
  deudor: IatsiDeudor;
  onClose: () => void;
}) {
  const [message, setMessage] = useState(() => buildWhatsappMessage(deudor));
  const [copied, setCopied] = useState(false);

  const normalizedPhone = normalizePhone(deudor.telefono);

  async function handleCopyAndOpen() {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      // Si el portapapeles falla (permiso denegado), igual dejamos abrir WhatsApp.
    }
    if (normalizedPhone) {
      window.open(whatsappUrl(normalizedPhone, message), "_blank", "noopener,noreferrer");
    }
  }

  return (
    <Modal title={`Recordatorio para ${deudor.razon_social ?? deudor.codigo_cliente}`} onClose={onClose}>
      <div className="space-y-3">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={6}
          className={textareaClass}
        />

        {!normalizedPhone && (
          <p className="text-sm font-medium text-amber-600">
            Teléfono incompleto: se puede copiar el mensaje, pero no abrir WhatsApp.
          </p>
        )}

        {copied && <p className="text-xs font-medium text-emerald-600">Mensaje copiado al portapapeles.</p>}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            Cerrar
          </Button>
          {!normalizedPhone ? (
            <Button
              variant="secondary"
              icon={<Copy size={14} />}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(message);
                  setCopied(true);
                } catch {
                  // noop
                }
              }}
            >
              Copiar mensaje
            </Button>
          ) : (
            <Button icon={<MessageCircle size={14} />} onClick={handleCopyAndOpen}>
              Copiar y abrir WhatsApp
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}
