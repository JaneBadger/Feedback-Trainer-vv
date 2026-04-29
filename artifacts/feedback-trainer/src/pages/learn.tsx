import { useState } from "react";
import { Link } from "wouter";

interface Module {
  id: string;
  title: string;
  badge: string;
  badgeColor: string;
  formula?: { step: string; label: string }[];
  definition: string;
  example: string;
  submodules?: { title: string; formula?: string; description: string; example: string }[];
}

const MODULES: Module[] = [
  {
    id: "recognition",
    title: "Признание",
    badge: "Тип ОС",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    definition:
      "Признание — это обратная связь, которая отмечает конкретные действия сотрудника и их положительное влияние. Не просто «молодец», а конкретно: что сделано, как, и почему это важно.",
    formula: [
      { step: "С", label: "Ситуация — когда и при каких обстоятельствах" },
      { step: "Д", label: "Действие — что именно сделал человек" },
      { step: "В", label: "Влияние — к чему это привело" },
      { step: "З", label: "Закрепление — выразите желание видеть это снова" },
    ],
    example:
      "«Сегодня на встрече с клиентом ты взял инициативу и предложил три конкретных варианта решения вместо одного. Клиент сразу принял решение, и это ускорило запуск проекта на неделю. Хочу, чтобы ты продолжал действовать так же проактивно.»",
  },
  {
    id: "corrective",
    title: "Корректирующая обратная связь",
    badge: "Тип ОС",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    definition:
      "Корректирующая ОС помогает изменить конкретное поведение, которое мешает работе. Главное — говорить о поведении, а не о личности. Без обвинений, без обобщений.",
    formula: [
      { step: "С", label: "Ситуация — конкретный момент, когда это произошло" },
      { step: "П", label: "Поведение — что именно сделал человек (факты)" },
      { step: "В", label: "Влияние — какие последствия это вызвало" },
      { step: "О", label: "Ожидание — что вы хотите видеть в будущем" },
    ],
    example:
      "«На вчерашнем собрании ты несколько раз перебил коллег, не дав им закончить мысль. Из-за этого двое так и не высказали свои идеи, и обсуждение получилось неполным. Буду рад, если на следующих встречах ты дашь всем возможность договорить до конца.»",
  },
  {
    id: "supportive",
    title: "Поддерживающая обратная связь",
    badge: "Тип ОС",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    definition:
      "Поддерживающая ОС нужна, когда человек ошибся, столкнулся с трудностями или сомневается в себе. Цель — не оценить, а помочь не сдаться и найти следующий шаг.",
    formula: [
      { step: "У", label: "Усилие — признайте усилия и то, что было сделано" },
      { step: "П", label: "Понимание — покажите, что понимаете трудность ситуации" },
      { step: "Н", label: "Нормализация — нормализуйте ошибку или сложность" },
      { step: "Ш", label: "Шаг — предложите один конкретный следующий шаг" },
    ],
    example:
      "«Я вижу, что ты вложил много сил в этот отчёт. Понимаю, что работа с новыми данными — это не просто, особенно в сжатые сроки. Такие ошибки случаются, когда данных много и всё новое. Давай вместе посмотрим, где возникла ошибка, и разберёмся, как сделать так, чтобы в следующий раз было проще.»",
  },
  {
    id: "models",
    title: "Модели обратной связи",
    badge: "Инструменты",
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
    definition:
      "Существуют конкретные модели — структуры, которые помогают давать обратную связь системно и эффективно. Каждая модель подходит для разных ситуаций.",
    example: "",
    submodules: [
      {
        title: "SBI (Ситуация — Поведение — Влияние)",
        formula: "Ситуация → Поведение → Влияние",
        description:
          "Простая трёхшаговая модель. Описываете конкретную ситуацию, конкретное поведение и его влияние. Подходит для большинства случаев.",
        example: "«На прошлой неделе (С), когда ты задал уточняющий вопрос клиенту (П), он почувствовал себя услышанным и подписал договор на следующий день (В).»",
      },
      {
        title: "BOFF (Поведение — Результат — Чувства — Будущее)",
        formula: "Behaviour → Outcome → Feelings → Future",
        description:
          "Более полная модель, включает эмоциональный компонент. Хорошо работает для корректирующей ОС, когда ситуация затрагивает отношения в команде.",
        example: "«Когда ты не предупредил о задержке (B), срок был сорван (O). Это создало стресс для всей команды (F). Буду рад, если в следующий раз ты сообщишь заранее (F).»",
      },
      {
        title: "OMRA (Наблюдение — Мотив — Результат — Действие)",
        formula: "Observation → Motive → Result → Action",
        description:
          "Модель с акцентом на понимание мотивов. Помогает не делать поспешных выводов и найти причину поведения до формулировки ожиданий.",
        example: "«Я заметил, что ты берёшь на себя несколько задач одновременно (O). Понимаю, что хочешь помочь (M). При этом некоторые задачи не выполняются в срок (R). Как мы могли бы расставить приоритеты? (A)»",
      },
      {
        title: "Коучинговые вопросы",
        formula: "Вопросы вместо оценок",
        description:
          "Вместо того чтобы давать готовые ответы, задаёте вопросы, которые помогают человеку самому найти решение. Развивает самостоятельность.",
        example: "«Как ты оцениваешь эту презентацию?» / «Что, как ты думаешь, прошло особенно хорошо?» / «Что бы ты сделал иначе в следующий раз?» / «Какая поддержка тебе нужна?»",
      },
    ],
  },
];

