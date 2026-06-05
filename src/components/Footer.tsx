import { Copy, Mail, MapPin, MessageCircle, Phone, Share2 } from "lucide-react";
import { useMemo, useState } from "react";
import { useSiteSections } from "@/hooks/useSiteContent";

function getMetadataString(
  metadata: Record<string, unknown> | null,
  key: string,
  fallback: string,
) {
  const value = metadata?.[key];
  return typeof value === "string" && value.trim() ? value : fallback;
}

function getMetadataStringArray(
  metadata: Record<string, unknown> | null,
  key: string,
  fallback: string[],
) {
  const value = metadata?.[key];

  if (!Array.isArray(value)) return fallback;

  const strings = value.filter(
    (item): item is string => typeof item === "string" && item.trim().length > 0,
  );

  return strings.length ? strings : fallback;
}

const Footer = () => {
  const { data: sections } = useSiteSections();
  const [copied, setCopied] = useState(false);
  const footer = sections.footer;
  const metadata = footer.metadata;
  const address = getMetadataString(
    metadata,
    "address",
    "Rua Tulipas, 23 QD 07, Parque Chuno, Jardim Primavera\nDuque de Caxias - RJ.",
  );
  const phone = getMetadataString(metadata, "phone", "(21) 98637-3277");
  const emails = getMetadataStringArray(metadata, "emails", [
    "contatos@admm.com.br",
    "pastor-reginaldo@admm.com.br",
  ]);
  const navLinks = [
    {
      label: "Início",
      href: "#inicio",
    },
    {
      label: "Eventos",
      href: "#eventos",
    },
    {
      label: "Galeria",
      href: "#galeria",
    },
    {
      label: "Devocional",
      href: "#devocional",
    },
    {
      label: "Estudos",
      href: "/estudos-biblicos",
    },
    {
      label: "Sobre",
      href: "#sobre",
    },
    {
      label: "Pedido de Oração",
      href: "#contato",
    },
  ];
  const shareUrl = "https://admm.com.br/";
  const shareText = "Conheça a AD Ministério Missionário";
  const encodedShareUrl = encodeURIComponent(shareUrl);
  const encodedShareText = encodeURIComponent(shareText);
  const shareLinks = useMemo(
    () => ({
      whatsapp: `https://wa.me/?text=${encodedShareText}%20${encodedShareUrl}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedShareUrl}`,
    }),
    [encodedShareText, encodedShareUrl],
  );

  async function copySiteLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copie o link do site:", shareUrl);
    }
  }

  return (
    <footer className="bg-blue-950 text-white">
      <div className="container mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
          <div>
            <a
              href="#inicio"
              className="inline-flex items-center gap-3"
              aria-label="Ir para o início"
            >
              <img
                src="/logo.png"
                alt="Logo ADMM"
                className="h-9 w-auto invert"
              />

              <div>
                <p className="text-lg font-bold leading-tight text-white">
                  {footer.title}
                </p>

                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-300">
                  {footer.subtitle}
                </p>
              </div>
            </a>

            {footer.content && (
              <p className="mt-5 max-w-xl whitespace-pre-line text-sm leading-relaxed text-white/70">
                {footer.content}
              </p>
            )}
          </div>

          <nav className="flex flex-wrap gap-x-5 gap-y-3 lg:justify-end">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-sm font-semibold text-white/70 transition-colors hover:text-orange-300"
              >
                {link.label}
              </a>
            ))}
          </nav>
        </div>

        <div className="my-8 h-px bg-white/10" />

        <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="grid gap-4 text-sm text-white/70 md:grid-cols-3">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-orange-300" />

              <p className="leading-relaxed">
                {address.split("\n").map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </p>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-orange-300" />

              <p>{phone}</p>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-orange-300" />

              <div className="space-y-1">
                {emails.map((email) => (
                  <p key={email}>{email}</p>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:text-right">
            <p className="mb-2 text-[10px] font-semibold uppercase leading-none tracking-[0.12em] text-white/45">
              Compartilhe
            </p>

            <div className="flex flex-wrap gap-3 lg:justify-end">
              <a
                href={shareLinks.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center !rounded-xl border border-white/15 text-white/70 transition-colors hover:border-orange-300 hover:text-orange-300"
                aria-label="Compartilhar no WhatsApp"
                title="Compartilhar no WhatsApp"
              >
                <MessageCircle className="h-4 w-4" />
              </a>

              <a
                href={shareLinks.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-10 w-10 items-center justify-center !rounded-xl border border-white/15 text-white/70 transition-colors hover:border-orange-300 hover:text-orange-300"
                aria-label="Compartilhar no Facebook"
                title="Compartilhar no Facebook"
              >
                <Share2 className="h-4 w-4" />
              </a>

              <button
                type="button"
                onClick={copySiteLink}
                className="flex h-10 w-10 items-center justify-center !rounded-xl border border-white/15 text-white/70 transition-colors hover:border-orange-300 hover:text-orange-300"
                aria-label={copied ? "Link copiado" : "Copiar link do site"}
                title={copied ? "Link copiado" : "Copiar link"}
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-white/10 pt-6 text-xs text-white/45 md:flex-row md:items-center md:justify-between">
          <p>© 2026 AD Ministério Missionário.</p>
          <p>Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
