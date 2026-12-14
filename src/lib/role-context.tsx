import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ROLES, MODULES, permissionMatrix, clubs, type RoleId, type Perm } from "./mock-data";
import { sessionActions } from "./session-store";

interface RoleCtx {
  roleId: RoleId;
  role: (typeof ROLES)[number];
  setRole: (r: RoleId) => void;
  perm: (module: (typeof MODULES)[number]) => Perm;
  visibleClubIds: string[];
  clubScoped: boolean;
  ownClubId: string | null;
  canAccessClub: (clubId: string) => boolean;
}

const Ctx = createContext<RoleCtx | null>(null);
const KEY = "rfsis-role";

export function RoleProvider({
  children,
  initialRole = "analyst",
}: {
  children: ReactNode;
  initialRole?: RoleId;
}) {
  const [roleId, setRoleId] = useState<RoleId>(initialRole);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem(KEY) as RoleId | null;
    const nextRole = saved && ROLES.some((r) => r.id === saved) ? saved : initialRole;
    if (saved && ROLES.some((r) => r.id === saved)) {
      setRoleId(saved);
    }
    sessionActions.syncSessionForRole(nextRole);
  }, [initialRole]);

  const setRole = (r: RoleId) => {
    setRoleId(r);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(KEY, r);
      sessionActions.syncSessionForRole(r);
    }
  };

  const role = ROLES.find((r) => r.id === roleId)!;
  const clubScoped = roleId === "finance" || roleId === "club-mgmt";
  const visibleClubIds = clubScoped ? ["kcf"] : clubs.map((c) => c.id);
  const ownClubId = clubScoped ? "kcf" : null;
  const canAccessClub = (clubId: string) => visibleClubIds.includes(clubId);

  const perm = (module: (typeof MODULES)[number]) =>
    permissionMatrix[roleId][MODULES.indexOf(module)];

  return (
    <Ctx.Provider
      value={{
        roleId,
        role,
        setRole,
        perm,
        visibleClubIds,
        clubScoped,
        ownClubId,
        canAccessClub,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useRole() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useRole must be used inside RoleProvider");
  return v;
}
