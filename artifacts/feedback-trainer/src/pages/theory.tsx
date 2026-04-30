import { useState, useEffect } from "react";
import { Link } from "wouter";
import { useRole } from "@/contexts/role-context";

const STORAGE_KEY = "vv_theory_blocks";

type BlockProgress = { b1: boolean; b2: boolean; b3: boolean };

function loadProgress(): BlockProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as BlockProgress;
  } catch {}
  return { b1: false, b2: false, b3: false };
}

function saveProgress(p: BlockProgress) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

type QuizQuestion = {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
};

const BLOCK1_QUESTIONS: QuizQuestion[] = [
  {
    question: "Какой элемент обязательно присутствует в модели SBI?",
    options: [
      "Эмоциональная оценка сотрудника",
      "Описание ситуации, поведения и влияния",
      "Сравнение с другими сотрудниками",
      "Совет, как исправить",
    ],
    correct: 1,
    explanation: "Модель SBI строится на трёх элементах: ситуация → поведение → влияние. Она исключает оценки личности и сравнения, чтобы снизить защитную реакцию. Во ВкусВилл важно говорить через факты и влияние — это делает ОС понятной и применимой.",
  },
  {
    question: "Какой ключевой элемент отличает модель BOFF от других?",
    options: [
      "Обязательное давление на изменение",
      "Добавление чувства (Feeling) без обвинения",
      "Указание на ошибки команды",
      "Использование формальных формулировок",
    ],
    correct: 1,
    explanation: "BOFF включает компонент чувства, но без обвинения. Это помогает показать влияние поведения на других, не переходя на личность. Во ВкусВилл важно сохранять человечность и открытость — это усиливает диалог.",
  },
  {
    question: "В чём суть коучинговой модели обратной связи?",
    options: [
      "Дать готовое решение",
      "Указать на ошибки",
      "Задать вопрос, чтобы человек сам пришёл к выводу",
      "Сравнить с лучшими сотрудниками",
    ],
    correct: 2,
    explanation: "Коучинговый подход строится через вопросы — человек сам формирует вывод, а не получает его извне. Во ВкусВилл это поддерживает автономность команды: так формируется мышление, а не зависимость от указаний.",
  },
];

const BLOCK2_QUESTIONS: QuizQuestion[] = [
  {
    question: "Какая формулировка является примером обобщения?",
    options: [
      "«На встрече ты перебил коллегу»",
      "«Ты постоянно всех перебиваешь»",
      "«Сегодня было несколько перебиваний»",
      "«Иногда ты ускоряешь обсуждение»",
    ],
    correct: 1,
    explanation: "Слова «постоянно», «всегда», «никогда» — это обобщения. Они вызывают сопротивление, потому что их невозможно проверить. Во ВкусВилл важно говорить через конкретные ситуации — это снижает защиту и повышает принятие ОС.",
  },
  {
    question: "Что из этого является обвинением (переходом на личность)?",
    options: [
      "«В этой задаче не были учтены комментарии»",
      "«Ты не учёл комментарии»",
      "«Ты безответственный и не умеешь работать»",
      "«Комментариев было много, часть из них не учтена»",
    ],
    correct: 2,
    explanation: "Здесь идёт прямая оценка личности, а не поведения. Это разрушает диалог и вызывает защитную реакцию. Во ВкусВилл важно разделять человека и его действия — фокус всегда на поведении, которое можно изменить.",
  },
  {
    question: "Какая формулировка является примером давления?",
    options: [
      "«Важно учитывать сроки команды»",
      "«Когда сроки сдвигаются, это влияет на проект»",
      "«Ты должен перестать так делать»",
      "«Давай подумаем, как избежать этого»",
    ],
    correct: 2,
    explanation: "Слова «должен», «обязан», «нельзя» создают давление. Они не оставляют пространства для понимания и выбора. Во ВкусВилл важна автономность и осознанность — формулировки строятся через влияние и ожидание, а не приказ.",
  },
];

