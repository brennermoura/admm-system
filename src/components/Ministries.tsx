import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Baby, Users, Music, BookOpen, Heart, Briefcase } from "lucide-react";

const Ministries = () => {
  const ministries = [
    {
      icon: <Baby className="w-8 h-8 text-primary" />,
      title: "Ministério Infantil",
      description: "Ensinando as crianças sobre o amor de Jesus através de atividades lúdicas e educativas.",
      age: "0 a 12 anos",
      schedule: "Domingo 9h e 19h"
    },
    {
      icon: <Users className="w-8 h-8 text-primary" />,
      title: "Ministério de Jovens",
      description: "Formando jovens comprometidos com Deus e preparados para o futuro.",
      age: "13 a 25 anos",
      schedule: "Sábado 19h"
    },
    {
      icon: <Music className="w-8 h-8 text-primary" />,
      title: "Ministério de Louvor",
      description: "Adoração com excelência para glorificar o nome do Senhor.",
      age: "Todas as idades",
      schedule: "Quarta 20h"
    },
    {
      icon: <BookOpen className="w-8 h-8 text-primary" />,
      title: "Escola Bíblica",
      description: "Estudo sistemático da Palavra de Deus para crescimento espiritual.",
      age: "Adultos",
      schedule: "Domingo 8h"
    },
    {
      icon: <Heart className="w-8 h-8 text-primary" />,
      title: "Ministério da Família",
      description: "Fortalecendo os laços familiares através dos princípios bíblicos.",
      age: "Famílias",
      schedule: "Domingo 17h"
    },
    {
      icon: <Briefcase className="w-8 h-8 text-primary" />,
      title: "Ministério de Homens",
      description: "Desenvolvendo homens de Deus para liderança no lar e na sociedade.",
      age: "Homens adultos",
      schedule: "Sábado 7h"
    }
  ];

  return (
    <section id="ministerios" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-6">
            Nossos Ministérios
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Temos ministérios para todas as idades e momentos da vida. Venha fazer parte 
            e descobrir como Deus pode usar seus dons para abençoar vidas.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {ministries.map((ministry, index) => (
            <Card 
              key={index} 
              className="border-0 shadow-card hover:shadow-primary transition-all duration-300 hover:-translate-y-2 bg-gradient-card"
            >
              <CardContent className="p-8">
                <div className="flex justify-center mb-6">
                  <div className="w-16 h-16 bg-spiritual-light rounded-full flex items-center justify-center">
                    {ministry.icon}
                  </div>
                </div>
                
                <h3 className="text-xl font-bold text-foreground mb-4 text-center">
                  {ministry.title}
                </h3>
                
                <p className="text-muted-foreground text-center mb-6 leading-relaxed">
                  {ministry.description}
                </p>

                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Público:</span>
                    <span className="text-foreground font-medium">{ministry.age}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Horário:</span>
                    <span className="text-foreground font-medium">{ministry.schedule}</span>
                  </div>
                </div>

                <Button 
                  variant="outline" 
                  className="w-full border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  Saiba Mais
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-16">
          <Button 
            size="lg" 
            className="bg-gradient-primary hover:shadow-primary text-lg px-8 py-6"
          >
            Quero Participar de um Ministério
          </Button>
        </div>
      </div>
    </section>
  );
};

export default Ministries;