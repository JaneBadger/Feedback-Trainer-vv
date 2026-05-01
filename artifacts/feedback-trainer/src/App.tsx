import { Switch, Route, Router as WouterRouter, Link, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useState, useEffect } from "react";
import HomePage from "@/pages/home";
import LearnPage from "@/pages/learn";
import PracticePage from "@/pages/practice";
import FreePage from "@/pages/free";
import TheoryPage from "@/pages/theory";
import TheoryCompletePage from "@/pages/theory-complete";
import DashboardPage from "@/pages/dashboard";
import AdminPage from "@/pages/admin";
import NotFound from "@/pages/not-found";
import RegisterModal from "@/components/RegisterModal";
import { RoleProvider, useRole, type UserRole } from "@/contexts/role-context";
import { readProgress } from "@/lib/progress";
import { getUserId } from "@/lib/api-sync";

const queryClient = new QueryClient();

function NavLink({
  href,
  children,
  locked,
}: {
  href: string;
  children: React.ReactNode;
  locked?: boolean;
}) {
  const [location] = useLocation();
  const isActive = location === href;

  if (locked) {
    return (
      <span
        title="Сначала пройди предыдущий этап"
        className="text-sm font-medium px-3 py-1.5 rounded-lg text-muted-foreground/40 cursor-not-allowed select-none"
      >
        {children}
      </span>
    );
  }
  return (
    <Link
      href={href}
      className={`text-sm font-medium transition-colors px-3 py-1.5 rounded-lg ${
        isActive
          ? "bg-primary/10 text-primary"
          : "text-muted-foreground hover:text-foreground hover:bg-muted"
      }`}
    >
      {children}
    </Link>
  );
}

function Nav() {
  const { role } = useRole();
  const p = readProgress(role);
  return (
    <nav className="flex items-center gap-1">
      <NavLink href="/theory">Теория</NavLink>
      <NavLink href="/learn"     locked={!p.theoryDone}>Обучение</NavLink>
      <NavLink href="/practice"  locked={!p.learnDone}>Практика</NavLink>
      <NavLink href="/free"      locked={!p.practiceDone}>Свой кейс</NavLink>
      <NavLink href="/dashboard">Прогресс</NavLink>
    </nav>
  );
}

function RoleToggle() {
  const { role, setRole } = useRole();
  const [, navigate] = useLocation();
  const options: { value: UserRole; label: string }[] = [
    { value: "leader", label: "Я лидер" },
    { value: "member", label: "Я сотрудник" },
  ];
  return (
    <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-muted border border-border">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => {
            if (o.value !== role) {
              setRole(o.value);
              navigate("/");
            }
          }}
          className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
            role === o.value
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Layout({ children }: { children: React.ReactNode }) {
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    if (!getUserId()) {
      setShowRegister(true);
    }
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 10L5 7L7 9L10 5L12 7" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <span className="font-semibold text-foreground text-sm">Тренажёр ОС ВВ</span>
          </Link>
          <Nav />
          <RoleToggle />
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t bg-card/60">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between text-xs text-muted-foreground">
          <span>(с) Команда обучения офиса</span>
          <Link
            href="/admin"
            className="px-2.5 py-1 rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground/60 hover:text-muted-foreground"
          >
            Для администратора
          </Link>
        </div>
      </footer>
      {showRegister && <RegisterModal onDone={() => setShowRegister(false)} />}
    </div>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/theory" component={TheoryPage} />
      <Route path="/theory-complete" component={TheoryCompletePage} />
      <Route path="/learn" component={LearnPage} />
      <Route path="/practice" component={PracticePage} />
      <Route path="/free" component={FreePage} />
      <Route path="/dashboard" component={DashboardPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <RoleProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Switch>
              <Route path="/admin" component={AdminPage} />
              <Route>
                <Layout>
                  <Router />
                </Layout>
              </Route>
            </Switch>
          </WouterRouter>
        </RoleProvider>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