const BLOCK3_QUESTIONS: QuizQuestion[] = [
  {
    question: "Что означает принцип клиентократии?",
    options: [
      "Все решения принимает руководитель",
      "Решения принимаются на основе регламентов",
      "Решения принимаются в интересах покупателя, даже без согласования",
      "Решения принимаются только через аналитику",
    ],
    correct: 2,
    explanation: "Клиентократия — это смещение фокуса с иерархии на клиента. Любой сотрудник может принять решение, если оно соответствует ценностям. Главный ориентир — польза для покупателя.",
  },
  {
    question: "Что означает «скромность» в ДНК ВкусВилла?",
    options: [
      "Не высказывать своё мнение",
      "Соглашаться со всеми",
      "Ставить концепцию выше личного эго",
      "Избегать ответственности",
    ],
    correct: 2,
    explanation: "Скромность — это не про слабость, а про приоритет концепции. Решения принимаются не из личных амбиций. Во ВкусВилл важно «как правильно для клиента и команды» — это снижает конфликты и усиливает движение.",
  },
  {
    question: "Что означает принцип «ошибка — это подарок»?",
    options: [
      "Ошибки нужно игнорировать",
      "Ошибки нужно скрывать",
      "Ошибки — источник обучения и улучшений",
      "Ошибки — повод для наказания",
    ],
    correct: 2,
    explanation: "Ошибка рассматривается как источник данных — её важно разобрать, а не скрыть. Во ВкусВилл это основа честности и открытости: так строится системное улучшение, а не поиск виноватых.",
  },
];

type QuizState = {
  qIndex: number;
  selected: number | null;
  showResult: boolean;
  allDone: boolean;
};

function initQuiz(): QuizState {
  return { qIndex: 0, selected: null, showResult: false, allDone: false };
}

function QuizBlock({
  questions,
  onComplete,
}: {
  questions: QuizQuestion[];
  onComplete: () => void;
}) {
  const [state, setState] = useState<QuizState>(initQuiz);

  const q = questions[state.qIndex];
  const isCorrect = state.selected === q.correct;

  const handleSelect = (idx: number) => {
    if (state.showResult) return;
    setState((s) => ({ ...s, selected: idx, showResult: true }));
  };

  const handleNext = () => {
    if (state.qIndex < questions.length - 1) {
      setState({ qIndex: state.qIndex + 1, selected: null, showResult: false, allDone: false });
    } else {
      setState((s) => ({ ...s, allDone: true }));
      onComplete();
    }
  };

  if (state.allDone) return null;

  return (
    <div className="mt-6 rounded-2xl border-2 border-primary/20 bg-primary/5 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0">
          ?
        </span>
        <span className="text-xs font-semibold text-primary uppercase tracking-wide">
          Вопрос {state.qIndex + 1} из {questions.length}
        </span>
      </div>
      <p className="text-sm font-semibold text-foreground">{q.question}</p>
      <div className="space-y-2">
        {q.options.map((opt, i) => {
          let cls = "w-full text-left text-sm px-4 py-3 rounded-xl border transition-all ";
          if (!state.showResult) {
            cls += "border-border bg-card hover:border-primary/40 hover:bg-primary/5 cursor-pointer";
          } else if (i === q.correct) {
            cls += "border-green-400 bg-green-50 text-green-800 font-medium";
          } else if (i === state.selected && !isCorrect) {
            cls += "border-red-300 bg-red-50 text-red-700";
          } else {
            cls += "border-border bg-card text-muted-foreground opacity-60";
          }
          return (
            <button key={i} className={cls} onClick={() => handleSelect(i)} disabled={state.showResult}>
              <span className="font-bold mr-2 text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
              {opt}
            </button>
          );
        })}
      </div>
      {state.showResult && (
        <div className="space-y-3">
          <div className={`flex items-start gap-2 p-3 rounded-xl text-sm ${isCorrect ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800"}`}>
            <span className="text-lg shrink-0">{isCorrect ? "✓" : "→"}</span>
            <div>
              {!isCorrect && <p className="font-semibold mb-1">Правильный ответ: {String.fromCharCode(65 + q.correct)}</p>}
              <p className="leading-relaxed">{q.explanation}</p>
            </div>
          </div>
          <button
            onClick={handleNext}
            className="w-full py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all"
          >
            {state.qIndex < questions.length - 1 ? "Следующий вопрос →" : "Завершить блок ✓"}
          </button>
        </div>
      )}
    </div>
  );
}

