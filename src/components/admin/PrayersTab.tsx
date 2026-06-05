import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PrayerForm } from "./types";
import { InfoHint } from "./AdminFields";

type PrayersTabProps = {
  prayers: PrayerForm[];
  savingKey: string;
  onDeletePrayer: (prayer: PrayerForm) => void;
  onUpdatePrayerStatus: (prayer: PrayerForm, status: string) => void;
};

export function PrayersTab({
  prayers,
  savingKey,
  onDeletePrayer,
  onUpdatePrayerStatus,
}: PrayersTabProps) {
  const newCount = prayers.filter((prayer) => prayer.status === "new").length;
  const readCount = prayers.filter((prayer) => prayer.status === "read").length;
  const archivedCount = prayers.filter((prayer) => prayer.status === "archived").length;

  return (
    <div className="space-y-3">
      <div className="rounded-lg border border-slate-300 bg-slate-50 p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-black text-blue-950">Pedidos de oração</h2>
            <p className="text-sm font-semibold text-slate-500">
              {prayers.length} pedidos recebidos
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-orange-100 px-3 py-1 text-orange-700">
              {newCount} novos
            </span>
            <span className="rounded-full bg-sky-100 px-3 py-1 text-sky-700">
              {readCount} lidos
            </span>
            <span className="rounded-full bg-slate-200 px-3 py-1 text-slate-600">
              {archivedCount} arquivados
            </span>
          </div>
        </div>
      </div>

      {prayers.map((prayer) => (
        <article key={prayer.id} className="rounded-lg border border-slate-300 bg-slate-50 p-4 shadow-sm">
          <div className="mb-3 flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
            <div>
              <h2 className="font-black text-blue-950">{prayer.name}</h2>
              {prayer.created_at && (
                <p className="text-xs text-slate-500">
                  {new Date(prayer.created_at).toLocaleString("pt-BR")}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <select
                value={prayer.status}
                onChange={(event) => onUpdatePrayerStatus(prayer, event.target.value)}
                disabled={savingKey === `prayer-${prayer.id}`}
                className="rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-blue-950"
              >
                <option value="new">Novo</option>
                <option value="read">Lido</option>
                <option value="archived">Arquivado</option>
              </select>
              <InfoHint text="Use Novo para pedidos recentes, Lido para pedidos já vistos e Arquivado para pedidos que não precisam aparecer na lista principal." />
              <Button
                type="button"
                variant="outline"
                onClick={() => onDeletePrayer(prayer)}
                disabled={savingKey === `prayer-delete-${prayer.id}`}
                className="h-10 rounded-md border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 [&_svg]:text-red-700"
                aria-label="Apagar pedido"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">{prayer.message}</p>
        </article>
      ))}

      {!prayers.length && (
        <p className="rounded-lg border border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
          Nenhum pedido recebido ainda.
        </p>
      )}
    </div>
  );
}