function ModuleCard({ module, isOpen, onToggle }: { module: Module; isOpen: boolean; onToggle: () => void }) {
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden transition-shadow hover:shadow-sm">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between p-6 text-left"
      >
        <div className="flex items-center gap-3">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${module.badgeColor}`}>
            {module.badge}
          </span>
          <h3 className="font-semibold text-foreground text-base">{module.title}</h3>
        </div>
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          className={`text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`}
        >
          <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {isOpen && (
        <div className="px-6 pb-6 space-y-5 border-t border-border pt-5">
          <p className="text-muted-foreground leading-relaxed text-sm">{module.definition}</p>

          {module.formula && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Формула</p>
              <div className="flex flex-wrap gap-2">
                {module.formula.map((f, i) => (
                  <div key={f.step} className="flex items-center gap-2">
                    <div className="flex items-center gap-1.5 bg-muted rounded-lg px-3 py-1.5">
                      <span className="w-6 h-6 rounded-md bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">{f.step}</span>
                      <span className="text-xs text-foreground">{f.label}</span>
                    </div>
                    {i < module.formula!.length - 1 && (
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="text-muted-foreground shrink-0">
                        <path d="M2 6H10M7 3L10 6L7 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {module.example && (
            <div className="bg-muted/50 rounded-xl p-4 border border-border">
              <p className="text-xs font-medium text-muted-foreground mb-2">Пример</p>
              <p className="text-sm text-foreground leading-relaxed italic">{module.example}</p>
            </div>
          )}

          {module.submodules && (
            <div className="space-y-4">
              {module.submodules.map((sub) => (
                <div key={sub.title} className="border border-border rounded-xl p-4 space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h4 className="font-medium text-foreground text-sm">{sub.title}</h4>
                    {sub.formula && (
                      <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded font-mono">{sub.formula}</span>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">{sub.description}</p>
                  <div className="bg-muted/50 rounded-lg p-3">
                    <p className="text-xs text-foreground leading-relaxed italic">{sub.example}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="pt-1">
            <Link
              href="/practice"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:opacity-80 transition-opacity"
            >
              Попробовать на кейсе
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7H12M8 3L12 7L8 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export default function LearnPage() {
  const [openId, setOpenId] = useState<string | null>("recognition");

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-foreground">Начать обучение</h1>
        <p className="text-muted-foreground text-sm">Изучите типы и модели обратной связи, затем переходите к практике</p>
      </div>

      <div className="space-y-3">
        {MODULES.map((module) => (
          <ModuleCard
            key={module.id}
            module={module}
            isOpen={openId === module.id}
            onToggle={() => setOpenId(openId === module.id ? null : module.id)}
          />
        ))}
      </div>

      <div className="text-center pt-4">
        <Link
          href="/practice"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all shadow-sm"
        >
          Перейти к практике кейсов
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </Link>
      </div>
    </div>
  );
}
