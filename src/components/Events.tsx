import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Repeat2 } from "lucide-react";
import { useServiceSchedules, useSiteSections } from "@/hooks/useSiteContent";
import type { ServiceSchedule } from "@/lib/siteData";

type ScheduleRule = {
  weekday: number;
  weekOfMonth: number;
  startMinutes: number | null;
  endMinutes: number | null;
  specificity: number;
};

type ScheduleOccurrence = {
  event: ServiceSchedule;
  date: Date;
  start: Date;
  end: Date;
  isNow: boolean;
  isToday: boolean;
  specificity: number;
};

const weekdays = [
  { value: 0, tokens: ["domingo"] },
  { value: 1, tokens: ["segunda"] },
  { value: 2, tokens: ["terca", "terça"] },
  { value: 3, tokens: ["quarta"] },
  { value: 4, tokens: ["quinta"] },
  { value: 5, tokens: ["sexta"] },
  { value: 6, tokens: ["sabado", "sábado"] },
];

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function normalizeTimeValue(value: string) {
  const match = value.match(/(\d{1,2})(?:(?::|h)(\d{2}))?/i);
  if (!match) return "";

  return `${match[1].padStart(2, "0")}:${(match[2] || "00").padStart(2, "0")}`;
}

function timeToMinutes(value: string) {
  const normalized = normalizeTimeValue(value);
  if (!normalized) return null;

  const [hour, minute] = normalized.split(":").map(Number);
  if (!Number.isFinite(hour) || !Number.isFinite(minute)) return null;

  return hour * 60 + minute;
}

function parseTimeRule(label: string) {
  const matches = label.match(/\d{1,2}(?:(?::|h)\d{2})?h?/gi) || [];

  return {
    startMinutes: timeToMinutes(matches[0] || ""),
    endMinutes: timeToMinutes(matches[1] || ""),
  };
}

function parseDateRule(label: string) {
  const normalized = normalizeText(label);
  const weekday =
    weekdays.find((day) => day.tokens.some((token) => normalized.includes(normalizeText(token))))
      ?.value ?? 0;

  let weekOfMonth = 0;
  let hasSpecificWeek = false;

  if (/\b1\b|1o|1º|primeir/.test(normalized)) {
    weekOfMonth = 1;
    hasSpecificWeek = true;
  }
  if (/\b2\b|2o|2º|segunda semana|segundo/.test(normalized)) {
    weekOfMonth = 2;
    hasSpecificWeek = true;
  }
  if (/\b3\b|3o|3º|terceir/.test(normalized)) {
    weekOfMonth = 3;
    hasSpecificWeek = true;
  }
  if (/\b4\b|4o|4º|quarta semana|quarto/.test(normalized)) {
    weekOfMonth = 4;
    hasSpecificWeek = true;
  }
  if (/\b5\b|5o|5º|quinta semana|quinto/.test(normalized)) {
    weekOfMonth = 5;
    hasSpecificWeek = true;
  }
  if (normalized.includes("ultim")) {
    weekOfMonth = -1;
    hasSpecificWeek = true;
  }
  if (!hasSpecificWeek && (normalized.includes("todo") || normalized.includes("toda"))) {
    weekOfMonth = 0;
  }

  return { weekday, weekOfMonth };
}

function parseScheduleRule(event: ServiceSchedule): ScheduleRule {
  const dateRule = parseDateRule(event.date);
  const timeRule = parseTimeRule(event.time);

  return {
    ...dateRule,
    ...timeRule,
    specificity: dateRule.weekOfMonth === 0 ? 0 : 1,
  };
}

function getWeekOfMonth(date: Date) {
  return Math.floor((date.getDate() - 1) / 7) + 1;
}

function isLastWeekdayOfMonth(date: Date) {
  const nextWeek = new Date(date);
  nextWeek.setDate(date.getDate() + 7);
  return nextWeek.getMonth() !== date.getMonth();
}

