import { useState } from "react";
import { useRole } from "../contexts/role-context";
import { registerUser } from "../lib/api-sync";

interface Props {
  onDone: () => void;
}

const DEPARTMENTS = [
  "Розница",
  "Офис",
  "Маркетинг",
  "Технологии",
  "Финансы",
  "HR",
  "Логистика",
  "Продукт",
  "Юридический",
  "Другое",
];

export default function RegisterModal({ onDone }: Props) {
  const { role } = useRole();
  const [form, setForm] = useState({
    name: "",
    email: "",
    department: "",
    subdivision: "",
    role: role as "leader" | "member",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.department || !form.subdivision) {
      setError("Пожалуйста, заполни все поля");
      return;
    }
    setLoading(true);
    setError("");
    const userId = await registerUser(form);
    setLoading(false);
    if (!userId) {
      setError("Ошибка при регистрации. Попробуй ещё раз.");
      return;
    }
    onDone();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative bg-card rounded-2xl border border-border shadow-2xl w-full max-w-md p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-foreground">Добро пожаловать!</h2>
          <p className="text-sm text-muted-foreground">
            Представься, чтобы начать обучение и сохранить свой прогресс
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wide">
              Имя и фамилия
            </label>
            <input
              type="text"
              placeholder="Иван Иванов"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wide">
              Рабочая почта
            </label>
            <input
              type="email"
              placeholder="ivan@vkusvill.ru"
              value={form.email}
              onChange={(e) => set("email", e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground uppercase tracking-wide">
                Отдел
              </label>
              <select
                value={form.department}
                onChange={(e) => set("department", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              >
                <option value="">Выбери отдел</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-foreground uppercase tracking-wide">
                Подразделение
              </label>
              <input
                type="text"
                placeholder="Команда / Отдел"
                value={form.subdivision}
                onChange={(e) => set("subdivision", e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-foreground uppercase tracking-wide">
              Роль
            </label>
            <div className="flex gap-2">
              {(["leader", "member"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => set("role", r)}
                  className={`flex-1 py-2 rounded-xl text-sm font-semibold border transition-all ${
                    form.role === r
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-foreground border-border hover:border-primary/40"
                  }`}
                >
                  {r === "leader" ? "Я лидер" : "Я сотрудник"}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-500">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all disabled:opacity-60"
          >
            {loading ? "Сохраняем..." : "Начать обучение →"}
          </button>
        </form>
      </div>
    </div>
  );
}
