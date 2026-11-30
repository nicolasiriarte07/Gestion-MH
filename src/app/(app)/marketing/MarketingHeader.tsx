"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import NotificationsBell from "@/components/ds/NotificationsBell";
import Button from "@/components/ds/Button";
import MarketingQuickCreateModal from "./MarketingQuickCreateModal";
import type { BusinessUnit } from "@/lib/types";

export default function MarketingHeader({
  subtitle,
  businessUnits,
}: {
  subtitle: string;
  businessUnits: BusinessUnit[];
}) {
  const [creating, setCreating] = useState(false);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] leading-tight font-extrabold tracking-tight text-mh-ink">
            Marketing
          </h1>
          <p className="mt-1 text-sm font-medium text-mh-ink-muted">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <NotificationsBell />
          <Button variant="primary" icon={<Plus size={16} />} onClick={() => setCreating(true)}>
            Nueva campaña
          </Button>
        </div>
      </div>

      {creating && (
        <MarketingQuickCreateModal
          kind="campaign"
          businessUnits={businessUnits}
          onClose={() => setCreating(false)}
        />
      )}
    </>
  );
}
