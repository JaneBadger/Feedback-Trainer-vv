import { useState, useEffect, useRef } from "react";
import { Link } from "wouter";
import { useRole } from "@/contexts/role-context";

/* ─── Storage ─────────────────────────────────────────────── */

type StepId = "intro" | "types" | "models" | "mistakes" | "dna" | "comm" | "done";

interface SavedState {
  step: StepId;
  typesAnswers: (number | null)[];
  modelsAnswers: (number | null)[];
  mistakesAnswers: (number | null)[];
  dnaAnswers: (number | null)[];
  commAnswers: (number | null)[];
}

const STEPS: StepId[] = ["intro", "types", "models", "mistakes", "dna", "comm", "done"];

function nextStep(s: StepId): StepId {
  const idx = STEPS.indexOf(s);
  return STEPS[Math.min(idx + 1, STEPS.length - 1)];
}

function loadState(key: string): SavedState {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as SavedState;
      if (!parsed.commAnswers) parsed.commAnswers = [null, null, null];
      return parsed;
    }
  } catch {}
  return {
    step: "intro",
    typesAnswers: [null, null, null],
    modelsAnswers: [null, null, null, null],
    mistakesAnswers: [null, null, null],
    dnaAnswers: [null, null, null],
    commAnswers: [null, null, null],
  };
}

function persist(key: string, s: SavedState) {
  localStorage.setItem(key, JSON.stringify(s));
}

/* ─── Quiz data ───────────────────────────────────────────── */

