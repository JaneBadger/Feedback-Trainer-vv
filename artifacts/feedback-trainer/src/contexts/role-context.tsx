import { createContext, useContext, useState, useEffect } from "react";

export type UserRole = "leader" | "member";

interface RoleContextValue {
  role: UserRole;
  setRole: (r: UserRole) => void;
  roleChosen: boolean;
  chooseRole: (r: UserRole) => void;
}

const RoleContext = createContext<RoleContextValue>({
  role: "leader",
  setRole: () => {},
  roleChosen: false,
  chooseRole: () => {},
});

const STORAGE_KEY = "vv_role";
const CHOSEN_KEY = "vv_role_chosen";

export function RoleProvider({ children }: { children: React.ReactNode }) {
  const [role, setRoleState] = useState<UserRole>("leader");
  const [roleChosen, setRoleChosen] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "member" || saved === "leader") {
      setRoleState(saved);
    }
    const chosen = localStorage.getItem(CHOSEN_KEY);
    if (chosen === "1") setRoleChosen(true);
  }, []);

  const setRole = (r: UserRole) => {
    setRoleState(r);
    localStorage.setItem(STORAGE_KEY, r);
  };

  const chooseRole = (r: UserRole) => {
    setRoleState(r);
    setRoleChosen(true);
    localStorage.setItem(STORAGE_KEY, r);
    localStorage.setItem(CHOSEN_KEY, "1");
  };

  return (
    <RoleContext.Provider value={{ role, setRole, roleChosen, chooseRole }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  return useContext(RoleContext);
}
