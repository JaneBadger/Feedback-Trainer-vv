import { useState, useCallback, useRef } from "react";
import { Link } from "wouter";
import {
  useGetRandomCase,
  useAnalyzeFeedback,
  useGetFeedbackProgress,
  getGetRandomCaseQueryKey,
} from "@workspace/api-client-react";
import { useRole } from "@/contexts/role-context";
import { practiceKey } from "@/lib/progress";
import { syncProgress } from "@/lib/api-sync";

const CATEGORY_LABELS: Record<string, string> = {
  recognition: "Признание",
  corrective: "Корректирующая ОС",
  supportive: "Поддерживающая ОС",
};

const CATEGORY_COLORS: Record<string, string> = {
  recognition: "bg-emerald-50 text-emerald-700 border-emerald-200",
  corrective: "bg-amber-50 text-amber-700 border-amber-200",
  supportive: "bg-blue-50 text-blue-700 border-blue-200",
};

const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "Начальный",
  medium: "Средний",
  hard: "Сложный",
};

const ISSUE_TYPE_LABELS: Record<string, string> = {
  accusation: "Обвинение",
  generalization: "Обобщение",
  pressure: "Давление",
  vagueness: "Отсутствие конкретики",
  other: "Другое",
};

function ScoreDot({ value }: { value: number }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className={`w-2.5 h-2.5 rounded-full ${
            i <= value
              ? value >= 4
                ? "bg-emerald-500"
                : value >= 3
                ? "bg-amber-500"
                : "bg-red-400"
              : "bg-muted"
          }`}
        />
      ))}
    </div>
  );
}