interface QItem {
  content: React.ReactNode;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

/* BLOCK 1 — Типы ОС */
const TYPES_ITEMS: QItem[] = [
  {
    content: (
      <TypeCard
        tag="Закрепление"
        tagColor="green"
        title="Признание"
        desc="Закрепляет поведение, которое нужно повторять. Без признания люди не понимают, что именно было ценным."
        formula={["Ситуация", "Действие", "Влияние", "Усиление"]}
        dos={["Говорить про конкретное действие", "Показывать влияние", "Говорить вовремя", "Не смешивать с корректировкой"]}
        donts={["«Ты молодец» без конкретики", "«Ну это твоя работа»", "Обесценивание усилий", "Похвала «для галочки»"]}
      />
    ),
    question: "Какой вариант лучше всего соответствует признанию?",
    options: [
      "«Ты молодец, всё хорошо сделал»",
      "«Ты подготовил отчёт, благодаря этому встреча прошла быстрее и команда приняла решение»",
      "«Это твоя работа, ты просто сделал как надо»",
      "«В следующий раз сделай ещё лучше»",
    ],
    correct: 1,
    explanation: "В варианте Б есть конкретное действие и его влияние. Это помогает человеку понять, что именно было ценным. Во ВкусВилл важно усиливать поведение, а не просто хвалить. Признание закрепляет то, что нужно повторять.",
  },
  {
    content: (
      <TypeCard
        tag="Изменение поведения"
        tagColor="orange"
        title="Корректирующая ОС"
        desc="Помогает изменить конкретное поведение. Строится через факты, а не оценки личности."
        formula={["Ситуация", "Поведение", "Влияние", "Ожидание"]}
        dos={["Фокус на поведении, а не личности", "Спокойно, через факт", "Фокус на улучшение", "Предложить альтернативу"]}
        donts={["Обвинение и «всегда/никогда»", "Переход на личность", "Давление: «должен», «нельзя»", "Несколько проблем сразу"]}
      />
    ),
    question: "Какой вариант лучше всего соответствует корректирующей обратной связи?",
    options: [
      "«Ты постоянно всё делаешь неправильно»",
      "«Ты безответственный»",
      "«В этой задаче срок сдвинулся, из-за этого команда не успела завершить свою часть, важно заранее предупреждать о рисках»",
      "«Так больше нельзя делать»",
    ],
    correct: 2,
    explanation: "Есть ситуация, поведение, влияние и ожидание. Фокус на действии, а не на личности. Во ВкусВилл важно говорить спокойно и через факты. Такая формулировка помогает изменить поведение, а не вызвать защиту.",
  },
  {
    content: (
      <TypeCard
        tag="Снятие напряжения"
        tagColor="purple"
        title="Поддерживающая ОС"
        desc="Помогает человеку восстановиться и продолжить действовать. Не обесценивает и не давит."
        formula={["Факт/усилие", "Понимание", "Нормализация", "Следующий шаг"]}
        dos={["Сначала признать усилие или состояние", "Помочь увидеть следующий шаг", "Нормализовать без обесценивания", "Вернуть способность действовать"]}
        donts={["«Ничего страшного» (обесценивание)", "«Надо собраться» (давление)", "Сразу советы без признания", "Игнорировать состояние"]}
      />
    ),
    question: "Какой вариант соответствует поддерживающей обратной связи?",
    options: [
      "«Ничего страшного, забудь»",
      "«Надо собраться и сделать нормально»",
      "«Я вижу, что ситуация тебя выбила, это бывает, давай посмотрим, как можно исправить»",
      "«Ты сам виноват»",
    ],
    correct: 2,
    explanation: "Сначала признаётся состояние человека, затем предлагается движение дальше. Нет обесценивания и давления. Во ВкусВилл важно сохранять способность человека действовать. Поддержка — это не «успокоить», а помочь вернуться в рабочее состояние.",
  },
];

/* BLOCK 2 — Модели ОС */
const MODELS_ITEMS: QItem[] = [
  {
    content: (
      <ModelCard
        name="SBI"
        letters={[
          { letter: "S", meaning: "Situation — ситуация, когда это произошло" },
          { letter: "B", meaning: "Behaviour — поведение, что именно сделал" },
          { letter: "I", meaning: "Impact — влияние, что изменилось из-за этого" },
        ]}
      />
    ),
    question: "Какой вариант лучше всего соответствует модели SBI?",
    options: [
      "«Ты слишком резко общаешься, это плохо»",
      "«На встрече ты перебил коллегу, после этого обсуждение остановилось»",
      "«Нужно быть мягче в общении»",
      "«Ты всегда так делаешь»",
    ],
    correct: 1,
    explanation: "В варианте Б есть ситуация (встреча), поведение (перебил), влияние (обсуждение остановилось). Это делает ОС понятной и конкретной. Например: «На встрече с командой маркетинга ты несколько раз перебивал коллег — разговор стал напряжённым, обсуждение остановилось.» Во ВкусВилл важно говорить через наблюдаемые факты — это снижает защиту.",
  },
  {
    content: (
      <ModelCard
        name="BOFF"
        letters={[
          { letter: "B", meaning: "Behaviour — поведение" },
          { letter: "O", meaning: "Observation — что именно произошло" },
          { letter: "F", meaning: "Feeling — без обвинения, про ощущение" },
          { letter: "F", meaning: "Future — что дальше / результат" },
        ]}
      />
    ),
    question: "Какой вариант отражает модель BOFF?",
    options: [
      "«Ты неправильно написал сообщение»",
      "«В чате ты написал «это не работает», после этого стало напряжённо, важно обсуждать мягче»",
      "«Ты всегда пишешь резко»",
      "«Нужно уважать коллег»",
    ],
    correct: 1,
    explanation: "Вариант Б содержит поведение, наблюдение и чувство (напряжение), а также направление на будущее. Например: «В чате ты написал «с этим невозможно работать» — я почувствовал напряжение, после этого несколько человек перестали писать.» BOFF добавляет человеческое восприятие без обвинения.",
  },
  {
    content: (
      <ModelCard
        name="OMRA"
        letters={[
          { letter: "O", meaning: "Observation — наблюдение" },
          { letter: "M", meaning: "Meaning — смысл, как это воспринимается" },
          { letter: "R", meaning: "Reaction — реакция" },
          { letter: "A", meaning: "Alternative — как можно по-другому" },
        ]}
      />
    ),
    question: "Какой вариант соответствует модели OMRA?",
    options: [
      "«Ты неправ»",
      "«На встрече ты сразу сказал, что идея не подходит, это воспринимается как критика, люди перестают предлагать идеи, давай сначала обсуждать варианты»",
      "«Нужно быть позитивнее»",
      "«Так делать нельзя»",
    ],
    correct: 1,
    explanation: "Есть наблюдение → смысл → реакция → альтернатива. Например: «На встречах ты сразу говоришь, что идея не подходит (O) — это воспринимается как критика (M), люди перестают предлагать (R), давай сначала обсуждать вариант (A).» Человек понимает не только факт, но и то, как его поведение воспринимается.",
  },
  {
    content: (
      <ModelCard
        name="Coaching"
        letters={[
          { letter: "Q", meaning: "Question — задай вопрос, чтобы человек сам пришёл к ответу" },
        ]}
      />
    ),
    question: "Какой вариант соответствует коучинговой модели?",
    options: [
      "«Тебе нужно перестать перебивать»",
      "«Ты перебиваешь людей»",
      "«Как тебе кажется, всем комфортно, когда ты сразу комментируешь идеи?»",
      "«Это неправильно»",
    ],
    correct: 2,
    explanation: "Коучинговый подход строится через вопрос — человек сам приходит к выводу без давления. Например: «Как тебе кажется, всем комфортно успевать высказаться на встречах?» Во ВкусВилл это поддерживает автономность и ответственность: человек сам формирует вывод.",
  },
];

/* BLOCK 3 — Ошибки + ToV */
const MISTAKES_QUESTIONS: QItem[] = [
  {
    content: null,
    question: "Какая формулировка нарушает tone of voice ВкусВилл?",
    options: [
      "«На встрече ты перебил коллегу, после этого обсуждение остановилось»",
      "«Ты должен так больше не делать»",
      "«Когда это происходит, обсуждение становится сложнее»",
      "«Давай подумаем, как это улучшить»",
    ],
    correct: 1,
    explanation: "Слово «должен» создаёт давление. Во ВкусВилл важно сохранять уважение и пространство для мышления. ОС строится через влияние и диалог — давление снижает принятие и разрушает коммуникацию.",
  },
  {
    content: null,
    question: "Какая фраза является примером обобщения?",
    options: [
      "«Сегодня задача была сдана позже срока»",
      "«Ты всегда задерживаешь задачи»",
      "«В этой задаче срок сдвинулся»",
      "«Иногда бывают задержки»",
    ],
    correct: 1,
    explanation: "«Всегда» — обобщение, которое невозможно проверить. Оно вызывает защитную реакцию. Во ВкусВилл важно говорить через конкретные ситуации — это делает ОС точной и принимаемой.",
  },
  {
    content: null,
    question: "Что является примером скрытой агрессии?",
    options: [
      "«Давай обсудим, как улучшить результат»",
      "«Интересный подход, конечно»",
      "«В этой задаче есть моменты для улучшения»",
      "«Важно учесть комментарии»",
    ],
    correct: 1,
    explanation: "Фраза звучит нейтрально, но несёт негативный подтекст. Это создаёт напряжение и недоверие. Во ВкусВилл важна честность и открытость — лучше говорить прямо и уважительно.",
  },
];

/* BLOCK 4 — ДНК */
const DNA_QUESTIONS: QItem[] = [
  {
    content: null,
    question: "Что означает клиентократия?",
    options: [
      "Все решения принимает руководитель",
      "Решения принимаются по инструкции",
      "Решения принимаются в интересах клиента",
      "Решения принимаются большинством голосов",
    ],
    correct: 2,
    explanation: "Клиент — главный ориентир в принятии решений. Даже без согласования можно действовать, если это в его интересах. Во ВкусВилл это основа автономности — иерархия вторична по отношению к ценности для клиента.",
  },
  {
    content: null,
    question: "Что означает «скромность» в ДНК ВкусВилла?",
    options: [
      "Не высказывать мнение",
      "Соглашаться со всеми",
      "Ставить концепцию выше личного эго",
      "Избегать ответственности",
    ],
    correct: 2,
    explanation: "Решения принимаются не из позиции «я так хочу», а из позиции «что правильно для клиента и команды». Это снижает конфликты и усиливает результат. Во ВкусВилл важнее концепция, чем личные амбиции.",
  },
  {
    content: null,
    question: "Что означает принцип «ошибка — это подарок»?",
    options: [
      "Ошибки нужно игнорировать",
      "Ошибки — повод для наказания",
      "Ошибки — источник обучения",
      "Ошибки нужно скрывать",
    ],
    correct: 2,
    explanation: "Ошибка — это сигнал, где система требует улучшения. Её важно разбирать, а не скрывать. Во ВкусВилл это часть культуры честности. Так команда учится быстрее и становится сильнее.",
  },
];

/* ─── Main page ───────────────────────────────────────────── */

export default function TheoryPage() {
  const { role } = useRole();
  const storageKey = `vv_theory_v2_${role}`;
  const [saved, setSaved] = useState<SavedState>(() => loadState(storageKey));

  useEffect(() => {
    setSaved(loadState(storageKey));
  }, [storageKey]);

  const update = (patch: Partial<SavedState>) => {
    const next = { ...saved, ...patch };
    setSaved(next);
    persist(storageKey, next);
  };

  const advance = () => update({ step: nextStep(saved.step) });

  if (saved.step === "intro") {
    return <IntroScreen onStart={advance} />;
  }

  if (saved.step === "done") {
    return <DoneScreen storageKey={storageKey} />;
  }

  const STEP_LABELS: Partial<Record<StepId, string>> = {
    types:    "Типы ОС",
    models:   "Модели",
    mistakes: "Ошибки",
    dna:      "ДНК ВкусВилла",
    comm:     "Общение",
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-10">
      <div>
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-3">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13 8H3M7 12L3 8L7 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          На главную
        </Link>
        <h1 className="text-2xl font-bold text-foreground mb-1">Теория и принципы</h1>
        <div className="flex gap-3 mt-4">
          {(["types", "models", "mistakes", "dna", "comm"] as StepId[]).map((s) => {
            const idx = STEPS.indexOf(s);
            const cur = STEPS.indexOf(saved.step);
            const done = cur > idx;
            const active = cur === idx;
            return (
              <div key={s} className="flex-1 flex flex-col items-center gap-1.5">
                <div className={`w-full h-1.5 rounded-full transition-all ${
                  done ? "bg-primary" : active ? "bg-primary/50" : "bg-muted"
                }`} />
                <span className={`text-[10px] leading-tight text-center transition-colors ${
                  done ? "text-primary/70" : active ? "text-primary font-medium" : "text-muted-foreground/50"
                }`}>
                  {STEP_LABELS[s]}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {saved.step === "types" && (
        <StackBlock
          blockTitle="Типы обратной связи"
          items={TYPES_ITEMS}
          answers={saved.typesAnswers}
          onAnswer={(i, sel) => {
            const a = [...saved.typesAnswers];
            a[i] = sel;
            update({ typesAnswers: a });
          }}
          onNext={advance}
          intro={
            <div className="space-y-2 p-4 rounded-xl bg-muted/50 border border-border text-sm text-muted-foreground leading-relaxed">
              <p><strong className="text-foreground">Типы обратной связи</strong> — это разные способы, с помощью которых мы влияем на поведение, усиливаем сильные стороны и помогаем корректировать действия в работе.</p>
              <p>Во ВкусВилл обратная связь — это не оценка человека, а инструмент управления взаимодействием и качеством работы. Поэтому важно понимать, какой именно тип ОС сейчас нужен, чтобы не перепутать поддержку, признание и корректировку.</p>
            </div>
          }
        />
      )}

      {saved.step === "models" && (
        <StackBlock
          blockTitle="Модели обратной связи"
          items={MODELS_ITEMS}
          answers={saved.modelsAnswers}
          onAnswer={(i, sel) => {
            const a = [...saved.modelsAnswers];
            a[i] = sel;
            update({ modelsAnswers: a });
          }}
          onNext={advance}
          intro={
            <div className="space-y-3 p-4 rounded-xl bg-muted/50 border border-border text-sm text-muted-foreground leading-relaxed">
              <p><strong className="text-foreground">Модели обратной связи</strong> — это структурированные способы формулирования ОС, которые помогают говорить с человеком ясно, спокойно и по делу — без перехода на личность, давления или размытых оценок.</p>
              <p>Если тип ОС отвечает на вопрос «зачем я сейчас это говорю?», то модель отвечает на вопрос «как именно я это формулирую?».</p>
              <p>Во ВкусВилл модели используются как «каркас речи»: они помогают не терять суть, держать уважительный тон и делать обратную связь понятной и применимой в работе.</p>
              <div className="pt-2 border-t border-border/60">
                <p className="text-xs font-semibold text-foreground uppercase tracking-wide mb-2">🧩 Зачем нужны модели</p>
                <ul className="space-y-1">
                  {[
                    "Структурировать мысль и не уходить в эмоции",
                    "Говорить конкретно, а не общими словами",
                    "Снижать напряжение в диалоге",
                    "Помогать человеку быстрее понять, что именно от него ожидается",
                  ].map((item) => (
                    <li key={item} className="flex gap-2 items-start">
                      <span className="text-primary shrink-0 mt-0.5">·</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          }
        />
      )}

      {saved.step === "mistakes" && (
        <MistakesBlock
          answers={saved.mistakesAnswers}
          onAnswer={(i, sel) => {
            const a = [...saved.mistakesAnswers];
            a[i] = sel;
            update({ mistakesAnswers: a });
          }}
          onNext={advance}
        />
      )}

      {saved.step === "dna" && (
        <DnaBlock
          role={role}
          answers={saved.dnaAnswers}
          onAnswer={(i, sel) => {
            const a = [...saved.dnaAnswers];
            a[i] = sel;
            update({ dnaAnswers: a });
          }}
          onNext={advance}
        />
      )}

      {saved.step === "comm" && (
        <CommBlock
          answers={saved.commAnswers}
          onAnswer={(i, sel) => {
            const a = [...saved.commAnswers];
            a[i] = sel;
            update({ commAnswers: a });
          }}
          onNext={advance}
        />
      )}
    </div>
  );
}

/* ─── StackBlock — for Types and Models ──────────────────── */

function StackBlock({
  blockTitle,
  items,
  answers,
  onAnswer,
  onNext,
  intro,
}: {
  blockTitle: string;
  items: QItem[];
  answers: (number | null)[];
  onAnswer: (idx: number, selected: number) => void;
  onNext: () => void;
  intro?: React.ReactNode;
}) {
  const answeredCount = answers.filter((a) => a !== null).length;
  const [quizOpen, setQuizOpen] = useState(() => answeredCount > 0);
  const [confirmed, setConfirmed] = useState(() => answeredCount);
  const visibleCount = Math.min(confirmed + 1, items.length);
  const quizRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (quizOpen && confirmed === 0) {
      quizRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [quizOpen]);

  useEffect(() => {
    if (confirmed > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [confirmed]);

  return (
    <section className="space-y-8">
      <BlockHeader title={blockTitle} />

      {intro}

      <div className="space-y-6">
        {items.map((item, i) => item.content && <div key={i}>{item.content}</div>)}
      </div>

      {!quizOpen ? (
        <button
          onClick={() => setQuizOpen(true)}
          className="w-full py-3 rounded-xl border-2 border-primary/30 text-primary font-semibold hover:bg-primary/5 transition-all"
        >
          Проверить себя →
        </button>
      ) : (
        <div ref={quizRef} className="border-t pt-6 space-y-6">
          <p className="text-sm font-semibold text-foreground">Проверь себя</p>
          {items.slice(0, visibleCount).map((item, i) => (
            <div key={i} ref={i === visibleCount - 1 ? bottomRef : undefined}>
              <QuizCard
                question={item.question}
                options={item.options}
                correct={item.correct}
                explanation={item.explanation}
                selected={answers[i]}
                onSelect={(sel) => onAnswer(i, sel)}
                questionNum={i + 1}
                total={items.length}
                onNext={i < items.length - 1
                  ? () => setConfirmed((prev) => prev + 1)
                  : onNext}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ─── MistakesBlock ─────────────────────────────────────── */

function MistakesBlock({
  answers,
  onAnswer,
  onNext,
}: {
  answers: (number | null)[];
  onAnswer: (idx: number, selected: number) => void;
  onNext: () => void;
}) {
  const answeredCount = answers.filter((a) => a !== null).length;
  const [quizOpen, setQuizOpen] = useState(() => answeredCount > 0);
  const [confirmed, setConfirmed] = useState(() => answeredCount);
  const visibleCount = Math.min(confirmed + 1, MISTAKES_QUESTIONS.length);
  const quizRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (quizOpen && confirmed === 0) {
      quizRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [quizOpen]);

  useEffect(() => {
    if (confirmed > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [confirmed]);

  return (
    <section className="space-y-6">
      <BlockHeader title="Типичные ошибки и Tone of Voice" />

      <div className="space-y-4">
        <p className="text-xs font-semibold text-pink-600 uppercase tracking-wide">10 типичных ошибок</p>
        <div className="grid md:grid-cols-2 gap-3">
          {MISTAKES_LIST.map((m, i) => (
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

      <div className="space-y-3">
        <p className="text-xs font-semibold text-green-600 uppercase tracking-wide">Tone of Voice ВкусВилла</p>
        <div className="grid md:grid-cols-2 gap-4 p-4 bg-card border rounded-xl">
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

      {!quizOpen ? (
        <button
          onClick={() => setQuizOpen(true)}
          className="w-full py-3 rounded-xl border-2 border-primary/30 text-primary font-semibold hover:bg-primary/5 transition-all"
        >
          Проверить себя →
        </button>
      ) : (
        <div ref={quizRef} className="border-t pt-6 space-y-6">
          <p className="text-sm font-semibold text-foreground">Проверь себя</p>
          {MISTAKES_QUESTIONS.slice(0, visibleCount).map((q, i) => (
            <div key={i} ref={i === visibleCount - 1 ? bottomRef : undefined}>
              <QuizCard
                question={q.question}
                options={q.options}
                correct={q.correct}
                explanation={q.explanation}
                selected={answers[i]}
                onSelect={(sel) => onAnswer(i, sel)}
                questionNum={i + 1}
                total={MISTAKES_QUESTIONS.length}
                onNext={i < MISTAKES_QUESTIONS.length - 1
                  ? () => setConfirmed((prev) => prev + 1)
                  : onNext}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ─── DnaBlock ────────────────────────────────────────────── */

function DnaBlock({
  role,
  answers,
  onAnswer,
  onNext,
}: {
  role: string;
  answers: (number | null)[];
  onAnswer: (idx: number, selected: number) => void;
  onNext: () => void;
}) {
  const answeredCount = answers.filter((a) => a !== null).length;
  const [quizOpen, setQuizOpen] = useState(() => answeredCount > 0);
  const [confirmed, setConfirmed] = useState(() => answeredCount);
  const visibleCount = Math.min(confirmed + 1, DNA_QUESTIONS.length);
  const quizRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (quizOpen && confirmed === 0) {
      quizRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [quizOpen]);

  useEffect(() => {
    if (confirmed > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [confirmed]);

  return (
    <section className="space-y-6">
      <BlockHeader title={role === "member" ? "ДНК сотрудника ВкусВилла" : "ДНК лидера ВкусВилла"} />

      <div className="space-y-4">
        <div className="p-4 rounded-xl border bg-card space-y-3">
          <p className="text-xs font-semibold text-pink-600 uppercase tracking-wide">Клиентократия</p>
          <p className="text-sm text-muted-foreground">
            Система, в которой ключевые решения принимаются исходя из интересов покупателя. Любой сотрудник может самостоятельно решить вопрос, если это соответствует ценностям ВкусВилла.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          {[
            { n: "1", t: "Натуральные продукты", d: "Чистые составы, безопасность, качество. Минимизация риска важнее прибыли." },
            { n: "2", t: "Включённые отношения", d: "Видеть проблему и брать ответственность, даже если это «не твоя» зона." },
            { n: "3", t: "Забота о будущем", d: "Экология, здоровый образ жизни, осознанное потребление." },
          ].map((v) => (
            <div key={v.n} className="p-3 rounded-xl border bg-card space-y-1.5">
              <div className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">{v.n}</div>
              <p className="text-sm font-semibold text-foreground">{v.t}</p>
              <p className="text-xs text-muted-foreground">{v.d}</p>
            </div>
          ))}
        </div>
        <div className="grid md:grid-cols-2 gap-3">
          {LEADER_PRINCIPLES.map((p) => (
            <div key={p.title} className="p-3 rounded-lg border bg-card">
              <p className="text-sm font-medium text-foreground">{p.title}</p>
              <p className="text-xs text-muted-foreground mt-1">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {!quizOpen ? (
        <button
          onClick={() => setQuizOpen(true)}
          className="w-full py-3 rounded-xl border-2 border-primary/30 text-primary font-semibold hover:bg-primary/5 transition-all"
        >
          Проверить себя →
        </button>
      ) : (
        <div ref={quizRef} className="border-t pt-6 space-y-6">
          <p className="text-sm font-semibold text-foreground">Проверь себя</p>
          {DNA_QUESTIONS.slice(0, visibleCount).map((q, i) => (
            <div key={i} ref={i === visibleCount - 1 ? bottomRef : undefined}>
              <QuizCard
                question={q.question}
                options={q.options}
                correct={q.correct}
                explanation={q.explanation}
                selected={answers[i]}
                onSelect={(sel) => onAnswer(i, sel)}
                questionNum={i + 1}
                total={DNA_QUESTIONS.length}
                onNext={i < DNA_QUESTIONS.length - 1
                  ? () => setConfirmed((prev) => prev + 1)
                  : onNext}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ─── CommBlock — Общаемся по-вкусвилловски ───────────────── */

interface SimpleQItem {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

const COMM_QUESTIONS: SimpleQItem[] = [
  {
    question: "Какой вариант лучше всего отражает принцип дружелюбного общения во ВкусВилл?",
    options: [
      "Пишите только по делу, без лишних разговоров",
      "Я выше по должности, поэтому сначала согласуй со мной",
      "Можно обратиться к любому коллеге напрямую, общаемся на равных и уважительно",
      "Общение должно быть строго формальным",
    ],
    correct: 2,
    explanation: "Во ВкусВилл важна горизонтальная коммуникация — без барьеров и формальной дистанции. Дружелюбие — это уважение и доступность. Любой сотрудник может обратиться напрямую, независимо от роли.",
  },
  {
    question: "Как правильно давать обратную связь коллеге?",
    options: [
      "Ты сделал плохо, нужно исправить",
      "Ты постоянно так делаешь",
      "В этой задаче не были учтены комментарии, из-за этого пришлось переделывать, давай обсудим, как это учесть дальше",
      "Ну это было не очень",
    ],
    correct: 2,
    explanation: "Фокус на действиях, а не на личности. Есть конкретика и влияние, а не оценка. Во ВкусВилл важно давать обратную связь спокойно и аргументированно — чтобы улучшать результат, а не разрушать отношения.",
  },
  {
    question: "Какой вариант соответствует принципу «полезной коммуникации»?",
    options: [
      "Добавлять в чат всех подряд «на всякий случай»",
      "Использовать CapsLock, чтобы быстрее заметили",
      "Чётко формулировать вопрос и писать по делу тем, кого это касается",
      "Отправлять голосовые сообщения без предупреждения",
    ],
    correct: 2,
    explanation: "Полезная коммуникация — это экономия времени и ясность. Важно писать конкретно и привлекать только тех, кто вовлечён в задачу. Во ВкусВилл ценится уважение к времени коллег.",
  },
];

function CommBlock({
  answers,
  onAnswer,
  onNext,
}: {
  answers: (number | null)[];
  onAnswer: (idx: number, selected: number) => void;
  onNext: () => void;
}) {
  const answeredCount = answers.filter((a) => a !== null).length;
  const [quizOpen, setQuizOpen] = useState(() => answeredCount > 0);
  const [confirmed, setConfirmed] = useState(() => answeredCount);
  const visibleCount = Math.min(confirmed + 1, COMM_QUESTIONS.length);
  const quizRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (quizOpen && confirmed === 0) {
      quizRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [quizOpen]);

  useEffect(() => {
    if (confirmed > 0) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [confirmed]);

  return (
    <section className="space-y-6">
      <BlockHeader title="Общаемся по-вкусвилловски" />

      <div className="p-4 rounded-xl border bg-amber-50 border-amber-200 space-y-2">
        <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Памятка</p>
        <p className="text-sm text-amber-900 leading-relaxed">
          Бережное отношение в реальном и цифровом пространстве создаёт плодотворную среду, раскрывает потенциал и лучшие стороны в каждом.
        </p>
      </div>

      <div className="space-y-3">
        {[
          {
            tag: "Дружелюбно",
            color: "bg-green-50 border-green-200",
            tagColor: "text-green-700",
            items: [
              "Общаемся на «ты», легко, приветливо и на равных",
              "К любому коллеге можно обратиться с вопросом напрямую, независимо от должностей",
              "Не оскорбляем и не повышаем голос на коллег, клиентов, партнёров",
              "Принимаем и делимся обратной связью — аргументированно, спокойно, комфортно",
              "Подмечаем то, что нравится в работе коллег, а не только ошибки",
            ],
          },
          {
            tag: "Честно",
            color: "bg-blue-50 border-blue-200",
            tagColor: "text-blue-700",
            items: [
              "Не распространяем неподтверждённую или конфиденциальную информацию",
              "Говорим открыто, если ошиблись, не умалчиваем это",
            ],
          },
          {
            tag: "Полезно",
            color: "bg-purple-50 border-purple-200",
            tagColor: "text-purple-700",
            items: [
              "Направляем обратную связь на действия коллеги, а не на личность",
              "Чётко и логично доносим мысль, расставляем акценты",
              "Добавляем в обсуждение только тех, кого непосредственно касается тема",
              "Отвечаем коллегам в течение суток в рабочие дни",
              "Не используем аудиосообщения без согласия собеседника",
            ],
          },
        ].map((section) => (
          <div key={section.tag} className={`p-4 rounded-xl border ${section.color} space-y-2`}>
            <p className={`text-xs font-bold uppercase tracking-wide ${section.tagColor}`}>{section.tag}</p>
            <ul className="space-y-1.5">
              {section.items.map((item) => (
                <li key={item} className="flex gap-2 text-sm text-foreground">
                  <span className={`mt-1 shrink-0 ${section.tagColor}`}>·</span>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {!quizOpen ? (
        <button
          onClick={() => setQuizOpen(true)}
          className="w-full py-3 rounded-xl border-2 border-primary/30 text-primary font-semibold hover:bg-primary/5 transition-all"
        >
          Проверить себя →
        </button>
      ) : (
        <div ref={quizRef} className="border-t pt-6 space-y-6">
          <p className="text-sm font-semibold text-foreground">Проверь себя</p>
          {COMM_QUESTIONS.slice(0, visibleCount).map((q, i) => (
            <div key={i} ref={i === visibleCount - 1 ? bottomRef : undefined}>
              <QuizCard
                question={q.question}
                options={q.options}
                correct={q.correct}
                explanation={q.explanation}
                selected={answers[i]}
                onSelect={(sel) => onAnswer(i, sel)}
                questionNum={i + 1}
                total={COMM_QUESTIONS.length}
                onNext={i < COMM_QUESTIONS.length - 1
                  ? () => setConfirmed((prev) => prev + 1)
                  : onNext}
              />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

/* ─── Intro screen ────────────────────────────────────────── */

function IntroScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-8">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13 8H3M7 12L3 8L7 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        На главную
      </Link>

      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-foreground">Теория и принципы</h1>
        <p className="text-muted-foreground text-sm">5 блоков · 15 вопросов для самопроверки</p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
        <div className="text-2xl">👋</div>
        <h2 className="text-xl font-bold text-foreground">Добро пожаловать</h2>

        <div className="space-y-3 text-sm text-muted-foreground leading-relaxed">
          <p>
            В этом блоке собраны ключевые элементы, которые лежат в основе обратной связи во ВкусВилл: типы обратной связи, модели формулировок и принципы ДНК компании.
          </p>
          <p>
            Здесь нет «теории ради теории» — это рабочие инструменты, которые используются в реальных ситуациях: в переписке, на встречах и в ежедневных коммуникациях.
          </p>
          <p>
            Перед тем как перейти к кейсам, внимательно ознакомься с материалами и проверь себя: насколько тебе понятны логика, структура и различия между подходами.
          </p>
          <p>
            После этого можно переходить к практическим заданиям и разбирать реальные ситуации.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-xs text-muted-foreground text-center font-medium uppercase tracking-wide">Что изучим</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { num: "1", title: "Типы обратной связи", desc: "Признание, корректировка, поддержка" },
            { num: "2", title: "Модели ОС", desc: "SBI, BOFF, OMRA, коучинговые вопросы" },
            { num: "3", title: "Типичные ошибки", desc: "Что разрушает обратную связь" },
            { num: "4", title: "ДНК ВкусВилла", desc: "Ценности и принципы компании" },
            { num: "5", title: "Как мы общаемся", desc: "Памятка по коммуникации" },
          ].map((item) => (
            <div key={item.num} className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-border/50">
              <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">{item.num}</span>
              <div>
                <p className="text-sm font-semibold text-foreground">{item.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <button
        onClick={onStart}
        className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all text-sm"
      >
        Начать изучение →
      </button>
    </div>
  );
}

/* ─── Done screen ─────────────────────────────────────────── */

function DoneScreen({ storageKey }: { storageKey: string }) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
      <div className="text-6xl">🎓</div>
      <h1 className="text-2xl font-bold text-foreground">Теория пройдена!</h1>
      <p className="text-muted-foreground">Все блоки завершены. Переходи к обучению на кейсах или посмотри итоги с ответами.</p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link
          href="/theory-complete"
          className="px-6 py-3 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-all"
        >
          Итоги теории с ответами
        </Link>
        <Link
          href="/learn"
          className="px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all"
        >
          К микрообучению на кейсах →
        </Link>
      </div>
      <button
        onClick={() => {
          localStorage.removeItem(storageKey);
          window.location.reload();
        }}
        className="text-xs text-muted-foreground hover:text-foreground underline"
      >
        Пройти заново
      </button>
    </div>
  );
}

/* ─── QuizCard ────────────────────────────────────────────── */

function QuizCard({
  question,
  options,
  correct,
  explanation,
  selected,
  onSelect,
  questionNum,
  total,
  onNext,
}: {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  selected: number | null;
  onSelect: (idx: number) => void;
  questionNum: number;
  total: number;
  onNext?: () => void;
}) {
  const answered = selected !== null;
  const isCorrect = selected === correct;

  return (
    <div className="rounded-2xl border-2 border-primary/20 bg-primary/5 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0">?</span>
        <span className="text-xs font-semibold text-primary uppercase tracking-wide">
          Вопрос {questionNum} из {total}
        </span>
      </div>

      <p className="text-sm font-semibold text-foreground">{question}</p>

      <div className="space-y-2">
        {options.map((opt, i) => {
          let cls = "w-full text-left text-sm px-4 py-3 rounded-xl border transition-all ";
          if (!answered) {
            cls += "border-border bg-card hover:border-primary/40 hover:bg-primary/5 cursor-pointer";
          } else if (i === correct) {
            cls += "border-green-400 bg-green-50 text-green-800 font-medium";
          } else if (i === selected) {
            cls += "border-red-300 bg-red-50 text-red-700";
          } else {
            cls += "border-border bg-card text-muted-foreground opacity-50";
          }
          return (
            <button key={i} className={cls} onClick={() => !answered && onSelect(i)} disabled={answered}>
              <span className="font-bold mr-2 text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
              {opt}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="space-y-4 animate-in fade-in-0 slide-in-from-bottom-3 duration-300">
          <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${isCorrect ? "bg-green-50 border-green-300" : "bg-red-50 border-red-200"}`}>
            <span className={`text-2xl font-bold leading-none ${isCorrect ? "text-green-500" : "text-red-400"}`}>
              {isCorrect ? "✓" : "✗"}
            </span>
            <span className={`font-semibold text-sm ${isCorrect ? "text-green-700" : "text-red-600"}`}>
              {isCorrect ? "Правильно!" : "Неправильно"}
            </span>
          </div>

          <div className="p-4 bg-white rounded-xl border border-primary/20 space-y-1">
            <p className="text-xs font-semibold text-primary uppercase tracking-wide">Объяснение</p>
            <p className="text-sm text-foreground leading-relaxed">{explanation}</p>
          </div>

          {onNext && (
            <button
              onClick={onNext}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all"
            >
              Дальше →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/* ─── Sub-components ──────────────────────────────────────── */

function BlockHeader({ title }: { title: string }) {
  return (
    <div className="text-center space-y-1 pb-2">
      <h2 className="text-2xl font-bold text-foreground">{title}</h2>
      <div className="w-12 h-0.5 bg-primary/40 mx-auto rounded-full" />
    </div>
  );
}

function TypeCard({
  tag, tagColor, title, desc, formula, dos, donts,
}: {
  tag: string; tagColor: string; title: string; desc: string;
  formula: string[]; dos: string[]; donts: string[];
}) {
  const tagColors: Record<string, string> = {
    green: "bg-green-100 text-green-700",
    orange: "bg-orange-100 text-orange-700",
    purple: "bg-primary/10 text-primary",
  };
  return (
    <div className="rounded-2xl border bg-card p-5 space-y-4">
      <div className="flex items-center gap-2">
        <span className={`px-2 py-0.5 rounded-md text-xs font-semibold ${tagColors[tagColor]}`}>{tag}</span>
        <h3 className="text-base font-bold text-foreground">{title}</h3>
      </div>
      <p className="text-sm text-muted-foreground">{desc}</p>
      <div>
        <p className="text-xs text-muted-foreground font-medium mb-2">Формула</p>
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
          <p className="text-xs font-medium text-muted-foreground mb-1">Делать</p>
          <ul className="space-y-0.5">
            {dos.map((d) => (
              <li key={d} className="text-xs text-foreground flex gap-1.5"><span className="text-green-500 shrink-0">+</span>{d}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs font-medium text-muted-foreground mb-1">Избегать</p>
          <ul className="space-y-0.5">
            {donts.map((d) => (
              <li key={d} className="text-xs text-foreground flex gap-1.5"><span className="text-red-400 shrink-0">−</span>{d}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function ModelCard({
  name, letters,
}: {
  name: string;
  letters: { letter: string; meaning: string }[];
}) {
  return (
    <div className="rounded-2xl border bg-card p-5 space-y-4">
      <div className="text-center">
        <span className="text-5xl font-black text-primary tracking-widest">{name}</span>
      </div>
      <div className="space-y-2">
        {letters.map((l, i) => (
          <div key={i} className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-lg bg-primary/10 text-primary text-base font-black flex items-center justify-center shrink-0">{l.letter}</span>
            <p className="text-sm text-foreground leading-snug pt-1.5">{l.meaning}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Static data ──────────────────────────────────────────── */

const LEADER_PRINCIPLES = [
  { title: "Скромность", desc: "Концепция важнее эго. Решения принимаются не потому что «я так хочу», а потому что «так правильно для покупателя и команды»." },
  { title: "Уважение к человеку", desc: "Видеть в людях людей, а не их должность." },
  { title: "Честность и открытость", desc: "«Ошибка — это подарок»: не замалчивать, а разбирать и улучшать системно." },
  { title: "Автономность", desc: "Доверять людям принимать решения через ценности." },
  { title: "Мышление через клиента", desc: "В любом решении спрашивать: «А что здесь лучше для покупателя?»." },
  { title: "Культура съедает стратегию", desc: "Решающее значение имеет то, кто и как принимает решения каждый день." },
];

const MISTAKES_LIST = [
  { title: "Обвинение", desc: "Фокус на личности, а не поведении: «ты безответственный»" },
  { title: "Обобщения", desc: "«Постоянно», «всегда», «никогда» — невозможно опровергнуть" },
  { title: "Давление", desc: "«Должен», «нельзя», «обязан» — нет пространства для выбора" },
  { title: "Оценка вместо факта", desc: "«Это плохая работа» — непонятно что менять" },
  { title: "Несколько проблем сразу", desc: "Человек не понимает, что исправлять в первую очередь" },
  { title: "Без конкретики", desc: "«Работай лучше» — нет привязки к конкретной ситуации" },
  { title: "Сравнение с другими", desc: "Обесценивает, вызывает защиту" },
  { title: "Обесценивание усилий", desc: "«Ну это твоя работа», «это минимум»" },
  { title: "Скрытая агрессия", desc: "«Интересный подход, конечно», «ожидаемо»" },
  { title: "Совет вместо ОС", desc: "Сразу «как надо» без анализа поведения" },
];

const TOV_DO = [
  "Живой, человечный язык",
  "Люди и их интересы на первом месте",
  "Конкретная ситуация, конкретное поведение",
  "Уважение без формализма",
  "Прямой разговор без давления",
];

const TOV_DONT = [
  "Канцелярит и штампы",
  "«Ты должен», «так нельзя»",
  "«Ты слабый», «это непрофессионально»",
  "Сравнения с другими",
  "Обобщения «всегда / никогда»",
];
