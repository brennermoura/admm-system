import { useMemo, useState } from "react";
import { BookOpen, FilePlus2, ImagePlus, List, Quote, Save, Search, Trash2, Type } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { insertStudyMarkup } from "@/lib/richText";
import { FieldLabel, InfoHint } from "./AdminFields";
import { ImageUploadField } from "./ImageUploadField";
import type { BibleStudyForm } from "./types";

type BibleStudiesTabProps = {
  studies: BibleStudyForm[];
  selectedStudy?: BibleStudyForm;
  selectedStudyIndex: number;
  savingKey: string;
  accessToken?: string | null;
  onAddStudy: () => void;
  onSelectStudy: (index: number) => void;
  onSaveStudy: () => void;
  onDeleteStudy: () => void;
  onUpdateStudy: (index: number, patch: Partial<BibleStudyForm>) => void;
  onUploadError?: (message: string) => void;
};

const editorActions = [
  { label: "Subtítulo", icon: Type, snippet: "## Novo subtítulo" },
  { label: "Menor", icon: Type, snippet: "### Tópico" },
  { label: "Negrito", icon: Type, snippet: "**texto em destaque**" },
  { label: "Citação", icon: Quote, snippet: "> Texto em destaque ou versículo" },
  { label: "Lista", icon: List, snippet: "- Primeiro ponto\n- Segundo ponto" },
  { label: "Imagem", icon: ImagePlus, snippet: "![Descrição da imagem](/upload/imagem.webp)" },
];

