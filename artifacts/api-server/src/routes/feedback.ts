import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  AnalyzeFeedbackBody,
  AnalyzeSituationBody,
  AnalyzeFeedbackResponse,
  AnalyzeSituationResponse,
  GetFeedbackProgressResponse,
} from "@workspace/api-zod";
import { getCaseById } from "../data/cases";

const router: IRouter = Router();

// In-memory progress tracking (per server instance, resets on restart - acceptable for MVP)
const progressStore = {
  completedCases: 0,
  totalScoreSum: 0,
  sessionCount: 1,
};

const SYSTEM_PROMPT = `Ты — опытный коуч по обратной связи. Твоя задача — помочь сотруднику научиться давать качественную обратную связь коллегам.

Ты всегда:
- Общаешься спокойно, уважительно и без осуждения
- Фокусируешься на поведении, а не на личности
- Используешь естественный русский язык без корпоративных штампов
- Никогда не говоришь "ты должен", "так нельзя", "это плохо"
- Подчёркиваешь то, что получилось хорошо
- Предлагаешь конкретные улучшения мягко и конструктивно

Анализируй ответ пользователя строго по указанной схеме и возвращай результат ТОЛЬКО в формате JSON.`;

router.post("/feedback/analyze", async (req, res) => {
  try {
    const body = AnalyzeFeedbackBody.parse(req.body);

    const caseContext = body.caseId
      ? getCaseById(body.caseId)?.situation ?? body.caseText
      : body.caseText;

    const categoryMap: Record<string, string> = {
      recognition: "признание (похвала за конкретные действия)",
      corrective: "корректирующая обратная связь (исправление поведения)",
      supportive: "поддерживающая обратная связь (поддержка в трудной ситуации)",
    };
    const categoryRu = categoryMap[body.category] ?? body.category;

    const prompt = `Ситуация: ${caseContext}

Тип обратной связи: ${categoryRu}

Ответ пользователя (что он хочет сказать сотруднику):
"${body.userResponse}"

Проанализируй ответ пользователя и верни результат в формате JSON:
{
  "issues": [
    {
      "type": "accusation|generalization|pressure|vagueness|other",
      "description": "краткое описание проблемы на русском",
      "phrase": "конкретная фраза из ответа пользователя (если применимо)"
    }
  ],
  "score": {
    "specificity": 1-5,
    "tone": 1-5,
    "impact": 1-5,
    "modelAdherence": 1-5,
    "overall": 1-5
  },
  "comment": "развёрнутый комментарий — что хорошо получилось и что можно улучшить, без осуждения",
  "improvedVersion": "переформулированный ответ в правильном тоне, используя подходящую модель",
  "tip": "одна короткая конкретная подсказка для улучшения",
  "detectedModel": "название модели которую использовал или мог бы использовать пользователь: SBI, BOFF, OMRA или Coaching (или null)"
}

Критерии оценки (1-5):
- specificity (конкретика): насколько конкретно описано поведение и ситуация
- tone (тон): насколько тон уважительный, без обвинений и давления  
- impact (влияние): упомянуто ли влияние поведения на работу/команду/результат
- modelAdherence (соответствие модели): насколько ответ следует структуре модели обратной связи
- overall (общая оценка): средняя взвешенная оценка

Если issues пустой массив — ответ хороший и проблем нет.
Возвращай ТОЛЬКО валидный JSON без пояснений.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 2048,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw);
    const result = AnalyzeFeedbackResponse.parse(parsed);

    // Update progress
    progressStore.completedCases += 1;
    progressStore.totalScoreSum += result.score.overall;

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error analyzing feedback");
    res.status(500).json({ error: "Не удалось проанализировать ответ. Попробуйте ещё раз." });
  }
});

router.post("/feedback/analyze-situation", async (req, res) => {
  try {
    const body = AnalyzeSituationBody.parse(req.body);

    const prompt = `Пользователь описывает реальную рабочую ситуацию и хочет понять, как лучше дать обратную связь.

Ситуация:
"${body.situation}"

Что пользователь хочет сказать:
"${body.userResponse}"

Проанализируй и помоги улучшить формулировку. Верни результат в формате JSON:
{
  "improvedVersion": "улучшенная версия того, что сказать сотруднику — в правильном тоне, конкретно и уважительно",
  "explanation": "объяснение, что было изменено и почему, без осуждения исходного варианта",
  "suggestedModel": "SBI|BOFF|OMRA|Coaching",
  "modelDescription": "краткое объяснение рекомендованной модели и почему она подходит для этой ситуации",
  "tips": ["до 3 конкретных советов для улучшения коммуникации в этой ситуации"]
}

Возвращай ТОЛЬКО валидный JSON без пояснений.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 2048,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw);
    const result = AnalyzeSituationResponse.parse(parsed);

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error analyzing situation");
    res.status(500).json({ error: "Не удалось проанализировать ситуацию. Попробуйте ещё раз." });
  }
});

router.get("/feedback/progress", (_req, res) => {
  const averageScore =
    progressStore.completedCases > 0
      ? Math.round((progressStore.totalScoreSum / progressStore.completedCases) * 10) / 10
      : 0;

  const data = GetFeedbackProgressResponse.parse({
    totalCases: 10,
    completedCases: progressStore.completedCases,
    averageScore,
    sessionCount: progressStore.sessionCount,
  });
  res.json(data);
});

export default router;
