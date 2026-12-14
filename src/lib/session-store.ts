import { useSyncExternalStore } from "react";
import { ROLES, type RoleId } from "./mock-data";

export type DemoSessionStatus = "Active" | "Expired" | "Terminated";

export interface DemoSessionRecord {
  id: string;
  username: string;
  fullName: string;
  roleId: RoleId;
  roleName: string;
  clubOrOrg: string;
  loginAt: string;
  lastActivityAt: string;
  device: string;
  browser: string;
  ipAddress: string;
  status: DemoSessionStatus;
  terminatedAt?: string;
  terminatedBy?: string;
  terminationReason?: string;
  /** Explicitly identifies demonstration prototype records */
  isSimulatedDemo: true;
}

export interface DemoSessionActivity {
  id: string;
  sessionId: string;
  username: string;
  event: string;
  detail: string;
  occurredAt: string;
}

interface SessionStoreSnapshot {
  sessions: DemoSessionRecord[];
  activities: DemoSessionActivity[];
  currentSessionId: string;
}

const STORAGE_KEY = "rfsis-proto-sessions-v1";

/**
 * Clearly identified demonstration session records across the 6 RFSIS user roles
 * for the Academic Prototype Session Management Control UI.
 */
const INITIAL_DEMO_SESSIONS: DemoSessionRecord[] = [
  {
    id: "demo-sess-01",
    username: "grace.ingabire",
    fullName: "Grace Ingabire",
    roleId: "analyst",
    roleName: "Rwanda Premier League Analyst",
    clubOrOrg: "Rwanda Premier League",
    loginAt: "2026-12-13 08:12",
    lastActivityAt: "2026-12-13 15:20",
    device: "Desktop · Windows 11",
    browser: "Google Chrome",
    ipAddress: "10.12.4.21 (Demo)",
    status: "Active",
    isSimulatedDemo: true,
  },
  {
    id: "demo-sess-02",
    username: "patrick.habimana",
    fullName: "Patrick Habimana",
    roleId: "compliance",
    roleName: "Licensing / Compliance Officer",
    clubOrOrg: "FERWAFA Licensing",
    loginAt: "2026-12-13 07:55",
    lastActivityAt: "2026-12-13 15:18",
    device: "Desktop · Windows 11",
    browser: "Microsoft Edge",
    ipAddress: "10.12.4.33 (Demo)",
    status: "Active",
    isSimulatedDemo: true,
  },
  {
    id: "demo-sess-03",
    username: "aline.uwase",
    fullName: "Aline Uwase",
    roleId: "finance",
    roleName: "Club Finance Officer",
    clubOrOrg: "Kigali City FC (AS Kigali)",
    loginAt: "2026-12-13 09:40",
    lastActivityAt: "2026-12-13 15:12",
    device: "Mobile · iPhone (iOS)",
    browser: "Apple Safari",
    ipAddress: "196.12.8.4 (Demo)",
    status: "Active",
    isSimulatedDemo: true,
  },
  {
    id: "demo-sess-04",
    username: "aline.uwase",
    fullName: "Aline Uwase",
    roleId: "finance",
    roleName: "Club Finance Officer",
    clubOrOrg: "Kigali City FC (AS Kigali)",
    loginAt: "2026-12-12 14:15",
    lastActivityAt: "2026-12-12 17:45",
    device: "Desktop · Windows",
    browser: "Google Chrome",
    ipAddress: "196.12.8.12 (Demo)",
    status: "Active",
    isSimulatedDemo: true,
  },
  {
    id: "demo-sess-05",
    username: "eric.ndayisaba",
    fullName: "Eric Ndayisaba",
    roleId: "club-mgmt",
    roleName: "Club Management / Reviewer",
    clubOrOrg: "Kigali City FC (AS Kigali)",
    loginAt: "2026-12-13 10:05",
    lastActivityAt: "2026-12-13 14:30",
    device: "Tablet · iPadOS",
    browser: "Apple Safari",
    ipAddress: "196.12.8.9 (Demo)",
    status: "Active",
    isSimulatedDemo: true,
  },
  {
    id: "demo-sess-06",
    username: "kevin.mugabo",
    fullName: "Kevin Mugabo",
    roleId: "admin",
    roleName: "System Administrator",
    clubOrOrg: "IT Services",
    loginAt: "2026-12-13 07:30",
    lastActivityAt: "2026-12-13 15:25",
    device: "Desktop · Linux",
    browser: "Mozilla Firefox",
    ipAddress: "10.12.1.2 (Demo)",
    status: "Active",
    isSimulatedDemo: true,
  },
  {
    id: "demo-sess-07",
    username: "jules.karangwa",
    fullName: "Jules Karangwa",
    roleId: "executive",
    roleName: "Executive Management",
    clubOrOrg: "Rwanda Premier League",
    loginAt: "2026-12-11 09:00",
    lastActivityAt: "2026-12-11 11:30",
    device: "Desktop · macOS",
    browser: "Apple Safari",
    ipAddress: "10.12.4.10 (Demo)",
    status: "Expired",
    terminationReason: "Simulated idle timeout after 30 minutes of inactivity",
    isSimulatedDemo: true,
  },
  {
    id: "demo-sess-08",
    username: "eric.ndayisaba",
    fullName: "Eric Ndayisaba",
    roleId: "club-mgmt",
    roleName: "Club Management / Reviewer",
    clubOrOrg: "Kigali City FC (AS Kigali)",
    loginAt: "2026-12-10 16:00",
    lastActivityAt: "2026-12-10 16:40",
    device: "Mobile · Android",
    browser: "Google Chrome",
    ipAddress: "41.186.22.7 (Demo)",
    status: "Terminated",
    terminatedAt: "2026-12-10 16:45",
    terminatedBy: "Kevin Mugabo (System Administrator)",
    terminationReason: "Simulated admin termination on unrecognized mobile login",
    isSimulatedDemo: true,
  },
];