export function BibleStudiesTab({
  studies,
  selectedStudy,
  selectedStudyIndex,
  savingKey,
  accessToken,
  onAddStudy,
  onSelectStudy,
  onSaveStudy,
  onDeleteStudy,
  onUpdateStudy,
  onUploadError,
}: BibleStudiesTabProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const filteredStudies = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();
    const entries = studies.map((study, index) => ({ study, index }));

    if (!search) return entries;

    return entries.filter(({ study }) =>
      [study.title, study.category_label, study.summary, study.content]
        .join(" ")
        .toLowerCase()
        .includes(search),
    );
  }, [searchTerm, studies]);

  function appendMarkup(snippet: string) {
    if (!selectedStudy) return;

    onUpdateStudy(selectedStudyIndex, {
      content: insertStudyMarkup(selectedStudy.content, snippet),
    });
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
      <div className="rounded-lg border border-slate-300 bg-slate-50 p-3 shadow-sm">
        <Button
          type="button"
          onClick={() => {
            setSearchTerm("");
            onAddStudy();
          }}
          className="h-10 w-full rounded-md bg-blue-950 text-white hover:bg-blue-900"
        >
          <FilePlus2 className="mr-2 h-4 w-4" />
          Novo estudo
        </Button>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Buscar estudo"
            className="h-10 rounded-md pl-9"
          />
        </div>

        <div className="mt-3 flex items-center justify-between px-1 text-xs font-bold text-slate-500">
          <span>{studies.length} estudos</span>
          <span>{searchTerm ? `${filteredStudies.length} encontrados` : "Mais recentes primeiro"}</span>
        </div>

        <div className="mt-2 max-h-[560px] space-y-1 overflow-y-auto pr-1">
          {filteredStudies.map(({ study, index }) => (
            <button
              key={study.id || `study-${index}`}
              type="button"
              onClick={() => onSelectStudy(index)}
              className={`flex w-full items-start gap-3 rounded-md p-3 text-left transition-colors ${
                selectedStudyIndex === index
                  ? "bg-blue-950 text-white"
                  : "text-slate-700 hover:bg-slate-200 hover:text-blue-950"
              }`}
            >
              <BookOpen
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  selectedStudyIndex === index ? "text-orange-300" : "text-slate-400"
                }`}
              />
              <span className="min-w-0">
                <span className="block truncate text-sm font-black">{study.title || "Novo estudo"}</span>
                <span className={`block truncate text-xs font-semibold ${
                  selectedStudyIndex === index ? "text-white/70" : "text-slate-500"
                }`}>
                  {study.category_label || "Sem categoria"}
                </span>
              </span>
            </button>
          ))}

          {!filteredStudies.length && (
            <p className="rounded-md bg-slate-100 p-3 text-sm font-semibold text-slate-500">
              Nenhum estudo encontrado.
            </p>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-slate-300 bg-slate-50 p-5 shadow-sm">
        {selectedStudy ? (
          <>
            <div className="mb-5 flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-black text-blue-950">
                  {selectedStudy.title || "Novo estudo"}
                </h2>
                <p className="text-sm text-slate-500">Textos maiores, com categorias, capa e formatação simples.</p>
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  onClick={onSaveStudy}
                  disabled={savingKey === "bible-study"}
                  className="rounded-md bg-blue-950 text-white hover:bg-blue-900"
                >
                  <Save className="mr-2 h-4 w-4" />
                  Salvar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={onDeleteStudy}
                  disabled={savingKey === "bible-study-delete"}
                  className="rounded-md border-red-200 text-red-700 hover:border-red-300 hover:bg-red-50 hover:text-red-700 [&_svg]:text-red-700"
                  aria-label="Apagar estudo"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="md:col-span-2">
                <ImageUploadField
                  label="Imagem de capa"
                  help="Aparece na lista de estudos e no topo do texto."
                  value={selectedStudy.cover_image_url}
                  folder="estudos"
                  accessToken={accessToken}
                  previewAlt={selectedStudy.title || "Capa do estudo"}
                  onChange={(value) => onUpdateStudy(selectedStudyIndex, { cover_image_url: value })}
                  onError={onUploadError}
                />
              </div>

              <div>
                <FieldLabel help="Título principal do estudo.">
                  Título
                </FieldLabel>
                <Input
                  value={selectedStudy.title}
                  onChange={(event) => onUpdateStudy(selectedStudyIndex, { title: event.target.value })}
                  className="rounded-md"
                />
              </div>

              <div>
                <FieldLabel help="Parte da URL. Se deixar vazio, o sistema gera a partir do título.">
                  Link do estudo
                </FieldLabel>
                <Input
                  value={selectedStudy.slug}
                  onChange={(event) => onUpdateStudy(selectedStudyIndex, { slug: event.target.value })}
                  placeholder="exemplo-de-estudo"
                  className="rounded-md"
                />
              </div>

              <div>
                <FieldLabel help="Categoria usada na listagem pública.">
                  Categoria
                </FieldLabel>
                <Input
                  value={selectedStudy.category_label}
                  onChange={(event) => onUpdateStudy(selectedStudyIndex, { category_label: event.target.value })}
                  placeholder="Doutrina, Família, Oração..."
                  className="rounded-md"
                />
              </div>

              <div>
                <FieldLabel help="Nome exibido como autoria do texto.">
                  Autor
                </FieldLabel>
                <Input
                  value={selectedStudy.author_name}
                  onChange={(event) => onUpdateStudy(selectedStudyIndex, { author_name: event.target.value })}
                  className="rounded-md"
                />
              </div>

              <div>
                <FieldLabel help="Data usada para ordenar os estudos.">
                  Data de publicação
                </FieldLabel>
                <Input
                  type="datetime-local"
                  value={selectedStudy.published_at}
                  onChange={(event) => onUpdateStudy(selectedStudyIndex, { published_at: event.target.value })}
                  className="rounded-md"
                />
              </div>

              <label className="flex items-center gap-3 rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-sm font-semibold text-blue-950">
                <input
                  type="checkbox"
                  checked={selectedStudy.is_active}
                  onChange={(event) => onUpdateStudy(selectedStudyIndex, { is_active: event.target.checked })}
                />
                Publicado no site
                <InfoHint text="Quando desmarcado, o estudo fica salvo no painel, mas não aparece no site." />
              </label>

              <label className="flex items-center gap-3 rounded-md border border-slate-300 bg-slate-100 px-3 py-2 text-sm font-semibold text-blue-950">
                <input
                  type="checkbox"
                  checked={selectedStudy.is_featured}
                  onChange={(event) => onUpdateStudy(selectedStudyIndex, { is_featured: event.target.checked })}
                />
                Destacar na lista
                <InfoHint text="Ajuda a priorizar este texto na página de estudos." />
              </label>

              <div className="md:col-span-2">
                <FieldLabel help="Resumo curto para cards e SEO.">
                  Resumo
                </FieldLabel>
                <Textarea
                  value={selectedStudy.summary}
                  onChange={(event) => onUpdateStudy(selectedStudyIndex, { summary: event.target.value })}
                  rows={4}
                  className="rounded-md"
                />
              </div>

              <div className="md:col-span-2">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <FieldLabel help="Use os botões para inserir formatações seguras. Separe parágrafos com linha em branco.">
                    Texto completo
                  </FieldLabel>
                  <div className="flex flex-wrap gap-1">
                    {editorActions.map((action) => {
                      const Icon = action.icon;

                      return (
                        <button
                          key={action.label}
                          type="button"
                          onClick={() => appendMarkup(action.snippet)}
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2 text-xs font-bold text-blue-950 hover:bg-slate-100"
                          title={action.label}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {action.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <Textarea
                  value={selectedStudy.content}
                  onChange={(event) => onUpdateStudy(selectedStudyIndex, { content: event.target.value })}
                  rows={16}
                  className="rounded-md font-mono text-sm leading-6"
                />
                <p className="mt-2 text-xs font-semibold text-slate-500">
                  Formatos aceitos: ## subtítulo, ### tópico, **negrito**, *itálico*, &gt; citação, - lista e ![legenda](link-da-imagem).
                </p>
              </div>
            </div>
          </>
        ) : (
          <p className="rounded-md bg-slate-100 p-4 text-sm font-semibold text-slate-500">
            Crie ou selecione um estudo para editar.
          </p>
        )}
      </div>
    </div>
  );
}
