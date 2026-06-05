import { useEffect, useRef, useState, type ReactNode } from "react";
import { Eye, EyeOff, Info } from "lucide-react";

export function InfoHint({ text }: { text: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const buttonRef = useRef<HTMLButtonElement>(null);

  function updatePosition() {
    const rect = buttonRef.current?.getBoundingClientRect();
    if (!rect) return;

    const tooltipWidth = Math.min(280, window.innerWidth - 24);
    const left = Math.min(
      Math.max(12, rect.left + rect.width / 2 - tooltipWidth / 2),
      window.innerWidth - tooltipWidth - 12,
    );
    const estimatedHeight = 140;
    const preferredTop = rect.bottom + 8;
    const top =
      preferredTop + estimatedHeight > window.innerHeight
        ? Math.max(12, rect.top - estimatedHeight - 8)
        : preferredTop;

    setPosition({ top, left });
  }

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    function closeOnOutsideClick(event: MouseEvent) {
      if (buttonRef.current?.contains(event.target as Node)) return;
      setIsOpen(false);
    }

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    document.addEventListener("click", closeOnOutsideClick);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      document.removeEventListener("click", closeOnOutsideClick);
    };
  }, [isOpen]);

  return (
    <span className="inline-flex">
      <button
        ref={buttonRef}
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          updatePosition();
          setIsOpen((current) => !current);
        }}
        className="inline-flex h-5 w-5 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-200 hover:text-blue-950"
        aria-label="Ver ajuda"
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      {isOpen && (
        <span
          role="tooltip"
          onClick={(event) => event.stopPropagation()}
          style={{
            left: `${position.left}px`,
            top: `${position.top}px`,
            width: `min(280px, calc(100vw - 24px))`,
          }}
          className="fixed z-50 rounded-md border border-slate-300 bg-slate-50 p-3 text-xs font-semibold leading-relaxed text-slate-600 shadow-xl"
        >
          {text}
        </span>
      )}
    </span>
  );
}

export function FieldLabel({
  children,
  htmlFor,
  help,
}: {
  children: ReactNode;
  htmlFor?: string;
  help?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-1 flex items-center gap-1 text-xs font-semibold text-slate-600">
      <span>{children}</span>
      {help && <InfoHint text={help} />}
    </label>
  );
}

export function VisibilityPill({ visible }: { visible: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
        visible ? "bg-emerald-50 text-emerald-700" : "bg-slate-200 text-slate-500"
      }`}
    >
      {visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
      {visible ? "Visível" : "Oculto"}
    </span>
  );
}
