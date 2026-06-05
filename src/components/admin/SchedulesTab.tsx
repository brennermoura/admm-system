import { useMemo, useState } from "react";
import { CalendarDays, EyeOff, Save, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { weekOptions, weekdays } from "./constants";
import { FieldLabel, InfoHint } from "./AdminFields";
import type { ScheduleForm } from "./types";

type SchedulesTabProps = {
  schedules: ScheduleForm[];
  selectedSchedule?: ScheduleForm;
  selectedScheduleIndex: number;
  savingKey: string;
  onAddSchedule: () => void;
  onSelectSchedule: (index: number) => void;
  onSaveSchedule: (index: number) => void;
  onDeleteSchedule: (index: number) => void;
  onUpdateSchedule: (index: number, patch: Partial<ScheduleForm>) => void;
  getScheduleDatePreview: (schedule: ScheduleForm) => string;
  getScheduleTimePreview: (schedule: ScheduleForm) => string;
};

export function SchedulesTab({
  schedules,
  selectedSchedule,
  selectedScheduleIndex,
  savingKey,
  onAddSchedule,
  onSelectSchedule,
  onSaveSchedule,
  onDeleteSchedule,
  onUpdateSchedule,
  getScheduleDatePreview,
  getScheduleTimePreview,
}: SchedulesTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const filteredSchedules = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    const entries = schedules.map((schedule, index) => ({ schedule, index }));

    if (!search) return entries;

    return entries.filter(({ schedule }) =>
      [
        schedule.title,
        schedule.type,
        schedule.location,
        getScheduleDatePreview(schedule),
        getScheduleTimePreview(schedule),
      ]
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  }, [getScheduleDatePreview, getScheduleTimePreview, schedules, searchTerm]);

  return (
    <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
      <div className="rounded-lg border border-slate-300 bg-slate-50 p-3 shadow-sm">
        <Button
          type="button"
          onClick={onAddSchedule}
          className="h-10 w-full rounded-md bg-blue-950 px-3 text-sm text-white hover:bg-blue-900"
        >
          <CalendarDays className="mr-2 h-4 w-4" />
          Novo horário
        </Button>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Buscar horário"
            className="h-10 rounded-md pl-9"
          />
        </div>

        <div className="mt-3 flex items-center justify-between px-1 text-xs font-bold text-slate-500">
          <span>{schedules.length} horários</span>
          {searchTerm && <span>{filteredSchedules.length} encontrados</span>}
        </div>

        <div className="mt-2 max-h-[520px] space-y-1 overflow-y-auto pr-1">
          {filteredSchedules.map(({ schedule, index }) => (
            <button
              key={schedule.id || `schedule-${index}`}
              type="button"
              onClick={() => onSelectSchedule(index)}
              title={`${getScheduleDatePreview(schedule)} - ${getScheduleTimePreview(schedule)}`}
              className={`flex w-full items-start gap-3 rounded-md p-3 text-left transition-colors ${
                selectedScheduleIndex === index
                  ? "bg-blue-950 text-white"
                  : "text-slate-700 hover:bg-slate-200 hover:text-blue-950"
              }`}
            >
              <CalendarDays className={`mt-0.5 h-4 w-4 shrink-0 ${selectedScheduleIndex === index ? "text-orange-300" : "text-slate-400"}`} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-black">{schedule.title || "Novo horário"}</span>
                <span className={`mt-1 block truncate text-xs font-semibold ${selectedScheduleIndex === index ? "text-white/70" : "text-slate-500"}`}>
                  {getScheduleDatePreview(schedule)} - {getScheduleTimePreview(schedule)}
                </span>
              </span>
              {!schedule.is_active && <EyeOff className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />}
            </button>
          ))}

          {!filteredSchedules.length && (
            <p className="rounded-md bg-slate-100 p-3 text-sm font-semibold text-slate-500">
              Nenhum horário encontrado.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-300 bg-slate-50 p-5 shadow-sm">
        {selectedSchedule ? (
          <>
            <div className="mb-5 flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-black text-blue-950">
                  {selectedSchedule.title || "Novo horário"}
                </h2>
                <p className="text-sm text-slate-500">Edite o culto ou atividade selecionada.</p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={() => onSaveSchedule(selectedScheduleIndex)}
                  disabled={savingKey === `schedule-${selectedScheduleIndex}`}
                  className="rounded-md bg-blue-950 text-white hover:bg-blue-900"
                >
                  <Save className="mr-2 h-4 w-4" />
                  Salvar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onDeleteSchedule(selectedScheduleIndex)}
                  className="rounded-md border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 [&_svg]:text-red-700"
                  aria-label="Apagar horário"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <FieldLabel help="Nome do culto ou atividade que aparece no card do site.">
                  Nome
                </FieldLabel>
                <Input
                  value={selectedSchedule.title}
                  onChange={(event) => onUpdateSchedule(selectedScheduleIndex, { title: event.target.value })}
                  className="rounded-md"
                />
              </div>
              <div>
                <FieldLabel help="Escolha em qual dia da semana esta atividade acontece.">
                  Dia da semana
                </FieldLabel>
                <select
                  value={selectedSchedule.weekday}
                  onChange={(event) =>
                    onUpdateSchedule(selectedScheduleIndex, { weekday: Number(event.target.value) })
                  }
                  className="h-10 w-full rounded-md border border-input bg-slate-100 px-3 py-2 text-sm"
                >
                  {weekdays.map((day) => (
                    <option key={day.value} value={day.value}>
                      {day.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel help="Use Toda semana para cultos fixos. Use 1ª, 2ª, 3ª ou 4ª semana para cultos específicos, como Santa Ceia ou Missões.">
                  Quando no mês
                </FieldLabel>
                <select
                  value={selectedSchedule.week_of_month}
                  onChange={(event) =>
                    onUpdateSchedule(selectedScheduleIndex, { week_of_month: Number(event.target.value) })
                  }
                  className="h-10 w-full rounded-md border border-input bg-slate-100 px-3 py-2 text-sm"
                >
                  {weekOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <FieldLabel help="Horário de início. O site usa isso para destacar o evento atual ou o próximo.">
                  Começa
                </FieldLabel>
                <Input
                  type="time"
                  value={selectedSchedule.start_time}
                  onChange={(event) => onUpdateSchedule(selectedScheduleIndex, { start_time: event.target.value })}
                  className="rounded-md"
                />
              </div>
              <div>
                <FieldLabel help="Horário de término. Ajuda o site a saber quando trocar para o próximo evento do dia.">
                  Termina
                </FieldLabel>
                <Input
                  type="time"
                  value={selectedSchedule.end_time}
                  onChange={(event) => onUpdateSchedule(selectedScheduleIndex, { end_time: event.target.value })}
                  className="rounded-md"
                />
              </div>
              <div>
                <FieldLabel help="Local exibido no card, como Templo Principal ou Sala de Aula.">
                  Local
                </FieldLabel>
                <Input
                  value={selectedSchedule.location}
                  onChange={(event) => onUpdateSchedule(selectedScheduleIndex, { location: event.target.value })}
                  className="rounded-md"
                />
              </div>
              <div>
                <FieldLabel help="Categoria curta do evento, como Culto, Ensino, Oração ou Ensaio.">
                  Tipo
                </FieldLabel>
                <Input
                  value={selectedSchedule.type}
                  onChange={(event) => onUpdateSchedule(selectedScheduleIndex, { type: event.target.value })}
                  className="rounded-md"
                />
              </div>
              <div className="md:col-span-2">
                <FieldLabel help="Resumo que aparece no card. Mantenha curto para não pesar no layout.">
                  Descrição
                </FieldLabel>
                <Textarea
                  value={selectedSchedule.description}
                  onChange={(event) => onUpdateSchedule(selectedScheduleIndex, { description: event.target.value })}
                  rows={4}
                  className="rounded-md"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-4">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={selectedSchedule.recurring}
                  onChange={(event) => onUpdateSchedule(selectedScheduleIndex, { recurring: event.target.checked })}
                />
                Recorrente
                <InfoHint text="Indica que a atividade se repete. A regra de repetição vem do dia da semana e de quando no mês." />
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={selectedSchedule.is_active}
                  onChange={(event) => onUpdateSchedule(selectedScheduleIndex, { is_active: event.target.checked })}
                />
                Mostrar no site
                <InfoHint text="Quando desmarcado, o horário fica salvo no painel, mas não aparece no site." />
              </label>
            </div>
          </>
        ) : (
          <p className="text-sm text-slate-500">Nenhum horário cadastrado.</p>
        )}
      </div>
    </div>
  );
}
