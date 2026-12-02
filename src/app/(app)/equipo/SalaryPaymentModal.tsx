"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import Input from "@/components/ds/Input";
import Button from "@/components/ds/Button";
import { parseFlexibleNumber } from "@/lib/excel";
import { addSalaryPayment } from "./actions";
import { todayISO } from "./helpers";

const labelClass = "mb-1 block text-xs font-semibold text-mh-ink-muted";

export default function SalaryPaymentModal({
  employeeId,
  employeeName,
  defaultAmount,
  onClose,
  onSaved,
}: {
  employeeId: string;
  employeeName: string;
  defaultAmount: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [paymentDate, setPaymentDate] = useState(todayISO());
  const [amountText, setAmountText] = useState(defaultAmount > 0 ? String(defaultAmount) : "");
  const [period, setPeriod] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amount = parseFlexibleNumber(amountText);
    if (amount <= 0) {
      setError("Ingresá un monto mayor a cero.");
      return;
    }
    setSaving(true);
    setError(null);
    const result = await addSalaryPayment({
      employee_id: employeeId,
      payment_date: paymentDate,
      amount,
      period: period.trim() || null,
      notes: notes.trim() || null,
    });
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    onSaved();
  }

  return (
    <Modal title={`Registrar pago · ${employeeName}`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="font-inter space-y-4">
        <div>
          <label className={labelClass}>Fecha</label>
          <Input type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Monto</label>
          <Input value={amountText} onChange={(e) => setAmountText(e.target.value)} />
        </div>
        <div>
          <label className={labelClass}>Período</label>
          <Input
            value={period}
            onChange={(e) => setPeriod(e.target.value)}
            placeholder="Ej: Noviembre 2026"
          />
        </div>
        <div>
          <label className={labelClass}>Notas</label>
          <textarea
            rows={2}
            className="font-inter w-full rounded-mh-control border border-mh-border bg-mh-surface px-3 py-2 text-sm text-mh-ink focus:border-mh-pink focus:outline-none"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-mh-border pt-4">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Guardando..." : "Registrar pago"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
