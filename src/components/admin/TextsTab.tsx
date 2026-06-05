import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { editableSections } from "./constants";
import { FieldLabel } from "./AdminFields";
import { ImageUploadField } from "./ImageUploadField";
import type { EditableSectionKey, SectionForm } from "./types";

type TextsTabProps = {
  selectedSection: EditableSectionKey;
  selectedSectionForm: SectionForm;
  savingKey: string;
  accessToken?: string | null;
  onSelectSection: (section: EditableSectionKey) => void;
  onSaveSection: (section: EditableSectionKey) => void;
  onUpdateSection: (section: EditableSectionKey, patch: Partial<SectionForm>) => void;
  onUploadError?: (message: string) => void;
};

export function TextsTab({
  selectedSection,
  selectedSectionForm,
  savingKey,
  accessToken,
  onSelectSection,
  onSaveSection,
  onUpdateSection,
  onUploadError,
}: TextsTabProps) {
  const activeSection = editableSections.find((section) => section.key === selectedSection);
  const acceptsCoverImage = selectedSection === "hero" || selectedSection === "gallery" || selectedSection === "devotional";

  return (
    <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
      <div className="rounded-lg border border-slate-300 bg-slate-50 p-3 shadow-sm">
        <div className="mb-3 px-1">
          <h2 className="text-sm font-black text-blue-950">Áreas do site</h2>
          <p className="text-xs font-semibold text-slate-500">Escolha uma área para editar.</p>
        </div>

        <div className="max-h-[520px] space-y-1 overflow-y-auto pr-1">
        {editableSections.map((section) => (
          <button
            key={section.key}
            type="button"
            onClick={() => onSelectSection(section.key)}
            title={section.description}
            className={`w-full rounded-md p-3 text-left transition-colors ${
              selectedSection === section.key
                ? "bg-blue-950 text-white"
                : "text-slate-700 hover:bg-slate-200 hover:text-blue-950"
            }`}
          >
            <span className="block text-sm font-black">{section.label}</span>
            <span className={`mt-1 block text-xs font-semibold ${selectedSection === section.key ? "text-white/70" : "text-slate-500"}`}>
              {section.description}
            </span>
          </button>
        ))}
        </div>
      </div>

      <div className="rounded-lg border border-slate-300 bg-slate-50 p-5 shadow-sm">
        <div className="mb-5 flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <h2 className="text-lg font-black text-blue-950">{activeSection?.label ?? selectedSectionForm.label}</h2>
            <p className="text-sm text-slate-500">{activeSection?.description ?? selectedSectionForm.description}</p>
          </div>
          <Button
            type="button"
            onClick={() => onSaveSection(selectedSection)}
            disabled={savingKey === `section-${selectedSection}`}
            className="rounded-md bg-blue-950 text-white hover:bg-blue-900"
          >
            <Save className="mr-2 h-4 w-4" />
            Salvar
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <FieldLabel help="Texto curto exibido acima do título em algumas seções. Pode ficar vazio se não quiser mostrar.">
              Selo pequeno
            </FieldLabel>
            <Input
              value={selectedSectionForm.badge_label}
              onChange={(event) => onUpdateSection(selectedSection, { badge_label: event.target.value })}
              className="rounded-md"
            />
          </div>
          <div>
            <FieldLabel help="Título principal da área selecionada. Ele aparece em destaque no site.">
              Título
            </FieldLabel>
            <Input
              value={selectedSectionForm.title}
              onChange={(event) => onUpdateSection(selectedSection, { title: event.target.value })}
              className="rounded-md"
            />
          </div>
          <div className="md:col-span-2">
            <FieldLabel help="Frase de apoio exibida logo abaixo do título. Use uma ou duas frases curtas.">
              Subtítulo
            </FieldLabel>
            <Textarea
              value={selectedSectionForm.subtitle}
              onChange={(event) => onUpdateSection(selectedSection, { subtitle: event.target.value })}
              rows={3}
              className="rounded-md"
            />
          </div>
          <div className="md:col-span-2">
            <FieldLabel help="Texto extra da seção. Nem toda área usa esse campo no visual do site.">
              Texto complementar
            </FieldLabel>
            <Textarea
              value={selectedSectionForm.content}
              onChange={(event) => onUpdateSection(selectedSection, { content: event.target.value })}
              rows={4}
              className="rounded-md"
            />
          </div>

          {acceptsCoverImage && (
            <div className="md:col-span-2">
              <ImageUploadField
                label="Imagem da capa"
                help="Imagem usada como fundo da capa desta página/seção. Você pode carregar um arquivo ou colar um link."
                value={selectedSectionForm.image_url}
                folder={`capas/${selectedSection}`}
                accessToken={accessToken}
                previewAlt={selectedSectionForm.title || "Capa"}
                onChange={(value) => onUpdateSection(selectedSection, { image_url: value })}
                onError={onUploadError}
              />
            </div>
          )}

          {selectedSection === "footer" && (
            <>
              <div className="md:col-span-2">
                <FieldLabel help="Endereço exibido no rodapé do site. Quebras de linha são mantidas.">
                  Endereço
                </FieldLabel>
                <Textarea
                  value={selectedSectionForm.address}
                  onChange={(event) => onUpdateSection("footer", { address: event.target.value })}
                  rows={3}
                  className="rounded-md"
                />
              </div>
              <div>
                <FieldLabel help="Telefone principal exibido no rodapé.">
                  Telefone
                </FieldLabel>
                <Input
                  value={selectedSectionForm.phone}
                  onChange={(event) => onUpdateSection("footer", { phone: event.target.value })}
                  className="rounded-md"
                />
              </div>
              <div>
                <FieldLabel help="Informe um e-mail por linha para aparecerem separados no rodapé.">
                  E-mails
                </FieldLabel>
                <Textarea
                  value={selectedSectionForm.emails}
                  onChange={(event) => onUpdateSection("footer", { emails: event.target.value })}
                  rows={2}
                  className="rounded-md"
                />
              </div>
              <div>
                <FieldLabel help="Link completo da página do Facebook.">
                  Facebook
                </FieldLabel>
                <Input
                  value={selectedSectionForm.facebook}
                  onChange={(event) => onUpdateSection("footer", { facebook: event.target.value })}
                  className="rounded-md"
                />
              </div>
              <div>
                <FieldLabel help="Link completo do perfil do Instagram.">
                  Instagram
                </FieldLabel>
                <Input
                  value={selectedSectionForm.instagram}
                  onChange={(event) => onUpdateSection("footer", { instagram: event.target.value })}
                  className="rounded-md"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