const INITIAL_ACTIVITIES: DemoSessionActivity[] = [
  {
    id: "act-01",
    sessionId: "demo-sess-02",
    username: "patrick.habimana",
    event: "Assessment Finding Recorded",
    detail: "Reviewed Kigali City FC audited statements under Art. 17.2",
    occurredAt: "2026-12-13 15:18",
  },
  {
    id: "act-02",
    sessionId: "demo-sess-03",
    username: "aline.uwase",
    event: "Session Login (Demo)",
    detail: "Signed in as Club Finance Officer (Kigali City FC / AS Kigali)",
    occurredAt: "2026-12-13 09:40",
  },
  {
    id: "act-03",
    sessionId: "demo-sess-07",
    username: "jules.karangwa",
    event: "Session Expired (Simulated)",
    detail: "Idle timeout reached after 30 minutes",
    occurredAt: "2026-12-11 12:00",
  },
  {
    id: "act-04",
    sessionId: "demo-sess-08",
    username: "eric.ndayisaba",
    event: "Session Terminated (Simulated)",
    detail: "Terminated by System Administrator Kevin Mugabo",
    occurredAt: "2026-12-10 16:45",
  },
];

const SERVER_SNAPSHOT: SessionStoreSnapshot = {
  sessions: INITIAL_DEMO_SESSIONS,
  activities: INITIAL_ACTIVITIES,
  currentSessionId: "demo-sess-01",
};

let snapshot: SessionStoreSnapshot = SERVER_SNAPSHOT;
let hydrated = false;

function ensureHydrated() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      snapshot = JSON.parse(raw) as SessionStoreSnapshot;
    }
  } catch {
    snapshot = SERVER_SNAPSHOT;
  }
}

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  ensureHydrated();
  listeners.add(l);
  return () => listeners.delete(l);
};

