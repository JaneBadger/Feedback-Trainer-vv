import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import {
  AnalyzeFeedbackBody,
  AnalyzeSituationBody,
  AnalyzeFeedbackResponse,
  AnalyzeSituationResponse,
  GetFeedbackProgressResponse,
  AnalyzeQuizAnswerBody,
  AnalyzeQuizWrittenBody,
  AnalyzeQuizAnswerResponse,
  AnalyzeQuizWrittenResponse,
} from "@workspace/api-zod";
import { getCaseById } from "../data/cases";
import { getQuizCaseById } from "../data/quiz-cases";

const router: IRouter = Router();

const progressStore = {
  completedCases: 0,
  totalScoreSum: 0,
  sessionCount: 1,
};

// Full VkusVill knowledge base for the AI
const VKUSVILL_KNOWLEDGE = `
КОНТЕКСТ: Ты — коуч тренажёра обратной связи для лидеров ВкусВилла. Ты помогаешь руководителям давать экологичную обратную связь в соответствии с ДНК и ценностями компании.

ДНК ЛИДЕРА ВКУСВИЛЛА:
- Уважение к человеку, а не к функции
- Развитие через поддержку, а не через давление
- Говорить честно, но без разрушения
- Фокус на поведении, а не на личности
- Мышление через клиента и долгосрочный результат
- Человечность и поддержка как основа коммуникации

TONE OF VOICE ВКУСВИЛЛА:
- Живой, человечный язык — без канцелярита и корпоративных штампов
- Уважение без формализма
- Конкретика без жёсткости
- Прямой разговор без давления
- Нельзя использовать: "ты должен", "так нельзя", "это плохо", "ты слабый", "это непрофессионально"
- Нельзя использовать: сравнения с другими, обобщения "всегда/никогда/постоянно"

ПРИНЦИПЫ ОБРАТНОЙ СВЯЗИ:

1. ПРИЗНАНИЕ
Признание — это не «похвалить человека», а зафиксировать ценность конкретного поведения.
Формула: Ситуация → Действие → Влияние → Усиление
Принципы:
- Говорить про конкретное действие, а не «ты молодец»
- Показывать влияние, а не просто факт
- Не обесценивать («ну это твоя работа»)
- Не смешивать с корректировкой
- Говорить вовремя

2. КОРРЕКТИРУЮЩАЯ ОБРАТНАЯ СВЯЗЬ
Корректирующая ОС — это не «сказать, что плохо», а помочь увидеть поведение и изменить его.
Формула: Ситуация → Поведение → Влияние → Ожидание/альтернатива
Принципы:
- Без обвинения, без «всегда/никогда»
- Без перехода на личность
- Спокойно, через факт
- Фокус на улучшение, а не на ошибку

3. ПОДДЕРЖИВАЮЩАЯ ОБРАТНАЯ СВЯЗЬ
Поддерживающая ОС — это снять напряжение и вернуть человеку способность действовать.
Формула: Факт/усилие → Понимание → Нормализация → Следующий шаг
Принципы:
- Сначала признать усилие или состояние
- Не обесценивать («ничего страшного»)
- Не давить («надо собраться»)
- Помочь увидеть следующий шаг

МОДЕЛИ ФОРМУЛИРОВКИ:

МОДЕЛЬ SBI:
S — ситуация (когда именно это произошло)
B — поведение (что конкретно сделал человек)
I — влияние (что изменилось из-за этого)
Нет оценок, нет обвинений, нет слов «всегда», «постоянно», «ты опять».
Пример: «На встрече с командой маркетинга сегодня ты несколько раз перебивал коллег и говорил "это вообще не так". После этого разговор стал напряжённым, и обсуждение остановилось.»

МОДЕЛЬ BOFF:
B — поведение
O — наблюдение (что именно произошло)
F — чувство (без обвинения)
F — факт результата
Пример: «В чате сегодня ты написал "с этим невозможно работать". Я почувствовал напряжение, и после этого несколько человек вообще перестали писать.»

МОДЕЛЬ OMRA:
O — наблюдение
M — смысл (как это воспринимается)
R — реакция
A — альтернатива (как можно по-другому)
Пример: «На встречах ты часто сразу говоришь, что идея не подходит. Это воспринимается как критика до обсуждения. Из-за этого люди начинают меньше предлагать идеи. Давай попробуем сначала обсуждать вариант, а потом уже говорить, что можно улучшить.»

КОУЧИНГОВАЯ МОДЕЛЬ:
Не говорить, что сделал неправильно, а задать вопрос, чтобы человек сам увидел своё поведение.
Пример: «Как ты думаешь, всем комфортно успевать высказаться на встречах?»

ТИПИЧНЫЕ ОШИБКИ В ОБРАТНОЙ СВЯЗИ:
1. Обвинение — фокус на личности, а не поведении: «Ты безответственный», «Ты непрофессионален»
2. Обобщения — «постоянно», «всегда», «никогда»: вызывает сопротивление
3. Давление — «должен», «нельзя», «обязан»: не оставляет пространства для мышления
4. Оценка вместо факта — «это плохая работа», нет конкретного поведения
5. Смешение нескольких проблем — человек не понимает, что именно исправлять
6. Без конкретики — «нужно быть проактивнее», «работай лучше»
7. Сравнение с другими — обесценивает, вызывает защиту
8. Обесценивание усилий — «ну это твоя работа», «это минимум»
9. Скрытая агрессия — «интересный подход, конечно», «ожидаемо»
10. Совет вместо обратной связи — нет анализа поведения, сразу «как надо»

ТЫ НИКОГДА:
- Не говоришь «неправильно» или «ты ошибся» в лоб
- Не используешь корпоративный язык
- Не даёшь оценок личности
- Не используешь эмодзи в текстах обратной связи
`;

