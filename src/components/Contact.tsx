"use client";

import { FormEvent, ReactNode, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpen,
  Facebook,
  Heart,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { createPrayerRequest } from "@/lib/siteData";
import { useSiteSections } from "@/hooks/useSiteContent";

type ContactInfo = {
  icon: ReactNode;
  title: string;
  value: ReactNode;
};

type SocialLink = {
  icon: ReactNode;
  label: string;
  href: string;
};

const Contact = () => {
  const { data: sections } = useSiteSections();
  const section = sections.contact;

  const contactInfo: ContactInfo[] = [
    {
      icon: <MapPin className="h-5 w-5" />,
      title: "Endereço",
      value: (
        <>
          Rua Tulipas, 23 QD 07, Parque Chuno, Jardim Primavera,
          Duque de Caxias - RJ.
        </>
      ),
    },
    {
      icon: <Phone className="h-5 w-5" />,
      title: "Telefone",
      value: "(21) 98637-3277",
    },
    {
      icon: <Mail className="h-5 w-5" />,
      title: "E-mail",
      value: (
        <>
          pastor-reginaldo@admm.com.br
          <br />
          contatos@admm.com.br
        </>
      ),
    },
  ];

  const socialLinks: SocialLink[] = [
    {
      icon: <Facebook className="h-5 w-5" />,
      label: "Facebook",
      href: "https://facebook.com/assembleiadedeusministeriomissionario",
    },
    {
      icon: <Instagram className="h-5 w-5" />,
      label: "Instagram",
      href: "https://instagram.com/administeriomissionario",
    },
  ];

  const [submitMessage, setSubmitMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get("name") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!message) {
      setSubmitMessage("Escreva seu pedido de oração antes de enviar.");
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage("");

    try {
      await createPrayerRequest({ name, message });
      setSubmitMessage(
        "Pedido de oração registrado. Estaremos intercedendo por você.",
      );
      form.reset();
    } catch (error) {
      console.error(error);
      setSubmitMessage(
        "Não foi possível enviar agora. Tente novamente em alguns instantes.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section id="contato" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 shadow-card">
            <Heart className="h-5 w-5 text-blue-950" />

            <span className="text-sm font-semibold text-blue-950">
              {section.badge_label}
            </span>
          </div>

          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-blue-950 mb-6">
            {section.title}
          </h2>

          {section.subtitle && (
            <p className="mx-auto max-w-3xl whitespace-pre-line text-lg leading-relaxed text-muted-foreground md:text-xl">
              {section.subtitle}
            </p>
          )}
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <Card className="relative overflow-hidden border-0 bg-blue-950 shadow-card">
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sky-500/10" />
            <div className="absolute -left-28 -bottom-28 h-80 w-80 rounded-full bg-orange-300/10" />
            <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-orange-300/50 to-transparent" />

            <CardContent className="relative p-6 md:p-8 lg:p-10">
              <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
                <div>
                  <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-orange-300">
                    <MessageCircle className="h-7 w-7" />
                  </div>

                  <h3 className="text-2xl md:text-3xl font-bold text-orange-300">
                    Envie seu pedido
                  </h3>

                  <p className="mt-3 max-w-2xl text-gray-200 leading-relaxed">
                    Escreva seu nome e seu pedido com liberdade. Nossa igreja
                    estará intercedendo por você.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/10 px-5 py-4 text-gray-100 backdrop-blur-sm">
                  <div className="flex items-center gap-3">
                    <ShieldCheck className="h-5 w-5 text-orange-300" />

                    <span className="text-sm font-semibold">
                      Pedido tratado com cuidado
                    </span>
                  </div>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label
                    htmlFor="prayer-name"
                    className="mb-2 block text-sm font-semibold text-gray-100"
                  >
                    Nome
                  </label>

                  <Input
                    id="prayer-name"
                    name="name"
                    placeholder="Seu nome"
                    className="h-12 border-white/10 bg-white/10 text-white placeholder:text-gray-400 focus:border-orange-300 focus:ring-orange-300"
                  />
                </div>

                <div>
                  <label
                    htmlFor="prayer-message"
                    className="mb-2 block text-sm font-semibold text-gray-100"
                  >
                    Pedido de oração *
                  </label>

                  <Textarea
                    id="prayer-message"
                    name="message"
                    required
                    rows={7}
                    placeholder="Escreva aqui o seu pedido de oração..."
                    className="resize-none border-white/10 bg-white/10 text-white placeholder:text-gray-400 focus:border-orange-300 focus:ring-orange-300"
                  />
                </div>

                {submitMessage && (
                  <div className="rounded-2xl border border-orange-300/30 bg-orange-300/10 px-5 py-4 text-sm font-semibold text-orange-100">
                    {submitMessage}
                  </div>
                )}

                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-14 w-full rounded-2xl bg-orange-300 text-base font-bold text-blue-950 transition-all duration-300 hover:-translate-y-0.5 hover:bg-orange-300 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-70"
                >
                  <Send className="mr-2 h-5 w-5" />
                  {isSubmitting ? "Enviando..." : "Enviar pedido de oração"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="overflow-hidden border-0 bg-white shadow-card">
              <CardContent className="p-6 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-950 text-orange-300">
                    <BookOpen className="h-6 w-6" />
                  </div>

                  <div>
                    <h3 className="text-xl font-bold text-blue-950">
                      Palavra de fé
                    </h3>

                    <p className="text-sm text-muted-foreground">
                      Um lembrete para o coração
                    </p>
                  </div>
                </div>

                <blockquote className="text-lg font-bold leading-relaxed text-blue-950">
                  “Orai uns pelos outros, para que sareis.”
                </blockquote>

                <p className="mt-3 font-semibold text-orange-500">
                  Tiago 5:16
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 bg-white shadow-card">
              <CardContent className="p-6 md:p-8">
                <h3 className="mb-6 text-xl font-bold text-blue-950">
                  Informações da igreja
                </h3>

                <div className="space-y-5">
                  {contactInfo.map((item) => (
                    <div key={item.title} className="flex items-start gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-950 text-orange-300">
                        {item.icon}
                      </div>

                      <div>
                        <h4 className="font-bold text-blue-950">
                          {item.title}
                        </h4>

                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {item.value}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 bg-blue-950 shadow-card">
              <CardContent className="p-6 md:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <Sparkles className="h-6 w-6 text-orange-300" />

                  <h3 className="text-xl font-bold text-orange-300">
                    Redes sociais
                  </h3>
                </div>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  {socialLinks.map((social) => (
                    <a
                      key={social.href}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-3 rounded-2xl bg-white/10 px-4 py-3 text-sm font-semibold text-gray-100 transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/15 hover:text-orange-300"
                    >
                      <span className="text-orange-300">{social.icon}</span>
                      <span>{social.label}</span>
                    </a>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