function persist(next: SessionStoreSnapshot) {
  snapshot = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  emit();
}

function nowStamp(): string {
  const d = new Date();
  return `${d.toISOString().slice(0, 10)} ${d.toTimeString().slice(0, 5)}`;
}

function getBrowserContextInfo(): { browser: string; device: string } {
  if (typeof navigator === "undefined") {
    return { browser: "Browser Prototype", device: "Desktop" };
  }
  const ua = navigator.userAgent || "";
  const browser = ua.includes("Edg/")
    ? "Microsoft Edge"
    : ua.includes("Chrome/")
      ? "Google Chrome"
      : ua.includes("Firefox/")
        ? "Mozilla Firefox"
        : ua.includes("Safari/")
          ? "Apple Safari"
          : "Web Browser";
  const os = ua.includes("Windows")
    ? "Windows"
    : ua.includes("iPhone")
      ? "iPhone (iOS)"
      : ua.includes("Android")
        ? "Android"
        : ua.includes("Mac OS X")
          ? "macOS"
          : "Desktop";
  return { browser, device: `This Device · ${os}` };
}

export function usernameForRole(roleId: RoleId): string {
  const r = ROLES.find((x) => x.id === roleId);
  return r ? r.user.toLowerCase().replace(/\s+/g, ".") : "user";
}

