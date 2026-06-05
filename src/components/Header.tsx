import { useState } from "react";
import { Menu, MessageCircle, Settings, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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
    // {
    //   label: "Sobre",
    //   href: "#sobre",
    // },
  ];

  function toggleMenu() {
    setIsMenuOpen((currentState) => !currentState);
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b border-blue-950/10 bg-white/95 backdrop-blur-xl">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="flex h-20 items-center justify-between gap-8">
          <a
            href="#inicio"
            onClick={closeMenu}
            className="flex min-w-0 items-center gap-3"
            aria-label="Ir para o início"
          >
            <img
              src="/logo.png"
              alt="Logo ADMM"
              className="h-10 w-auto shrink-0"
            />

            <div className="min-w-0">
              <span className="block truncate text-lg font-black leading-tight text-blue-950">
                Ministério Missionário
              </span>

              <span className="hidden text-xs font-semibold uppercase tracking-[0.18em] text-orange-500 sm:block">
                Assembleia de Deus
              </span>
            </div>
          </a>

          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="group relative text-sm font-bold text-blue-950/75 transition-colors hover:text-blue-950"
              >
                {link.label}

                <span className="absolute -bottom-2 left-0 h-0.5 w-0 bg-orange-400 transition-all duration-300 group-hover:w-full" />
              </a>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <a href="#contato">
              <Button
                size="sm"
                className="h-11 gap-2 rounded-2xl bg-blue-950 px-5 text-sm font-bold text-orange-300 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-900 hover:shadow-lg"
              >
                <MessageCircle className="h-4 w-4" />
                Pedido de Oração
              </Button>
            </a>
            <a href="/admin" aria-label="Área administrativa">
              <Button
                size="icon"
                variant="outline"
                className="h-11 w-12 rounded-2xl border-blue-950/15 bg-white text-blue-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-blue-50 hover:text-blue-950 hover:shadow-lg"
              >
                <Settings className="h-4 w-4" />
              </Button>
            </a>
          </div>

          <button
            type="button"
            onClick={toggleMenu}
            className="flex h-11 w-11 items-center justify-center border border-blue-950/10 text-blue-950 transition-colors hover:bg-blue-950 hover:text-orange-300 lg:hidden"
            aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {isMenuOpen && (
          <nav className="border-t border-blue-950/10 py-4 lg:hidden">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={closeMenu}
                  className="border-l-2 border-transparent px-4 py-3 text-sm font-bold text-blue-950/80 transition-colors hover:border-orange-400 hover:bg-blue-50 hover:text-blue-950"
                >
                  {link.label}
                </a>
              ))}

              <a href="#contato" onClick={closeMenu} className="mt-3">
                <Button className="h-12 w-full gap-2 rounded-md bg-blue-950 text-sm font-bold text-orange-300 hover:bg-blue-900">
                  <MessageCircle className="h-4 w-4" />
                  Pedido de Oração
                </Button>
              </a>
              <a href="/admin" onClick={closeMenu}>
                <Button
                  size="icon"
                  variant="outline"
                  aria-label="Área administrativa"
                  className="h-12 w-14 rounded-2xl border-blue-950/15 bg-white text-blue-950 hover:bg-blue-50 hover:text-blue-950"
                >
                  <Settings className="h-4 w-4" />
                </Button>
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
