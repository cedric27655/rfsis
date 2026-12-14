/**
 * RFSIS Support and Contact Information
 * Centralised directory for official FERWAFA Club Licensing and Technical Support contacts.
 * NOTE: Replace the placeholders below with official FERWAFA information once verified.
 */

export interface ContactChannel {
  email: string;
  phone: string;
  whatsapp: string;
  office: string;
  hours: string;
}

export interface ContactOffice {
  id: string;
  title: string;
  department: string;
  description: string;
  contact: ContactChannel;
}

export const FERWAFA_CONTACTS: Record<"licensing" | "itSupport", ContactOffice> = {
  licensing: {
    id: "ferwafa-licensing",
    title: "FERWAFA Club Licensing Department",
    department: "First Instance Body & Licensing Secretariat",
    description: "Official inquiries regarding Club Licensing Regulations 2025, criteria compliance, FIB appeals, and regulatory timelines.",
    contact: {
      email: "[OFFICIAL_LICENSING_EMAIL_PLACEHOLDER: licensing@ferwafa.rw]",
      phone: "[OFFICIAL_PHONE_PLACEHOLDER: +250 252 57X XXX]",
      whatsapp: "[OFFICIAL_WHATSAPP_PLACEHOLDER: +250 788 XXX XXX]",
      office: "FERWAFA Headquarters, Remera, Gasabo District, P.O. Box 2000, Kigali, Rwanda",
      hours: "Monday – Friday: 08:00 – 17:00 CAT (Central Africa Time)",
    },
  },
  itSupport: {
    id: "rfsis-tech-support",
    title: "RFSIS Technical & IT Support Desk",
    department: "Digital Intelligence & Systems Administration",
    description: "Assistance with system authentication, role provisioning, financial submission uploads, AI copilot, and document issues.",
    contact: {
      email: "[OFFICIAL_IT_SUPPORT_EMAIL_PLACEHOLDER: support.rfsis@ferwafa.rw]",
      phone: "[OFFICIAL_IT_PHONE_PLACEHOLDER: +250 252 58X XXX]",
      whatsapp: "[OFFICIAL_IT_WHATSAPP_PLACEHOLDER: +250 789 XXX XXX]",
      office: "RFSIS Technology Operations Centre, FERWAFA IT Wing, Kigali, Rwanda",
      hours: "Monday – Saturday: 07:30 – 19:00 CAT | Urgent Matchday Support on Call",
    },
  },
};

export interface SupportTicket {
  id: string;
  fullName: string;
  roleId: string;
  roleName: string;
  organization: string;
  topic: string;
  message: string;
  attachmentName?: string;
  createdAt: string;
  status: "Received" | "Under Investigation" | "Resolved";
}

const STORAGE_KEY = "rfsis-support-tickets";

export function getStoredSupportTickets(): SupportTicket[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error("Failed to load local support tickets", e);
    return [];
  }
}

export function saveSupportTicket(ticket: Omit<SupportTicket, "id" | "createdAt" | "status">): SupportTicket {
  const newTicket: SupportTicket = {
    ...ticket,
    id: `REQ-${Date.now().toString(36).toUpperCase()}`,
    createdAt: new Date().toISOString(),
    status: "Received",
  };

  if (typeof window !== "undefined") {
    try {
      const current = getStoredSupportTickets();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify([newTicket, ...current]));
    } catch (e) {
      console.error("Failed to save support ticket locally", e);
    }
  }

  return newTicket;
}
