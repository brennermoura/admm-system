import { Copy, MessageCircle, Share2 } from "lucide-react";
import { useMemo, useState } from "react";

type ArticleShareActionsProps = {
  summary?: string | null;
  title: string;
  url: string;
};

export function ArticleShareActions({
  summary,
  title,
  url,
}: ArticleShareActionsProps) {
  const [copied, setCopied] = useState(false);
  const shareText = summary?.trim() ? `${title} - ${summary}` : title;
  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(shareText);

  const shareLinks = useMemo(
    () => ({
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
    }),
    [encodedText, encodedUrl],
  );

  async function copyArticleLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt("Copie o link do estudo:", url);
    }
  }

  return (
    <section
      aria-label="Compartilhar estudo"
      className="mt-12 border-t border-slate-200 pt-6"
    >
      <p className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-orange-500">
        Compartilhe este estudo
      </p>

      <div className="flex flex-wrap gap-3">
        <a
          href={shareLinks.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-blue-950 shadow-sm transition hover:border-orange-300 hover:text-orange-500"
          aria-label="Compartilhar estudo no WhatsApp"
        >
          <MessageCircle className="h-4 w-4" />
          WhatsApp
        </a>

        <a
          href={shareLinks.facebook}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-blue-950 shadow-sm transition hover:border-orange-300 hover:text-orange-500"
          aria-label="Compartilhar estudo no Facebook"
        >
          <Share2 className="h-4 w-4" />
          Facebook
        </a>

        <button
          type="button"
          onClick={copyArticleLink}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-blue-950 shadow-sm transition hover:border-orange-300 hover:text-orange-500"
          aria-label={copied ? "Link do estudo copiado" : "Copiar link do estudo"}
        >
          <Copy className="h-4 w-4" />
          {copied ? "Copiado" : "Copiar link"}
        </button>
      </div>
    </section>
  );
}
