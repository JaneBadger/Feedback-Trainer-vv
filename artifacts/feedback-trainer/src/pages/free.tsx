import { useState, useRef } from "react";
import { Link } from "wouter";
import { useAnalyzeSituation } from "@workspace/api-client-react";

const MODEL_LABELS: Record<string, string> = {
  SBI: "SBI (Ситуация — Поведение — Влияние)",
  BOFF: "BOFF (Поведение — Наблюдение — Чувства — Будущее)",
  OMRA: "OMRA (Наблюдение — Смысл — Реакция — Альтернатива)",
  Coaching: "Коучинговые вопросы",
};

export default function FreePage() {
  const [situation, setSituation] = useState("");
  const [response, setResponse] = useState("");
  const analysisRef = useRef<HTMLDivElement>(null);

  const analyzeMutation = useAnalyzeSituation({
    mutation: {
      onSuccess: () => {
        setTimeout(() => {
          analysisRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      },
    },
  });

  const handleSubmit = () => {
    if (!situation.trim() || !response.trim()) return;
    analyzeMutation.mutate({
      data: {
        situation: situation.trim(),
        userResponse: response.trim(),
      },
    });
  };

  const handleReset = () => {
    analyzeMutation.reset();
  };

  const analysis = analyzeMutation.data;

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      <Link href="/practice" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M13 8H3M7 12L3 8L7 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        Назад к практике
      </Link>
      <div>
        <h1 className="text-2xl font-bold text-foreground">Разобрать свою ситуацию</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Опишите реальную рабочую ситуацию — ИИ поможет сформулировать обратную связь и объяснит, какая модель подходит
        </p>
      </div>

      {!analysis && (
        <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">
              Опишите ситуацию
            </label>
            <textarea
              value={situation}
              onChange={(e) => setSituation(e.target.value)}
              placeholder="Например: мой коллега Иван регулярно опаздывает на совещания..."
              className="w-full h-28 resize-none rounded-xl border border-input bg-background px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-foreground">
              Напишите, что вы хотите сказать
            </label>
            <textarea
              value={response}
              onChange={(e) => setResponse(e.target.value)}
              placeholder="Например: Иван, ты постоянно опаздываешь и это всем мешает..."
              className="w-full h-28 resize-none rounded-xl border border-input bg-background px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring transition-shadow"
            />
          </div>

          <div className="bg-muted/50 rounded-xl p-4 text-sm text-muted-foreground leading-relaxed">
            Ваши данные используются только для анализа в рамках этой сессии и не сохраняются.
          </div>

          <button
            onClick={handleSubmit}
            disabled={!situation.trim() || !response.trim() || analyzeMutation.isPending}
            className="flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-all"
          >
            {analyzeMutation.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Анализируем...
              </>
            ) : (
              <>
                Разобрать
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </>
            )}
          </button>
        </div>
      )}

      {analyzeMutation.isError && (
        <div className="bg-destructive/10 border border-destructive/20 rounded-xl p-4 text-sm text-destructive">
          Не удалось получить анализ. Попробуйте ещё раз.
        </div>
      )}

      {analysis && (
        <div ref={analysisRef} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Результат разбора</h2>
            <button
              onClick={handleReset}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Разобрать другую ситуацию
            </button>
          </div>

          {/* Context */}
          <div className="bg-muted/40 border border-border rounded-2xl p-5 space-y-3">
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1">Ваша ситуация</p>
              <p className="text-sm text-foreground leading-relaxed">{situation}</p>
            </div>
            <div className="border-t border-border pt-3">
              <p className="text-xs font-medium text-muted-foreground mb-1">Ваш исходный вариант</p>
              <p className="text-sm text-foreground leading-relaxed italic">"{response}"</p>
            </div>
          </div>

          {/* Improved version */}
          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-5 space-y-2">
            <p className="text-sm font-semibold text-foreground">Улучшенный вариант</p>
            <p className="text-sm text-foreground leading-relaxed">{analysis.improvedVersion}</p>
          </div>

          {/* Explanation */}
          <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
            <p className="text-sm font-semibold text-foreground">Что изменилось и почему</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{analysis.explanation}</p>
          </div>

          {/* Suggested model */}
          <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
            <p className="text-sm font-semibold text-foreground">Рекомендуемая модель</p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary/10 rounded-lg">
              <span className="text-sm font-bold text-primary">{analysis.suggestedModel}</span>
              {MODEL_LABELS[analysis.suggestedModel] && (
                <span className="text-xs text-primary/70">{MODEL_LABELS[analysis.suggestedModel]}</span>
              )}
            </div>
            {analysis.modelDescription && (
              <p className="text-sm text-muted-foreground leading-relaxed mt-2">{analysis.modelDescription}</p>
            )}
          </div>

          {/* Alternative version */}
          {analysis.alternativeVersion && (
            <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
              <p className="text-sm font-semibold text-foreground">Альтернативный вариант</p>
              <p className="text-xs text-muted-foreground">Другая модель ОС — тот же смысл, другой подход</p>
              <div className="bg-muted/40 rounded-xl p-4 mt-2">
                <p className="text-sm text-foreground leading-relaxed italic">{analysis.alternativeVersion}</p>
              </div>
            </div>
          )}

          {/* Tips */}
          {analysis.tips.length > 0 && (
            <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
              <p className="text-sm font-semibold text-foreground">Советы</p>
              <ul className="space-y-2">
                {analysis.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm">
                    <div className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <span className="text-muted-foreground leading-relaxed">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex gap-3 pt-2 flex-wrap">
            <button
              onClick={handleReset}
              className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-all"
            >
              Разобрать другую ситуацию
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
