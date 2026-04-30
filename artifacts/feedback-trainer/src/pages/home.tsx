import { Link, useLocation } from "wouter";
import { useRole, type UserRole } from "@/contexts/role-context";
import { readProgress, getNextStep } from "@/lib/progress";

const ROLES: { value: UserRole; label: string; subtitle: string; icon: React.ReactNode }[] = [
  {
    value: "leader",
    label: "Я лидер команды",
    subtitle: "Даю обратную связь сотрудникам — по задачам, поведению, результатам",
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <circle cx="14" cy="9" r="4" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M6 24c0-4.4 3.6-8 8-8s8 3.6 8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M20 6l2 2-2 2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M22 8H19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
      </svg>
    ),
  },
  {
    value: "member",
    label: "Я сотрудник",
    subtitle: "Даю обратную связь коллегам — по совместной работе, коммуникации, поддержке",
    icon: (
      <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
        <circle cx="10" cy="9" r="3.5" stroke="currentColor" strokeWidth="1.8"/>
        <circle cx="18" cy="9" r="3.5" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M3 24c0-3.9 3.1-7 7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M25 24c0-3.9-3.1-7-7-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M10 17c1.1-.7 2.6-1 4-1s2.9.3 4 1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M11 24c0-1.7.5-3.2 1.4-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
        <path d="M17 24c0-1.7-.5-3.2-1.4-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
];

export default function HomePage() {
  const { role, roleChosen, chooseRole, setRole } = useRole();
  const [, navigate] = useLocation();
  const progress = readProgress(role);
  const next = getNextStep(progress);

  const handleStart = () => {
    chooseRole(role);
    navigate(next.path);
  };

  return (
    <div className="flex flex-col">
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-purple-500 to-pink-400 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-pink-200 blur-3xl" />
        </div>
        <div className="relative max-w-3xl mx-auto px-4 py-14 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 text-white text-xs font-medium backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            Тренажёр с разбором от ИИ
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">
              Тренажёр ОС ВВ
            </h1>
            <p className="text-lg text-white/80 max-w-xl mx-auto leading-relaxed mt-3">
              Практикуй обратную связь через реальные кейсы ВкусВилла
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-white/90 text-sm font-medium">Кто ты?</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
              {ROLES.map((r) => {
                const selected = role === r.value && roleChosen;
                return (
                  <button
                    key={r.value}
                    onClick={() => setRole(r.value)}
                    className={`group text-left p-4 rounded-2xl border-2 transition-all ${
                      selected
                        ? "bg-white text-primary border-white shadow-lg scale-[1.02]"
                        : "bg-white/10 border-white/30 text-white hover:bg-white/20 hover:border-white/60 backdrop-blur-sm"
                    }`}
                  >
                    <div className={`mb-2 ${selected ? "text-primary" : "text-white/90"}`}>
                      {r.icon}
                    </div>
                    <p className={`font-semibold text-sm leading-snug ${selected ? "text-primary" : "text-white"}`}>
                      {r.label}
                    </p>
                    <p className={`text-xs mt-1 leading-relaxed ${selected ? "text-primary/70" : "text-white/60"}`}>
                      {r.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 pt-1">
            {progress.theoryStarted && (
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {[
                  { label: "Теория",     done: progress.theoryDone   },
                  { label: "Обучение",   done: progress.learnDone    },
                  { label: "Практика",   done: progress.practiceDone },
                  { label: "Свой кейс",  done: false                 },
                ].map((s, i) => {
                  const isNext =
                    (!progress.theoryDone   && i === 0) ||
                    (progress.theoryDone    && !progress.learnDone    && i === 1) ||
                    (progress.learnDone     && !progress.practiceDone && i === 2) ||
                    (progress.practiceDone  && i === 3);
                  return (
                    <div key={s.label} className="flex items-center gap-2">
                      {i > 0 && <span className="text-white/30 text-xs">→</span>}
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                        s.done
                          ? "bg-white/30 text-white line-through opacity-70"
                          : isNext
                          ? "bg-white text-primary"
                          : "bg-white/10 text-white/50"
                      }`}>
                        {s.done ? "✓ " : ""}{s.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={handleStart}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-primary font-semibold hover:bg-white/90 transition-all shadow-md"
              >
                {next.label}
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
            <p className="text-white/50 text-xs">
              Роль можно изменить в любой момент в шапке сайта
            </p>
          </div>

          <div className="flex items-center justify-center gap-6 text-white/60 text-xs">
            <span>5 блоков теории</span>
            <span>·</span>
            <span>15 вопросов для самопроверки</span>
            <span>·</span>
            <span>Кейсы с разбором от ИИ</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-14 space-y-16 w-full">
        <div>
          <div className="text-center mb-8">
            <h2 className="text-xl font-bold text-foreground">Как проходит обучение</h2>
            <p className="text-muted-foreground text-sm mt-1">Четыре шага — теория, обучение, практика, свой кейс</p>
          </div>
          <div className="space-y-4">
            {([
              {
                step: "1",
                color: "bg-primary text-primary-foreground",
                label: "Изучи теорию",
                text: "Пять блоков: типы ОС, модели, типичные ошибки, ДНК ВкусВилла и памятка «Общаемся по-вкусвилловски». После каждого блока — проверочные вопросы.",
                href: "/theory",
                linkText: "Открыть теорию",
                unlocked: true,
                done: progress.theoryDone,
              },
              {
                step: "2",
                color: progress.theoryDone ? "bg-pink-100 text-pink-700" : "bg-muted text-muted-foreground",
                label: "Тренируйся на кейсах",
                text: "Получаешь реальную рабочую ситуацию. Выбираешь вариант ОС и объясняешь свой выбор — ИИ даёт разбор через принципы ВкусВилла.",
                href: "/learn",
                linkText: "Перейти к кейсам",
                unlocked: progress.theoryDone,
                done: progress.learnDone,
              },
              {
                step: "3",
                color: progress.learnDone ? "bg-purple-100 text-purple-700" : "bg-muted text-muted-foreground",
                label: "Практикуй в свободном режиме",
                text: "Пишешь обратную связь своими словами — ИИ оценивает по 5 критериям, предлагает улучшенный вариант.",
                href: "/practice",
                linkText: "Открыть практику",
                unlocked: progress.learnDone,
                done: progress.practiceDone,
              },
              {
                step: "4",
                color: progress.practiceDone ? "bg-amber-100 text-amber-700" : "bg-muted text-muted-foreground",
                label: "Разбери свою ситуацию",
                text: "Опиши реальную рабочую ситуацию из своей жизни — ИИ поможет сформулировать обратную связь по принципам ВкусВилла.",
                href: "/free",
                linkText: "Разобрать свою ситуацию",
                unlocked: progress.practiceDone,
                done: false,
              },
            ] as { step: string; color: string; label: string; text: string; href: string; linkText: string; unlocked: boolean; done: boolean }[]).map((item) => (
              <div
                key={item.step}
                className={`flex gap-5 p-5 border rounded-2xl transition-shadow ${
                  item.unlocked
                    ? "bg-card border-border hover:shadow-sm"
                    : "bg-muted/30 border-border/50 opacity-60"
                }`}
              >
                <div className={`w-9 h-9 rounded-full text-sm font-bold flex items-center justify-center shrink-0 mt-0.5 ${item.color}`}>
                  {item.done ? "✓" : item.step}
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-semibold ${item.unlocked ? "text-foreground" : "text-muted-foreground"}`}>
                    {item.label}
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed mt-1">{item.text}</p>
                  {item.unlocked ? (
                    <Link href={item.href} className="inline-flex items-center gap-1 mt-2 text-xs text-primary font-medium hover:underline">
                      {item.linkText}
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6H10M7 3L10 6L7 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-1 mt-2 text-xs text-muted-foreground/50 cursor-not-allowed select-none">
                      🔒 Сначала пройди предыдущий этап
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-muted/60 border border-border">
          <p className="text-sm text-muted-foreground leading-relaxed text-center">
            Тренажёр не оценивает тебя как личность — только анализирует конкретные формулировки и помогает их улучшить. Здесь безопасная среда для практики.
          </p>
        </div>
      </div>
    </div>
  );
}
