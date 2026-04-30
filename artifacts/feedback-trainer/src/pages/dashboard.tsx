import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useGetFeedbackProgress } from "@workspace/api-client-react";

const DAY_PLAN = [
  { day: 1, topic: "Ошибка в работе", type: "Корректирующая ОС", path: "/learn" },
  { day: 2, topic: "Нарушение сроков", type: "Корректирующая ОС", path: "/learn" },
  { day: 3, topic: "Пассивность", type: "Корректирующая ОС", path: "/learn" },
  { day: 4, topic: "Резкость в общении", type: "Корректирующая ОС", path: "/learn" },
  { day: 5, topic: "Оправдания на ОС", type: "Корректирующая ОС", path: "/learn" },
  { day: 6, topic: "Признание результата", type: "Признание", path: "/learn" },
  { day: 7, topic: "Поддерживающая ОС", type: "Поддержка", path: "/learn" },
  { day: 8, topic: "Сложный разговор", type: "Корректирующая ОС", path: "/learn" },
  { day: 9, topic: "Кризис с качеством продукта", type: "Признание", path: "/learn" },
  { day: 10, topic: "Уход от ответственности", type: "Корректирующая ОС", path: "/learn" },
  { day: 11, topic: "Инициатива за пределами роли", type: "Признание", path: "/learn" },
  { day: 12, topic: "Честность вместо красивой картинки", type: "Признание", path: "/learn" },
];

const TYPE_COLORS: Record<string, string> = {
  "Корректирующая ОС": "bg-orange-100 text-orange-700 border-orange-200",
  "Признание": "bg-emerald-100 text-emerald-700 border-emerald-200",
  "Поддержка": "bg-primary/10 text-primary border-primary/20",
};

function getDayKey(day: number) {
  return `vv_day_done_${day}`;
}

function getStartDateKey() {
  return "vv_start_date";
}

function getOrSetStartDate(): string {
  const key = getStartDateKey();
  let d = localStorage.getItem(key);
  if (!d) {
    d = new Date().toISOString().slice(0, 10);
    localStorage.setItem(key, d);
  }
  return d;
}

function getDayOffset(): number {
  const start = getOrSetStartDate();
  const startMs = new Date(start).getTime();
  const nowMs = new Date().setHours(0, 0, 0, 0);
  return Math.floor((nowMs - startMs) / 86400000);
}

function isDayDone(day: number): boolean {
  return localStorage.getItem(getDayKey(day)) === "done";
}

function markDayDone(day: number) {
  localStorage.setItem(getDayKey(day), "done");
}

