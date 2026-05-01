import { useState, useEffect } from "react";
import { Link } from "wouter";
import { learnKey } from "@/lib/progress";
import { syncProgress } from "@/lib/api-sync";

const MODEL_HINTS: Record<string, { letters: { letter: string; meaning: string }[]; example: string }> = {
  SBI: {
    letters: [
      { letter: "S", meaning: "Situation — ситуация, когда это произошло" },
      { letter: "B", meaning: "Behaviour — поведение, что именно сделал" },
      { letter: "I", meaning: "Impact — влияние, что изменилось из-за этого" },
    ],
    example: "«На встрече ты перебил коллегу — обсуждение остановилось, команда не успела высказаться.»",
  },
  BOFF: {
    letters: [
      { letter: "B", meaning: "Behaviour — поведение" },
      { letter: "O", meaning: "Observation — что именно произошло" },
      { letter: "F", meaning: "Feeling — ощущение, без обвинения" },
      { letter: "F", meaning: "Future — что дальше / как изменить" },
    ],
    example: "«В чате ты написал «с этим невозможно работать» — я почувствовал напряжение, после этого люди перестали писать.»",
  },
  OMRA: {
    letters: [
      { letter: "O", meaning: "Observation — наблюдение" },
      { letter: "M", meaning: "Meaning — смысл, как это воспринимается" },
      { letter: "R", meaning: "Reaction — реакция" },
      { letter: "A", meaning: "Alternative — как можно по-другому" },
    ],
    example: "«Ты сразу говоришь, что идея не подходит — это воспринимается как критика, люди перестают предлагать. Давай сначала обсуждать.»",
  },
  Coaching: {
    letters: [
      { letter: "Q", meaning: "Question — задай вопрос, чтобы человек сам пришёл к ответу" },
    ],
    example: "«Как тебе кажется, всем комфортно успевать высказаться на встречах?»",
  },
};

