import { Button } from "@/components/ui/button";
import { CalendarDays, Clock, MapPin, MessageCircle } from "lucide-react";
import heroImage from "@/assets/hero.jpg";
import { useSiteSections } from "@/hooks/useSiteContent";

const Hero = () => {
  const { data: sections } = useSiteSections();
  const hero = sections.hero;

  return (
    <section
      id="inicio"
      className="relative min-h-[88svh] overflow-hidden bg-blue-950 text-white"
    >
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={hero.image_url || heroImage}
          alt="Membros da Assembleia de Deus Ministério Missionário reunidos no templo"
          className="h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-blue-950/78" />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-950 via-blue-950/82 to-blue-950/35" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-blue-950/80 to-transparent" />
      </div>

      <div className="container relative z-10 mx-auto flex min-h-[88svh] max-w-7xl items-center px-4 py-20">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-white/90 shadow-lg backdrop-blur">
            <MapPin className="h-4 w-4 text-orange-300" />
            {hero.badge_label}
          </div>

          <h1 className="max-w-4xl whitespace-pre-line text-4xl font-black leading-tight tracking-normal text-white drop-shadow-xl md:text-6xl lg:text-7xl">
            {hero.title}
            {hero.subtitle && (
              <span className="block text-orange-300">{hero.subtitle}</span>
            )}
          </h1>

          {hero.content && (
            <p className="mt-6 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-white/85 md:text-xl">
              {hero.content}
            </p>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="#eventos">
              <Button
                size="lg"
                className="w-full gap-2 rounded-2xl bg-orange-300 px-6 py-6 text-base font-bold text-blue-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-orange-300 hover:shadow-lg sm:w-auto"
              >
                <CalendarDays className="h-5 w-5" />
                Ver programação
              </Button>
            </a>

            <a href="#contato">
              <Button
                size="lg"
                variant="outline"
                className="w-full gap-2 rounded-2xl border-white/40 bg-white/10 px-6 py-6 text-base font-bold text-white backdrop-blur transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-blue-950 sm:w-auto"
              >
                <MessageCircle className="h-5 w-5" />
                Falar com a igreja
              </Button>
            </a>
          </div>

          <div className="mt-10 grid max-w-2xl gap-3 border-t border-white/20 pt-6 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-orange-300" />

              <div>
                <p className="font-bold text-white">Domingo</p>
                <p className="text-sm leading-relaxed text-white/75">
                  Escola Bíblica e Culto de Adoração
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
              <CalendarDays className="mt-1 h-5 w-5 shrink-0 text-orange-300" />

              <div>
                <p className="font-bold text-white">Durante a semana</p>
                <p className="text-sm leading-relaxed text-white/75">
                  Oração, libertação e consagração
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
