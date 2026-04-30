import { Link } from "wouter";

const WHAT_INSIDE = [
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M11 3L13.5 8.5L19.5 9.4L15 13.7L16.1 19.5L11 16.8L5.9 19.5L7 13.7L2.5 9.4L8.5 8.5L11 3Z"
          fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      </svg>
    ),
    title: "Теория",
    desc: "ДНК ВкусВилла, клиентократия, три типа ОС и четыре модели формулировок — всё в одном справочнике",
    href: "/theory",
    color: "from-purple-100 to-purple-50 border-purple-200",
    textColor: "text-purple-700",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <rect x="3" y="5" width="16" height="13" rx="2" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M7 9H15M7 13H11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: "Кейсы и уроки",
    desc: "12 реальных рабочих ситуаций — выбираешь вариант, объясняешь выбор, получаешь разбор через принципы ВкусВилла",
    href: "/learn",
    color: "from-pink-100 to-pink-50 border-pink-200",
    textColor: "text-pink-700",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <circle cx="11" cy="11" r="8" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M8 11L10 13L14 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: "Практика",
    desc: "Пишешь свою формулировку — ИИ оценивает тон, конкретику, соответствие модели и предлагает улучшенный вариант",
    href: "/practice",
    color: "from-purple-100 to-pink-50 border-purple-200",
    textColor: "text-purple-700",
  },
  {
    icon: (
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M11 4C11 4 5 8.5 5 13C5 16.3 7.7 19 11 19C14.3 19 17 16.3 17 13C17 8.5 11 4 11 4Z"
          stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M11 19V13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: "Свои кейсы с ИИ",
    desc: "Описываешь реальную ситуацию из своей практики — ИИ предлагает формулировку и объясняет, почему именно так",
    href: "/free",
    color: "from-pink-100 to-purple-50 border-pink-200",
    textColor: "text-pink-700",
  },
];

const HOW_IT_WORKS = [
  {
    step: "1",
    label: "Сначала — теория и кейсы",
    text: "Читаешь справочник: ДНК ВкусВилла, клиентократия, три типа ОС. Потом разбираешь 12 кейсов с вариантами ответа — получаешь разбор через принципы компании.",
    href: "/theory",
    linkText: "Открыть теорию",
  },
  {
    step: "2",
    label: "Затем — практика на кейсах",
    text: "Тренажёр даёт случайный кейс каждый день. Пишешь обратную связь своими словами — ИИ оценивает по 5 критериям, находит проблемы и показывает улучшенный вариант.",
    href: "/practice",
    linkText: "Перейти к практике",
  },
  {
    step: "3",
    label: "Потом — разбираешь свои ситуации",
    text: "Описываешь реальную рабочую ситуацию — ИИ помогает сформулировать обратную связь и объясняет через ценности ВкусВилла. Обращайся к нему за помощью в любой момент.",
    href: "/free",
    linkText: "Разобрать свою ситуацию",
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary via-purple-500 to-pink-400 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-pink-200 blur-3xl" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 py-16 md:py-20 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 text-white text-xs font-medium backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            Тренажёр с разбором от ИИ
          </div>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-tight">
            Тренажёр ОС ВВ
          </h1>
          <p className="text-lg text-white/80 max-w-2xl mx-auto leading-relaxed">
            Практикуй обратную связь через реальные кейсы ВкусВилла — получай разбор от ИИ, учись говорить честно, конкретно и с заботой
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/theory"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-primary font-semibold hover:bg-white/90 transition-all shadow-md"
            >
              Начать с теории
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </Link>
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/20 text-white font-medium hover:bg-white/30 transition-all backdrop-blur-sm"
            >
              Сразу к кейсам
            </Link>
          </div>
          <div className="flex items-center justify-center gap-6 pt-4 text-white/70 text-xs">
            <span>12 кейсов</span>
            <span>·</span>
            <span>4 модели ОС</span>
            <span>·</span>
            <span>ДНК ВкусВилла</span>
            <span>·</span>
            <span>Клиентократия</span>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-14 space-y-16 w-full">
        {/* What's inside */}
        <div>
          <div className="text-center mb-8">
            <h2 className="text-xl font-bold text-foreground">Что внутри тренажёра</h2>
            <p className="text-muted-foreground text-sm mt-1">Четыре раздела — полный путь от теории до практики на реальных ситуациях</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {WHAT_INSIDE.map((item) => (
              <Link
                key={item.title}
                href={item.href}
                className={`group bg-gradient-to-br ${item.color} border rounded-2xl p-6 space-y-3 hover:shadow-md transition-all`}
              >
                <div className={`w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center ${item.textColor}`}>
                  {item.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-foreground flex items-center gap-2">
                    {item.title}
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className={`opacity-0 group-hover:opacity-100 transition-opacity ${item.textColor}`}>
                      <path d="M2 7H12M8 3L12 7L8 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mt-1">{item.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* How it works */}
        <div>
          <div className="text-center mb-8">
            <h2 className="text-xl font-bold text-foreground">Как проходит обучение</h2>
            <p className="text-muted-foreground text-sm mt-1">Три последовательных шага — от теории к своей практике</p>
          </div>
          <div className="space-y-4">
            {HOW_IT_WORKS.map((item, i) => (
              <div key={item.step} className="flex gap-5 p-5 bg-card border border-border rounded-2xl hover:shadow-sm transition-shadow">
                <div className={`w-9 h-9 rounded-full text-sm font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                  i === 0 ? "bg-primary text-primary-foreground" : i === 1 ? "bg-pink-100 text-pink-700" : "bg-purple-100 text-purple-700"
                }`}>
                  {item.step}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">{item.label}</p>
                  <p className="text-sm text-muted-foreground leading-relaxed mt-1">{item.text}</p>
                  <Link href={item.href} className="inline-flex items-center gap-1 mt-2 text-xs text-primary font-medium hover:underline">
                    {item.linkText}
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path d="M2 6H10M7 3L10 6L7 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Theoretical basis */}
        <div className="bg-gradient-to-r from-primary/5 to-pink-50 border border-primary/20 rounded-2xl p-6 md:p-8 space-y-4">
          <h2 className="text-base font-bold text-foreground">Теоретическая основа</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <p className="text-sm font-semibold text-primary">ДНК ВкусВилла</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Эволюционная цель, три ценности и принципы лидера — то, на чём строится вся обратная связь в компании. Хорошая ОС соответствует ценностям ВВ, а не только технике.
              </p>
            </div>
            <div className="space-y-2">
              <p className="text-sm font-semibold text-pink-600">Клиентократия</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Система, где каждое решение принимается через вопрос «что лучше для покупателя?». В обратной связи это означает — говорить честно, конкретно и с заботой о человеке.
              </p>
            </div>
          </div>
          <Link href="/theory" className="inline-flex items-center gap-1.5 text-sm text-primary font-medium hover:underline">
            Открыть полный справочник
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 7H12M8 3L12 7L8 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Link>
        </div>

        {/* Safety note */}
        <div className="p-4 rounded-xl bg-muted/60 border border-border">
          <p className="text-sm text-muted-foreground leading-relaxed text-center">
            Тренажёр не оценивает тебя как личность — только анализирует конкретные формулировки и помогает их улучшить. Здесь безопасная среда для практики.
          </p>
        </div>
      </div>

    </div>
  );
}
