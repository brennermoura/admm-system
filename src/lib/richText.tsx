import { ReactNode } from "react";

function renderInline(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }

    return part;
  });
}

export function renderStudyContent(content: string) {
  const lines = content.split("\n");
  const nodes: ReactNode[] = [];
  let listItems: string[] = [];

  function flushList() {
    if (!listItems.length) return;

    const items = listItems;
    listItems = [];
    nodes.push(
      <ul key={`list-${nodes.length}`} className="my-6 space-y-2 pl-5">
        {items.map((item, index) => (
          <li key={`${item}-${index}`} className="list-disc pl-1">
            {renderInline(item)}
          </li>
        ))}
      </ul>,
    );
  }

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();

    if (!line) {
      flushList();
      return;
    }

    if (line.startsWith("- ")) {
      listItems.push(line.slice(2).trim());
      return;
    }

    flushList();

    const imageMatch = line.match(/^!\[(.*)]\((.*)\)$/);
    if (imageMatch) {
      nodes.push(
        <figure key={`image-${index}`} className="my-8 overflow-hidden rounded-2xl bg-slate-100">
          <img src={imageMatch[2]} alt={imageMatch[1] || "Imagem do estudo"} className="w-full object-cover" />
          {imageMatch[1] && (
            <figcaption className="px-4 py-3 text-xs font-semibold text-slate-500">
              {imageMatch[1]}
            </figcaption>
          )}
        </figure>,
      );
      return;
    }

    if (line.startsWith("## ")) {
      nodes.push(
        <h2 key={`h2-${index}`} className="mt-10 text-2xl font-black leading-tight text-blue-950">
          {renderInline(line.slice(3))}
        </h2>,
      );
      return;
    }

    if (line.startsWith("### ")) {
      nodes.push(
        <h3 key={`h3-${index}`} className="mt-8 text-xl font-black leading-tight text-blue-950">
          {renderInline(line.slice(4))}
        </h3>,
      );
      return;
    }

    if (line.startsWith("> ")) {
      nodes.push(
        <blockquote key={`quote-${index}`} className="my-6 border-l-4 border-orange-300 pl-5 text-lg font-bold leading-relaxed text-blue-950/80">
          {renderInline(line.slice(2))}
        </blockquote>,
      );
      return;
    }

    nodes.push(
      <p key={`p-${index}`} className="leading-8 text-slate-600">
        {renderInline(line)}
      </p>,
    );
  });

  flushList();

  return nodes;
}

export function insertStudyMarkup(content: string, snippet: string) {
  const separator = content.trim() ? "\n\n" : "";
  return `${content}${separator}${snippet}`;
}