export default function PracticePage() {
  const { role } = useRole();
  const [excludeId, setExcludeId] = useState<string | undefined>(undefined);
  const [userResponse, setUserResponse] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const analysisRef = useRef<HTMLDivElement>(null);

  const {
    data: caseData,
    isLoading: caseLoading,
  } = useGetRandomCase({
    query: {
      queryKey: [...getGetRandomCaseQueryKey(), excludeId],
    },
  });

  const { data: progress } = useGetFeedbackProgress();

  const analyzeMutation = useAnalyzeFeedback({
    mutation: {
      onSuccess: () => {
        localStorage.setItem(practiceKey(role), "1");
        syncProgress({ practiceDone: true });
        setSubmitted(true);
        setTimeout(() => {
          analysisRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      },
    },
  });

  const handleSubmit = () => {
    if (!caseData || !userResponse.trim()) return;
    analyzeMutation.mutate({
      data: {
        caseId: caseData.id,
        caseText: caseData.situation,
        userResponse: userResponse.trim(),
        category: caseData.category,
      },
    });
  };

  const handleNextCase = useCallback(() => {
    setUserResponse("");
    setSubmitted(false);
    analyzeMutation.reset();
    setExcludeId(caseData?.id);
  }, [caseData?.id, analyzeMutation]);

  if (caseLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground text-sm">Загружаем кейс...</p>
        </div>
      </div>
    );
  }

  const analysis = analyzeMutation.data;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <Link href="/learn" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13 8H3M7 12L3 8L7 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        Назад к кейсам
      </Link>
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Практика кейсов</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Напишите обратную связь и получите разбор от ИИ
          </p>
        </div>
        {progress && (
          <div className="flex items-center gap-2 px-3 py-2 bg-muted rounded-xl text-sm">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-muted-foreground">
              Разобрано кейсов: <span className="font-semibold text-foreground">{progress.completedCases}</span>
              {progress.averageScore > 0 && (
                <span> · Средняя оценка: <span className="font-semibold text-foreground">{progress.averageScore}/5</span></span>
              )}
            </span>
          </div>
        )}
      </div>

      {/* Case card */}
      {caseData && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${CATEGORY_COLORS[caseData.category] ?? "bg-muted text-muted-foreground"}`}>
                {CATEGORY_LABELS[caseData.category] ?? caseData.category}
              </span>
              <span className="text-xs text-muted-foreground px-2 py-1 bg-muted rounded-full">
                {DIFFICULTY_LABELS[caseData.difficulty] ?? caseData.difficulty}
              </span>
            </div>
          </div>

          <div>
            <h2 className="font-semibold text-foreground text-lg mb-2">{caseData.title}</h2>
            <p className="text-muted-foreground leading-relaxed text-sm">{caseData.situation}</p>
          </div>

          {caseData.hints.length > 0 && (
            <div className="bg-muted/50 border border-border rounded-xl p-4">
              <p className="text-xs font-medium text-muted-foreground mb-2">Подсказки</p>
              <ul className="space-y-1.5">
                {caseData.hints.map((hint, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="text-primary mt-0.5 shrink-0">›</span>
                    {hint}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Input area */}
      {!submitted && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <label className="block text-sm font-medium text-foreground">
            Напишите, что вы скажете сотруднику, используя одну из моделей обратной связи
          </label>
          <textarea
            value={userResponse}
            onChange={(e) => setUserResponse(e.target.value)}
            placeholder="Начните с конкретной ситуации..."
            className="w-full h-36 resize-none rounded-xl border border-input bg-background px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
          />
          <div className="flex gap-3 flex-wrap">
            <button
              onClick={handleSubmit}
              disabled={!userResponse.trim() || analyzeMutation.isPending}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-all"
            >
              {analyzeMutation.isPending ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Анализируем...
                </>
              ) : (
                "Отправить"
              )}
            </button>
            <button
              onClick={handleNextCase}
              className="px-5 py-2.5 rounded-xl border border-border text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
            >
              Сменить кейс
            </button>
          </div>
        </div>
      )}

      {/* Error state */}
      {analyzeMutation.isError && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 text-sm text-destructive">
          Не удалось получить анализ. Попробуйте ещё раз.
        </div>
      )}

      {/* Analysis results */}
      {analysis && submitted && (
        <div ref={analysisRef} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Разбор ответа</h2>
            <button
              onClick={handleNextCase}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-all"
            >
              Следующий кейс
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7H12M8 3L12 7L8 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>

          {/* Your answer */}
          <div className="bg-muted/50 border border-border rounded-2xl p-5">
            <p className="text-xs font-medium text-muted-foreground mb-2">Ваш ответ</p>
            <p className="text-sm text-foreground leading-relaxed italic">"{userResponse}"</p>
          </div>

          {/* Issues */}
          {analysis.issues.length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
              <p className="text-sm font-semibold text-foreground">Анализ</p>
              <div className="space-y-2">
                {analysis.issues.map((issue, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-amber-50 border border-amber-100">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                    <div>
                      <span className="text-xs font-semibold text-amber-700">{ISSUE_TYPE_LABELS[issue.type] ?? issue.type}</span>
                      <p className="text-sm text-amber-800 leading-relaxed mt-0.5">{issue.description}</p>
                      {issue.phrase && (
                        <p className="text-xs text-amber-600 mt-1 italic">«{issue.phrase}»</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {analysis.issues.length === 0 && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <p className="text-sm text-emerald-700">Серьёзных проблем в формулировке не обнаружено</p>
            </div>
          )}

          {/* Score */}
          <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-foreground">Оценка</p>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold text-foreground">{analysis.score.overall}</span>
                <span className="text-muted-foreground text-sm">/5</span>
              </div>
            </div>
            <div className="space-y-2.5">
              {[
                { label: "Конкретика", value: analysis.score.specificity },
                { label: "Тон", value: analysis.score.tone },
                { label: "Влияние", value: analysis.score.impact },
                { label: "Соответствие модели", value: analysis.score.modelAdherence },
              ].map((s) => (
                <div key={s.label} className="flex items-center justify-between gap-4">
                  <span className="text-sm text-muted-foreground w-40 shrink-0">{s.label}</span>
                  <ScoreDot value={s.value} />
                  <span className="text-sm font-medium text-foreground w-6 text-right">{s.value}</span>
                </div>
              ))}
            </div>
            {analysis.detectedModel && (
              <div className="pt-2 border-t border-border">
                <p className="text-xs text-muted-foreground">
                  Обнаружена модель: <span className="font-semibold text-foreground">{analysis.detectedModel}</span>
                </p>
              </div>
            )}
          </div>

          {/* Comment */}
          <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
            <p className="text-sm font-semibold text-foreground">Комментарий</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{analysis.comment}</p>
          </div>

          {/* Improved version */}
          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 space-y-2">
            <p className="text-sm font-semibold text-foreground">Улучшенный вариант</p>
            <p className="text-sm text-foreground leading-relaxed">{analysis.improvedVersion}</p>
          </div>

          {/* Tip */}
          <div className="bg-muted/60 border border-border rounded-xl p-4 flex items-start gap-3">
            <div className="w-6 h-6 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1V6M6 9V11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-1">Подсказка</p>
              <p className="text-sm text-foreground">{analysis.tip}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              onClick={handleNextCase}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-all shadow-sm"
            >
              Следующий кейс
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
            <Link
              href="/free"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border text-sm font-medium hover:bg-muted transition-all"
            >
              Разобрать свою ситуацию →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
