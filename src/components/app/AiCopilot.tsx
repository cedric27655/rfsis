import { useEffect, useRef, useState } from "react";
import { BrainCircuit, Send, ShieldCheck } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { clubs, riskFlags, clubById } from "@/lib/mock-data";
import { useRole } from "@/lib/role-context";

type Msg = { role: "user" | "ai"; text: string; sources?: string[] };

const LEAGUE_SUGGESTIONS = [
  "Which clubs are most at risk this season?",
  "Explain the Musanze Lions wage flag",
  "Is Nyanza Royals compliant with Art. 17.5?",
  "Summarise league finances for the executive",
];

const SCOPED_SUGGESTIONS = [
  "Explain the Kigali City FC / AS Kigali travel flag",
  "Is AS Kigali compliant with Art. 17.5?",
  "Summarise Kigali City FC financial health",
  "What documents are needed for F.02 audited statements?",
];

function answer(q: string, scoped: boolean): Msg {
  const s = q.toLowerCase();
  const mentionsOwnClub = s.includes("kigali") || s.includes("kcf") || s.includes("ask") || s.includes("my club");
  const mentionsOtherClub = clubs.some(
    (c) => c.id !== "kcf" && (s.includes(c.short.toLowerCase()) || s.includes(c.name.toLowerCase().split(" ")[0]))
  );

  if (scoped && (mentionsOtherClub || (!mentionsOwnClub && (s.includes("club") || s.includes("league") || s.includes("most"))))) {
    const kcf = clubById("kcf");
    return {
      role: "ai",
      text: "Your role can only see data for **Kigali City FC (AS Kigali)**. You do not have authority to view licensing requirements or financial flags of other clubs.\n\nFor Kigali City FC: AI risk score is " +
        kcf.riskScore +
        "/100. One open flag — an unusual spike in travel expenses in October (FLG-1039, high, 87% confidence). Attaching invoices for the three vendor payments would most likely resolve it.",
      sources: ["Access policy: club-scoped role", "FLG-1039"],
    };
  }
  if (scoped) {
    const kcf = clubById("kcf");
    const wr = Math.round((kcf.salaries / kcf.revenue) * 100);
    return {
      role: "ai",
      text: `**Kigali City FC (AS Kigali) — Club Summary**\n\n• License status: **${kcf.licenseStatus}** (${kcf.licenseReadiness}% readiness).\n• Wage-to-revenue ratio: **${wr}%** (${wr <= 70 ? "within ≤70% Art. 17.5 threshold" : "above 70% threshold"}).\n• Overdue payables: **${kcf.overdue}M RWF**.\n• Open AI notice: **FLG-1039** (October travel expense spike — attach invoices under Art. 17.2 to resolve).`,
      sources: ["Own club scope · KCF", "FERWAFA CL Regulation 2025"],
    };
  }
  if (s.includes("risk") || s.includes("most")) {
    const top = [...clubs].sort((a, b) => b.riskScore - a.riskScore).slice(0, 3);
    return {
      role: "ai",
      text:
        "Top 3 clubs by AI sustainability risk score:\n\n" +
        top
          .map(
            (c, i) =>
              `${i + 1}. **${c.name}** — ${c.riskScore}/100. Wage ratio ${Math.round((c.salaries / c.revenue) * 100)}%, debt ${Math.round((c.debt / c.revenue) * 100)}% of revenue${c.overdue ? `, ${c.overdue}M RWF overdue payables` : ""}.`,
          )
          .join("\n") +
        "\n\nMain drivers: wages growing faster than revenue, and overdue payables (Art. 17.4–17.5). I recommend prioritising these for the licensing review.",
      sources: ["Indicator engine · 2025/26", "Risk model v2"],
    };
  }
  if (s.includes("musanze") || s.includes("wage")) {
    const f = riskFlags[0];
    return {
      role: "ai",
      text: `**${f.title}** (${f.id}, ${f.confidence}% confidence)\n\n${f.explanation}\n\nTop contributing factors: ${f.factors.map((x) => `${x.label} (+${x.impact})`).join(", ")}.\n\nSuggested action: ${f.recommendation}`,
      sources: [f.article, f.model],
    };
  }
  if (s.includes("nyanza") || s.includes("17.5") || s.includes("complian")) {
    return {
      role: "ai",
      text: "**Nyanza Royals — Art. 17.5 (no overdue payables to employees): likely NOT met.**\n\nThe payroll ledger shows 64M RWF in salary arrears older than 90 days to 3 former players. The club's signed declaration says there are none — the two documents conflict (FLG-1036, confirmed).\n\nUnder Art. 20(b), unpaid dues to players can be a reason to refuse the licence, and Art. 23 applies if incorrect information was submitted. The 3-month grace period ends on 31 Jan 2027.",
      sources: ["FERWAFA CL Regulation 2025 · Art. 17.5, 20, 23", "FLG-1036"],
    };
  }
  if (s.includes("summar") || s.includes("executive") || s.includes("league")) {
    return {
      role: "ai",
      text: "**League summary — 2025/26 season to date**\n\n• Total revenue 17.9B RWF (+11% vs 2024/25); expenses 18.9B RWF → combined deficit of 1.05B RWF.\n• Median wage ratio 63%; 5 of 16 clubs above the 70% sustainability threshold.\n• Sponsorship is 40% of revenue — the league depends heavily on a few partners.\n• 9 active AI flags (2 critical, 3 high). 4 clubs at risk of not meeting financial criteria.\n\nRecommendation: send targeted clarification requests before the First Instance Body hearings.",
      sources: ["Sustainability indicators", "Risk flag register"],
    };
  }
  return {
    role: "ai",
    text: "I can help analyse club finances, explain AI risk flags, check evidence against the FERWAFA licensing criteria (Art. 13–17), or draft review summaries. Try asking about a specific club or regulation article.",
  };
}

