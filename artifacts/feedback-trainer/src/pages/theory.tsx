export default function TheoryPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-foreground mb-1">Теория и принципы</h1>
        <p className="text-muted-foreground text-sm">
          Справочник по ДНК ВкусВилла, типам обратной связи и моделям формулировок
        </p>
      </div>

      {/* ДНК ВкусВилла */}
      <Section title="ДНК ВкусВилла">
        <div className="mb-4">
          <Tag color="blue">Эволюционная цель</Tag>
          <p className="mt-2 text-sm text-foreground font-medium">
            Натуральные продукты доступны каждому
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Цель, которая выходит за рамки компании — объединяет всех сотрудников вокруг единого смысла.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-3">
          <ValueCard
            number="1"
            title="Вкусные, натуральные и уникальные продукты"
            desc="Чистые составы, безопасность, качество. Минимизация риска — максимизация пользы. ВкусВилл сознательно теряет деньги ради этого."
          />
          <ValueCard
            number="2"
            title="Включённые отношения"
            desc="Проактивная забота, ответственность и уважение к людям. Включённость — это видеть проблему и брать на себя ответственность, даже если это «не твоя» зона."
          />
          <ValueCard
            number="3"
            title="Забота о себе и о будущем"
            desc="Экология, здоровый образ жизни, благотворительность, осознанное потребление. Для тех, кто думает о следе в мире."
          />
        </div>
      </Section>

      {/* Принципы лидера */}
      <Section title="ДНК лидера ВкусВилла">
        <div className="grid md:grid-cols-2 gap-3">
          {LEADER_PRINCIPLES.map((p) => (
            <PrincipleCard key={p.title} title={p.title} desc={p.desc} />
          ))}
        </div>
      </Section>

      {/* Три типа ОС */}
      <Section title="Три типа обратной связи">
        <div className="space-y-4">
          {FEEDBACK_TYPES.map((ft) => (
            <FeedbackTypeCard key={ft.type} {...ft} />
          ))}
        </div>
      </Section>

      {/* Модели */}
      <Section title="Модели формулировок">
        <div className="space-y-4">
          {MODELS.map((m) => (
            <ModelCard key={m.name} {...m} />
          ))}
        </div>
      </Section>

      {/* Ошибки */}
      <Section title="10 типичных ошибок">
        <div className="grid md:grid-cols-2 gap-3">
          {MISTAKES.map((m, i) => (
            <div key={i} className="flex gap-3 p-3 rounded-lg border bg-card">
              <span className="text-xs font-bold text-muted-foreground w-5 shrink-0 mt-0.5">
                {i + 1}.
              </span>
              <div>
                <p className="text-sm font-medium text-foreground">{m.title}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Tone of Voice */}
      <Section title="Tone of Voice ВкусВилла">
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <p className="text-xs font-semibold text-green-600 uppercase tracking-wide mb-2">Можно</p>
            <ul className="space-y-1.5">
              {TOV_DO.map((t) => (
                <li key={t} className="flex gap-2 text-sm text-foreground">
                  <span className="text-green-500 mt-0.5 shrink-0">+</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold text-red-500 uppercase tracking-wide mb-2">Нельзя</p>
            <ul className="space-y-1.5">
              {TOV_DONT.map((t) => (
                <li key={t} className="flex gap-2 text-sm text-foreground">
                  <span className="text-red-400 mt-0.5 shrink-0">−</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-base font-bold text-foreground mb-4 pb-2 border-b">{title}</h2>
      {children}
    </section>
  );
}

function Tag({ color, children }: { color: string; children: React.ReactNode }) {
  const colors: Record<string, string> = {
    blue: "bg-primary/10 text-primary",
    green: "bg-green-100 text-green-700",
    orange: "bg-orange-100 text-orange-700",
    purple: "bg-purple-100 text-purple-700",
  };
  return (
    <span className={`inline-block px-2 py-0.5 rounded-md text-xs font-semibold ${colors[color] ?? colors.blue}`}>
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
  type,
  tag,
  tagColor,
  formula,
  principles,
  avoid,
}: {
  type: string;
  tag: string;
  tagColor: string;
  formula: string[];
  principles: string[];
  avoid: string[];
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

function ModelCard({
  name,
  letters,
  example,
}: {
  name: string;
  letters: { letter: string; meaning: string }[];
  example: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-4 space-y-3">
      <div className="flex items-center gap-3">
        <span className="text-lg font-bold text-primary">{name}</span>
        <div className="flex gap-2 flex-wrap">
          {letters.map((l) => (
            <span key={l.letter} className="text-xs">
              <span className="font-bold text-foreground">{l.letter}</span>
              <span className="text-muted-foreground"> — {l.meaning}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="bg-muted/50 rounded-lg p-3">
        <p className="text-xs text-muted-foreground font-medium mb-1">Пример</p>
        <p className="text-sm text-foreground italic leading-relaxed">{example}</p>
      </div>
    </div>
  );
}

const LEADER_PRINCIPLES = [
  {
    title: "Скромность лидера",
    desc: "Концепция важнее эго. Решения принимаются не потому что «я так хочу», а потому что «так правильно для покупателя и команды».",
  },
  {
    title: "Уважение к человеку, а не к функции",
    desc: "Видеть в людях людей, а не их должность. Включённость начинается с этого.",
  },
  {
    title: "Честность и открытость",
    desc: "«Ошибка — это подарок»: не замалчивать, а разбирать и системно улучшать. Говорить правду — с командой, с покупателями, с собой.",
  },
  {
    title: "Автономность команды",
    desc: "Доверять людям принимать решения через ценности. Операторы поддержки решают без согласований — ориентируясь на концепцию.",
  },
  {
    title: "Мышление через клиента",
    desc: "В любом решении спрашивать: «А что здесь лучше для покупателя?». Финансы важны, но покупатель не должен из решения исчезнуть.",
  },
  {
    title: "Культура съедает стратегию",
    desc: "Как бы ты ни планировал — решающее значение имеет то, кто и как принимает решения каждый день.",
  },
];

const FEEDBACK_TYPES = [
  {
    type: "Признание",
    tag: "Закрепление",
    tagColor: "green",
    formula: ["Ситуация", "Действие", "Влияние", "Усиление"],
    principles: [
      "Говорить про конкретное действие",
      "Показывать влияние, а не просто факт",
      "Говорить вовремя",
      "Не смешивать с корректировкой",
    ],
    avoid: [
      "«Ты молодец» без конкретики",
      "«Ну это твоя работа»",
      "Обесценивание усилий",
      "Похвала «для галочки»",
    ],
  },
  {
    type: "Корректирующая ОС",
    tag: "Изменение поведения",
    tagColor: "orange",
    formula: ["Ситуация", "Поведение", "Влияние", "Ожидание"],
    principles: [
      "Фокус на поведении, а не личности",
      "Спокойно, через факт",
      "Фокус на улучшение, а не на ошибку",
      "Предложить альтернативу",
    ],
    avoid: [
      "Обвинение и «всегда/никогда»",
      "Переход на личность",
      "Давление: «должен», «нельзя»",
      "Несколько проблем сразу",
    ],
  },
  {
    type: "Поддерживающая ОС",
    tag: "Снятие напряжения",
    tagColor: "purple",
    formula: ["Факт/усилие", "Понимание", "Нормализация", "Следующий шаг"],
    principles: [
      "Сначала признать усилие или состояние",
      "Помочь увидеть следующий шаг",
      "Нормализовать без обесценивания",
      "Вернуть способность действовать",
    ],
    avoid: [
      "«Ничего страшного» (обесценивание)",
      "«Надо собраться» (давление)",
      "Сразу советы без признания",
      "Игнорировать состояние",
    ],
  },
];

const MODELS = [
  {
    name: "SBI",
    letters: [
      { letter: "S", meaning: "Situation (ситуация — когда это произошло)" },
      { letter: "B", meaning: "Behaviour (поведение — что именно сделал)" },
      { letter: "I", meaning: "Impact (влияние — что изменилось из-за этого)" },
    ],
    example:
      "«На встрече с командой маркетинга сегодня ты несколько раз перебивал коллег и говорил «это вообще не так». После этого разговор стал напряжённым, и обсуждение остановилось.»",
  },
  {
    name: "BOFF",
    letters: [
      { letter: "B", meaning: "Behaviour (поведение)" },
      { letter: "O", meaning: "Observation (что именно произошло)" },
      { letter: "F1", meaning: "Feeling (без обвинения)" },
      { letter: "F2", meaning: "Future (факт результата / что дальше)" },
    ],
    example:
      "«В чате сегодня ты написал «с этим невозможно работать». Я почувствовал напряжение, и после этого несколько человек вообще перестали писать.»",
  },
  {
    name: "OMRA",
    letters: [
      { letter: "O", meaning: "Observation (наблюдение)" },
      { letter: "M", meaning: "Meaning (смысл — как это воспринимается)" },
      { letter: "R", meaning: "Reaction (реакция)" },
      { letter: "A", meaning: "Alternative (как можно по-другому)" },
    ],
    example:
      "«На встречах ты часто сразу говоришь, что идея не подходит. Это воспринимается как критика до обсуждения. Из-за этого люди начинают меньше предлагать идеи. Давай сначала обсуждать вариант, а потом уже говорить, что можно улучшить.»",
  },
  {
    name: "Коучинговая модель",
    letters: [{ letter: "Вопрос", meaning: "не говорить, что неправильно — спросить, чтобы человек сам увидел" }],
    example:
      "«Как тебе кажется, всем комфортно успевать высказаться на встречах?» — человек сам приходит к осознанию, без давления.",
  },
];

const MISTAKES = [
  { title: "Обвинение", desc: "Фокус на личности, а не поведении: «ты безответственный», «ты непрофессионален»" },
  { title: "Обобщения", desc: "«Постоянно», «всегда», «никогда» — вызывает защитную реакцию, невозможно опровергнуть" },
  { title: "Давление", desc: "«Должен», «нельзя», «обязан» — не оставляет пространства для мышления и выбора" },
  { title: "Оценка вместо факта", desc: "«Это плохая работа» — нет конкретного поведения, непонятно что менять" },
  { title: "Несколько проблем сразу", desc: "Человек не понимает, что именно исправлять в первую очередь" },
  { title: "Без конкретики", desc: "«Нужно быть проактивнее», «работай лучше» — нет привязки к конкретной ситуации" },
  { title: "Сравнение с другими", desc: "Обесценивает, вызывает защиту: «посмотри как Иван делает»" },
  { title: "Обесценивание усилий", desc: "«Ну это твоя работа», «это минимум» — убивает мотивацию" },
  { title: "Скрытая агрессия", desc: "«Интересный подход, конечно», «ожидаемо» — яд в мягкой упаковке" },
  { title: "Совет вместо ОС", desc: "Нет анализа поведения — сразу «как надо». Человек не понимает, почему меняться" },
];

const TOV_DO = [
  "Живой, человечный язык — как говорят люди",
  "Люди и их интересы на первом месте",
  "Конкретика: конкретная ситуация, конкретное поведение",
  "Уважение без формализма",
  "Прямой разговор без давления",
  "Фокус на быть полезным",
  "Экономия времени — без флуда",
];

const TOV_DONT = [
  "Канцелярит и корпоративные штампы",
  "«Ты должен», «так нельзя», «это плохо»",
  "«Ты слабый», «это непрофессионально»",
  "Сравнения с другими сотрудниками",
  "Обобщения «всегда / никогда / постоянно»",
  "Оценки личности вместо поведения",
];
