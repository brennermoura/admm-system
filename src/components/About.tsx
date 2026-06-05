import { Card, CardContent } from "@/components/ui/card";
import { Heart, Users, Book, Star, Church, Sparkles } from "lucide-react";

const About = () => {
  /**
   * CODEX / SOBRE:
   *
   * Esta seção usa dados mockados para validar o layout.
   *
   * Regras importantes:
   * - Não alterar o título "Sobre Nossa Igreja".
   * - Não alterar o parágrafo principal.
   * - Não alterar os títulos e descrições dos valores.
   * - Não adicionar missão, visão, estatísticas ou textos institucionais novos.
   * - O objetivo aqui é apenas melhorar o layout visual da seção.
   *
   * Futuramente, o painel poderá editar:
   * - texto principal;
   * - valores;
   * - ícones;
   * - ordem dos cards.
   */

  const values = [
    {
      icon: <Heart className="h-6 w-6" />,
      title: "Amor",
      description:
        "Demonstramos o amor de Cristo através de nossas ações e relacionamentos.",
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: "Comunhão",
      description: "Cultivamos uma comunidade unida e acolhedora para todos.",
    },
    {
      icon: <Book className="h-6 w-6" />,
      title: "Palavra",
      description: "Fundamentamos nossa fé nas Sagradas Escrituras.",
    },
    {
      icon: <Star className="h-6 w-6" />,
      title: "Esperança",
      description: "Oferecemos esperança e transformação através do evangelho.",
    },
  ];

  return (
    <section id="sobre" className="pb-20 bg-gray-50">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 shadow-card">
            <Church className="h-5 w-5 text-blue-950" />
            <span className="text-sm font-semibold text-blue-950">
              Nossa essência
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-blue-950 mb-6">
            Sobre Nossa Igreja
          </h2>

          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            A Igreja Vida Nova é uma comunidade cristã evangélica comprometida
            em levar o amor de Cristo e transformar vidas através do poder do
            evangelho.
          </p>
        </div>

        <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-6 lg:gap-8 items-stretch">
          <Card className="relative overflow-hidden border-0 bg-blue-950 shadow-card">
            <div className="absolute -right-20 -top-20 h-56 w-56 rounded-full bg-sky-500/10" />
            <div className="absolute -left-24 -bottom-24 h-64 w-64 rounded-full bg-orange-300/10" />

            <CardContent className="relative flex h-full min-h-[420px] flex-col justify-between p-8 md:p-10">
              <div>
                <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-3xl bg-white/10 text-orange-300 backdrop-blur-sm">
                  <Sparkles className="h-8 w-8" />
                </div>

                <h3 className="max-w-xl text-3xl md:text-4xl font-bold leading-tight text-orange-300">
                  Uma igreja que vive o evangelho em amor, comunhão e esperança.
                </h3>

                <p className="mt-6 max-w-xl text-base md:text-lg leading-relaxed text-gray-200">
                  A Igreja Vida Nova é uma comunidade cristã evangélica
                  comprometida em levar o amor de Cristo e transformar vidas
                  através do poder do evangelho.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-2 gap-4">
                <div className="rounded-3xl bg-white/10 p-5 backdrop-blur-sm">
                  <Heart className="mb-4 h-6 w-6 text-orange-300" />
                  <p className="text-sm font-semibold text-gray-300">
                    Cuidado
                  </p>
                  <p className="mt-1 text-lg font-bold text-white">
                    Pessoas em primeiro lugar
                  </p>
                </div>

                <div className="rounded-3xl bg-white/10 p-5 backdrop-blur-sm">
                  <Book className="mb-4 h-6 w-6 text-orange-300" />
                  <p className="text-sm font-semibold text-gray-300">
                    Fundamento
                  </p>
                  <p className="mt-1 text-lg font-bold text-white">
                    Palavra e fé
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid sm:grid-cols-2 gap-5">
            {values.map((value, index) => {
              const isFeatured = index === 0 || index === 3;

              return (
                <Card
                  key={value.title}
                  className={`group relative overflow-hidden border-0 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-teal-900 ${
                    isFeatured
                      ? "bg-blue-950 text-white"
                      : "bg-white text-blue-950"
                  }`}
                >
                  <div
                    className={`absolute right-0 top-0 h-24 w-24 rounded-bl-full transition-transform duration-300 group-hover:scale-125 ${
                      isFeatured ? "bg-orange-300/10" : "bg-blue-950/5"
                    }`}
                  />

                  <CardContent className="relative flex h-full min-h-[200px] flex-col p-7">
                    <div
                      className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${
                        isFeatured
                          ? "bg-white/10 text-orange-300"
                          : "bg-blue-950 text-orange-300"
                      }`}
                    >
                      {value.icon}
                    </div>

                    <h3
                      className={`text-xl font-bold mb-3 ${
                        isFeatured ? "text-orange-300" : "text-blue-950"
                      }`}
                    >
                      {value.title}
                    </h3>

                    <p
                      className={`leading-relaxed ${
                        isFeatured ? "text-gray-200" : "text-muted-foreground"
                      }`}
                    >
                      {value.description}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/**
         * CODEX / BACKEND FUTURO:
         *
         * Quando o painel estiver pronto, trocar o array "values" por dados
         * vindos da API.
         *
         * Formato sugerido:
         *
         * [
         *   {
         *     title: "Amor",
         *     description: "Demonstramos o amor de Cristo...",
         *     icon: "heart"
         *   }
         * ]
         *
         * O painel deve permitir:
         * - editar o texto principal da seção;
         * - editar os cards de valores;
         * - alterar a ordem dos valores;
         * - ativar/desativar cards.
         *
         * Não adicionar conteúdos extras automaticamente.
         * Não inventar missão, visão, números ou slogans.
         */}
      </div>
    </section>
  );
};

export default About;