import { Link } from "wouter";

const FEATURES = [
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-primary">
        <path d="M10 2L12.4 7.4L18 8.2L14 12.1L15 17.6L10 15L5 17.6L6 12.1L2 8.2L7.6 7.4L10 2Z" fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      </svg>
    ),
    title: "Признание",
    desc: "Научитесь отмечать достижения коллег конкретно и искренне",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-primary">
        <circle cx="10" cy="10" r="8" stroke="currentColor" strokeWidth="1.5"/>
        <path d="M7 10L9 12L13 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
    title: "Корректирующая ОС",
    desc: "Говорите о поведении, а не о личности — мягко и по делу",
  },
  {
    icon: (
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-primary">
        <path d="M10 3C10 3 4 7 4 12C4 15.3 6.7 18 10 18C13.3 18 16 15.3 16 12C16 7 10 3 10 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M10 18V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    ),
    title: "Поддержка",
    desc: "Помогайте коллегам преодолевать трудности с уверенностью",
  },
];

const HOW_IT_WORKS = [
  { step: "1", label: "Микрообучение", text: "12 кейсов с вариантами ответа. Объясняешь выбор — получаешь разбор через принципы ВкусВилла" },
  { step: "2", label: "Практика на кейсах", text: "Пишешь свою формулировку — ИИ оценивает тон, конкретику, соответствие моделям ОС" },
  { step: "3", label: "Свои ситуации", text: "Описываешь реальную рабочую ситуацию — ИИ предлагает формулировку и объясняет, почему именно так" },
];

export default function HomePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-16">
      {/* Hero */}
      <div className="text-center space-y-6 pt-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          Тренажёр с разбором от ИИ
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-foreground tracking-tight leading-tight">
          Тренажёр обратной связи
        </h1>
        <p className="text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
          Практикуй формулировки и получай рекомендации от ИИ
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/learn"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all shadow-sm"
          >
            Начать обучение
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link
            href="/practice"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border bg-card text-foreground font-medium hover:bg-muted transition-all"
          >
            Практика кейсов
          </Link>
          <Link
            href="/free"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border bg-card text-foreground font-medium hover:bg-muted transition-all"
          >
            Разобрать свою ситуацию
          </Link>
        </div>
      </div>

      {/* Features */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {FEATURES.map((f) => (
          <div
            key={f.title}
            className="bg-card border border-border rounded-2xl p-6 space-y-3 hover:shadow-md transition-shadow"
          >
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              {f.icon}
            </div>
            <h3 className="font-semibold text-foreground">{f.title}</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>

      {/* How it works */}
      <div className="bg-card border border-border rounded-2xl p-8">
        <h2 className="text-xl font-semibold text-foreground mb-6">Как это работает</h2>
        <div className="space-y-5">
          {HOW_IT_WORKS.map((item) => (
            <div key={item.step} className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center shrink-0 mt-0.5">
                {item.step}
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{item.label}</p>
                <p className="text-sm text-muted-foreground leading-relaxed mt-0.5">{item.text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 p-4 rounded-xl bg-muted/50 border border-border">
          <p className="text-sm text-muted-foreground leading-relaxed">
            <span className="font-medium text-foreground">Важно:</span> Тренажёр не оценивает вас как личность — только анализирует конкретные формулировки и помогает их улучшить. Здесь нет правильных ответов, только возможность практиковаться в безопасной среде.
          </p>
        </div>
      </div>
    </div>
  );
}
