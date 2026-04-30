import type { UserRole } from "@/contexts/role-context";

export function theoryKey(role: UserRole) { return `vv_theory_v2_${role}`; }
export function learnKey(role: UserRole)   { return `vv_learn_done_${role}`; }
export function practiceKey(role: UserRole){ return `vv_practice_done_${role}`; }

export interface Progress {
  theoryStarted: boolean;
  theoryDone: boolean;
  learnDone: boolean;
  practiceDone: boolean;
}

export function readProgress(role: UserRole): Progress {
  let theoryStarted = false;
  let theoryDone = false;
  try {
    const raw = localStorage.getItem(theoryKey(role));
    if (raw) {
      const parsed = JSON.parse(raw);
      theoryStarted = true;
      theoryDone = parsed.step === "done";
    }
  } catch {}
  const learnDone   = localStorage.getItem(learnKey(role)) === "1";
  const practiceDone= localStorage.getItem(practiceKey(role)) === "1";
  return { theoryStarted, theoryDone, learnDone, practiceDone };
}

export interface NextStep { path: string; label: string; isFirst: boolean }

export function getNextStep(p: Progress): NextStep {
  if (!p.theoryStarted) return { path: "/theory", label: "Начать с теории",            isFirst: true  };
  if (!p.theoryDone)    return { path: "/theory", label: "Продолжить теорию",           isFirst: false };
  if (!p.learnDone)     return { path: "/learn",  label: "Продолжить микрообучение",    isFirst: false };
  if (!p.practiceDone)  return { path: "/practice",label: "Продолжить практику кейсов", isFirst: false };
  return               { path: "/free",   label: "Разобрать свою ситуацию",           isFirst: false };
}
