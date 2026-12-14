import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ShieldCheck,
  Lock,
  KeyRound,
  Users,
  Eye,
  Edit3,
  CheckCircle,
  XCircle,
  FileSpreadsheet,
  Download,
  Search,
  Laptop,
  Smartphone,
  LogOut,
  AlertTriangle,
  Clock,
  Sparkles,
  Save,
  Check,
  UserCheck,
  Sliders,
  ShieldAlert,
} from "lucide-react";
import { PageHeader, Panel, ExportMenu, StatCard, SeverityBadge } from "@/components/app/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  ROLES,
  MODULES,
  auditLog,
  permissionMatrix,
  type RoleId,
  type Perm,
} from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";
import { sessionActions, useSessionStore, usernameForRole } from "@/lib/session-store";
import { downloadCSV, exportReport } from "@/lib/export";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/access")({
  head: () => ({
    meta: [
      { title: "Access Control & Traceability — Rwanda Football Financial Sustainability" },
      {
        name: "description",
        content:
          "Role-based access selection, permission matrix editor, audit trail dashboard, and session management for RFSIS.",
      },
      {
        property: "og:title",
        content: "Access Control & Traceability — Rwanda Football Financial Sustainability",
      },
      {
        property: "og:description",
        content:
          "RBAC security controls, club-data isolation, permission editor and tamper-evident audit logs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AccessModule,
});

function AccessModule() {
  const navigate = useNavigate();
  const { role, roleId, setRole } = useRole();
  const isSuperAdmin = roleId === "admin";
  const myUsername = usernameForRole(roleId);

  const [matrix, setMatrix] = useState<Record<RoleId, Perm[]>>(permissionMatrix);
  const [logs] = useState(auditLog);
  const { sessions: storeSessions, currentSessionId } = useSessionStore();
  const visibleSessions = useMemo(
    () =>
      isSuperAdmin
        ? storeSessions.filter((s) => s.status === "Active")
        : storeSessions.filter((s) => s.username === myUsername && s.status === "Active"),
    [isSuperAdmin, storeSessions, myUsername],
  );

  // Filters for Audit Log
  const [searchLog, setSearchLog] = useState("");
  const [actionFilter, setActionFilter] = useState<string>("all");
  const [sensitiveOnly, setSensitiveOnly] = useState(false);

  // Visibility configuration state
  const [strictClubIsolation, setStrictClubIsolation] = useState(true);
  const [watermarkExports, setWatermarkExports] = useState(true);
  const [logAllInspections, setLogAllInspections] = useState(true);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (sensitiveOnly && !log.sensitive) return false;
      if (actionFilter !== "all" && log.action !== actionFilter) return false;
      if (searchLog.trim() !== "") {
        const q = searchLog.toLowerCase();
        const haystack =
          `${log.user} ${log.role} ${log.action} ${log.target} ${log.ip}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [logs, sensitiveOnly, actionFilter, searchLog]);

  const handlePermChange = (rId: RoleId, modIdx: number, newPerm: Perm) => {
    setMatrix((prev) => {
      const copy = { ...prev };
      const currentPerms = [...copy[rId]];
      currentPerms[modIdx] = newPerm;
      copy[rId] = currentPerms;
      return copy;
    });
  };

  const handleSaveMatrix = () => {
    toast.success("Permission matrix updated", {
      description: "Role-based access policies synchronized. Audit entry logged.",
    });
  };

  const handleTerminateSession = (sessionId: string, fullName: string) => {
    sessionActions.terminateSession(
      sessionId,
      `${role.user} (${role.name})`,
      "Terminated via Access Control",
    );
    toast.success(`Simulated session revoked for ${fullName}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        image="facade"
        eyebrow="Module 6 · Access Control & Traceability"
        title="Role-based access control & audit trail"
        description="Enforce confidentiality and club data visibility isolation, configure permissions across all 6 primary system roles, track sensitive actions, and maintain a verifiable audit trail."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate({ to: "/" })}
              className="gap-2"
            >
              <KeyRound className="h-4 w-4" /> Secure login page
            </Button>
            <ExportMenu
              label="Export audit records"
              onCSV={() =>
                downloadCSV(
                  "rfsis-audit-trail-records.csv",
                  filteredLogs.map((l) => ({
                    Timestamp: l.time,
                    User: l.user,
                    Role: l.role,
                    Action: l.action,
                    Target: l.target,
                    IP_Address: l.ip,
                    Sensitive: l.sensitive ? "YES" : "NO",
                  })),
                )
              }
              onFormat={(f) =>
                exportReport("Access-Control-Audit-Trail", f, {
                  rows: filteredLogs.map((l) => ({
                    Timestamp: l.time,
                    User: l.user,
                    Role: l.role,
                    Action: l.action,
                    Target: l.target,
                    IP_Address: l.ip,
                    Sensitive: l.sensitive ? "YES" : "NO",
                  })),
                })
              }
            />
          </>
        }
      />

      {/* Overview Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active Demo Sessions"
          value={visibleSessions.length}
          hint={isSuperAdmin ? "Simulated across 6 roles" : "Own active sessions"}
          icon={<Users className="h-4 w-4 text-primary" />}
        />
        <StatCard
          label="Logged Audit Events (24h)"
          value={logs.length}
          hint="All transactions recorded"
          icon={<Clock className="h-4 w-4 text-primary" />}
        />
        <StatCard
          label="Sensitive Operations"
          value={logs.filter((l) => l.sensitive).length}
          hint="Financial inspection & approvals"
          tone="ink"
          icon={<ShieldAlert className="h-4 w-4 text-destructive" />}
        />
        <StatCard
          label="Active Security Policy"
          value="Strict RBAC"
          hint="Club isolation active"
          tone="pitch"
          icon={<ShieldCheck className="h-4 w-4 text-primary-foreground" />}
        />
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="matrix" className="space-y-5">
        <TabsList className="bg-card border p-1 rounded-md">
          <TabsTrigger value="matrix" className="gap-2 text-xs">
            <Sliders className="h-3.5 w-3.5" /> Permission Matrix Editor
          </TabsTrigger>
          <TabsTrigger value="roles" className="gap-2 text-xs">
            <Users className="h-3.5 w-3.5" /> Primary User Roles
          </TabsTrigger>
          <TabsTrigger value="logs" className="gap-2 text-xs">
            <Clock className="h-3.5 w-3.5" /> Audit Trail Dashboard
          </TabsTrigger>
          <TabsTrigger value="sessions" className="gap-2 text-xs">
            <Laptop className="h-3.5 w-3.5" /> Active Sessions & Visibility
          </TabsTrigger>
        </TabsList>

        {/* Tab 1: Permission Matrix Editor */}
        <TabsContent value="matrix" className="space-y-4">
          <Panel
            title="System Permission Matrix Editor"
            subtitle="Configure granular entitlements (None, View, Edit, Approve) across all 6 platform functional modules"
            action={
              <Button onClick={handleSaveMatrix} size="sm" className="gap-1.5">
                <Save className="h-4 w-4" /> Save Permission Matrix
              </Button>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="pb-3 font-semibold min-w-[180px]">Role / Profile</th>
                    {MODULES.map((mod, i) => (
                      <th key={i} className="pb-3 font-semibold text-center min-w-[120px]">
                        {mod}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {ROLES.map((r) => {
                    const rPerms = matrix[r.id];
                    const isCurrentRole = r.id === roleId;
                    return (
                      <tr
                        key={r.id}
                        className={cn(
                          "hover:bg-muted/20 transition",
                          isCurrentRole && "bg-primary/5",
                        )}
                      >
                        <td className="py-3 font-medium">
                          <div className="flex items-center gap-2">
                            <div>
                              <p className="font-semibold text-foreground flex items-center gap-1.5">
                                {r.name}
                                {isCurrentRole && (
                                  <span className="rounded-full bg-primary/10 px-1.5 py-0.2 text-[9px] font-bold text-primary">
                                    Current
                                  </span>
                                )}
                              </p>
                              <p className="text-[10px] text-muted-foreground">Scope: {r.scope}</p>
                            </div>
                          </div>
                        </td>
                        {MODULES.map((_, mIdx) => {
                          const currentPerm = rPerms[mIdx];
                          return (
                            <td key={mIdx} className="py-3 text-center">
                              <Select
                                value={currentPerm}
                                onValueChange={(val) => handlePermChange(r.id, mIdx, val as Perm)}
                              >
                                <SelectTrigger
                                  className={cn(
                                    "h-7 w-24 mx-auto text-[10px] font-semibold capitalize",
                                    currentPerm === "none" &&
                                      "text-muted-foreground/60 border-dashed",
                                    currentPerm === "view" && "text-sky bg-sky/10 border-sky/30",
                                    currentPerm === "edit" &&
                                      "text-gold-foreground bg-warning/15 border-warning/40",
                                    currentPerm === "approve" &&
                                      "text-success bg-success/10 border-success/30 font-bold",
                                  )}
                                >
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="none">None</SelectItem>
                                  <SelectItem value="view">View</SelectItem>
                                  <SelectItem value="edit">Edit</SelectItem>
                                  <SelectItem value="approve">Approve</SelectItem>
                                </SelectContent>
                              </Select>
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-4 border-t pt-3 text-[11px] text-muted-foreground">
              <span className="font-semibold text-foreground">Permission tiers:</span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-muted-foreground/40" /> None: Zero access
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-sky" /> View: Read-only analytics
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-warning" /> Edit: Data capture & flags
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-success" /> Approve: Official regulatory
                sign-off
              </span>
            </div>
          </Panel>
        </TabsContent>

        {/* Tab 2: Primary User Roles */}
        <TabsContent value="roles" className="space-y-4">
          <Panel
            title="Primary User Roles & Responsibilities"
            subtitle="Validated access roles defined in the system architecture specification"
          >
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {ROLES.map((r) => {
                const isSelected = r.id === roleId;
                return (
                  <div
                    key={r.id}
                    className={cn(
                      "rounded-lg border bg-card p-5 space-y-3 shadow-soft transition-all",
                      isSelected && "border-primary ring-2 ring-primary/20 bg-primary/[0.02]",
                    )}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-primary">{r.short}</span>
                        <h4 className="text-base font-semibold text-foreground mt-0.5">{r.name}</h4>
                        <p className="text-xs text-muted-foreground">{r.org}</p>
                      </div>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground">
                        {r.scope}
                      </span>
                    </div>

                    <p className="text-xs text-muted-foreground leading-relaxed">{r.desc}</p>

                    <div className="rounded-md bg-muted/40 p-2.5 text-xs">
                      <span className="text-muted-foreground">Demo persona: </span>
                      <span className="font-bold text-foreground">{r.user}</span>
                    </div>

                    <Button
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      className="w-full text-xs"
                      onClick={() => {
                        setRole(r.id);
                        toast.success(`Switched active role to ${r.name}`);
                      }}
                    >
                      {isSelected ? "Active Persona" : "Switch to this Persona"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </Panel>
        </TabsContent>

        {/* Tab 3: Audit Trail Dashboard & Log Viewer */}
        <TabsContent value="logs" className="space-y-4">
          <Panel
            title="Traceable Audit Trail Dashboard"
            subtitle="Tamper-evident activity log recording all user access, data changes, and regulatory decisions"
            action={
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    downloadCSV(
                      "audit-trail-export.csv",
                      filteredLogs.map((l) => ({ ...l })),
                    )
                  }
                  className="text-xs gap-1.5"
                >
                  <Download className="h-3.5 w-3.5" /> Download Log
                </Button>
              </div>
            }
          >
            {/* Filter controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b pb-4 mb-4">
              <div className="flex flex-1 flex-wrap items-center gap-3">
                <div className="relative min-w-[200px] flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search by user, role, action, target, or IP…"
                    value={searchLog}
                    onChange={(e) => setSearchLog(e.target.value)}
                    className="h-8 pl-9 text-xs"
                  />
                </div>
                <Select value={actionFilter} onValueChange={setActionFilter}>
                  <SelectTrigger className="h-8 w-40 text-xs">
                    <SelectValue placeholder="Action type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All actions</SelectItem>
                    <SelectItem value="Viewed">Viewed</SelectItem>
                    <SelectItem value="Submitted">Submitted</SelectItem>
                    <SelectItem value="Flag raised">Flag raised</SelectItem>
                    <SelectItem value="Decision recorded">Decision recorded</SelectItem>
                    <SelectItem value="Permission changed">Permission changed</SelectItem>
                    <SelectItem value="Exported">Exported</SelectItem>
                    <SelectItem value="Failed login">Failed login</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-2 text-xs">
                  <Switch
                    checked={sensitiveOnly}
                    onCheckedChange={setSensitiveOnly}
                    id="sensitive-toggle"
                  />
                  <Label htmlFor="sensitive-toggle" className="cursor-pointer">
                    Sensitive events only
                  </Label>
                </div>
              </div>
              <span className="text-xs text-muted-foreground">
                Showing {filteredLogs.length} events
              </span>
            </div>

            {/* Audit Log Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="pb-3 font-semibold">Timestamp</th>
                    <th className="pb-3 font-semibold">User</th>
                    <th className="pb-3 font-semibold">Role</th>
                    <th className="pb-3 font-semibold">Action</th>
                    <th className="pb-3 font-semibold">Target / Object</th>
                    <th className="pb-3 font-semibold">IP Address</th>
                    <th className="pb-3 font-semibold text-center">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredLogs.map((log, idx) => (
                    <tr key={idx} className="hover:bg-muted/30 transition">
                      <td className="py-2.5 font-mono text-[11px] text-muted-foreground whitespace-nowrap">
                        {log.time}
                      </td>
                      <td className="py-2.5 font-semibold text-foreground">{log.user}</td>
                      <td className="py-2.5 text-muted-foreground">{log.role}</td>
                      <td className="py-2.5">
                        <span
                          className={cn(
                            "inline-flex rounded-md px-2 py-0.5 text-[10px] font-bold",
                            log.action === "Failed login" && "bg-destructive/15 text-destructive",
                            log.action === "Decision recorded" && "bg-primary/15 text-primary",
                            log.action === "Permission changed" &&
                              "bg-warning/15 text-gold-foreground",
                            log.action === "Viewed" && "bg-muted text-muted-foreground",
                            log.action === "Submitted" && "bg-success/15 text-success",
                            log.action === "Flag raised" && "bg-orange/15 text-orange",
                            log.action === "Exported" && "bg-sky/15 text-sky",
                          )}
                        >
                          {log.action}
                        </span>
                      </td>
                      <td className="py-2.5 text-foreground max-w-xs truncate">{log.target}</td>
                      <td className="py-2.5 font-mono text-[11px] text-muted-foreground">
                        {log.ip}
                      </td>
                      <td className="py-2.5 text-center">
                        {log.sensitive ? (
                          <span className="inline-flex rounded-full bg-destructive/10 px-2 py-0.5 text-[9px] font-bold text-destructive">
                            Sensitive
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-muted px-2 py-0.5 text-[9px] text-muted-foreground">
                            Standard
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Panel>
        </TabsContent>

        {/* Tab 4: Session Management & Club Data Isolation */}
        <TabsContent value="sessions" className="space-y-4">
          <div className="grid gap-6 lg:grid-cols-12">
            <Panel
              className="lg:col-span-7"
              title="Active Demonstration Sessions"
              subtitle="Simulated prototype session records — manage full session lifecycle in Session Management"
              action={
                <Button asChild size="sm" variant="outline" className="text-xs">
                  <Link to="/sessions">Open Session Management →</Link>
                </Button>
              }
            >
              <div className="space-y-3">
                {visibleSessions.map((s) => {
                  const isCurr = s.id === currentSessionId;
                  return (
                    <div
                      key={s.id}
                      className="flex items-center justify-between p-3.5 rounded-md border bg-card hover:bg-muted/30 transition"
                    >
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-muted p-2 text-foreground">
                          {s.device.includes("Mobile") || s.device.includes("iPhone") ? (
                            <Smartphone className="h-4 w-4" />
                          ) : (
                            <Laptop className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-xs text-foreground">{s.fullName}</p>
                            {isCurr && (
                              <span className="rounded-full bg-success/15 px-1.5 py-0.2 text-[9px] font-bold text-success">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-muted-foreground">
                            {s.roleName} · {s.device} ({s.browser}) · {s.ipAddress}
                          </p>
                        </div>
                      </div>

                      {!isCurr && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleTerminateSession(s.id, s.fullName)}
                          className="text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
                        >
                          <LogOut className="h-3.5 w-3.5 mr-1" /> Terminate
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </Panel>

            <Panel
              className="lg:col-span-5"
              title="Club Data Visibility Configuration"
              subtitle="Enforce strict organizational confidentiality boundaries"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <Label className="text-xs font-semibold">Strict Club Isolation</Label>
                    <p className="text-[11px] text-muted-foreground">
                      Club Finance Officers and Managers cannot query peer club ledgers.
                    </p>
                  </div>
                  <Switch checked={strictClubIsolation} onCheckedChange={setStrictClubIsolation} />
                </div>

                <div className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <Label className="text-xs font-semibold">Watermark Report Exports</Label>
                    <p className="text-[11px] text-muted-foreground">
                      Embed user name, timestamp, and IP hash on all PDF and Excel downloads.
                    </p>
                  </div>
                  <Switch checked={watermarkExports} onCheckedChange={setWatermarkExports} />
                </div>

                <div className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <Label className="text-xs font-semibold">Log All Financial Inspections</Label>
                    <p className="text-[11px] text-muted-foreground">
                      Track every salary and debt ledger view in the audit database.
                    </p>
                  </div>
                  <Switch checked={logAllInspections} onCheckedChange={setLogAllInspections} />
                </div>

                <Button
                  onClick={() =>
                    toast.success("Security policies saved", {
                      description: "Updated club data isolation and watermarking configurations.",
                    })
                  }
                  className="w-full text-xs"
                >
                  Apply Security Configuration
                </Button>
              </div>
            </Panel>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
