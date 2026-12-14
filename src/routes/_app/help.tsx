import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useId } from "react";
import {
  HelpCircle,
  Mail,
  Phone,
  MessageSquare,
  MapPin,
  Clock,
  Send,
  Upload,
  FileText,
  ShieldCheck,
  ChevronRight,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Building2,
  Lock,
} from "lucide-react";
import { PageHeader, Panel } from "@/components/app/ui-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FERWAFA_CONTACTS, saveSupportTicket, getStoredSupportTickets, type SupportTicket } from "@/lib/contact";
import { useRole } from "@/lib/role-context";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_app/help")({
  head: () => ({
    meta: [
      { title: "Help & Support Centre — Rwanda Football Financial Sustainability" },
      {
        name: "description",
        content: "Institutional support hub, official FERWAFA licensing contacts, interactive FAQs, and role-based procedural guides.",
      },
      { property: "og:title", content: "Help & Support Centre — Rwanda Football Financial Sustainability" },
    ],
  }),
  component: HelpPage,
});

export function HelpPage() {
  const { role, roleId, clubScoped } = useRole();

  // Support form state
  const [topic, setTopic] = useState<string>("licensing-regulations");
  const [fullName, setFullName] = useState(role.user);
  const [organization, setOrganization] = useState(clubScoped ? "Kigali City FC" : "FERWAFA");
  const [message, setMessage] = useState("");
  const [screenshotName, setScreenshotName] = useState<string | undefined>(undefined);
  const [submitting, setSubmitting] = useState(false);
  const [tickets, setTickets] = useState<SupportTicket[]>(() => getStoredSupportTickets());

  const handleSupportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error("Please describe your question or issue in the message box.");
      return;
    }

    setSubmitting(true);
    setTimeout(() => {
      const newTicket = saveSupportTicket({
        fullName,
        roleId,
        roleName: role.name,
        organization,
        topic,
        message,
        attachmentName: screenshotName,
      });

      setTickets((prev) => [newTicket, ...prev]);
      setMessage("");
      setScreenshotName(undefined);
      setSubmitting(false);

      toast.success(
        `Support request ${newTicket.id} submitted. The FERWAFA Support Desk will follow up shortly.`,
      );
    }, 700);
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const validTypes = ["image/png", "image/jpeg", "image/webp", "application/pdf"];
      if (!validTypes.includes(file.type)) {
        toast.error("Please attach an image (PNG, JPEG, WebP) or PDF.");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Screenshot file must be under 10 MB.");
        return;
      }
      setScreenshotName(file.name);
      toast.success(`Attached "${file.name}"`);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <PageHeader
        eyebrow="Technical & Regulatory Assistance"
        title="Help & Support Centre"
        description="Comprehensive support hub for club finance executives, compliance officers, and licensing committee evaluators."
      />

      {/* =========================================================================
          SECTION D: ROLE-BASED USER GUIDE
         ========================================================================= */}
      <Panel
        title={`Operational Guide for ${role.name}`}
        badge="Tailored User Guide"
        description={`Step-by-step procedures authorized for your verified role (${role.user}).`}
      >
        <div className="space-y-4">
          <div className="rounded-lg border border-[#2a4666] bg-[#142B45] p-5 text-white">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#D5A441]">
                  Role Mission: {role.scope}
                </span>
                <h3 className="mt-1 text-lg font-bold text-white">
                  Welcome, {role.user}
                </h3>
                <p className="mt-1 text-xs text-slate-300">
                  You are operating within the official 2025/26 Club Licensing cycle. Below are your primary tasks and direct system links.
                </p>
              </div>
              <div className="hidden rounded-md bg-[#1D3A59] px-3 py-1.5 text-xs font-semibold text-[#D5A441] sm:block">
                {role.short}
              </div>
            </div>

            {/* Role Specific Instructions */}
            <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {roleId === "finance" && (
                <>
                  <div className="rounded-md border border-white/10 bg-[#1D3A59]/60 p-3.5">
                    <p className="text-xs font-bold text-[#D5A441]">1. Record Submission</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Upload quarterly revenues, expenses, salaries, and transfer fee receipts under Financial Data.
                    </p>
                    <Link
                      to="/financial-data"
                      className="mt-3 inline-flex items-center text-xs font-semibold text-white hover:underline"
                    >
                      Open Financial Data <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                  <div className="rounded-md border border-white/10 bg-[#1D3A59]/60 p-3.5">
                    <p className="text-xs font-bold text-[#D5A441]">2. Upload Evidence</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Submit statutory declarations (F.05) and audited statements in the Licensing Document Centre.
                    </p>
                    <Link
                      to="/documents"
                      className="mt-3 inline-flex items-center text-xs font-semibold text-white hover:underline"
                    >
                      Open Document Centre <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                  <div className="rounded-md border border-white/10 bg-[#1D3A59]/60 p-3.5">
                    <p className="text-xs font-bold text-[#D5A441]">3. Address Audit Gaps</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Review any AI-flagged records with missing evidence before the FIB deadline.
                    </p>
                    <Link
                      to="/ai-risk"
                      className="mt-3 inline-flex items-center text-xs font-semibold text-white hover:underline"
                    >
                      Check AI Flags <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                </>
              )}

              {roleId === "compliance" && (
                <>
                  <div className="rounded-md border border-white/10 bg-[#1D3A59]/60 p-3.5">
                    <p className="text-xs font-bold text-[#D5A441]">1. Evidence Verification</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Cross-check uploaded bank slips and declarations against the 2025 licensing criteria.
                    </p>
                    <Link
                      to="/documents"
                      className="mt-3 inline-flex items-center text-xs font-semibold text-white hover:underline"
                    >
                      Verify Documents <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                  <div className="rounded-md border border-white/10 bg-[#1D3A59]/60 p-3.5">
                    <p className="text-xs font-bold text-[#D5A441]">2. Compliance Scoring</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Record compliance status (Compliant, Under Review, Expired) across all five criteria.
                    </p>
                    <Link
                      to="/licensing"
                      className="mt-3 inline-flex items-center text-xs font-semibold text-white hover:underline"
                    >
                      Licensing Assessment <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                  <div className="rounded-md border border-white/10 bg-[#1D3A59]/60 p-3.5">
                    <p className="text-xs font-bold text-[#D5A441]">3. Review AI Alerts</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Investigate anomaly clusters in player wage inflation or overdue creditor payables.
                    </p>
                    <Link
                      to="/ai-risk"
                      className="mt-3 inline-flex items-center text-xs font-semibold text-white hover:underline"
                    >
                      Examine Risk Signals <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                </>
              )}

              {roleId === "analyst" && (
                <>
                  <div className="rounded-md border border-white/10 bg-[#1D3A59]/60 p-3.5">
                    <p className="text-xs font-bold text-[#D5A441]">1. Sustainability Benchmarking</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Analyze 3D multi-club sustainability geometry, wage-to-turnover ratios, and net debt metrics.
                    </p>
                    <Link
                      to="/analysis"
                      className="mt-3 inline-flex items-center text-xs font-semibold text-white hover:underline"
                    >
                      Launch Workbench <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                  <div className="rounded-md border border-white/10 bg-[#1D3A59]/60 p-3.5">
                    <p className="text-xs font-bold text-[#D5A441]">2. Risk Flag Investigation</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Review machine learning signals detecting off-balance obligations and late filings.
                    </p>
                    <Link
                      to="/ai-risk"
                      className="mt-3 inline-flex items-center text-xs font-semibold text-white hover:underline"
                    >
                      Inspect Risk Signals <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                  <div className="rounded-md border border-white/10 bg-[#1D3A59]/60 p-3.5">
                    <p className="text-xs font-bold text-[#D5A441]">3. Briefing Generation</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Export executive summaries and FIB hearing packs for the licensing committee.
                    </p>
                    <Link
                      to="/reports"
                      className="mt-3 inline-flex items-center text-xs font-semibold text-white hover:underline"
                    >
                      Review Reports <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                </>
              )}

              {(roleId === "director" || roleId === "admin" || roleId === "club-mgmt") && (
                <>
                  <div className="rounded-md border border-white/10 bg-[#1D3A59]/60 p-3.5">
                    <p className="text-xs font-bold text-[#D5A441]">1. Executive Overview</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Monitor overall league licensing health, approval percentages, and debt exposure.
                    </p>
                    <Link
                      to="/dashboard"
                      className="mt-3 inline-flex items-center text-xs font-semibold text-white hover:underline"
                    >
                      Overview Dashboard <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                  <div className="rounded-md border border-white/10 bg-[#1D3A59]/60 p-3.5">
                    <p className="text-xs font-bold text-[#D5A441]">2. Official Documents</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Access the complete FERWAFA Club Licensing regulatory library and official manuals.
                    </p>
                    <Link
                      to="/documents"
                      className="mt-3 inline-flex items-center text-xs font-semibold text-white hover:underline"
                    >
                      Regulatory Library <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                  <div className="rounded-md border border-white/10 bg-[#1D3A59]/60 p-3.5">
                    <p className="text-xs font-bold text-[#D5A441]">3. Hearing Preparation</p>
                    <p className="mt-1 text-[11px] text-slate-300">
                      Evaluate formal club appeals and conditional licensing agreements.
                    </p>
                    <Link
                      to="/reports"
                      className="mt-3 inline-flex items-center text-xs font-semibold text-white hover:underline"
                    >
                      Executive Reports <ArrowRight className="ml-1 h-3 w-3" />
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </Panel>

      {/* =========================================================================
          SECTION A: OFFICIAL CONTACT INFORMATION
         ========================================================================= */}
      <div id="contact" className="space-y-4">
        <div className="flex items-center gap-2">
          <Building2 className="h-5 w-5 text-[#142B45]" />
          <h2 className="text-lg font-bold text-foreground">Official FERWAFA Contacts</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Card 1: Licensing Office */}
          <div className="flex flex-col justify-between rounded-lg border border-border bg-card p-6 shadow-xs">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#176B4D]">
                <ShieldCheck className="h-4 w-4" />
                <span>Regulatory Authority</span>
              </div>
              <h3 className="mt-1 text-base font-bold text-foreground">
                {FERWAFA_CONTACTS.licensing.title}
              </h3>
              <p className="text-xs text-muted-foreground">
                {FERWAFA_CONTACTS.licensing.department}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {FERWAFA_CONTACTS.licensing.description}
              </p>

              <dl className="mt-5 space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#176B4D]" />
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Official Email</dt>
                    <dd className="font-medium text-foreground">
                      {FERWAFA_CONTACTS.licensing.contact.email}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#176B4D]" />
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Telephone</dt>
                    <dd className="font-medium text-foreground">
                      {FERWAFA_CONTACTS.licensing.contact.phone}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#176B4D]" />
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Official WhatsApp Line</dt>
                    <dd className="font-medium text-foreground">
                      {FERWAFA_CONTACTS.licensing.contact.whatsapp}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#176B4D]" />
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Secretariat Address</dt>
                    <dd className="font-medium text-foreground">
                      {FERWAFA_CONTACTS.licensing.contact.office}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#176B4D]" />
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Working Hours</dt>
                    <dd className="font-medium text-foreground">
                      {FERWAFA_CONTACTS.licensing.contact.hours}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-6 border-t border-border pt-4">
              <span className="text-[11px] text-muted-foreground">
                First Instance Body hearings are held in FERWAFA Conference Room A.
              </span>
            </div>
          </div>

          {/* Card 2: IT Support Desk */}
          <div className="flex flex-col justify-between rounded-lg border border-border bg-card p-6 shadow-xs">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-[#142B45]">
                <HelpCircle className="h-4 w-4" />
                <span>Technical Operations</span>
              </div>
              <h3 className="mt-1 text-base font-bold text-foreground">
                {FERWAFA_CONTACTS.itSupport.title}
              </h3>
              <p className="text-xs text-muted-foreground">
                {FERWAFA_CONTACTS.itSupport.department}
              </p>
              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                {FERWAFA_CONTACTS.itSupport.description}
              </p>

              <dl className="mt-5 space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#142B45]" />
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Technical Support Email</dt>
                    <dd className="font-medium text-foreground">
                      {FERWAFA_CONTACTS.itSupport.contact.email}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#142B45]" />
                  <div>
                    <dt className="text-[11px] text-muted-foreground">IT Helpdesk Line</dt>
                    <dd className="font-medium text-foreground">
                      {FERWAFA_CONTACTS.itSupport.contact.phone}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#142B45]" />
                  <div>
                    <dt className="text-[11px] text-muted-foreground">IT WhatsApp Support</dt>
                    <dd className="font-medium text-foreground">
                      {FERWAFA_CONTACTS.itSupport.contact.whatsapp}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#142B45]" />
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Operations Centre</dt>
                    <dd className="font-medium text-foreground">
                      {FERWAFA_CONTACTS.itSupport.contact.office}
                    </dd>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#142B45]" />
                  <div>
                    <dt className="text-[11px] text-muted-foreground">Helpdesk Coverage</dt>
                    <dd className="font-medium text-foreground">
                      {FERWAFA_CONTACTS.itSupport.contact.hours}
                    </dd>
                  </div>
                </div>
              </dl>
            </div>

            <div className="mt-6 border-t border-border pt-4">
              <span className="text-[11px] text-muted-foreground">
                For urgent deadline lockouts, submit a ticket below or notify IT on WhatsApp.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          SECTION B: FREQUENTLY ASKED QUESTIONS (FAQ)
         ========================================================================= */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#142B45]" />
          <h2 className="text-lg font-bold text-foreground">Frequently Asked Questions</h2>
        </div>

        <div className="rounded-lg border border-border bg-card p-6 shadow-xs">
          <Accordion type="single" collapsible className="w-full">
            {/* Topic 1: Signing In */}
            <AccordionItem value="faq-1">
              <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline">
                1. Signing In &amp; Role Access Permissions
              </AccordionTrigger>
              <AccordionContent className="text-xs leading-relaxed text-muted-foreground space-y-2">
                <p>
                  <strong>How does role-based access work?</strong> RFSIS enforces strict role-based access control (RBAC). Club Finance Officers and Club Management are restricted to viewing only their own club's records (e.g. Kigali City FC). Compliance Officers, Financial Analysts, and Federation Executives hold league-wide oversight.
                </p>
                <p>
                  <strong>Two-Factor Authentication:</strong> In this demonstration prototype, any 6-digit verification code is accepted. In production, this connects to the FERWAFA SMS and authenticator gateway.
                </p>
              </AccordionContent>
            </AccordionItem>

            {/* Topic 2: Submitting Financial Records */}
            <AccordionItem value="faq-2">
              <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline">
                2. Submitting Financial Records &amp; Quarterly Data
              </AccordionTrigger>
              <AccordionContent className="text-xs leading-relaxed text-muted-foreground space-y-2">
                <p>
                  <strong>What categories are required each quarter?</strong> Clubs must enter revenues (matchday, sponsorship, broadcast, subventions) and expenditures (player wages, staff salaries, transfer amortisation, stadium maintenance, operational expenses).
                </p>
                <p>
                  <strong>Can submitted records be amended?</strong> Records in 'Draft' state can be updated freely. Once marked 'Submitted', adjustments require approval or a supplementary disclosure filing.
                </p>
              </AccordionContent>
            </AccordionItem>

            {/* Topic 3: Uploading Licensing Evidence */}
            <AccordionItem value="faq-3">
              <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline">
                3. Uploading Licensing Evidence &amp; Document Requirements
              </AccordionTrigger>
              <AccordionContent className="text-xs leading-relaxed text-muted-foreground space-y-2">
                <p>
                  <strong>Where do I upload required evidence?</strong> Navigate to the <em>Licensing Documents</em> centre. Club Finance Officers and Compliance Officers can drag and drop PDF, Excel, or Word evidence directly into the upload area.
                </p>
                <p>
                  <strong>What are the five mandatory criteria?</strong> Sporting (youth programmes), Infrastructure (stadium safety &amp; lease), Personnel (CAF-certified coaching and medical staff), Legal (club registration &amp; statutes), and Financial (audited statements &amp; no overdue payables declarations).
                </p>
              </AccordionContent>
            </AccordionItem>

            {/* Topic 4: Understanding AI Flags */}
            <AccordionItem value="faq-4">
              <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline">
                4. Understanding AI Risk Signals &amp; Anomaly Detection
              </AccordionTrigger>
              <AccordionContent className="text-xs leading-relaxed text-muted-foreground space-y-2">
                <p>
                  <strong>What causes an AI Risk Flag?</strong> The RFSIS analytical engine models historical Premier League expenditure patterns. Flags trigger when wage-to-revenue ratios exceed 70%, when critical tax documentation is absent, or when sudden spikes in debt occur without accompanying revenue contracts.
                </p>
                <p>
                  <strong>Are AI flags punitive?</strong> No. AI flags serve as early warning alerts for clubs and evaluators to clarify questions before formal FIB sanctions are considered.
                </p>
              </AccordionContent>
            </AccordionItem>

            {/* Topic 5: Understanding Licensing Status */}
            <AccordionItem value="faq-5">
              <AccordionTrigger className="text-sm font-semibold text-foreground hover:no-underline">
                5. Understanding Licensing Status Classifications
              </AccordionTrigger>
              <AccordionContent className="text-xs leading-relaxed text-muted-foreground space-y-2">
                <p>
                  <strong>Granted:</strong> The club has met all mandatory criteria with zero major non-conformances. The club is fully certified to compete in the Rwanda Premier League.
                </p>
                <p>
                  <strong>Conditional:</strong> Minor deficiencies exist (e.g. pending assistant coach certification or minor infrastructure upgrade). The club is granted a licence subject to strict milestone deadlines.
                </p>
                <p>
                  <strong>Under Review:</strong> Submissions are currently being scrutinized by the FIB technical secretariat.
                </p>
                <p>
                  <strong>Refused / Missing:</strong> Mandatory criteria (especially overdue payables or stadium safety) failed. The club cannot participate until rectified through the Appeals Body.
                </p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>

      {/* =========================================================================
          SECTION C: SUPPORT REQUEST FORM
         ========================================================================= */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Send className="h-5 w-5 text-[#142B45]" />
          <h2 className="text-lg font-bold text-foreground">Submit a Support Request</h2>
        </div>

        <div className="rounded-lg border border-border bg-card p-6 shadow-xs">
          <form onSubmit={handleSupportSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="support-name" className="text-xs font-semibold">
                  Full Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="support-name"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="support-org" className="text-xs font-semibold">
                  Club or Organisation <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="support-org"
                  required
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="h-9 text-xs"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="support-role" className="text-xs font-semibold">
                  User Role
                </Label>
                <Input
                  id="support-role"
                  readOnly
                  disabled
                  value={`${role.name} (${role.scope})`}
                  className="h-9 text-xs bg-muted"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">
                  Support Topic <span className="text-destructive">*</span>
                </Label>
                <Select value={topic} onValueChange={setTopic}>
                  <SelectTrigger className="h-9 text-xs">
                    <SelectValue placeholder="Select topic" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="licensing-regulations">Licensing Regulations &amp; Criteria</SelectItem>
                    <SelectItem value="financial-submission">Financial Record Submission Issue</SelectItem>
                    <SelectItem value="document-upload">Document Evidence Upload Problem</SelectItem>
                    <SelectItem value="ai-risk-clarification">AI Risk Flag Clarification</SelectItem>
                    <SelectItem value="account-access">Account / Role Authentication Help</SelectItem>
                    <SelectItem value="other">General Technical Support</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="support-msg" className="text-xs font-semibold">
                Message / Detailed Description <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="support-msg"
                required
                rows={4}
                placeholder="Explain the technical difficulty, licensing regulation inquiry, or document issue you require assistance with…"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="text-xs leading-relaxed"
              />
            </div>

            {/* Optional screenshot attachment */}
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">
                Optional Screenshot or Document Attachment (PNG, JPEG, WebP, PDF max 10MB)
              </Label>
              <div className="flex items-center gap-3">
                <label className="flex cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 py-1.5 text-xs font-medium text-foreground transition hover:bg-accent">
                  <Upload className="h-3.5 w-3.5 text-[#142B45]" />
                  <span>{screenshotName ? "Change Attachment" : "Attach Screenshot"}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,application/pdf"
                    className="hidden"
                    onChange={handleScreenshotChange}
                  />
                </label>
                {screenshotName && (
                  <span className="text-xs font-medium text-[#176B4D]">
                    {screenshotName}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4">
              <p className="text-[11px] text-muted-foreground">
                All inquiries are logged in accordance with FERWAFA Club Licensing confidentiality rules.
              </p>
              <Button type="submit" variant="pitch" size="sm" disabled={submitting}>
                {submitting ? (
                  "Sending Request…"
                ) : (
                  <>
                    <Send className="mr-1.5 h-3.5 w-3.5" /> Submit Request
                  </>
                )}
              </Button>
            </div>
          </form>

          {/* Stored Tickets List (Local demonstration record) */}
          {tickets.length > 0 && (
            <div className="mt-8 border-t border-border pt-5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Your Submitted Support Requests ({tickets.length})
              </h4>
              <div className="mt-3 space-y-2">
                {tickets.slice(0, 3).map((t) => (
                  <div
                    key={t.id}
                    className="flex items-start justify-between rounded-md border border-border bg-muted/30 p-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">{t.id}</span>
                        <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                          {t.status}
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {new Date(t.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1 font-medium text-foreground">{t.topic}</p>
                      <p className="text-muted-foreground line-clamp-1">{t.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
