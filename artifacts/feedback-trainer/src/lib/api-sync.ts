const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

export const USER_ID_KEY = "vv_user_id";

export function getUserId(): string | null {
  return localStorage.getItem(USER_ID_KEY);
}

export async function registerUser(data: {
  name: string;
  email: string;
  department: string;
  subdivision: string;
  role: "leader" | "member";
}): Promise<string | null> {
  try {
    const res = await fetch(`${BASE}/api/users/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) return null;
    const json = await res.json() as { userId: string };
    localStorage.setItem(USER_ID_KEY, json.userId);
    return json.userId;
  } catch {
    return null;
  }
}

export async function syncProgress(patch: {
  theoryStep?: string;
  theoryDone?: boolean;
  learnDone?: boolean;
  practiceDone?: boolean;
  freeDone?: boolean;
  practiceCount?: number;
  practiceAvgScore?: number;
}): Promise<void> {
  const userId = getUserId();
  if (!userId) return;
  try {
    await fetch(`${BASE}/api/users/${userId}/progress`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
  } catch {
  }
}