function generateICS(): string {
  const start = getOrSetStartDate();
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Тренажёр ОС ВВ//RU",
    "X-WR-CALNAME:Тренажёр ОС ВкусВилла",
    "X-WR-TIMEZONE:Europe/Moscow",
  ];
  DAY_PLAN.forEach((d) => {
    const date = new Date(start);
    date.setDate(date.getDate() + d.day - 1);
    const yyyymmdd = date.toISOString().slice(0, 10).replace(/-/g, "");
    lines.push(
      "BEGIN:VEVENT",
      `DTSTART;VALUE=DATE:${yyyymmdd}`,
      `DTEND;VALUE=DATE:${yyyymmdd}`,
      `SUMMARY:День ${d.day}. ${d.topic} — Тренажёр ОС ВВ`,
      `DESCRIPTION:Тема: ${d.topic}\\nТип ОС: ${d.type}\\nОткрыть: https://vv-feedback-trainer.replit.app/learn`,
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

function downloadICS() {
  const ics = generateICS();
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "тренажёр-ОС-ВВ.ics";
  a.click();
  URL.revokeObjectURL(url);
}

export default function DashboardPage() {
  const { data: progress } = useGetFeedbackProgress();
  const [dayOffset, setDayOffset] = useState(0);
  const [doneDays, setDoneDays] = useState<Record<number, boolean>>({});

  useEffect(() => {
    getOrSetStartDate();
    setDayOffset(getDayOffset());
    const done: Record<number, boolean> = {};
    DAY_PLAN.forEach((d) => { done[d.day] = isDayDone(d.day); });
    setDoneDays(done);
  }, []);

  const handleMarkDone = (day: number) => {
    markDayDone(day);
    setDoneDays((prev) => ({ ...prev, [day]: true }));
  };

  const todayDay = dayOffset + 1;
  const completedDays = Object.values(doneDays).filter(Boolean).length;
  const totalDays = DAY_PLAN.length;

  const quizScore = progress?.averageScore ?? 0;
  const quizDone = progress?.completedCases ?? 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-1">Мой прогресс</h1>
        <p className="text-muted-foreground text-sm">
          Дашборд — пройденные уроки, оценки и план на каждый день
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Дней пройдено" value={`${completedDays} / ${totalDays}`} accent="purple" />
        <StatCard label="Кейсов разобрано" value={String(quizDone)} accent="pink" />
        <StatCard label="Средняя оценка" value={quizScore > 0 ? `${quizScore}/5` : "—"} accent="purple" />
        <StatCard label="До финала" value={`${Math.max(0, totalDays - completedDays)} дн.`} accent="pink" />
      </div>

      {/* Progress bar */}
      <div className="bg-card border rounded-2xl p-5 space-y-3">
        <div className="flex justify-between text-sm">
          <span className="font-medium text-foreground">Общий прогресс курса</span>
          <span className="text-primary font-bold">{Math.round((completedDays / totalDays) * 100)}%</span>
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary to-pink-400 rounded-full transition-all duration-500"
            style={{ width: `${(completedDays / totalDays) * 100}%` }}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Каждый день — один новый кейс. Один кейс = одна тема обратной связи.
        </p>
      </div>

      {/* Calendar subscribe */}
      <div className="bg-accent/40 border border-accent rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center gap-4 justify-between">
        <div>
          <p className="font-semibold text-foreground text-sm">Подписаться на уроки в календаре</p>
          <p className="text-xs text-muted-foreground mt-1">
            Скачайте файл и откройте его — все 12 уроков появятся в вашем Google Календаре, Apple Calendar или Outlook.
          </p>
        </div>
        <button
          onClick={downloadICS}
          className="shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all shadow-sm"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="2" y="3" width="12" height="11" rx="2" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M5 1V4M11 1V4M2 7H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          Напомнить в календаре
        </button>
      </div>

      {/* Day plan */}
      <div>
        <h2 className="text-base font-bold text-foreground mb-4">Программа — 12 дней</h2>
        <div className="space-y-2">
          {DAY_PLAN.map((item) => {
            const isToday = item.day === todayDay;
            const isPast = item.day < todayDay || doneDays[item.day];
            const isFuture = item.day > todayDay && !doneDays[item.day];
            const isDone = doneDays[item.day];

            return (
              <div
                key={item.day}
                className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                  isToday
                    ? "bg-primary/5 border-primary/30 shadow-sm"
                    : isDone
                    ? "bg-muted/30 border-border opacity-70"
                    : isFuture
                    ? "bg-card border-border opacity-60"
                    : "bg-card border-border"
                }`}
              >
                {/* Day circle */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  isDone
                    ? "bg-emerald-100 text-emerald-700"
                    : isToday
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                }`}>
                  {isDone ? (
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <path d="M3 7L6 10L11 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : item.day}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium text-foreground">День {item.day}.</span>
                    <span className="text-sm text-foreground">{item.topic}</span>
                    {isToday && <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">сегодня</span>}
                  </div>
                  <span className={`inline-block mt-1 text-xs px-2 py-0.5 rounded border ${TYPE_COLORS[item.type] ?? "bg-muted text-muted-foreground border-border"}`}>
                    {item.type}
                  </span>
                </div>

                <div className="shrink-0 flex gap-2">
                  {!isDone && !isFuture && (
                    <Link
                      href={item.path}
                      className="text-xs px-3 py-1.5 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition-all"
                    >
                      Начать
                    </Link>
                  )}
                  {!isDone && (isToday || isPast) && (
                    <button
                      onClick={() => handleMarkDone(item.day)}
                      className="text-xs px-3 py-1.5 rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
                    >
                      Отметить
                    </button>
                  )}
                  {isDone && (
                    <span className="text-xs text-emerald-600 font-medium">Готово</span>
                  )}
                  {isFuture && (
                    <span className="text-xs text-muted-foreground">
                      День {item.day - dayOffset > 1 ? `через ${item.day - dayOffset - 1} дн.` : "завтра"}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}

function StatCard({ label, value, accent }: { label: string; value: string; accent: "purple" | "pink" }) {
  return (
    <div className={`rounded-2xl border p-4 space-y-1 ${
      accent === "purple" ? "bg-primary/5 border-primary/20" : "bg-pink-50 border-pink-200"
    }`}>
      <p className={`text-2xl font-bold ${accent === "purple" ? "text-primary" : "text-pink-600"}`}>
        {value}
      </p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