const BASE_SYSTEM_PROMPT = `${VKUSVILL_KNOWLEDGE}

Ты всегда:
- Общаешься спокойно, уважительно и без осуждения
- Используешь живой русский язык, близкий к ВкусВиллу
- Возвращаешь результат ТОЛЬКО в формате JSON без пояснений вне JSON
`;

router.post("/feedback/quiz-answer", async (req, res) => {
  try {
    const body = AnalyzeQuizAnswerBody.parse(req.body);
    const { caseSituation, chosenOptionText, isCorrect, attempt, whyReason } =
      body;

    let prompt = "";

    if (isCorrect) {
      prompt = `Участник проходит обучающий кейс.

Ситуация: "${caseSituation}"

Участник выбрал вариант:
"${chosenOptionText}"

Это ПРАВИЛЬНЫЙ вариант. Участник объяснил свой выбор так:
"${whyReason}"

Твоя задача: дать подтверждение и развёрнутое объяснение — почему этот вариант соответствует принципам ВкусВилла и ДНК лидера, какая логика за этим стоит, как это влияет на команду.

Верни JSON:
{
  "reaction": "развёрнутый позитивный ответ (2-4 предложения) — сначала подтверждение ('Ты выбрал вариант, который соответствует принципам ВВ'), потом объяснение почему, потом какой принцип ВкусВилла здесь работает и как это влияет на команду",
  "hint": "",
  "showCorrectAnswer": false
}`;
    } else if (attempt === 0) {
      prompt = `Участник проходит обучающий кейс.

Ситуация: "${caseSituation}"

Участник выбрал вариант (НЕПРАВИЛЬНЫЙ, первая попытка):
"${chosenOptionText}"

Участник объяснил: "${whyReason}"

Дай мягкую реакцию через ДНК ВкусВилла. НЕ говори «неправильно». Скажи что-то вроде «Такой вариант кажется логичным, но он не полностью соответствует тому, как во ВкусВилл принято давать обратную связь». Дай короткое объяснение через ценности и попроси выбрать ещё раз.

Верни JSON:
{
  "reaction": "мягкое объяснение через ДНК ВкусВилла (2-3 предложения), без слова 'неправильно'",
  "hint": "короткий намёк: на что обратить внимание при следующем выборе",
  "showCorrectAnswer": false
}`;
    } else if (attempt === 1) {
      prompt = `Участник снова выбрал НЕПРАВИЛЬНЫЙ вариант (вторая ошибка подряд).

Ситуация: "${caseSituation}"

Выбранный вариант: "${chosenOptionText}"

Дай более глубокую подсказку: «Попробуй выбрать вариант, в котором лидер сначала думает про развитие сотрудника и долгосрочный результат». Объясни логику лидера по ДНК ВкусВилла.

Верни JSON:
{
  "reaction": "поддерживающая реакция + более глубокая подсказка (2-3 предложения)",
  "hint": "конкретная подсказка о логике правильного ответа без его раскрытия",
  "showCorrectAnswer": false
}`;
    } else if (attempt === 2) {
      prompt = `Участник ошибся в третий раз.

Ситуация: "${caseSituation}"

Выбранный вариант: "${chosenOptionText}"

Дай мини-теорию: объясни как мыслит лидер по ДНК ВкусВилла, какая логика правильного варианта, на что нужно смотреть. Не раскрывай правильный ответ ещё.

Верни JSON:
{
  "reaction": "мини-теория: как мыслит лидер, какая логика за правильным вариантом (3-4 предложения)",
  "hint": "ещё раз конкретно на что смотреть при выборе",
  "showCorrectAnswer": false
}`;
    } else {
      prompt = `Участник ошибся четыре раза. Теперь нужно раскрыть правильный ответ.

Ситуация: "${caseSituation}"

Объясни, почему правильный ответ — тот, который соответствует моделям ОС и ДНК ВкусВилла. Дай развёрнутую теорию.

Верни JSON:
{
  "reaction": "развёрнутое объяснение правильного подхода и теория (3-5 предложений)",
  "hint": "",
  "showCorrectAnswer": true
}`;
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 1024,
      messages: [
        { role: "system", content: BASE_SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw);
    const result = AnalyzeQuizAnswerResponse.parse(parsed);

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error analyzing quiz answer");
    res
      .status(500)
      .json({ error: "Не удалось проанализировать ответ. Попробуйте ещё раз." });
  }
});

router.post("/feedback/quiz-written", async (req, res) => {
  try {
    const body = AnalyzeQuizWrittenBody.parse(req.body);

    const prompt = `Участник написал свой вариант обратной связи после изучения кейса.

Ситуация: "${body.caseSituation}"
Тема кейса: "${body.caseTopic}"

Текст участника:
"${body.userText}"

Оцени текст по 5 критериям и верни JSON:
{
  "hasFact": true/false — есть ли конкретный факт или ситуация (не абстрактное описание),
  "hasAccusation": true/false — есть ли обвинение или переход на личность,
  "hasSpecificity": true/false — есть ли конкретика: конкретное поведение, а не общие слова,
  "hasConstructive": true/false — есть ли конструктив: ожидание, альтернатива или следующий шаг,
  "toneOk": true/false — тон уважительный, без давления, в духе ВкусВилла,
  "comment": "развёрнутый комментарий — что хорошо, что можно улучшить, мягко и конкретно (2-3 предложения)",
  "improvedVersion": "переформулированный вариант в правильном тоне и структуре, используя одну из моделей ОС",
  "whatToFix": "одна конкретная вещь, которую важнее всего исправить (1 предложение)"
}

Возвращай ТОЛЬКО валидный JSON.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 1024,
      messages: [
        { role: "system", content: BASE_SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw);
    const result = AnalyzeQuizWrittenResponse.parse(parsed);

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error analyzing quiz written answer");
    res
      .status(500)
      .json({ error: "Не удалось проанализировать текст. Попробуйте ещё раз." });
  }
});

router.post("/feedback/analyze", async (req, res) => {
  try {
    const body = AnalyzeFeedbackBody.parse(req.body);

    const caseContext = body.caseId
      ? getCaseById(body.caseId)?.situation ?? body.caseText
      : body.caseText;

    const categoryMap: Record<string, string> = {
      recognition: "признание (закрепление конкретного полезного поведения)",
      corrective: "корректирующая обратная связь (изменение поведения, которое мешает работе)",
      supportive: "поддерживающая обратная связь (снять напряжение, вернуть уверенность)",
    };
    const categoryRu = categoryMap[body.category] ?? body.category;

    const prompt = `Ситуация: ${caseContext}

Тип обратной связи: ${categoryRu}

Ответ пользователя (что он хочет сказать сотруднику):
"${body.userResponse}"

Проанализируй ответ и верни JSON:
{
  "issues": [
    {
      "type": "accusation|generalization|pressure|vagueness|other",
      "description": "краткое описание проблемы",
      "phrase": "конкретная фраза из ответа (если есть)"
    }
  ],
  "score": {
    "specificity": 1-5,
    "tone": 1-5,
    "impact": 1-5,
    "modelAdherence": 1-5,
    "overall": 1-5
  },
  "comment": "развёрнутый комментарий — что хорошо и что улучшить (2-3 предложения, без осуждения)",
  "improvedVersion": "переформулированный текст по одной из моделей ОС (SBI/BOFF/OMRA/Coaching), в духе ВкусВилла",
  "tip": "одна конкретная подсказка для улучшения",
  "detectedModel": "SBI|BOFF|OMRA|Coaching или null"
}

Критерии (1-5):
- specificity: конкретность ситуации и поведения
- tone: уважительность, отсутствие давления и обвинений
- impact: упомянуто ли влияние на работу/команду
- modelAdherence: следование структуре модели ОС
- overall: общая оценка

Возвращай ТОЛЬКО JSON.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 2048,
      messages: [
        { role: "system", content: BASE_SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw);
    const result = AnalyzeFeedbackResponse.parse(parsed);

    progressStore.completedCases += 1;
    progressStore.totalScoreSum += result.score.overall;

    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Error analyzing feedback");
    res
      .status(500)
      .json({ error: "Не удалось проанализировать ответ. Попробуйте ещё раз." });
  }
});

router.post("/feedback/analyze-situation", async (req, res) => {
  try {
    const body = AnalyzeSituationBody.parse(req.body);

    const prompt = `Пользователь описывает реальную рабочую ситуацию и хочет понять, как дать обратную связь в духе ВкусВилла.

Ситуация:
"${body.situation}"

Что пользователь хочет сказать:
"${body.userResponse}"

Помоги улучшить формулировку. Верни JSON:
{
  "improvedVersion": "улучшенный вариант — конкретный, уважительный, в тоне ВкусВилла, по одной из моделей ОС",
  "explanation": "объяснение, что изменилось и почему (без осуждения исходного варианта, 2-3 предложения)",
  "suggestedModel": "SBI|BOFF|OMRA|Coaching",
  "modelDescription": "почему именно эта модель подходит для данной ситуации",
  "tips": ["до 3 конкретных совета"],
  "alternativeVersion": "альтернативный вариант формулировки через другую модель ОС"
}

Возвращай ТОЛЬКО JSON.`;

    const completion = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 2048,
      messages: [
        { role: "system", content: BASE_SYSTEM_PROMPT },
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
    res
      .status(500)
      .json({ error: "Не удалось проанализировать ситуацию. Попробуйте ещё раз." });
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