function ModelHintButton({ name, openModel, setOpenModel }: { name: string; openModel: string | null; setOpenModel: (m: string | null) => void }) {
  const isOpen = openModel === name;
  const hint = MODEL_HINTS[name];
  return (
    <span className="inline-flex flex-col">
      <button
        type="button"
        onClick={() => setOpenModel(isOpen ? null : name)}
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-semibold border transition-all ${isOpen ? "bg-primary text-primary-foreground border-primary" : "bg-primary/10 text-primary border-primary/20 hover:bg-primary/20"}`}
      >
        {name}
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className={`transition-transform ${isOpen ? "rotate-180" : ""}`}>
          <path d="M2 3.5L5 6.5L8 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>
      {isOpen && (
        <span className="block mt-1.5 p-3 rounded-xl border border-primary/20 bg-white shadow-md space-y-2 text-left min-w-[240px] z-10 animate-in fade-in-0 slide-in-from-top-2 duration-200">
          <span className="block space-y-1.5">
            {hint.letters.map((l, i) => (
              <span key={i} className="flex items-start gap-2">
                <span className="w-6 h-6 rounded-md bg-primary/10 text-primary text-xs font-black flex items-center justify-center shrink-0">{l.letter}</span>
                <span className="text-xs text-foreground leading-snug pt-0.5">{l.meaning}</span>
              </span>
            ))}
          </span>
          <span className="block pt-1 border-t border-primary/10">
            <span className="block text-xs font-semibold text-primary mb-1">Пример</span>
            <span className="block text-xs text-muted-foreground italic leading-relaxed">{hint.example}</span>
          </span>
        </span>
      )}
    </span>
  );
}
import {
  useGetQuizCases,
  useAnalyzeQuizAnswer,
  useAnalyzeQuizWritten,
} from "@workspace/api-client-react";
import { useRole } from "@/contexts/role-context";

type Phase = "choice" | "why" | "ai-feedback" | "write-own" | "written-result";

interface QuizState {
  phase: Phase;
  selectedOptionId: number | null;
  attempt: number;
  whyText: string;
  ownText: string;
  aiReaction: string;
  aiHint: string;
  showCorrectAnswer: boolean;
  writtenResult: {
    hasFact: boolean;
    hasAccusation: boolean;
    hasSpecificity: boolean;
    hasConstructive: boolean;
    toneOk: boolean;
    comment: string;
    improvedVersion: string;
    whatToFix: string;
  } | null;
}

const INITIAL_STATE: QuizState = {
  phase: "choice",
  selectedOptionId: null,
  attempt: 0,
  whyText: "",
  ownText: "",
  aiReaction: "",
  aiHint: "",
  showCorrectAnswer: false,
  writtenResult: null,
};

const TOPIC_LABELS: Record<string, string> = {
  "ошибки-в-работе": "Ошибка в работе",
  "нарушение-сроков": "Нарушение сроков",
  "пассивность": "Пассивность",
  "коммуникация": "Коммуникация",
  "защита": "Реакция на ОС",
  "признание": "Признание",
  "поддержка": "Поддержка",
  "сложный-разговор": "Сложный разговор",
};

function CheckIcon({ ok }: { ok: boolean }) {
  return ok ? (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-emerald-500 shrink-0">
      <circle cx="8" cy="8" r="7" fill="#10b981" fillOpacity="0.15"/>
      <path d="M5 8L7 10L11 6" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="text-red-400 shrink-0">
      <circle cx="8" cy="8" r="7" fill="#f87171" fillOpacity="0.15"/>
      <path d="M5.5 5.5L10.5 10.5M10.5 5.5L5.5 10.5" stroke="#f87171" strokeWidth="1.5" strokeLinecap="round"/>
    </svg>
  );
}

export default function LearnPage() {
  const { role } = useRole();
  const { data: quizCases, isLoading } = useGetQuizCases({ role });
  const [started, setStarted] = useState(false);
  const [currentCaseIndex, setCurrentCaseIndex] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [state, setState] = useState<QuizState>(INITIAL_STATE);
  const [openModel, setOpenModel] = useState<string | null>(null);

  const analyzeAnswerMutation = useAnalyzeQuizAnswer();
  const analyzeWrittenMutation = useAnalyzeQuizWritten();

  const currentCase = quizCases?.[currentCaseIndex];
  const totalCases = quizCases?.length ?? 12;
  const isLastCase = currentCaseIndex >= totalCases - 1;

  useEffect(() => {
    if (!isLoading && currentCaseIndex >= totalCases && totalCases > 0) {
      localStorage.setItem(learnKey(role), "1");
      syncProgress({ learnDone: true });
    }
  }, [isLoading, currentCaseIndex, totalCases, role]);

  const handleSelectOption = (optionId: number) => {
    if (state.phase !== "choice") return;
    setState((s) => ({ ...s, selectedOptionId: optionId }));
  };

  const handleConfirmChoice = () => {
    if (state.selectedOptionId === null) return;
    setState((s) => ({ ...s, phase: "why" }));
  };

  const handleSubmitWhy = () => {
    if (!currentCase || !state.whyText.trim()) return;
    const chosenOption = currentCase.options.find(
      (o) => o.id === state.selectedOptionId
    );
    if (!chosenOption) return;

    const isCorrect = state.selectedOptionId === currentCase.correctOptionId;

    analyzeAnswerMutation.mutate(
      {
        data: {
          caseId: currentCase.id,
          caseSituation: currentCase.situation,
          chosenOptionText: chosenOption.text,
          isCorrect,
          attempt: state.attempt,
          whyReason: state.whyText.trim(),
        },
      },
      {
        onSuccess: (result) => {
          setState((s) => ({
            ...s,
            phase: "ai-feedback",
            aiReaction: result.reaction,
            aiHint: result.hint,
            showCorrectAnswer: result.showCorrectAnswer,
          }));
          if (isCorrect) {
            setCompletedCount((c) => (state.attempt === 0 ? c + 1 : c));
          }
        },
      }
    );
  };

  const handleTryAgain = () => {
    setState((s) => ({
      ...s,
      phase: "choice",
      selectedOptionId: null,
      whyText: "",
      attempt: s.attempt + 1,
    }));
  };

  const handleGoToWriteOwn = () => {
    setState((s) => ({ ...s, phase: "write-own" }));
  };

  const handleSubmitWritten = () => {
    if (!currentCase || !state.ownText.trim()) return;

    analyzeWrittenMutation.mutate(
      {
        data: {
          caseId: currentCase.id,
          caseSituation: currentCase.situation,
          caseTopic: currentCase.topic,
          userText: state.ownText.trim(),
        },
      },
      {
        onSuccess: (result) => {
          setState((s) => ({ ...s, phase: "written-result", writtenResult: result }));
        },
      }
    );
  };

  const handleNextCase = () => {
    if (isLastCase) {
      setCurrentCaseIndex(totalCases);
    } else {
      setCurrentCaseIndex((i) => i + 1);
    }
    setState(INITIAL_STATE);
    analyzeAnswerMutation.reset();
    analyzeWrittenMutation.reset();
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 flex items-center justify-center">
        <p className="text-muted-foreground text-sm">Загружаем кейсы...</p>
      </div>
    );
  }

  if (!started) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
        <Link href="/theory" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13 8H3M7 12L3 8L7 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Назад к теории
        </Link>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">Микрообучение через кейсы</h1>
          <p className="text-muted-foreground text-sm">
            Теория не даётся отдельно — только через практику. Каждый кейс — реальная рабочая ситуация.
            Выбираешь вариант ответа, объясняешь выбор, получаешь разбор от ИИ, потом пишешь свою формулировку.
          </p>
        </div>

        <div className="bg-muted/40 border border-border rounded-2xl p-5 space-y-3">
          <p className="text-sm font-medium text-foreground">Как устроен тренажёр:</p>
          <ol className="space-y-2 text-sm text-muted-foreground">
            <li className="flex gap-3">
              <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
              Читаешь ситуацию и выбираешь один из трёх вариантов ответа
            </li>
            <li className="flex gap-3">
              <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
              Объясняешь, почему выбрал именно этот вариант
            </li>
            <li className="flex gap-3">
              <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">3</span>
              Получаешь разбор от ИИ с объяснением через принципы ВкусВилла
            </li>
            <li className="flex gap-3">
              <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">4</span>
              Пишешь свой вариант обратной связи — ИИ оценит его по 5 критериям
            </li>
          </ol>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {quizCases?.map((qc, i) => (
            <div key={qc.id} className="bg-card border border-border rounded-xl p-3 space-y-1">
              <span className="text-xs text-muted-foreground">Кейс {i + 1}</span>
              <p className="text-xs font-medium text-foreground leading-snug">{qc.title}</p>
            </div>
          ))}
        </div>

        <button
          onClick={() => setStarted(true)}
          className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-semibold text-base hover:opacity-90 transition-all shadow-sm"
        >
          Начать обучение
        </button>
      </div>
    );
  }

  if (currentCaseIndex >= totalCases) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <path d="M8 16L13 21L24 10" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-foreground">Обучение пройдено</h2>
          <p className="text-muted-foreground">
            Ты разобрал {totalCases} учебных кейсов. Теперь можно переходить к практике на рабочих кейсах
            или разобрать свою реальную ситуацию.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/practice"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all shadow-sm"
          >
            Перейти к практике кейсов
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </Link>
          <Link
            href="/learn"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-border bg-card font-semibold hover:bg-muted/50 transition-all text-foreground"
          >
            Пройти ещё раз
          </Link>
        </div>
      </div>
    );
  }

  if (!currentCase) return null;

  const selectedOption = currentCase.options.find((o) => o.id === state.selectedOptionId);
  const isCurrentCorrect = state.selectedOptionId === currentCase.correctOptionId;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/theory" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors shrink-0">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13 8H3M7 12L3 8L7 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          Теория
        </Link>
        <span className="text-muted-foreground/40">·</span>
      </div>
      <div className="flex items-center justify-between">
        <div className="space-y-0.5">
          <h1 className="text-xl font-bold text-foreground">Микрообучение</h1>
          <p className="text-sm text-muted-foreground">
            Кейс {currentCaseIndex + 1} из {totalCases} — {TOPIC_LABELS[currentCase.topic] ?? currentCase.topic}
          </p>
        </div>
        <div className="flex gap-1">
          {quizCases?.map((_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                i < currentCaseIndex
                  ? "bg-emerald-400"
                  : i === currentCaseIndex
                  ? "bg-primary"
                  : "bg-muted"
              }`}
            />
          ))}
        </div>
      </div>

      <div className="bg-card border border-border rounded-2xl p-6 space-y-3">
        <h2 className="font-semibold text-foreground text-base">{currentCase.title}</h2>
        <p className="text-muted-foreground text-sm leading-relaxed">{currentCase.situation}</p>
        <p className="text-xs font-medium text-foreground pt-1">Какую обратную связь ты дашь?</p>
      </div>

      {(state.phase === "choice" || state.phase === "why") && (
        <div className="space-y-3">
          {currentCase.options.map((option) => {
            const isSelected = state.selectedOptionId === option.id;
            return (
              <button
                key={option.id}
                onClick={() => handleSelectOption(option.id)}
                disabled={state.phase === "why"}
                className={`w-full text-left p-4 rounded-xl border transition-all text-sm leading-relaxed ${
                  isSelected
                    ? "border-primary bg-primary/5 text-foreground"
                    : "border-border bg-card text-foreground hover:border-muted-foreground/40"
                } ${state.phase === "why" ? "cursor-default" : "cursor-pointer"}`}
              >
                <div className="flex gap-3 items-start">
                  <div
                    className={`w-4 h-4 rounded-full border-2 shrink-0 mt-0.5 transition-colors ${
                      isSelected ? "border-primary bg-primary" : "border-border"
                    }`}
                  />
                  <span>{option.text}</span>
                </div>
              </button>
            );
          })}

          {state.phase === "choice" && (
            <button
              onClick={handleConfirmChoice}
              disabled={state.selectedOptionId === null}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
            >
              Выбрать этот вариант
            </button>
          )}
        </div>
      )}

      {state.phase === "why" && (
        <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">Почему именно этот вариант?</p>
            <p className="text-xs text-muted-foreground">
              Объясни своими словами — это помогает ИИ дать точную обратную связь
            </p>
          </div>
          <textarea
            value={state.whyText}
            onChange={(e) => setState((s) => ({ ...s, whyText: e.target.value }))}
            rows={3}
            placeholder="Напиши, почему ты думаешь, что этот вариант лучше..."
            className="w-full rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
          />
          <button
            onClick={handleSubmitWhy}
            disabled={!state.whyText.trim() || analyzeAnswerMutation.isPending}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
          >
            {analyzeAnswerMutation.isPending ? "ИИ анализирует..." : "Отправить"}
          </button>
        </div>
      )}

      {state.phase === "ai-feedback" && (
        <div className="space-y-4">
          <div
            className={`rounded-2xl border p-5 space-y-3 ${
              isCurrentCorrect
                ? "bg-emerald-50 border-emerald-200"
                : "bg-amber-50 border-amber-200"
            }`}
          >
            <div className="flex gap-2 items-start">
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  isCurrentCorrect ? "bg-emerald-100" : "bg-amber-100"
                }`}
              >
                {isCurrentCorrect ? (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M2.5 6L5 8.5L9.5 3.5" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M6 4V6.5M6 8.5V9" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                )}
              </div>
              <p className="text-sm text-foreground leading-relaxed">{state.aiReaction}</p>
            </div>
            {state.aiHint && (
              <p className="text-xs text-muted-foreground pl-8 border-t border-current/10 pt-3">{state.aiHint}</p>
            )}
          </div>

          {state.showCorrectAnswer && (
            <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Правильный вариант</p>
              <p className="text-sm text-foreground leading-relaxed">
                {currentCase.options.find((o) => o.id === currentCase.correctOptionId)?.text}
              </p>
            </div>
          )}

          {isCurrentCorrect || state.showCorrectAnswer ? (
            <button
              onClick={handleGoToWriteOwn}
              className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all shadow-sm"
            >
              Написать свой вариант
            </button>
          ) : (
            <button
              onClick={handleTryAgain}
              className="w-full py-3 rounded-xl border border-primary text-primary font-semibold hover:bg-primary/5 transition-all"
            >
              Попробовать ещё раз
            </button>
          )}
        </div>
      )}

      {state.phase === "write-own" && (
        <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
          <div className="space-y-2">
            <p className="text-sm font-medium text-foreground">Теперь напиши свой вариант обратной связи</p>
            <p className="text-xs text-muted-foreground">
              Сформулируй, что именно ты скажешь сотруднику. Используй одну из моделей:
            </p>
            <div className="flex flex-wrap gap-2 pt-0.5">
              {(["SBI", "BOFF", "OMRA", "Coaching"] as const).map((m) => (
                <ModelHintButton key={m} name={m} openModel={openModel} setOpenModel={setOpenModel} />
              ))}
            </div>
          </div>
          <textarea
            value={state.ownText}
            onChange={(e) => setState((s) => ({ ...s, ownText: e.target.value }))}
            rows={5}
            placeholder="Напиши, что бы ты сказал сотруднику в этой ситуации..."
            className="w-full rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
          />
          <button
            onClick={handleSubmitWritten}
            disabled={!state.ownText.trim() || analyzeWrittenMutation.isPending}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
          >
            {analyzeWrittenMutation.isPending ? "ИИ оценивает..." : "Получить оценку"}
          </button>
        </div>
      )}

      {state.phase === "written-result" && state.writtenResult && (
        <div className="space-y-4">
          <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
            <p className="text-sm font-semibold text-foreground">Оценка твоего варианта</p>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckIcon ok={state.writtenResult.hasFact} />
                Есть факт
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckIcon ok={state.writtenResult.hasSpecificity} />
                Есть конкретика
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckIcon ok={state.writtenResult.hasConstructive} />
                Есть конструктив
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckIcon ok={state.writtenResult.toneOk} />
                Тон ВкусВилла
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckIcon ok={!state.writtenResult.hasAccusation} />
                Без обвинений
              </div>
            </div>

            <div className="border-t border-border pt-4 space-y-3">
              <p className="text-sm text-muted-foreground leading-relaxed">{state.writtenResult.comment}</p>
              {state.writtenResult.whatToFix && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
                  <p className="text-xs font-medium text-amber-700">Главное улучшение:</p>
                  <p className="text-sm text-amber-900 mt-0.5">{state.writtenResult.whatToFix}</p>
                </div>
              )}
            </div>

            <div className="border-t border-border pt-4 space-y-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Улучшенная версия от ИИ</p>
              <div className="bg-muted/40 rounded-xl p-4">
                <p className="text-sm text-foreground leading-relaxed italic">
                  {state.writtenResult.improvedVersion}
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={handleNextCase}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all shadow-sm"
          >
            {isLastCase ? "Завершить обучение" : `Следующий кейс (${currentCaseIndex + 2} из ${totalCases})`}
          </button>
        </div>
      )}
    </div>
  );
}
