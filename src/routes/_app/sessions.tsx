import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  KeyRound,
  Users,
  Laptop,
  Smartphone,
  LogOut,
  Clock,
  ShieldCheck,
  Search,
  Eye,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Ban,
  Info,
} from "lucide-react";
import { PageHeader, Panel, StatCard } from "@/components/app/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ROLES } from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import {
  sessionActions,
  useSessionStore,
  usernameForRole,
  type DemoSessionRecord,
  type DemoSessionStatus,
} from "@/lib/session-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/sessions")({
  head: () => ({
    meta: [
      { title: "Session Management Control — Rwanda Football Financial Sustainability" },
      {
        name: "description",
        content:
          "Manage active login sessions, personal devices, simulated session expiration and termination controls in RFSIS.",
      },
      { property: "og:title", content: "Session Management Control — RFSIS" },
    ],
  }),
  component: SessionManagementPage,
});

function SessionStatusBadge({ status }: { status: DemoSessionStatus }) {
  if (status === "Active") {
    return (
      <Badge className="bg-[#176B4D]/15 text-[#176B4D] border-[#176B4D]/30 text-[10px]">
        Active
      </Badge>
    );
  }
  if (status === "Expired") {
    return (
      <Badge className="bg-[#D5A441]/20 text-[#9E731B] border-[#D5A441]/40 text-[10px]">
        Expired
      </Badge>
    );
  }
  return (
    <Badge variant="destructive" className="text-[10px]">
      Terminated
    </Badge>
  );
}

