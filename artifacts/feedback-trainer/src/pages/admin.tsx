import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Area, AreaChart,
} from "recharts";

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

interface Stats {
  total: number;
  funnel: {
    registered: number;
    started: number;
    theoryDone: number;
    learnDone: number;
    practiceDone: number;
    freeDone: number;
  };
  byDepartment: Array<{ name: string; count: number }>;
  bySubdivision: Array<{ name: string; count: number }>;
  byRole: Array<{ role: string; count: number }>;
  recentUsers: Array<{
    id: string;
    name: string;
    email: string;
    department: string;
    subdivision: string;
    role: string;
    createdAt: string;
    lastActive: string;
    theoryStep: string;
    theoryDone: boolean;
    learnDone: boolean;
    practiceDone: boolean;
    freeDone: boolean;
    practiceCount: number;
    practiceAvgScore: number;
  }>;
  registrationsOverTime: Array<{ day: string; count: number }>;
  avgPracticeScore: number;
}

function StatCard({ label, value, sub, color }: { label: string; value: number | string; sub?: string; color?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-1">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className={`text-3xl font-bold ${color ?? "text-foreground"}`}>{value}</p>
      {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

function FunnelBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-sm">
        <span className="text-foreground font-medium">{label}</span>
        <span className="font-bold text-foreground">{value} <span className="text-muted-foreground font-normal text-xs">({pct}%)</span></span>
      </div>
      <div className="h-3 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}

function progressStepLabel(u: Stats["recentUsers"][number]) {
  if (u.freeDone) return "✅ Завершил всё";
  if (u.practiceDone) return "🟢 Практика";
  if (u.learnDone) return "🟡 Обучение";
  if (u.theoryDone) return "🟠 Теория";
  if (u.theoryStep !== "intro") return "🔵 Начал теорию";
  return "⚪ Зарегистрирован";
}

export default function AdminPage() {
  const [key, setKey] = useState(() => sessionStorage.getItem("vv_admin_key") ?? "");
  const [inputKey, setInputKey] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [search, setSearch] = useState("");

  const authed = !!key && stats !== null;

  const fetchStats = async (k: string) => {
    setLoading(true);
    setAuthError(false);
    try {
      const res = await fetch(`${BASE}/api/admin/stats?key=${encodeURIComponent(k)}`);
      if (res.status === 401) {
        setAuthError(true);
        setKey("");
        sessionStorage.removeItem("vv_admin_key");
        return;
      }
      const data = await res.json() as Stats;
      setStats(data);
      setKey(k);
      sessionStorage.setItem("vv_admin_key", k);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (key) fetchStats(key);
  }, []);

  if (!authed) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-card rounded-2xl border border-border p-8 w-full max-w-sm space-y-5 shadow-lg">
          <div className="text-center space-y-2">
            <div className="text-3xl">🔐</div>
            <h1 className="text-xl font-bold">Панель администратора</h1>
            <p className="text-sm text-muted-foreground">Введи ключ доступа для просмотра аналитики</p>
          </div>
          <form
            onSubmit={(e) => { e.preventDefault(); fetchStats(inputKey); }}
            className="space-y-3"
          >
            <input
              type="password"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              placeholder="Ключ доступа"
              className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
            />
            {authError && (
              <p className="text-sm text-red-500 text-center">Неверный ключ</p>
            )}
            <button
              type="submit"
              disabled={loading || !inputKey}
              className="w-full py-2 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all disabled:opacity-50"
            >
              {loading ? "Загрузка..." : "Войти"}
            </button>
          </form>
          <a
            href={BASE + "/"}
            className="block text-center text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← На главную
          </a>
        </div>
      </div>
    );
  }

  const { funnel, byDepartment, bySubdivision, byRole, recentUsers, registrationsOverTime, avgPracticeScore } = stats;

  const funnelSteps = [
    { label: "Зарегистрировались", value: funnel.registered, color: "#7c3aed" },
    { label: "Начали теорию", value: funnel.started, color: "#6d28d9" },
    { label: "Завершили теорию", value: funnel.theoryDone, color: "#2563eb" },
    { label: "Завершили обучение", value: funnel.learnDone, color: "#0891b2" },
    { label: "Прошли практику", value: funnel.practiceDone, color: "#059669" },
    { label: "Свободный режим", value: funnel.freeDone, color: "#16a34a" },
  ];

  const filteredUsers = recentUsers.filter((u) => {
    if (!search) return true;
    const s = search.toLowerCase();
    return u.name.toLowerCase().includes(s) || u.email.toLowerCase().includes(s) || u.department.toLowerCase().includes(s);
  });

  const leaderCount = byRole.find((r) => r.role === "leader")?.count ?? 0;
  const memberCount = byRole.find((r) => r.role === "member")?.count ?? 0;

  const completionRate = funnel.registered > 0 ? Math.round((funnel.theoryDone / funnel.registered) * 100) : 0;

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="border-b bg-card px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-white text-sm font-bold">А</div>
          <div>
            <h1 className="font-bold text-foreground">Тренажёр ОС ВВ — Аналитика</h1>
            <p className="text-xs text-muted-foreground">Данные в реальном времени</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchStats(key)}
            disabled={loading}
            className="px-4 py-2 rounded-xl bg-primary/10 text-primary text-sm font-semibold hover:bg-primary/20 transition-all disabled:opacity-50"
          >
            {loading ? "Обновление..." : "↻ Обновить"}
          </button>
          <a
            href={BASE + "/"}
            className="px-4 py-2 rounded-xl border border-border text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
          >
            ← На главную
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Всего участников" value={funnel.registered} color="text-primary" />
          <StatCard label="Завершили теорию" value={funnel.theoryDone} sub={`${completionRate}% от зарег.`} color="text-blue-600" />
          <StatCard label="Прошли практику" value={funnel.practiceDone} sub={funnel.registered > 0 ? `${Math.round(funnel.practiceDone / funnel.registered * 100)}% от зарег.` : ""} color="text-emerald-600" />
          <StatCard label="Средний балл практики" value={avgPracticeScore > 0 ? `${avgPracticeScore.toFixed(1)}/5` : "—"} sub="по всем участникам" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard label="Лидеры" value={leaderCount} sub="роль «Я лидер»" />
          <StatCard label="Сотрудники" value={memberCount} sub="роль «Я сотрудник»" />
          <StatCard label="Активны сегодня" value={recentUsers.filter((u) => {
            const d = new Date(u.lastActive);
            const today = new Date();
            return d.toDateString() === today.toDateString();
          }).length} sub="последнее действие сегодня" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
            <h2 className="font-bold text-foreground">Воронка прогресса</h2>
            <div className="space-y-3">
              {funnelSteps.map((s) => (
                <FunnelBar key={s.label} label={s.label} value={s.value} max={funnel.registered} color={s.color} />
              ))}
            </div>
          </div>

          <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
            <h2 className="font-bold text-foreground">Регистрации по дням</h2>
            {registrationsOverTime.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={registrationsOverTime}>
                  <defs>
                    <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} tickFormatter={(v) => new Date(v).toLocaleDateString("ru", { day: "numeric", month: "short" })} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip labelFormatter={(v) => new Date(v as string).toLocaleDateString("ru", { day: "numeric", month: "long" })} formatter={(v) => [v, "Регистраций"]} />
                  <Area type="monotone" dataKey="count" stroke="#7c3aed" fill="url(#areaGrad)" strokeWidth={2} dot={{ r: 4, fill: "#7c3aed" }} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">
                Данных пока нет
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
            <h2 className="font-bold text-foreground">По отделам</h2>
            {byDepartment.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={byDepartment} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
                  <Tooltip formatter={(v) => [v, "Участников"]} />
                  <Bar dataKey="count" fill="#7c3aed" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Данных пока нет</div>
            )}
          </div>

          <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
            <h2 className="font-bold text-foreground">По подразделениям</h2>
            {bySubdivision.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={bySubdivision.slice(0, 10)} layout="vertical" margin={{ left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f0f0f0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={100} />
                  <Tooltip formatter={(v) => [v, "Участников"]} />
                  <Bar dataKey="count" fill="#0891b2" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground text-sm">Данных пока нет</div>
            )}
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-foreground">Участники ({filteredUsers.length})</h2>
            <input
              type="text"
              placeholder="Поиск по имени, почте, отделу..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 w-64"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-muted-foreground uppercase">Имя</th>
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-muted-foreground uppercase">Почта</th>
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-muted-foreground uppercase">Отдел</th>
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-muted-foreground uppercase">Роль</th>
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-muted-foreground uppercase">Прогресс</th>
                  <th className="text-left py-2 pr-4 text-xs font-semibold text-muted-foreground uppercase">Практика</th>
                  <th className="text-left py-2 text-xs font-semibold text-muted-foreground uppercase">Активность</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                    <td className="py-2.5 pr-4 font-medium text-foreground whitespace-nowrap">{u.name}</td>
                    <td className="py-2.5 pr-4 text-muted-foreground">{u.email}</td>
                    <td className="py-2.5 pr-4 text-muted-foreground whitespace-nowrap">{u.department}</td>
                    <td className="py-2.5 pr-4">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${u.role === "leader" ? "bg-purple-100 text-purple-700" : "bg-blue-100 text-blue-700"}`}>
                        {u.role === "leader" ? "Лидер" : "Сотрудник"}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 whitespace-nowrap">{progressStepLabel(u)}</td>
                    <td className="py-2.5 pr-4">
                      {u.practiceCount > 0 ? (
                        <span className="text-muted-foreground">{u.practiceCount} попыток · {u.practiceAvgScore}/5</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="py-2.5 text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(u.lastActive).toLocaleDateString("ru", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-muted-foreground">Нет данных</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