function BlockHeader({ num, title, done }: { num: number; title: string; done: boolean }) {
  return (
    <div className="flex items-center gap-3 pb-3 border-b">
      <div className={`w-8 h-8 rounded-full text-sm font-bold flex items-center justify-center shrink-0 ${done ? "bg-green-100 text-green-700" : "bg-primary/10 text-primary"}`}>
        {done ? "✓" : num}
      </div>
      <h2 className="text-base font-bold text-foreground flex-1">{title}</h2>
      {done && <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded-full">Пройдено</span>}
    </div>
  );
}

function LockedBlock({ num, title }: { num: number; title: string }) {
  return (
    <section className="opacity-50 select-none pointer-events-none">
      <div className="flex items-center gap-3 pb-3 border-b">
        <div className="w-8 h-8 rounded-full bg-muted text-muted-foreground text-sm font-bold flex items-center justify-center shrink-0">
          {num}
        </div>
        <h2 className="text-base font-bold text-foreground flex-1">{title}</h2>
        <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">🔒 Заблокировано</span>
      </div>
      <div className="mt-4 p-4 bg-muted/50 rounded-xl text-center text-sm text-muted-foreground">
        Пройди предыдущий блок, чтобы открыть этот
      </div>
    </section>
  );
}

export default function TheoryPage() {
  const { role } = useRole();
  const [progress, setProgress] = useState<BlockProgress>(loadProgress);
  const [quizActive, setQuizActive] = useState<{ b1: boolean; b2: boolean; b3: boolean }>({
    b1: false, b2: false, b3: false,
  });

  const allDone = progress.b1 && progress.b2 && progress.b3;

  const completeBlock = (block: keyof BlockProgress) => {
    const next = { ...progress, [block]: true };
    setProgress(next);
    saveProgress(next);
  };

  useEffect(() => {
    const p = loadProgress();
    setProgress(p);
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-1">Теория и принципы</h1>
        <p className="text-muted-foreground text-sm">
          Три блока — читай и отвечай на вопросы, чтобы открыть следующий
        </p>
        <div className="flex gap-2 mt-3">
          {(["b1", "b2", "b3"] as const).map((b, i) => (
            <div key={b} className={`flex-1 h-1.5 rounded-full ${progress[b] ? "bg-primary" : "bg-muted"}`} />
          ))}
        </div>
      </div>

      {allDone && (
        <div className="flex items-center gap-4 p-4 bg-green-50 border border-green-200 rounded-2xl">
          <span className="text-3xl">🎉</span>
          <div className="flex-1">
            <p className="font-semibold text-green-800">Теория пройдена!</p>
            <p className="text-sm text-green-700 mt-0.5">Все три блока завершены. Посмотри итоги или сразу переходи к практике.</p>
          </div>
          <div className="flex flex-col gap-2 shrink-0">
            <Link href="/theory-complete" className="text-xs font-medium text-green-700 hover:underline whitespace-nowrap">
              Итоги теории →
            </Link>
            <Link href="/learn" className="text-xs font-medium text-primary hover:underline whitespace-nowrap">
              К кейсам →
            </Link>
          </div>
        </div>
      )}

      <section className="space-y-5">
        <BlockHeader num={1} title="Блок 1: Модели обратной связи" done={progress.b1} />

        <div>
          <Tag color="orange">Типы ОС</Tag>
          <div className="mt-3 space-y-3">
            {FEEDBACK_TYPES.map((ft) => (
              <FeedbackTypeCard key={ft.type} {...ft} />
            ))}
          </div>
        </div>

        <div>
          <Tag color="purple">Модели формулировок</Tag>
          <div className="mt-3 space-y-3">
            {MODELS.map((m) => (
              <ModelCard key={m.name} {...m} />
            ))}
          </div>
        </div>

        {!progress.b1 && (
          quizActive.b1 ? (
            <QuizBlock questions={BLOCK1_QUESTIONS} onComplete={() => completeBlock("b1")} />
          ) : (
            <button
              onClick={() => setQuizActive((q) => ({ ...q, b1: true }))}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm"
            >
              Проверить себя — 3 вопроса →
            </button>
          )
        )}
        {progress.b1 && !quizActive.b1 && (
          <button
            onClick={() => setQuizActive((q) => ({ ...q, b1: true }))}
            className="text-xs text-muted-foreground hover:text-primary underline"
          >
            Пройти вопросы ещё раз
          </button>
        )}
        {progress.b1 && quizActive.b1 && (
          <QuizBlock questions={BLOCK1_QUESTIONS} onComplete={() => {}} />
        )}
      </section>

      {!progress.b1 ? (
        <>
          <LockedBlock num={2} title="Блок 2: Типичные ошибки" />
          <LockedBlock num={3} title={role === "member" ? "Блок 3: ДНК сотрудника ВВ" : "Блок 3: ДНК лидера ВкусВилла"} />
        </>
      ) : (
        <>
          <section className="space-y-5">
            <BlockHeader num={2} title="Блок 2: Типичные ошибки" done={progress.b2} />

            <div>
              <Tag color="pink">10 типичных ошибок</Tag>
              <div className="mt-3 grid md:grid-cols-2 gap-3">
                {MISTAKES.map((m, i) => (
                  <div key={i} className="flex gap-3 p-3 rounded-lg border bg-card">
                    <span className="text-xs font-bold text-muted-foreground w-5 shrink-0 mt-0.5">{i + 1}.</span>
                    <div>
                      <p className="text-sm font-medium text-foreground">{m.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{m.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <Tag color="green">Tone of Voice ВкусВилла</Tag>
              <div className="mt-3 grid md:grid-cols-2 gap-4 p-4 bg-card border rounded-xl">
                <div>
                  <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-2">Правильно</p>
                  <ul className="space-y-1.5">
                    {TOV_DO.map((t) => (
                      <li key={t} className="flex gap-2 text-sm text-foreground">
                        <span className="text-green-500 mt-0.5 shrink-0">+</span>{t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="text-xs font-semibold text-red-500 uppercase tracking-wide mb-2">Нельзя</p>
                  <ul className="space-y-1.5">
                    {TOV_DONT.map((t) => (
                      <li key={t} className="flex gap-2 text-sm text-foreground">
                        <span className="text-red-400 mt-0.5 shrink-0">−</span>{t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {!progress.b2 && (
              quizActive.b2 ? (
                <QuizBlock questions={BLOCK2_QUESTIONS} onComplete={() => completeBlock("b2")} />
              ) : (
                <button
                  onClick={() => setQuizActive((q) => ({ ...q, b2: true }))}
                  className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm"
                >
                  Проверить себя — 3 вопроса →
                </button>
              )
            )}
            {progress.b2 && !quizActive.b2 && (
              <button
                onClick={() => setQuizActive((q) => ({ ...q, b2: true }))}
                className="text-xs text-muted-foreground hover:text-primary underline"
              >
                Пройти вопросы ещё раз
              </button>
            )}
            {progress.b2 && quizActive.b2 && (
              <QuizBlock questions={BLOCK2_QUESTIONS} onComplete={() => {}} />
            )}
          </section>

          {!progress.b2 ? (
            <LockedBlock num={3} title={role === "member" ? "Блок 3: ДНК сотрудника ВВ" : "Блок 3: ДНК лидера ВкусВилла"} />
          ) : (
            <section className="space-y-5">
              <BlockHeader num={3} title={role === "member" ? "Блок 3: ДНК сотрудника ВВ" : "Блок 3: ДНК лидера ВкусВилла"} done={progress.b3} />

              <div>
                <Tag color="purple">ДНК ВкусВилла</Tag>
                <div className="mt-3 space-y-3">
                  <div className="p-4 rounded-xl border bg-card space-y-2">
                    <div className="flex items-start gap-2">
                      <span className="text-xs font-semibold text-pink-600 mt-0.5">Клиентократия</span>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      Система, в которой ключевые решения принимаются исходя из интересов покупателя. Любой сотрудник — кассир, менеджер — может самостоятельно решить вопрос, если это соответствует ценностям ВкусВилла.
                    </p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-3">
                    <ValueCard number="1" title="Вкусные, натуральные и уникальные продукты" desc="Чистые составы, безопасность, качество. Минимизация риска важнее прибыли." />
                    <ValueCard number="2" title="Включённые отношения" desc="Видеть проблему и брать ответственность, даже если это «не твоя» зона." />
                    <ValueCard number="3" title="Забота о себе и о будущем" desc="Экология, здоровый образ жизни, осознанное потребление." />
                  </div>
                </div>
              </div>

              <div>
                <Tag color="purple">{role === "member" ? "Принципы сотрудника" : "Принципы лидера"}</Tag>
                <div className="mt-3 grid md:grid-cols-2 gap-3">
                  {LEADER_PRINCIPLES.map((p) => (
                    <PrincipleCard key={p.title} title={p.title} desc={p.desc} />
                  ))}
                </div>
              </div>

              {!progress.b3 && (
                quizActive.b3 ? (
                  <QuizBlock questions={BLOCK3_QUESTIONS} onComplete={() => completeBlock("b3")} />
                ) : (
                  <button
                    onClick={() => setQuizActive((q) => ({ ...q, b3: true }))}
                    className="w-full py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm"
                  >
                    Проверить себя — 3 вопроса →
                  </button>
                )
              )}
              {progress.b3 && !quizActive.b3 && (
                <button
                  onClick={() => setQuizActive((q) => ({ ...q, b3: true }))}
                  className="text-xs text-muted-foreground hover:text-primary underline"
                >
                  Пройти вопросы ещё раз
                </button>
              )}
              {progress.b3 && quizActive.b3 && (
                <QuizBlock questions={BLOCK3_QUESTIONS} onComplete={() => {}} />
              )}
            </section>
          )}
        </>
      )}

      {allDone && (
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/theory-complete"
            className="flex-1 py-3 rounded-xl bg-green-600 text-white text-sm font-semibold text-center hover:bg-green-700 transition-all"
          >
            Посмотреть итоги теории
          </Link>
          <Link
            href="/learn"
            className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold text-center hover:bg-primary/90 transition-all"
          >
            Перейти к практике →
          </Link>
        </div>
      )}
    </div>
  );
}

function Tag({ color, children }: { color: string; children: React.ReactNode }) {
  const colors: Record<string, string> = {
    purple: "bg-primary/10 text-primary",
    pink: "bg-pink-100 text-pink-700",
    green: "bg-green-100 text-green-700",
    orange: "bg-orange-100 text-orange-700",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-semibold ${colors[color] ?? colors.purple}`}>
      {children}
    </span>
  );
}

function ValueCard({ number, title, desc }: { number: string; title: string; desc: string }) {
  return (
    <div className="p-4 rounded-xl border bg-card space-y-2">
      <div className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
        {number}
      </div>
      <p className="text-sm font-semibold text-foreground leading-snug">{title}</p>
      <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}

function PrincipleCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="p-3 rounded-lg border bg-card">
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="text-xs text-muted-foreground mt-1">{desc}</p>
    </div>
  );
}

function FeedbackTypeCard({
  type, tag, tagColor, formula, principles, avoid,
}: {
  type: string; tag: string; tagColor: string;
  formula: string[]; principles: string[]; avoid: string[];
}) {
  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Tag color={tagColor}>{tag}</Tag>
        <h3 className="text-sm font-semibold text-foreground">{type}</h3>
      </div>
      <div>
        <p className="text-xs text-muted-foreground font-medium mb-1">Формула</p>
        <div className="flex flex-wrap gap-1.5">
          {formula.map((step, i) => (
            <span key={i} className="flex items-center gap-1">
              <span className="px-2 py-0.5 rounded bg-primary/10 text-primary text-xs font-medium">{step}</span>
              {i < formula.length - 1 && <span className="text-muted-foreground text-xs">→</span>}
            </span>
          ))}
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <div>
          <p className="text-xs text-muted-foreground font-medium mb-1">Делать</p>
          <ul className="space-y-0.5">
            {principles.map((p) => (
              <li key={p} className="text-xs text-foreground flex gap-1.5">
                <span className="text-green-500 shrink-0">+</span>{p}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs text-muted-foreground font-medium mb-1">Избегать</p>
          <ul className="space-y-0.5">
            {avoid.map((a) => (
              <li key={a} className="text-xs text-foreground flex gap-1.5">
                <span className="text-red-400 shrink-0">−</span>{a}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ModelCard({ name, letters, example }: { name: string; letters: { letter: string; meaning: string }[]; example: string }) {
  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      <div className="flex items-start gap-3 flex-wrap">
        <span className="text-lg font-bold text-primary shrink-0">{name}</span>
        <div className="flex gap-x-3 gap-y-1 flex-wrap">
          {letters.map((l, i) => (
            <span key={i} className="text-xs">
              <span className="font-bold text-foreground">{l.letter}</span>
              <span className="text-muted-foreground"> — {l.meaning}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="bg-accent/40 rounded-lg p-3 border border-accent">
        <p className="text-xs font-semibold text-primary mb-1.5">Пример</p>
        <p className="text-sm text-foreground italic leading-relaxed">{example}</p>
      </div>
    </div>
  );
}

const LEADER_PRINCIPLES = [
  { title: "Скромность", desc: "Концепция важнее эго. Решения принимаются не потому что «я так хочу», а потому что «так правильно для покупателя и команды»." },
  { title: "Уважение к человеку", desc: "Видеть в людях людей, а не их должность. Включённость начинается с этого." },
  { title: "Честность и открытость", desc: "«Ошибка — это подарок»: не замалчивать, а разбирать и улучшать системно." },
  { title: "Автономность", desc: "Доверять людям принимать решения через ценности. Каждый ориентируется на концепцию." },
  { title: "Мышление через клиента", desc: "В любом решении спрашивать: «А что здесь лучше для покупателя?»." },
  { title: "Культура съедает стратегию", desc: "Решающее значение имеет то, кто и как принимает решения каждый день." },
];

const FEEDBACK_TYPES = [
  {
    type: "Признание",
    tag: "Закрепление",
    tagColor: "green",
    formula: ["Ситуация", "Действие", "Влияние", "Усиление"],
    principles: ["Говорить про конкретное действие", "Показывать влияние", "Говорить вовремя", "Не смешивать с корректировкой"],
    avoid: ["«Ты молодец» без конкретики", "«Ну это твоя работа»", "Обесценивание усилий", "Похвала «для галочки»"],
  },
  {
    type: "Корректирующая ОС",
    tag: "Изменение поведения",
    tagColor: "orange",
    formula: ["Ситуация", "Поведение", "Влияние", "Ожидание"],
    principles: ["Фокус на поведении, а не личности", "Спокойно, через факт", "Фокус на улучшение", "Предложить альтернативу"],
    avoid: ["Обвинение и «всегда/никогда»", "Переход на личность", "Давление: «должен», «нельзя»", "Несколько проблем сразу"],
  },
  {
    type: "Поддерживающая ОС",
    tag: "Снятие напряжения",
    tagColor: "purple",
    formula: ["Факт/усилие", "Понимание", "Нормализация", "Следующий шаг"],
    principles: ["Сначала признать усилие или состояние", "Помочь увидеть следующий шаг", "Нормализовать без обесценивания", "Вернуть способность действовать"],
    avoid: ["«Ничего страшного» (обесценивание)", "«Надо собраться» (давление)", "Сразу советы без признания", "Игнорировать состояние"],
  },
];

const MODELS = [
  {
    name: "SBI",
    letters: [
      { letter: "S", meaning: "Situation — ситуация, когда это произошло" },
      { letter: "B", meaning: "Behaviour — поведение, что именно сделал" },
      { letter: "I", meaning: "Impact — влияние, что изменилось из-за этого" },
    ],
    example: "«На встрече с командой маркетинга сегодня ты несколько раз перебивал коллег и говорил «это вообще не так». После этого разговор стал напряжённым, и обсуждение остановилось.»",
  },
  {
    name: "BOFF",
    letters: [
      { letter: "B", meaning: "Behaviour — поведение" },
      { letter: "O", meaning: "Observation — что именно произошло" },
      { letter: "F", meaning: "Feeling — без обвинения, про ощущение" },
      { letter: "F", meaning: "Future — что дальше / результат" },
    ],
    example: "«В чате сегодня ты написал «с этим невозможно работать». Я почувствовал напряжение, и после этого несколько человек вообще перестали писать.»",
  },
  {
    name: "OMRA",
    letters: [
      { letter: "O", meaning: "Observation — наблюдение" },
      { letter: "M", meaning: "Meaning — смысл, как это воспринимается" },
      { letter: "R", meaning: "Reaction — реакция" },
      { letter: "A", meaning: "Alternative — как можно по-другому" },
    ],
    example: "«На встречах ты часто сразу говоришь, что идея не подходит. Это воспринимается как критика до обсуждения. Из-за этого люди начинают меньше предлагать идеи. Давай сначала обсуждать вариант, а потом уже говорить, что можно улучшить.»",
  },
  {
    name: "Coaching",
    letters: [
      { letter: "Q", meaning: "Question — задай вопрос, чтобы человек сам пришёл к ответу" },
    ],
    example: "«Как тебе кажется, всем комфортно успевать высказаться на встречах?» — человек сам приходит к осознанию, без давления.",
  },
];

const MISTAKES = [
  { title: "Обвинение", desc: "Фокус на личности, а не поведении: «ты безответственный», «ты непрофессионален»" },
  { title: "Обобщения", desc: "«Постоянно», «всегда», «никогда» — вызывает защитную реакцию, невозможно опровергнуть" },
  { title: "Давление", desc: "«Должен», «нельзя», «обязан» — не оставляет пространства для мышления и выбора" },
  { title: "Оценка вместо факта", desc: "«Это плохая работа» — нет конкретного поведения, непонятно что менять" },
  { title: "Несколько проблем сразу", desc: "Человек не понимает, что именно исправлять в первую очередь" },
  { title: "Без конкретики", desc: "«Нужно быть проактивнее», «работай лучше» — нет привязки к конкретной ситуации" },
  { title: "Сравнение с другими", desc: "Обесценивает, вызывает защиту: «посмотри, как Иван делает»" },
  { title: "Обесценивание усилий", desc: "«Ну это твоя работа», «это минимум» — убивает мотивацию" },
  { title: "Скрытая агрессия", desc: "«Интересный подход, конечно», «ожидаемо» — яд в мягкой упаковке" },
  { title: "Совет вместо ОС", desc: "Нет анализа поведения — сразу «как надо». Человек не понимает, зачем меняться" },
];

const TOV_DO = [
  "Живой, человечный язык — как говорят люди",
  "Люди и их интересы на первом месте",
  "Конкретика: конкретная ситуация, конкретное поведение",
  "Уважение без формализма",
  "Прямой разговор без давления",
  "Ориентир — быть полезным",
];

const TOV_DONT = [
  "Канцелярит и корпоративные штампы",
  "«Ты должен», «так нельзя», «это плохо»",
  "«Ты слабый», «это непрофессионально»",
  "Сравнения с другими сотрудниками",
  "Обобщения «всегда / никогда / постоянно»",
  "Оценки личности вместо поведения",
];
