import { BookOpen, CalendarDays, FileText, Images, LibraryBig, MessageCircle, UserCog } from "lucide-react";
import type { AdminTabItem, EditableSectionKey } from "./types";

export const editableSections: Array<{
  key: EditableSectionKey;
  label: string;
  description: string;
}> = [
  { key: "hero", label: "Capa", description: "Primeira dobra do site." },
  { key: "events", label: "Programação", description: "Texto antes dos horários." },
  { key: "gallery", label: "Galeria", description: "Texto antes das fotos." },
  { key: "devotional", label: "Devocional", description: "Chamada da reflexão." },
  { key: "studies", label: "Estudos Bíblicos", description: "Capa e chamada da página de estudos." },
  { key: "contact", label: "Pedido de oração", description: "Texto do formulário." },
  { key: "footer", label: "Rodapé", description: "Texto final, endereço, telefone e redes." },
];

export const tabs: AdminTabItem[] = [
  { key: "texts", label: "Textos", icon: FileText },
  { key: "schedules", label: "Horários", icon: CalendarDays },
  { key: "photos", label: "Fotos", icon: Images },
  { key: "devotional", label: "Devocional", icon: BookOpen },
  { key: "studies", label: "Estudos", icon: LibraryBig },
  { key: "prayers", label: "Pedidos", icon: MessageCircle },
  { key: "account", label: "Conta", icon: UserCog },
];

export const weekdays = [
  { value: 0, label: "Domingo", everyLabel: "Todos os domingos" },
  { value: 1, label: "Segunda", everyLabel: "Todas as segundas" },
  { value: 2, label: "Terça", everyLabel: "Todas as terças" },
  { value: 3, label: "Quarta", everyLabel: "Todas as quartas" },
  { value: 4, label: "Quinta", everyLabel: "Todas as quintas" },
  { value: 5, label: "Sexta", everyLabel: "Todas as sextas" },
  { value: 6, label: "Sábado", everyLabel: "Todos os sábados" },
];

export const weekOptions = [
  { value: 0, label: "Toda semana" },
  { value: 1, label: "1ª semana do mês" },
  { value: 2, label: "2ª semana do mês" },
  { value: 3, label: "3ª semana do mês" },
  { value: 4, label: "4ª semana do mês" },
  { value: 5, label: "5ª semana do mês" },
  { value: -1, label: "Última semana do mês" },
];