export function SessionManagementPage() {
  const navigate = useNavigate();
  const { role, roleId } = useRole();
  const isAdmin = roleId === "admin";
  const myUsername = usernameForRole(roleId);

  const { sessions, activities, currentSessionId } = useSessionStore();

  // Admin filters
  const [searchUsername, setSearchUsername] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Detail modal & confirmation dialogs
  const [detailSession, setDetailSession] = useState<DemoSessionRecord | null>(null);
  const [confirmAction, setConfirmAction] = useState<
    | { kind: "terminate-one"; session: DemoSessionRecord }
    | { kind: "terminate-all-user"; username: string; fullName: string; count: number }
    | { kind: "logout-others" }
    | { kind: "logout-current" }
    | null
  >(null);

  // Scoped datasets
  const mySessions = useMemo(
    () => sessions.filter((s) => s.username === myUsername),
    [sessions, myUsername],
  );
  const myCurrentSession = useMemo(
    () =>
      mySessions.find((s) => s.id === currentSessionId) ||
      mySessions.find((s) => s.status === "Active") ||
      mySessions[0],
    [mySessions, currentSessionId],
  );
  const myOtherActiveCount = mySessions.filter(
    (s) => s.status === "Active" && s.id !== myCurrentSession?.id,
  ).length;
  const myActivities = useMemo(
    () => activities.filter((a) => a.username === myUsername),
    [activities, myUsername],
  );

  // Admin statistics across all demonstration sessions
  const adminSummary = useMemo(() => {
    const active = sessions.filter((s) => s.status === "Active");
    const uniqueUsers = new Set(active.map((s) => s.username)).size;
    return {
      totalActive: active.length,
      loggedInUsers: uniqueUsers,
      expired: sessions.filter((s) => s.status === "Expired").length,
      terminated: sessions.filter((s) => s.status === "Terminated").length,
    };
  }, [sessions]);

  const filteredAdminSessions = useMemo(() => {
    if (!isAdmin) return [];
    return sessions.filter((s) => {
      if (roleFilter !== "all" && s.roleId !== roleFilter) return false;
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (searchUsername.trim()) {
        const q = searchUsername.toLowerCase();
        if (!`${s.username} ${s.fullName} ${s.clubOrOrg}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [isAdmin, sessions, roleFilter, statusFilter, searchUsername]);

  const handleConfirm = () => {
    if (!confirmAction) return;
    if (confirmAction.kind === "terminate-one") {
      sessionActions.terminateSession(
        confirmAction.session.id,
        `${role.user} (${role.name})`,
        isAdmin && confirmAction.session.username !== myUsername
          ? "Terminated by System Administrator"
          : "Revoked by session owner",
      );
      toast.success(`Session ${confirmAction.session.id} marked as Terminated.`);
    } else if (confirmAction.kind === "terminate-all-user") {
      const count = sessionActions.terminateAllUserSessions(
        confirmAction.username,
        `${role.user} (${role.name})`,
      );
      toast.success(`Terminated ${count} active session(s) for ${confirmAction.fullName}.`);
    } else if (confirmAction.kind === "logout-others") {
      if (myCurrentSession) {
        const count = sessionActions.logoutOtherOwnSessions(
          myUsername,
          myCurrentSession.id,
          role.user,
        );
        toast.success(`Logged out of ${count} other active session(s).`);
      }
    } else if (confirmAction.kind === "logout-current") {
      sessionActions.logoutCurrentSession(role.user);
      toast.success("Logged out of current prototype session.");
      setConfirmAction(null);
      navigate({ to: "/" });
      return;
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings / Security · Prototype Session Controls"
        title="Session Management Control"
        description={
          isAdmin
            ? "System Administrator console for monitoring demonstration sessions across all RFSIS roles, simulating session expiration, and terminating user sessions."
            : "Manage your own active prototype sessions, inspect your current login details, and simulate logging out across devices."
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {myOtherActiveCount > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConfirmAction({ kind: "logout-others" })}
                className="text-xs gap-1.5"
              >
                <LogOut className="h-3.5 w-3.5 text-amber-600" />
                Log Out Other Devices ({myOtherActiveCount})
              </Button>
            )}
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setConfirmAction({ kind: "logout-current" })}
              className="text-xs gap-1.5"
            >
              <LogOut className="h-3.5 w-3.5" /> Log Out Current Session
            </Button>
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  sessionActions.resetDemoSessions();
                  toast.success("Demonstration sessions restored to default dataset.");
                }}
                className="text-xs gap-1.5"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
              </Button>
            )}
          </div>
        }
      />

      {/* Explicit Prototype Transparency Banner */}
      <div className="rounded-lg border border-[#D5A441]/40 bg-[#D5A441]/10 p-3.5 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-start sm:items-center gap-2">
          <Info className="h-4 w-4 text-[#9E731B] shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>Prototype Simulation Notice:</strong> Records shown below are{" "}
            <strong>clearly identified demonstration sessions</strong> stored in frontend state
            &amp; <code>localStorage</code> to demonstrate RBAC session control and termination
            workflows (not live server connections).
          </span>
        </div>
        <Badge
          variant="outline"
          className="text-[10px] shrink-0 border-[#142B45]/30 text-[#142B45]"
        >
          {isAdmin ? "Admin Oversight Mode" : "Personal Session Scope Only"}
        </Badge>
      </div>

      {/* Summary Cards */}
      {isAdmin ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Total Active Sessions"
            value={adminSummary.totalActive}
            hint="Demonstration active tokens"
            icon={<KeyRound className="h-4 w-4 text-[#176B4D]" />}
          />
          <StatCard
            label="Currently Logged-In Users"
            value={adminSummary.loggedInUsers}
            hint="Distinct active usernames"
            icon={<Users className="h-4 w-4 text-[#142B45]" />}
          />
          <StatCard
            label="Expired Sessions"
            value={adminSummary.expired}
            hint="Simulated timeout events"
            icon={<Clock className="h-4 w-4 text-[#D5A441]" />}
          />
          <StatCard
            label="Terminated Sessions"
            value={adminSummary.terminated}
            hint="Admin or user-revoked"
            tone="ink"
            icon={<Ban className="h-4 w-4 text-destructive" />}
          />
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            label="My Active Sessions"
            value={mySessions.filter((s) => s.status === "Active").length}
            hint={`Account: ${myUsername}`}
            icon={<KeyRound className="h-4 w-4 text-[#176B4D]" />}
          />
          <StatCard
            label="My Expired Sessions"
            value={mySessions.filter((s) => s.status === "Expired").length}
            hint="Simulated idle timeouts"
            icon={<Clock className="h-4 w-4 text-[#D5A441]" />}
          />
          <StatCard
            label="My Terminated Sessions"
            value={mySessions.filter((s) => s.status === "Terminated").length}
            hint="Signed out or revoked"
            icon={<Ban className="h-4 w-4 text-destructive" />}
          />
        </div>
      )}

      {/* Main Content */}
      {isAdmin ? (
        <Tabs defaultValue="all-sessions" className="space-y-4">
          <TabsList className="bg-card border p-1 rounded-md">
            <TabsTrigger value="all-sessions" className="text-xs gap-1.5">
              <Users className="h-3.5 w-3.5" /> All User Sessions ({sessions.length})
            </TabsTrigger>
            <TabsTrigger value="my-sessions" className="text-xs gap-1.5">
              <Laptop className="h-3.5 w-3.5" /> My Own Sessions ({mySessions.length})
            </TabsTrigger>
            <TabsTrigger value="activity" className="text-xs gap-1.5">
              <Clock className="h-3.5 w-3.5" /> Session Activity History ({activities.length})
            </TabsTrigger>
          </TabsList>

          {/* ADMIN TAB 1: ALL DEMONSTRATION SESSIONS */}
          <TabsContent value="all-sessions" className="space-y-4">
            <div className="rounded-lg border bg-card p-4 shadow-xs grid gap-3 md:grid-cols-4">
              <div className="flex items-center gap-2 md:col-span-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search by username, full name or organization…"
                    value={searchUsername}
                    onChange={(e) => setSearchUsername(e.target.value)}
                    className="h-9 pl-9 pr-7 text-xs"
                  />
                  {searchUsername && (
                    <button
                      type="button"
                      onClick={() => setSearchUsername("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-bold"
                    >
                      ×
                    </button>
                  )}
                </div>
                <Button type="button" size="sm" className="h-9 text-xs gap-1 shrink-0">
                  <Search className="h-3.5 w-3.5" /> Search
                </Button>
              </div>

              <Select value={roleFilter} onValueChange={setRoleFilter}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Filter Role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  {ROLES.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-9 text-xs">
                  <SelectValue placeholder="Filter Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Expired">Expired</SelectItem>
                  <SelectItem value="Terminated">Terminated</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <SessionsTable
              sessions={filteredAdminSessions}
              currentSessionId={myCurrentSession?.id}
              showBulkUserAction
              onInspect={setDetailSession}
              onSimulateExpire={(s) => {
                sessionActions.simulateExpireSession(s.id, role.user);
                toast.info(`Simulated timeout expiration for ${s.username} (${s.id}).`);
              }}
              onRequestTerminate={(s) => setConfirmAction({ kind: "terminate-one", session: s })}
              onRequestTerminateAllForUser={(s) => {
                const activeCount = sessions.filter(
                  (x) => x.username === s.username && x.status === "Active",
                ).length;
                setConfirmAction({
                  kind: "terminate-all-user",
                  username: s.username,
                  fullName: s.fullName,
                  count: activeCount,
                });
              }}
            />
          </TabsContent>

          {/* ADMIN TAB 2: OWN SESSIONS */}
          <TabsContent value="my-sessions" className="space-y-4">
            <PersonalSessionHeader
              session={myCurrentSession}
              fullName={role.user}
              roleName={role.name}
              org={role.org}
            />
            <SessionsTable
              sessions={mySessions}
              currentSessionId={myCurrentSession?.id}
              showBulkUserAction={false}
              onInspect={setDetailSession}
              onSimulateExpire={(s) => sessionActions.simulateExpireSession(s.id, role.user)}
              onRequestTerminate={(s) => setConfirmAction({ kind: "terminate-one", session: s })}
            />
          </TabsContent>

          {/* ADMIN TAB 3: ACTIVITY HISTORY */}
          <TabsContent value="activity" className="space-y-4">
            <ActivityHistoryPanel activities={activities} />
          </TabsContent>
        </Tabs>
      ) : (
        /* ORDINARY USER VIEW (STRICTLY OWN SESSIONS ONLY) */
        <div className="space-y-6">
          <PersonalSessionHeader
            session={myCurrentSession}
            fullName={role.user}
            roleName={role.name}
            org={role.org}
          />

          <Panel
            title="My Active & Recent Prototype Sessions"
            subtitle="As an ordinary user, you can only view and manage sessions belonging to your own account."
          >
            <SessionsTable
              sessions={mySessions}
              currentSessionId={myCurrentSession?.id}
              showBulkUserAction={false}
              onInspect={setDetailSession}
              onRequestTerminate={(s) => setConfirmAction({ kind: "terminate-one", session: s })}
            />
          </Panel>

          <ActivityHistoryPanel activities={myActivities} title="My Session Activity History" />
        </div>
      )}

      {/* Session Details Dialog */}
      <Dialog open={!!detailSession} onOpenChange={(o) => !o && setDetailSession(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Session Details ({detailSession?.id})</DialogTitle>
            <DialogDescription>
              Demonstration session metadata and recorded prototype activity.
            </DialogDescription>
          </DialogHeader>
          {detailSession && (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2.5 rounded-md border bg-muted/30 p-3">
                <div>
                  <span className="text-muted-foreground">Username:</span>
                  <p className="font-mono font-semibold">{detailSession.username}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Full Name:</span>
                  <p className="font-semibold">{detailSession.fullName}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Role:</span>
                  <p className="font-semibold">{detailSession.roleName}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Club / Org:</span>
                  <p className="font-semibold">{detailSession.clubOrOrg}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Login Time:</span>
                  <p>{detailSession.loginAt}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Last Activity:</span>
                  <p>{detailSession.lastActivityAt}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Device:</span>
                  <p>{detailSession.device}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Browser:</span>
                  <p>{detailSession.browser}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">IP Address:</span>
                  <p className="font-mono">{detailSession.ipAddress}</p>
                </div>
                <div>
                  <span className="text-muted-foreground">Status:</span>
                  <div className="mt-0.5">
                    <SessionStatusBadge status={detailSession.status} />
                  </div>
                </div>
              </div>
              {detailSession.terminationReason && (
                <div className="rounded border border-destructive/30 bg-destructive/5 p-2.5 text-destructive">
                  <strong>Termination / Expiration Reason:</strong>{" "}
                  {detailSession.terminationReason}
                  {detailSession.terminatedAt && ` (${detailSession.terminatedAt})`}
                </div>
              )}
              <div className="space-y-1.5">
                <p className="font-semibold">Recorded Session Events</p>
                <div className="space-y-1 max-h-36 overflow-y-auto">
                  {activities
                    .filter((a) => a.sessionId === detailSession.id)
                    .map((a) => (
                      <div key={a.id} className="rounded border px-2.5 py-1.5 text-[11px]">
                        <div className="flex justify-between">
                          <strong>{a.event}</strong>
                          <span className="text-muted-foreground">{a.occurredAt}</span>
                        </div>
                        <p className="text-muted-foreground">{a.detail}</p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Termination & Logout Confirmation Dialog */}
      <AlertDialog open={!!confirmAction} onOpenChange={(o) => !o && setConfirmAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmAction?.kind === "terminate-one"
                ? "Confirm Session Termination"
                : confirmAction?.kind === "terminate-all-user"
                  ? `Terminate All Sessions for ${confirmAction.fullName}?`
                  : confirmAction?.kind === "logout-others"
                    ? "Log Out Other Active Devices?"
                    : "Log Out Current Session?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {confirmAction?.kind === "terminate-one"
                ? `This will immediately mark session ${confirmAction.session.id} (${confirmAction.session.username} · ${confirmAction.session.device}) as Terminated in the prototype.`
                : confirmAction?.kind === "terminate-all-user"
                  ? `This will terminate all ${confirmAction.count} active demonstration session(s) belonging to ${confirmAction.username}.`
                  : confirmAction?.kind === "logout-others"
                    ? "All other active prototype sessions for your user account will be terminated immediately."
                    : "You will be logged out of the current prototype session and returned to the sign-in screen."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirm}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Confirm Action
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function PersonalSessionHeader({
  session,
  fullName,
  roleName,
  org,
}: {
  session?: DemoSessionRecord;
  fullName: string;
  roleName: string;
  org: string;
}) {
  return (
    <div className="rounded-lg border bg-[#142B45] text-white p-5 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-xs text-[#D5A441] font-semibold">
          <ShieldCheck className="h-4 w-4" /> Current Authenticated Prototype Session
        </div>
        <h3 className="text-lg font-bold">{fullName}</h3>
        <p className="text-xs text-white/80">
          {roleName} · {org}
        </p>
      </div>
      {session && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-md bg-white/10 px-4 py-3 text-xs">
          <div>
            <span className="text-white/60 block text-[10px]">Login Time</span>
            <span className="font-semibold">{session.loginAt}</span>
          </div>
          <div>
            <span className="text-white/60 block text-[10px]">Device</span>
            <span className="font-semibold">{session.device}</span>
          </div>
          <div>
            <span className="text-white/60 block text-[10px]">Browser</span>
            <span className="font-semibold">{session.browser}</span>
          </div>
          <div>
            <span className="text-white/60 block text-[10px]">IP / Source</span>
            <span className="font-mono font-semibold">{session.ipAddress}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function SessionsTable({
  sessions,
  currentSessionId,
  showBulkUserAction,
  onInspect,
  onSimulateExpire,
  onRequestTerminate,
  onRequestTerminateAllForUser,
}: {
  sessions: DemoSessionRecord[];
  currentSessionId?: string;
  showBulkUserAction: boolean;
  onInspect: (s: DemoSessionRecord) => void;
  onSimulateExpire?: (s: DemoSessionRecord) => void;
  onRequestTerminate: (s: DemoSessionRecord) => void;
  onRequestTerminateAllForUser?: (s: DemoSessionRecord) => void;
}) {
  if (sessions.length === 0) {
    return (
      <div className="rounded-lg border border-dashed bg-card p-10 text-center text-xs text-muted-foreground">
        No demonstration sessions match the current filters.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border bg-card shadow-xs">
      <table className="w-full text-left text-xs">
        <thead className="border-b bg-muted/50 text-muted-foreground">
          <tr>
            <th className="px-4 py-3 font-semibold">User &amp; Username</th>
            <th className="px-4 py-3 font-semibold">Role &amp; Organization</th>
            <th className="px-4 py-3 font-semibold">Device &amp; Browser</th>
            <th className="px-4 py-3 font-semibold">IP Address</th>
            <th className="px-4 py-3 font-semibold">Login / Last Activity</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {sessions.map((s) => {
            const isCurrent = s.id === currentSessionId;
            return (
              <tr
                key={s.id}
                className={cn("hover:bg-muted/20", isCurrent && "bg-[#176B4D]/[0.04]")}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="rounded bg-muted p-1.5 text-[#142B45]">
                      {s.device.includes("Mobile") || s.device.includes("iPhone") ? (
                        <Smartphone className="h-3.5 w-3.5" />
                      ) : (
                        <Laptop className="h-3.5 w-3.5" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground flex items-center gap-1.5">
                        {s.fullName}
                        {isCurrent && (
                          <Badge className="bg-[#176B4D] text-white text-[9px] px-1.5 py-0">
                            Current
                          </Badge>
                        )}
                      </p>
                      <p className="font-mono text-[11px] text-muted-foreground">@{s.username}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <p className="font-medium text-foreground">{s.roleName}</p>
                  <p className="text-[11px] text-muted-foreground">{s.clubOrOrg}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-foreground">{s.device}</p>
                  <p className="text-[11px] text-muted-foreground">{s.browser}</p>
                </td>
                <td className="px-4 py-3 font-mono text-[11px] text-muted-foreground">
                  {s.ipAddress}
                </td>
                <td className="px-4 py-3 text-[11px]">
                  <p className="text-foreground">In: {s.loginAt}</p>
                  <p className="text-muted-foreground">Active: {s.lastActivityAt}</p>
                </td>
                <td className="px-4 py-3">
                  <SessionStatusBadge status={s.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex flex-wrap items-center justify-end gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onInspect(s)}
                      className="h-7 px-2 text-[11px]"
                    >
                      <Eye className="h-3 w-3 mr-1" /> Details
                    </Button>
                    {s.status === "Active" && onSimulateExpire && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => onSimulateExpire(s)}
                        className="h-7 px-2 text-[11px]"
                        title="Simulate session idle expiration"
                      >
                        <Clock className="h-3 w-3 mr-1 text-[#D5A441]" /> Expire
                      </Button>
                    )}
                    {s.status === "Active" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onRequestTerminate(s)}
                        className="h-7 px-2 text-[11px] text-destructive hover:bg-destructive/10"
                      >
                        <XCircle className="h-3 w-3 mr-1" /> Terminate
                      </Button>
                    )}
                    {showBulkUserAction &&
                      s.status === "Active" &&
                      onRequestTerminateAllForUser && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onRequestTerminateAllForUser(s)}
                          className="h-7 px-2 text-[11px] text-destructive border-destructive/30"
                          title={`Terminate all active sessions for ${s.username}`}
                        >
                          <AlertTriangle className="h-3 w-3 mr-1" /> All User
                        </Button>
                      )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ActivityHistoryPanel({
  activities,
  title = "Simulated Session Activity History",
}: {
  activities: ReturnType<typeof useSessionStore>["activities"];
  title?: string;
}) {
  return (
    <Panel
      title={title}
      subtitle="Chronological log of prototype logins, expirations and terminations"
    >
      {activities.length === 0 ? (
        <p className="text-xs text-muted-foreground py-4">No session activity recorded yet.</p>
      ) : (
        <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
          {activities.map((a) => (
            <div
              key={a.id}
              className="flex items-center justify-between rounded-md border px-3 py-2 text-xs"
            >
              <div>
                <p className="font-semibold text-foreground">
                  {a.event} <span className="font-mono text-muted-foreground">(@{a.username})</span>
                </p>
                <p className="text-[11px] text-muted-foreground">{a.detail}</p>
              </div>
              <span className="font-mono text-[11px] text-muted-foreground shrink-0 ml-3">
                {a.occurredAt}
              </span>
            </div>
          ))}
        </div>
      )}
    </Panel>
  );
}