function render(text: string) {
  return text.split("\n").map((line, i) => (
    <p key={i} className={cn(line === "" && "h-2")}>
      {line.split(/(\*\*[^*]+\*\*)/).map((part, j) =>
        part.startsWith("**") ? (
          <strong key={j} className="font-semibold text-foreground">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={j}>{part}</span>
        ),
      )}
    </p>
  ));
}

export function AiCopilot({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const { clubScoped, role } = useRole();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [typing, setTyping] = useState<string | null>(null);
  const [pending, setPending] = useState<Msg | null>(null);
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs, typing]);

  useEffect(() => {
    if (open) setTimeout(() => taRef.current?.focus(), 150);
  }, [open]);

  useEffect(() => {
    if (!pending) return;
    let i = 0;
    const full = pending.text;
    const t = setInterval(() => {
      i += 6;
      setTyping(full.slice(0, i));
      if (i >= full.length) {
        clearInterval(t);
        setMsgs((m) => [...m, pending]);
        setTyping(null);
        setPending(null);
        taRef.current?.focus();
      }
    }, 18);
    return () => clearInterval(t);
  }, [pending]);

  const ask = (q: string) => {
    if (!q.trim() || pending) return;
    setMsgs((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setTyping("");
    setTimeout(() => setPending(answer(q, clubScoped)), 700);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b bg-gradient-ink p-5 text-left text-ink-foreground">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-md bg-gradient-ai ">
              <BrainCircuit className="h-5 w-5 text-ai-foreground" />
            </span>
            <div>
              <SheetTitle className="text-ink-foreground">Inama AI</SheetTitle>
              <SheetDescription className="text-ink-foreground/70">
                Financial sustainability assistant
              </SheetDescription>
            </div>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-ink-foreground/70">
            <ShieldCheck className="h-3.5 w-3.5" /> Answers limited to data visible to: {role.short}
          </p>
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {msgs.length === 0 && typing === null && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                Ask about club finances, risk flags or FERWAFA licensing criteria. Prototype answers are simulated.
              </p>
              {(clubScoped ? SCOPED_SUGGESTIONS : LEAGUE_SUGGESTIONS).map((s) => (
                <button
                  key={s}
                  onClick={() => ask(s)}
                  className="block w-full rounded-md border bg-card px-3 py-2.5 text-left text-sm text-foreground transition hover:border-ai/50 hover:bg-ai/5"
                >
                  {s}
                </button>
              ))}
            </div>
          )}
          {msgs.map((m, i) =>
            m.role === "user" ? (
              <div key={i} className="ml-auto max-w-[85%] rounded-lg rounded-br-sm bg-ink px-3.5 py-2.5 text-sm text-ink-foreground">
                {m.text}
              </div>
            ) : (
              <div key={i} className="space-y-2 text-sm leading-relaxed text-muted-foreground">
                {render(m.text)}
                {m.sources && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {m.sources.map((s) => (
                      <span key={s} className="rounded-md border border-ai/30 bg-ai/5 px-2 py-0.5 text-[10px] font-medium text-foreground">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ),
          )}
          {typing !== null && (
            <div className="space-y-2 text-sm leading-relaxed text-muted-foreground">
              {typing === "" ? (
                <span className="flex gap-1">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="h-2 w-2 rounded-full bg-ai animate-ai-pulse" style={{ animationDelay: `${d * 0.2}s` }} />
                  ))}
                </span>
              ) : (
                render(typing)
              )}
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="border-t p-4"
        >
          <div className="flex items-end gap-2 rounded-md border bg-background p-2 focus-within:ring-1 focus-within:ring-ai">
            <Textarea
              ref={taRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  ask(input);
                }
              }}
              rows={1}
              placeholder="Ask Inama AI…"
              className="min-h-9 resize-none border-0 shadow-none focus-visible:ring-0"
            />
            <Button type="submit" size="icon" variant="ai" disabled={!input.trim() || !!pending} aria-label="Send">
              <Send />
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
