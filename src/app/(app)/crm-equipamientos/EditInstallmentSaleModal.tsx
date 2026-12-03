"use client";

import { useState } from "react";
import Modal from "@/components/Modal";
import Input from "@/components/ds/Input";
import Select from "@/components/ds/Select";
import Button from "@/components/ds/Button";
import {
  INSTALLMENT_FREQUENCIES,
  type CrmInstallmentSale,
  type InstallmentFrequency,
} from "@/lib/types";
import { updateInstallmentSale } from "./actions";

const inputClass =
  "w-full rounded-xl border border-mh-border px-3 py-2 text-sm text-mh-ink focus:border-mh-pink focus:outline-none";
const labelClass = "mb-1 block text-xs font-semibold text-mh-ink-muted";

const FREQUENCY_LABELS: Record<InstallmentFrequency, string> = {
  diaria: "Diaria",
  semanal: "Semanal",
  mensual: "Mensual",
};

export default function EditInstallmentSaleModal({
  sale,
  onClose,
  onSaved,
}: {
  sale: CrmInstallmentSale;
  onClose: () => void;
  onSaved: (sale: CrmInstallmentSale) => void;
}) {
  const [clientName, setClientName] = useState(sale.client_name);
  const [product, setProduct] = useState(sale.product);
  const [saleDate, setSaleDate] = useState(sale.sale_date);
  const [downPayment, setDownPayment] = useState(String(sale.down_payment));
  const [frequency, setFrequency] = useState<InstallmentFrequency>(sale.installment_frequency);
  const [installmentAmount, setInstallmentAmount] = useState(String(sale.installment_amount));
  const [notes, setNotes] = useState(sale.notes ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!clientName.trim()) return setError("El cliente es obligatorio.");
    if (!product.trim()) return setError("El producto es obligatorio.");

    setSaving(true);
    setError(null);
    const result = await updateInstallmentSale(sale.id, {
      client_name: clientName.trim(),
      product: product.trim(),
      sale_date: saleDate,
      down_payment: Number(downPayment) || 0,
      installment_frequency: frequency,
      installment_amount: Number(installmentAmount) || 0,
      notes: notes.trim() || null,
    });
    setSaving(false);

    if (result.error) {
      setError(result.error);
      return;
    }
    onSaved(result.data as CrmInstallmentSale);
  }

  return (
    <Modal title="Editar venta en cuotas" onClose={onClose}>
      <form onSubmit={handleSubmit} className="font-inter space-y-4">
        <div>
          <label className={labelClass}>Cliente</label>
          <Input autoFocus value={clientName} onChange={(e) => setClientName(e.target.value)} />
        </div>

        <div>
          <label className={labelClass}>Producto</label>
          <Input value={product} onChange={(e) => setProduct(e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Fecha de venta</label>
            <Input type="date" value={saleDate} onChange={(e) => setSaleDate(e.target.value)} />
          </div>
          <div>
            <label className={labelClass}>Entrega</label>
            <Input
              type="number"
              step="0.01"
              value={downPayment}
              onChange={(e) => setDownPayment(e.target.value)}
              placeholder="0"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Frecuencia de cuota</label>
            <Select value={frequency} onChange={(e) => setFrequency(e.target.value as InstallmentFrequency)}>
              {INSTALLMENT_FREQUENCIES.map((f) => (
                <option key={f} value={f}>
                  {FREQUENCY_LABELS[f]}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className={labelClass}>Monto de cada cuota</label>
            <Input
              type="number"
              step="0.01"
              value={installmentAmount}
              onChange={(e) => setInstallmentAmount(e.target.value)}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Notas (opcional)</label>
          <textarea
            className={inputClass}
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2 border-t border-mh-border pt-4">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" disabled={saving}>
            {saving ? "Guardando..." : "Guardar"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
