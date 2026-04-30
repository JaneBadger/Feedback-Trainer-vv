import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useGetFeedbackProgress } from "@workspace/api-client-react";
import { useRole } from "@/contexts/role-context";

const DAY_PLAN_LEADER = [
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

const DAY_PLAN_MEMBER = [
  { day: 1, topic: "Коллега разобрался с новой задачей", type: "Признание", path: "/learn" },
  { day: 2, topic: "Коллега помог на встрече", type: "Признание", path: "/learn" },
  { day: 3, topic: "Коллега заметил ошибку в данных", type: "Признание", path: "/learn" },
  { day: 4, topic: "Коллега взял задачи перегруженного", type: "Признание", path: "/learn" },
  { day: 5, topic: "Коллега подготовился к встрече", type: "Признание", path: "/learn" },
  { day: 6, topic: "Коллега задерживает задачи", type: "Корректирующая ОС", path: "/learn" },
  { day: 7, topic: "Коллега пишет резко в чате", type: "Корректирующая ОС", path: "/learn" },
  { day: 8, topic: "Коллега перебивает на встречах", type: "Корректирующая ОС", path: "/learn" },
  { day: 9, topic: "Коллега игнорирует правки", type: "Корректирующая ОС", path: "/learn" },
  { day: 10, topic: "Коллега критикует без объяснений", type: "Корректирующая ОС", path: "/learn" },
  { day: 11, topic: "Коллега переживает из-за ошибки", type: "Поддержка", path: "/learn" },
  { day: 12, topic: "Коллега перегружен задачами", type: "Поддержка", path: "/learn" },
  { day: 13, topic: "Коллега сомневается в решениях", type: "Поддержка", path: "/learn" },
  { day: 14, topic: "Коллега закрылся после ОС", type: "Поддержка", path: "/learn" },
  { day: 15, topic: "Коллега считает, что подвёл команду", type: "Поддержка", path: "/learn" },
];

const TYPE_COLORS: Record<string, string> = {
  "Корректирующая ОС": "bg-orange-100 text-orange-700 border-orange-200",
  "Признание": "bg-emerald-100 text-emerald-700 border-emerald-200",
  "Поддержка": "bg-primary/10 text-primary border-primary/20",
};

function getDayKey(day: number, role: string) {
  return `vv_day_done_${role}_${day}`;
}

function getStartDateKey(role: string) {
  return `vv_start_date_${role}`;
}

function getOrSetStartDate(role: string): string {
  const key = getStartDateKey(role);
  let d = localStorage.getItem(key);
  if (!d) {
    d = new Date().toISOString().slice(0, 10);
    localStorage.setItem(key, d);
  }
  return d;
}

function getDayOffset(role: string): number {
  const start = getOrSetStartDate(role);
  const startMs = new Date(start).getTime();
  const nowMs = new Date().setHours(0, 0, 0, 0);
  return Math.floor((nowMs - startMs) / 86400000);
}

function isDayDone(day: number, role: string): boolean {
  return localStorage.getItem(getDayKey(day, role)) === "done";
}

function markDayDone(day: number, role: string) {
  localStorage.setItem(getDayKey(day, role), "done");
}

function generateICS(role: string): string {
  const plan = role === "member" ? DAY_PLAN_MEMBER : DAY_PLAN_LEADER;
  const start = getOrSetStartDate(role);
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Тренажёр ОС ВВ//RU",
    "X-WR-CALNAME:Тренажёр ОС ВкусВилла",
    "X-WR-TIMEZONE:Europe/Moscow",
  ];
  plan.forEach((d) => {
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

function downloadICS(role: string) {
  const ics = generateICS(role);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "тренажёр-ОС-ВВ.ics";
  a.click();
  URL.revokeObjectURL(url);
}

interface CalendarModalProps {
  onClose: () => void;
  role: string;
}

function CalendarModal({ onClose, role }: CalendarModalProps) {
  const handleCalendar = (type: "google" | "yandex" | "apple") => {
    downloadICS(role);
    if (type === "google") {
      setTimeout(() => window.open("https://calendar.google.com/calendar/r/settings", "_blank"), 300);
    } else if (type === "yandex") {
      setTimeout(() => window.open("https://calendar.yandex.ru/", "_blank"), 300);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm mx-4 space-y-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-foreground text-base">Добавить в календарь</h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M4 4L14 14M14 4L4 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        <p className="text-xs text-muted-foreground">
          Выберите календарь. Файл скачается автоматически — затем откройте его или импортируйте в настройках.
        </p>

        <div className="space-y-2">
          <button
            onClick={() => handleCalendar("google")}
            className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-border bg-card hover:bg-muted/50 transition-all group"
          >
            <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M18.4 10.2c0-.63-.06-1.24-.16-1.83H10v3.46h4.72a4.03 4.03 0 01-1.75 2.65v2.2h2.83c1.66-1.53 2.6-3.78 2.6-6.48z" fill="#4285F4"/>
                <path d="M10 18.5c2.38 0 4.37-.79 5.83-2.13l-2.83-2.2c-.79.53-1.8.84-3 .84-2.3 0-4.26-1.56-4.95-3.65H2.13v2.27A8.5 8.5 0 0010 18.5z" fill="#34A853"/>
                <path d="M5.05 11.36A5.1 5.1 0 014.78 10c0-.47.08-.93.22-1.36V6.37H2.13A8.5 8.5 0 001.5 10c0 1.37.33 2.67.63 3.63l2.92-2.27z" fill="#FBBC05"/>
                <path d="M10 4.99c1.3 0 2.46.45 3.37 1.32l2.52-2.52C14.37 2.35 12.38 1.5 10 1.5A8.5 8.5 0 002.13 6.37l2.92 2.27C5.74 6.55 7.7 4.99 10 4.99z" fill="#EA4335"/>
              </svg>
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-foreground">Google Календарь</p>
              <p className="text-xs text-muted-foreground">Скачать ICS и перейти к импорту</p>
            </div>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="ml-auto text-muted-foreground group-hover:text-foreground transition-colors">
              <path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          <button
            onClick={() => handleCalendar("yandex")}
            className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-border bg-card hover:bg-muted/50 transition-all group"
          >
            <div className="w-9 h-9 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <circle cx="10" cy="10" r="9" fill="#FC3F1D"/>
                <path d="M11.3 5.5H10c-1.7 0-2.6.8-2.6 2.1 0 1.2.5 1.9 1.7 2.7l.9.6L7.5 15h1.7l2.3-3.9-.8-.5c-1-.7-1.4-1.1-1.4-2 0-.8.5-1.3 1.4-1.3h.6V5.5z" fill="white"/>
              </svg>
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-foreground">Яндекс Календарь</p>
              <p className="text-xs text-muted-foreground">Скачать ICS и перейти к импорту</p>
            </div>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="ml-auto text-muted-foreground group-hover:text-foreground transition-colors">
              <path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>

          <button
            onClick={() => handleCalendar("apple")}
            className="w-full flex items-center gap-3 p-3.5 rounded-xl border border-border bg-card hover:bg-muted/50 transition-all group"
          >
            <div className="w-9 h-9 rounded-lg bg-gray-50 border border-gray-100 flex items-center justify-center shrink-0">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M13.5 9.5C13.5 8.1 14.2 6.9 15.4 6.2c-.7-1-1.8-1.6-3-1.7-1.3-.1-2.5.8-3.2.8-.7 0-1.7-.8-2.8-.8C4.8 4.6 3 6 3 8.8c0 2.9 2 6.2 3.6 6.2 1 0 1.4-.6 2.6-.6 1.2 0 1.6.6 2.7.6 1.7 0 3-2.8 3-2.8-.8-.4-1.4-1.3-1.4-2.7z" fill="#555"/>
                <path d="M10.2 4c.5-.7.9-1.6.8-2.5-.8 0-1.8.5-2.4 1.2-.5.6-.9 1.5-.8 2.4.9 0 1.8-.5 2.4-1.1z" fill="#555"/>
              </svg>
            </div>
            <div className="text-left">
              <p className="text-sm font-semibold text-foreground">Apple Календарь</p>
              <p className="text-xs text-muted-foreground">Скачать ICS — откроется автоматически</p>
            </div>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="ml-auto text-muted-foreground group-hover:text-foreground transition-colors">
              <path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { role } = useRole();
  const { data: progress } = useGetFeedbackProgress();
  const [dayOffset, setDayOffset] = useState(0);
  const [doneDays, setDoneDays] = useState<Record<number, boolean>>({});
  const [calendarOpen, setCalendarOpen] = useState(false);

  const DAY_PLAN = role === "member" ? DAY_PLAN_MEMBER : DAY_PLAN_LEADER;

  useEffect(() => {
    getOrSetStartDate(role);
    setDayOffset(getDayOffset(role));
    const done: Record<number, boolean> = {};
    DAY_PLAN.forEach((d) => { done[d.day] = isDayDone(d.day, role); });
    setDoneDays(done);
  }, [role]);

  const handleMarkDone = (day: number) => {
    markDayDone(day, role);
    setDoneDays((prev) => ({ ...prev, [day]: true }));
  };

  const todayDay = dayOffset + 1;
  const completedDays = Object.values(doneDays).filter(Boolean).length;
  const totalDays = DAY_PLAN.length;

  const quizScore = progress?.averageScore ?? 0;
  const quizDone = progress?.completedCases ?? 0;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-8">
      {calendarOpen && (
        <CalendarModal onClose={() => setCalendarOpen(false)} role={role} />
      )}

      <div>
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-3">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13 8H3M7 12L3 8L7 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          На главную
        </Link>
        <h1 className="text-2xl font-bold text-foreground mb-1">Мой прогресс</h1>
        <p className="text-muted-foreground text-sm">
          Пройденные уроки, оценки и план на каждый день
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
          <p className="font-semibold text-foreground text-sm">Добавить уроки в календарь</p>
          <p className="text-xs text-muted-foreground mt-1">
            Все {totalDays} уроков появятся в вашем календаре как напоминания на каждый день.
          </p>
        </div>
        <button
          onClick={() => setCalendarOpen(true)}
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
        <h2 className="text-base font-bold text-foreground mb-4">
          Программа — {totalDays} {totalDays === 12 ? "дней" : "дней"}
        </h2>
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
                      {item.day - dayOffset - 1 === 1 ? "завтра" : `через ${item.day - dayOffset - 1} дн.`}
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
