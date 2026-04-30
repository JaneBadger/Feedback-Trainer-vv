import { createContext, useContext, useState, useEffect } from "react";

export type UserRole = "leader" | "member";

interface RoleContextValue {
  role: UserRole;
  setRole: (r: UserRole) => void;
}

const RoleContext = createContext<RoleContextValue>({
  role: "leader",
  setRole: () => {},
});

const STORAGE_KEY = "vv_role";

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole>("leader");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "member" || saved === "leader") {
      setRoleState(saved);
    }
  }, []);

  const setRole = (r: UserRole) => {
    setRoleState(r);
    localStorage.setItem(STORAGE_KEY, r);
  };

  return (
    <RoleContext.Provider value={{ role, setRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  return useContext(RoleContext);
}
