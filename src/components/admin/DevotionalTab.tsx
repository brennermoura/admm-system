import { useMemo, useState } from "react";
import { BookOpen, FilePlus2, Save, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FieldLabel, InfoHint } from "./AdminFields";
import type { DevotionalForm } from "./types";

type DevotionalTabProps = {
  devotionals: DevotionalForm[];
  selectedDevotional?: DevotionalForm;
  selectedDevotionalIndex: number;
  savingKey: string;
  onAddDevotional: () => void;
  onSelectDevotional: (index: number) => void;
  onSaveDevotional: () => void;
  onDeleteDevotional: () => void;
  onUpdateDevotional: (index: number, patch: Partial<DevotionalForm>) => void;
};

export function DevotionalTab({
  devotionals,
  selectedDevotional,
  selectedDevotionalIndex,
  savingKey,
  onAddDevotional,
  onSelectDevotional,
  onSaveDevotional,
  onDeleteDevotional,
  onUpdateDevotional,
}: DevotionalTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const filteredDevotionals = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    const entries = devotionals.map((devotional, index) => ({ devotional, index }));

    if (!search) return entries;

    return entries.filter(({ devotional }) =>
      [
        devotional.title,
        devotional.label,
        devotional.reference,
        devotional.theme,
        devotional.short_text,
      ]
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  }, [devotionals, searchTerm]);

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <div className="rounded-lg border border-slate-300 bg-slate-50 p-3 shadow-sm">
        <Button
          type="button"
          onClick={() => {
            setSearchTerm("");
            onAddDevotional();
          }}
          className="h-10 w-full rounded-md bg-blue-950 text-white hover:bg-blue-900"
        >
          <FilePlus2 className="mr-2 h-4 w-4" />
          Nova devocional
        </Button>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Buscar devocional"
            className="h-10 rounded-md pl-9"
          />
        </div>

        <div className="mt-3 flex items-center justify-between px-1 text-xs font-bold text-slate-500">
          <span>{devotionals.length} devocionais</span>
          <span>{searchTerm ? `${filteredDevotionals.length} encontradas` : "Mais recente na home"}</span>
        </div>

        <div className="mt-2 max-h-[520px] space-y-1 overflow-y-auto pr-1">
          {filteredDevotionals.map(({ devotional, index }) => (
            <button
              key={devotional.id || `devotional-${index}`}
              type="button"
              onClick={() => onSelectDevotional(index)}
              className={`flex w-full items-start gap-3 rounded-md p-3 text-left transition-colors ${
                selectedDevotionalIndex === index
                  ? "bg-blue-950 text-white"
                  : "text-slate-700 hover:bg-slate-200 hover:text-blue-950"
              }`}
            >
              <BookOpen
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  selectedDevotionalIndex === index ? "text-orange-300" : "text-slate-400"
                }`}
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-black">
                  {devotional.title || "Nova devocional"}
                </span>
                <span
                  className={`block truncate text-xs font-semibold ${
                    selectedDevotionalIndex === index ? "text-white/70" : "text-slate-500"
                  }`}
                >
                  {devotional.reference || devotional.label || "Sem referência"}
                </span>
              </span>
            </button>
          ))}

          {!filteredDevotionals.length && (
            <p className="rounded-md bg-slate-100 p-3 text-sm font-semibold text-slate-500">
              Nenhuma devocional encontrada.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-300 bg-slate-50 p-5 shadow-sm">
        {selectedDevotional ? (
          <>
            <div className="mb-5 flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-black text-blue-950">
                  {selectedDevotional.title || "Nova devocional"}
                </h2>
                <p className="text-sm text-slate-500">A devocional mais recente aparece na home.</p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={onSaveDevotional}
                  disabled={savingKey === "devotional"}
                  className="rounded-md bg-blue-950 text-white hover:bg-blue-900"
                >
                  <Save className="mr-2 h-4 w-4" />
                  Salvar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onDeleteDevotional}
                  disabled={savingKey === "devotional-delete"}
                  className="rounded-md border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 [&_svg]:text-red-700"
                  aria-label="Apagar devocional"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <FieldLabel help="Título principal da devocional. Ele aparece na home, na página de devocionais e no menu lateral.">
                  Título
                </FieldLabel>
                <Input
                  value={selectedDevotional.title}
                  onChange={(event) => onUpdateDevotional(selectedDevotionalIndex, { title: event.target.value })}
                  className="rounded-md"
                />
              </div>
              <div>
                <FieldLabel help="Texto curto de identificação, como Devocional da Semana.">
                  Etiqueta
                </FieldLabel>
                <Input
                  value={selectedDevotional.label}
                  onChange={(event) => onUpdateDevotional(selectedDevotionalIndex, { label: event.target.value })}
                  className="rounded-md"
                />
              </div>
              <div className="md:col-span-2">
                <FieldLabel help="Versículo exibido em destaque antes do texto.">
                  Versículo
                </FieldLabel>
                <Textarea
                  value={selectedDevotional.verse}
                  onChange={(event) => onUpdateDevotional(selectedDevotionalIndex, { verse: event.target.value })}
                  rows={3}
                  className="rounded-md"
                />
              </div>
              <div>
                <FieldLabel help="Referência bíblica do versículo, por exemplo: Salmos 37:5.">
                  Referência
                </FieldLabel>
                <Input
                  value={selectedDevotional.reference}
                  onChange={(event) => onUpdateDevotional(selectedDevotionalIndex, { reference: event.target.value })}
                  className="rounded-md"
                />
              </div>
              <div>
                <FieldLabel help="Tema usado para identificar o assunto da reflexão.">
                  Tema
                </FieldLabel>
                <Input
                  value={selectedDevotional.theme}
                  onChange={(event) => onUpdateDevotional(selectedDevotionalIndex, { theme: event.target.value })}
                  className="rounded-md"
                />
              </div>
              <div>
                <FieldLabel help="A devocional mais recente e ativa aparece na home. Datas futuras podem ser usadas para ordenar testes ou publicações.">
                  Data de publicação
                </FieldLabel>
                <Input
                  type="datetime-local"
                  value={selectedDevotional.published_at}
                  onChange={(event) => onUpdateDevotional(selectedDevotionalIndex, { published_at: event.target.value })}
                  className="rounded-md"
                />
              </div>
              <label className="flex items-center gap-3 rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-sm font-semibold text-blue-950">
                <input
                  type="checkbox"
                  checked={selectedDevotional.is_active}
                  onChange={(event) => onUpdateDevotional(selectedDevotionalIndex, { is_active: event.target.checked })}
                />
                Publicada no site
                <InfoHint text="Quando desmarcado, a devocional fica salva no painel, mas não aparece no site." />
              </label>
              <div className="md:col-span-2">
                <FieldLabel help="Texto curto usado como chamada. Ideal para uma introdução de poucas linhas.">
                  Resumo
                </FieldLabel>
                <Textarea
                  value={selectedDevotional.short_text}
                  onChange={(event) => onUpdateDevotional(selectedDevotionalIndex, { short_text: event.target.value })}
                  rows={4}
                  className="rounded-md"
                />
              </div>
              <div className="md:col-span-2">
                <FieldLabel help="Conteúdo completo da devocional. Separe parágrafos com linha em branco para melhorar a leitura.">
                  Texto completo
                </FieldLabel>
                <Textarea
                  value={selectedDevotional.full_text}
                  onChange={(event) => onUpdateDevotional(selectedDevotionalIndex, { full_text: event.target.value })}
                  rows={8}
                  className="rounded-md"
                />
              </div>
            </div>
          </>
        ) : (
          <div className="rounded-md bg-slate-100 p-6 text-center">
            <p className="text-sm font-semibold text-slate-500">
              Clique em Nova devocional para criar a primeira reflexão.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