export const sessionActions = {
  syncSessionForRole(roleId: RoleId) {
    ensureHydrated();
    const r = ROLES.find((x) => x.id === roleId);
    if (!r) return;
    const uname = usernameForRole(roleId);
    const existingActive = snapshot.sessions.find(
      (s) => s.username === uname && s.status === "Active",
    );
    if (existingActive) {
      persist({
        ...snapshot,
        currentSessionId: existingActive.id,
        sessions: snapshot.sessions.map((s) =>
          s.id === existingActive.id ? { ...s, lastActivityAt: nowStamp() } : s,
        ),
      });
      return;
    }

    const client = getBrowserContextInfo();
    const stamp = nowStamp();
    const newId = `demo-sess-${Date.now().toString(36)}`;
    const newSess: DemoSessionRecord = {
      id: newId,
      username: uname,
      fullName: r.user,
      roleId: r.id,
      roleName: r.name,
      clubOrOrg: r.org === "Kigali City FC" ? "Kigali City FC (AS Kigali)" : r.org,
      loginAt: stamp,
      lastActivityAt: stamp,
      device: client.device,
      browser: client.browser,
      ipAddress: "Browser Local Session (Demo)",
      status: "Active",
      isSimulatedDemo: true,
    };

    persist({
      ...snapshot,
      currentSessionId: newId,
      sessions: [newSess, ...snapshot.sessions],
      activities: [
        {
          id: `act-${Date.now().toString(36)}`,
          sessionId: newId,
          username: uname,
          event: "Session Started (Demo)",
          detail: `Activated ${r.name} session in prototype`,
          occurredAt: stamp,
        },
        ...snapshot.activities,
      ],
    });
  },

  terminateSession(sessionId: string, actorName: string, reason = "Terminated in prototype UI") {
    ensureHydrated();
    const target = snapshot.sessions.find((s) => s.id === sessionId);
    if (!target || target.status !== "Active") return;
    const stamp = nowStamp();
    persist({
      ...snapshot,
      sessions: snapshot.sessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              status: "Terminated",
              terminatedAt: stamp,
              terminatedBy: actorName,
              terminationReason: reason,
            }
          : s,
      ),
      activities: [
        {
          id: `act-${Date.now().toString(36)}`,
          sessionId,
          username: target.username,
          event: "Session Terminated (Simulated)",
          detail: `${reason} by ${actorName}`,
          occurredAt: stamp,
        },
        ...snapshot.activities,
      ],
    });
  },

  terminateAllUserSessions(username: string, actorName: string) {
    ensureHydrated();
    const stamp = nowStamp();
    const affected = snapshot.sessions.filter(
      (s) => s.username === username && s.status === "Active",
    );
    if (affected.length === 0) return 0;

    persist({
      ...snapshot,
      sessions: snapshot.sessions.map((s) =>
        s.username === username && s.status === "Active"
          ? {
              ...s,
              status: "Terminated",
              terminatedAt: stamp,
              terminatedBy: actorName,
              terminationReason: `All sessions for ${username} terminated by administrator`,
            }
          : s,
      ),
      activities: [
        {
          id: `act-${Date.now().toString(36)}`,
          sessionId: affected[0]!.id,
          username,
          event: "Bulk Termination (Simulated)",
          detail: `${affected.length} active session(s) terminated by ${actorName}`,
          occurredAt: stamp,
        },
        ...snapshot.activities,
      ],
    });
    return affected.length;
  },

  simulateExpireSession(sessionId: string, actorName: string) {
    ensureHydrated();
    const target = snapshot.sessions.find((s) => s.id === sessionId);
    if (!target || target.status !== "Active") return;
    const stamp = nowStamp();
    persist({
      ...snapshot,
      sessions: snapshot.sessions.map((s) =>
        s.id === sessionId
          ? {
              ...s,
              status: "Expired",
              terminationReason: `Simulated timeout expiration triggered by ${actorName}`,
            }
          : s,
      ),
      activities: [
        {
          id: `act-${Date.now().toString(36)}`,
          sessionId,
          username: target.username,
          event: "Session Expired (Simulated)",
          detail: `Simulated inactivity timeout for ${target.username}`,
          occurredAt: stamp,
        },
        ...snapshot.activities,
      ],
    });
  },

  logoutOtherOwnSessions(username: string, currentSessionId: string, actorName: string): number {
    ensureHydrated();
    const stamp = nowStamp();
    const others = snapshot.sessions.filter(
      (s) => s.username === username && s.id !== currentSessionId && s.status === "Active",
    );
    if (others.length === 0) return 0;

    persist({
      ...snapshot,
      sessions: snapshot.sessions.map((s) =>
        s.username === username && s.id !== currentSessionId && s.status === "Active"
          ? {
              ...s,
              status: "Terminated",
              terminatedAt: stamp,
              terminatedBy: actorName,
              terminationReason: "Simulated logout from other devices by session owner",
            }
          : s,
      ),
      activities: [
        {
          id: `act-${Date.now().toString(36)}`,
          sessionId: currentSessionId,
          username,
          event: "Logged Out Other Devices (Simulated)",
          detail: `Ended ${others.length} other active session(s) for ${username}`,
          occurredAt: stamp,
        },
        ...snapshot.activities,
      ],
    });
    return others.length;
  },

  logoutCurrentSession(actorName: string) {
    ensureHydrated();
    const current = snapshot.sessions.find((s) => s.id === snapshot.currentSessionId);
    if (!current || current.status !== "Active") return;
    const stamp = nowStamp();
    persist({
      ...snapshot,
      sessions: snapshot.sessions.map((s) =>
        s.id === current.id
          ? {
              ...s,
              status: "Terminated",
              terminatedAt: stamp,
              terminatedBy: actorName,
              terminationReason: "User logged out of current session (Simulated)",
            }
          : s,
      ),
      activities: [
        {
          id: `act-${Date.now().toString(36)}`,
          sessionId: current.id,
          username: current.username,
          event: "User Logged Out (Simulated)",
          detail: `${actorName} signed out of current session`,
          occurredAt: stamp,
        },
        ...snapshot.activities,
      ],
    });
  },

  resetDemoSessions() {
    persist(SERVER_SNAPSHOT);
  },
};

export function useSessionStore(): SessionStoreSnapshot {
  return useSyncExternalStore(
    subscribe,
    () => snapshot,
    () => SERVER_SNAPSHOT,
  );
}