function matchesDate(rule: ScheduleRule, date: Date) {
  if (date.getDay() !== rule.weekday) return false;
  if (rule.weekOfMonth === 0) return true;
  if (rule.weekOfMonth === -1) return isLastWeekdayOfMonth(date);

  return getWeekOfMonth(date) === rule.weekOfMonth;
}

function setMinutesOnDate(date: Date, minutes: number) {
  const nextDate = new Date(date);
  nextDate.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
  return nextDate;
}

function isSameDate(first: Date, second: Date) {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

function formatOccurrenceDate(date: Date) {
  return new Intl.DateTimeFormat("pt-BR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(date);
}

function getUpcomingOccurrences(events: ServiceSchedule[], now: Date, limit = 7) {
  const occurrences: ScheduleOccurrence[] = [];

  events
    .filter((event) => event.is_active !== false)
    .forEach((event) => {
      const rule = parseScheduleRule(event);
      if (rule.startMinutes === null) return;

      for (let offset = 0; offset < 45; offset += 1) {
        const date = new Date(now);
        date.setDate(now.getDate() + offset);
        date.setHours(0, 0, 0, 0);

        if (!matchesDate(rule, date)) continue;

        const start = setMinutesOnDate(date, rule.startMinutes);
        const end = setMinutesOnDate(date, rule.endMinutes ?? rule.startMinutes + 90);
        if (end <= start) end.setDate(end.getDate() + 1);
        if (end <= now) continue;

        occurrences.push({
          event,
          date,
          start,
          end,
          isNow: start <= now && end > now,
          isToday: isSameDate(date, now),
          specificity: rule.specificity,
        });
      }
    });

  const ordered = occurrences.sort((first, second) => {
    if (first.isNow !== second.isNow) return first.isNow ? -1 : 1;
    const startDiff = first.start.getTime() - second.start.getTime();
    if (startDiff !== 0) return startDiff;
    return second.specificity - first.specificity;
  });

  const withoutLowerSpecificity = ordered.filter(
    (occurrence) =>
      !ordered.some(
        (other) =>
          other.start.getTime() === occurrence.start.getTime() &&
          other.specificity > occurrence.specificity,
      ),
  );

  const seenOccurrences = new Set<string>();
  const deduped = withoutLowerSpecificity.filter((occurrence) => {
    const key = [
      occurrence.start.toISOString(),
      normalizeText(occurrence.event.title),
      normalizeText(occurrence.event.time),
      normalizeText(occurrence.event.location),
      normalizeText(occurrence.event.type),
    ].join("|");

    if (seenOccurrences.has(key)) return false;
    seenOccurrences.add(key);
    return true;
  });

  return deduped.slice(0, limit);
}

const Events = () => {
  const { data: sections } = useSiteSections();
  const { data: events = [] } = useServiceSchedules();
  const section = sections.events;
  const occurrences = getUpcomingOccurrences(events, new Date(), 7);
  const highlightedOccurrence = occurrences[0];

  const getTypeColor = (type: string) => {
    const colors: Record<string, string> = {
      Culto: "bg-sky-600 text-accent-foreground hover:bg-sky-600",
      Ensino: "bg-sky-600 text-accent-foreground hover:bg-sky-600",
      Oração: "bg-sky-600 text-accent-foreground hover:bg-sky-600",
      Conferência: "bg-sky-600 text-accent-foreground hover:bg-sky-600",
      Retiro: "bg-sky-600 text-accent-foreground hover:bg-sky-600",
      Celebração: "bg-sky-600 text-accent-foreground hover:bg-sky-600",
      Ensaio: "bg-sky-600 text-accent-foreground hover:bg-sky-600",
    };

    return colors[type] || "bg-sky-600 text-accent-foreground hover:bg-sky-600";
  };

  return (
    <section id="eventos" className="py-20 bg-gray-50">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 shadow-card">
            <Calendar className="h-5 w-5 text-blue-950" />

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

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {occurrences.map((occurrence, index) => {
            const event = occurrence.event;
            const isHighlighted = index === 0;
            const highlightLabel = highlightedOccurrence?.isNow
              ? "Agora"
              : highlightedOccurrence?.isToday
                ? "Hoje"
                : "Próximo";

	            return (
	              <Card
	                key={`${event.id}-${occurrence.start.toISOString()}`}
	                className={`group relative overflow-hidden border-0 shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-teal-900 ${
	                  isHighlighted
	                    ? "schedule-highlight-pulse isolate bg-sky-600 sm:col-span-2 lg:col-span-2"
	                    : "bg-blue-950"
	                }`}
              >
                <div className={`absolute inset-x-0 top-0 ${isHighlighted ? "h-1.5" : "h-1"} bg-orange-300`} />

                <div className={`absolute -right-10 -top-10 h-28 w-28 rounded-full transition-transform duration-300 group-hover:scale-125 ${
                  isHighlighted ? "bg-blue-950/10" : "bg-sky-500/10"
                }`} />

	                <CardContent
	                  className={`relative z-10 flex h-full flex-col ${
	                    isHighlighted ? "min-h-[230px] p-6 md:p-7" : "min-h-[230px] p-5"
	                  }`}
	                >
                  <div className={`${isHighlighted ? "mb-5" : "mb-3"} flex items-start justify-between gap-4`}>
                    <div className="min-w-0">
                      <div className={`${isHighlighted ? "mb-3" : "mb-2"} flex items-center gap-2`}>
                        <span
                          className={`flex items-center justify-center rounded-full bg-white/10 ${
                            isHighlighted ? "text-blue-950" : "text-orange-300"
                          } ${
                            isHighlighted ? "h-9 w-9" : "h-7 w-7"
                          }`}
                        >
                          <Calendar className={isHighlighted ? "h-4 w-4" : "h-3.5 w-3.5"} />
                        </span>

                        {event.recurring && (
                          <span
                            className={`flex items-center justify-center rounded-full bg-white/10 ${
                              isHighlighted ? "text-blue-950" : "text-sky-300"
                            } ${
                              isHighlighted ? "h-9 w-9" : "h-7 w-7"
                            }`}
                          >
                            <Repeat2 className={isHighlighted ? "h-4 w-4" : "h-3.5 w-3.5"} />
                          </span>
                        )}

                        {isHighlighted && (
                          <span className="inline-flex h-9 items-center rounded-full bg-orange-300 px-3 text-xs font-black text-blue-950">
                            {highlightLabel}
                          </span>
                        )}
                      </div>

                      <h3
                        className={`font-bold leading-snug ${
                          isHighlighted ? "text-blue-950" : "text-orange-300"
                        } ${
                          isHighlighted ? "text-xl md:text-2xl" : "text-base"
                        }`}
                      >
                        {event.title}
                      </h3>
                    </div>

                    <Badge
                      className={`${
                        isHighlighted
                          ? "bg-blue-950 text-orange-300 hover:bg-blue-950"
                          : getTypeColor(event.type)
                      } shrink-0 rounded-full px-3 py-1 text-xs font-semibold`}
                    >
                      {event.type}
                    </Badge>
                  </div>

                  <p
                    className={`leading-relaxed ${
                      isHighlighted ? "text-white" : "text-gray-200"
                    } ${
                      isHighlighted ? "mb-5 text-sm md:text-base" : "mb-4 text-xs"
                    }`}
                  >
                    {event.description}
                  </p>

                  <div
                    className={`mt-auto space-y-2 backdrop-blur-sm ${
                      isHighlighted ? "bg-blue-950/15" : "bg-white/10"
                    } ${
                      isHighlighted ? "rounded-2xl p-4" : "rounded-xl p-3"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 shrink-0 text-orange-300" />
                      <span className={`${isHighlighted ? "text-sm" : "text-xs"} font-medium text-gray-50`}>
                        {occurrence.isToday ? `Hoje - ${formatOccurrenceDate(occurrence.date)}` : formatOccurrenceDate(occurrence.date)}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Clock className="h-4 w-4 shrink-0 text-orange-300" />
                      <span className={`${isHighlighted ? "text-sm" : "text-xs"} font-medium text-gray-50`}>
                        {event.time}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default Events;
