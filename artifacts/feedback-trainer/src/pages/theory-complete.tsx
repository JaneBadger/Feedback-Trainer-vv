import { Link } from "wouter";

type QuizQuestion = {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
};

const BLOCKS: { title: string; questions: QuizQuestion[] }[] = [
  {
    title: "Блок 1: Модели обратной связи",
    questions: [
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
        explanation: "Коучинговый подход строится через вопросы — человек сам формирует вывод. Во ВкусВилл это поддерживает автономность команды: так формируется мышление, а не зависимость от указаний.",
      },
    ],
  },
  {
    title: "Блок 2: Типичные ошибки",
    questions: [
      {
        question: "Какая формулировка является примером обобщения?",
        options: [
          "«На встрече ты перебил коллегу»",
          "«Ты постоянно всех перебиваешь»",
          "«Сегодня было несколько перебиваний»",
          "«Иногда ты ускоряешь обсуждение»",
        ],
        correct: 1,
        explanation: "Слова «постоянно», «всегда», «никогда» — это обобщения. Они вызывают сопротивление, потому что их невозможно проверить. Во ВкусВилл важно говорить через конкретные ситуации.",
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
        explanation: "Здесь идёт прямая оценка личности, а не поведения. Это разрушает диалог и вызывает защитную реакцию. Во ВкусВилл важно разделять человека и его действия — фокус всегда на поведении.",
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
        explanation: "Слова «должен», «обязан», «нельзя» создают давление. Они не оставляют пространства для понимания и выбора. Во ВкусВилл важна автономность и осознанность.",
      },
    ],
  },
  {
    title: "Блок 3: ДНК ВкусВилла",
    questions: [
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
        explanation: "Скромность — это про приоритет концепции, а не про слабость. Решения принимаются не из личных амбиций. Во ВкусВилл важно «как правильно для клиента и команды».",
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
        explanation: "Ошибка рассматривается как источник данных — её важно разобрать, а не скрыть. Во ВкусВилл это основа честности и открытости: так строится системное улучшение.",
      },
    ],
  },
];

export default function TheoryCompletePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-10">
      <div className="text-center space-y-3">
        <div className="text-5xl">🎓</div>
        <h1 className="text-2xl font-bold text-foreground">Теория пройдена</h1>
        <p className="text-muted-foreground text-sm max-w-md mx-auto">
          Все три блока завершены. Ниже — вопросы, правильные ответы и объяснения для повторения.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            href="/theory"
            className="px-4 py-2 rounded-xl border border-border text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-all"
          >
            ← Вернуться к теории
          </Link>
          <Link
            href="/learn"
            className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-all"
          >
            Перейти к практике →
          </Link>
        </div>
      </div>

      {BLOCKS.map((block, bi) => (
        <section key={bi} className="space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b">
            <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 text-sm font-bold flex items-center justify-center shrink-0">
              ✓
            </div>
            <h2 className="text-base font-bold text-foreground">{block.title}</h2>
          </div>

          {block.questions.map((q, qi) => (
            <div key={qi} className="rounded-xl border bg-card overflow-hidden">
              <div className="px-4 py-3 bg-muted/40 border-b">
                <span className="text-xs font-semibold text-muted-foreground">Вопрос {qi + 1}</span>
                <p className="text-sm font-semibold text-foreground mt-0.5">{q.question}</p>
              </div>
              <div className="p-4 space-y-2">
                {q.options.map((opt, oi) => {
                  const isCorrect = oi === q.correct;
                  return (
                    <div
                      key={oi}
                      className={`flex items-start gap-3 px-3 py-2.5 rounded-lg text-sm ${
                        isCorrect
                          ? "bg-green-50 border border-green-200 text-green-800 font-medium"
                          : "text-muted-foreground"
                      }`}
                    >
                      <span className={`font-bold shrink-0 ${isCorrect ? "text-green-600" : "text-muted-foreground"}`}>
                        {String.fromCharCode(65 + oi)}.
                      </span>
                      <span>{opt}</span>
                      {isCorrect && (
                        <span className="ml-auto shrink-0 text-green-600 text-xs font-semibold">✓ Верно</span>
                      )}
                    </div>
                  );
                })}
                <div className="mt-3 p-3 bg-primary/5 rounded-lg border border-primary/20">
                  <p className="text-xs font-semibold text-primary mb-1">Объяснение</p>
                  <p className="text-xs text-foreground leading-relaxed">{q.explanation}</p>
                </div>
              </div>
            </div>
          ))}
        </section>
      ))}

      <div className="flex flex-col sm:flex-row gap-3 pt-4">
        <Link
          href="/learn"
          className="flex-1 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-semibold text-center hover:bg-primary/90 transition-all"
        >
          Перейти к кейсам →
        </Link>
        <Link
          href="/practice"
          className="flex-1 py-3 rounded-xl border border-border text-sm font-medium text-center hover:bg-muted transition-all"
        >
          Практика с ИИ
        </Link>
      </div>
    </div>
  );
}
