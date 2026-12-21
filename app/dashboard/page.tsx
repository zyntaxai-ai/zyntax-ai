"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import {
  LayoutDashboard,
  Bot,
  PhoneCall,
  Users,
  Calendar,
  Repeat,
  HeartPulse,
  BarChart3,
  Plug,
  Settings,
  LogOut,
  Search,
  Plus,
  CheckCircle2,
  AlertCircle,
  Play,
  Shield,
  Building2,
  Stethoscope,
  RefreshCw,
  Sparkles,
  Send,
  Activity,
  Eye,
  Clock,
} from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

type SidebarSection =
  | "overview"
  | "receptionist"
  | "calls"
  | "leads"
  | "appointments"
  | "followups"
  | "recovery"
  | "analytics"
  | "integrations"
  | "settings";

type AgentTab =
  | "General"
  | "Voice"
  | "Instructions"
  | "Knowledge Base"
  | "Call Flow"
  | "Availability"
  | "Escalation"
  | "Test Agent";

export default function ZyntaxSingleVerticalConsole() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [orgId, setOrgId] = useState<string | null>(null);
  const [orgName, setOrgName] = useState("Zyntax Workspace");
  // Strictly locked to user's signup vertical (Dental OR Real Estate)
  const [industry, setIndustry] = useState<"dental" | "real_estate">("dental");
  const [isApproved, setIsApproved] = useState(true);
  const [activeNav, setActiveNav] = useState<SidebarSection>("overview");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [previewSampleMode, setPreviewSampleMode] = useState(false);

  // Top AI Command Bar
  const [commandInput, setCommandInput] = useState("");
  const [commandReply, setCommandReply] = useState<string | null>(null);
  const [commandLoading, setCommandLoading] = useState(false);

  // Custom Advance Deposit Control
  const [depositEnabled, setDepositEnabled] = useState(true);
  const [depositAmount, setDepositAmount] = useState("50");
  const [depositVisitTypes, setDepositVisitTypes] = useState(
    "Implants, Cosmetic Consults"
  );

  // Real Database Records
  const [calls, setCalls] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [followUps, setFollowUps] = useState<any[]>([]);
  const [integrationStatuses, setIntegrationStatuses] = useState<any[]>([]);

  // AI Receptionist 8-Tab Config
  const [activeAgentTab, setActiveAgentTab] = useState<AgentTab>("General");
  const [agentConfig, setAgentConfig] = useState({
    agent_name: "Zyntax Front Desk",
    greeting_message: "Thank you for calling. How may I assist you today?",
    voice_provider: "Polly.Joanna",
    language: "en-US",
    system_instructions:
      "Be polite, concise, and helpful. Never provide medical diagnoses or unapproved pricing.",
    escalation_phone: "",
    escalation_rules:
      "Immediately alert staff if caller reports urgent needs or requests a human.",
  });
  const [callFlowRules, setCallFlowRules] = useState({
    collect_name: true,
    collect_phone: true,
    allow_booking: true,
    send_sms_summary: true,
  });
  const [businessHours, setBusinessHours] = useState({
    mon_fri: "08:00 AM - 06:00 PM",
    sat: "09:00 AM - 02:00 PM",
    sun: "After-hours AI triage only",
  });
  const [kbInput, setKbInput] = useState("");
  const [kbItems, setKbItems] = useState<{ q: string; a: string }[]>([]);
  const [testPrompt, setTestPrompt] = useState("");
  const [testReply, setTestReply] = useState<string | null>(null);
  const [testingAgent, setTestingAgent] = useState(false);

  // Filters & Forms
  const [callSearch, setCallSearch] = useState("");
  const [callStatusFilter, setCallStatusFilter] = useState("all");
  const [leadScoreFilter, setLeadScoreFilter] = useState("all");
  const [newLead, setNewLead] = useState({
    full_name: "",
    phone: "",
    source: "website_form",
    score: "hot",
    category: "Dental Implants",
  });
  const [newAppt, setNewAppt] = useState({
    patient_or_client_name: "",
    phone: "",
    appointment_type: "Consultation",
    scheduled_for: "",
    estimated_value: "350",
  });

  const notify = (type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const handleSaveDepositSettings = async () => {
    if (!supabase || !orgId) return;
    const { error } = await supabase
      .from("organizations")
      .update({
        deposit_enabled: depositEnabled,
        deposit_amount_usd: Number(depositAmount || 0),
        deposit_visit_types: depositVisitTypes,
      })
      .eq("id", orgId);

    if (error) notify("error", error.message);
    else notify("success", `Advance deposit updated to $${depositAmount || 0}.`);
  };

  const bootstrapWorkspace = useCallback(
    async (userId: string, email: string, userMeta?: any) => {
      if (!supabase) return null;

      const { data: membership } = await supabase
        .from("organization_members")
        .select(
          "organization_id, organizations(name, industry, is_approved, deposit_enabled, deposit_amount_usd, deposit_visit_types)"
        )
        .eq("user_id", userId)
        .limit(1)
        .maybeSingle();

      let currentOrgId = membership?.organization_id || null;

      if (!currentOrgId) {
        const signupIndustry: "dental" | "real_estate" =
          userMeta?.industry === "real_estate" ? "real_estate" : "dental";
        const defaultName =
          userMeta?.clinic_name ||
          email.split("@")[0] +
            (signupIndustry === "dental" ? " Dental Practice" : " Realty");

        const { data: createdOrg } = await supabase
          .from("organizations")
          .insert({
            name: defaultName,
            industry: signupIndustry,
            is_approved: false,
            deposit_visit_types:
              signupIndustry === "dental"
                ? "Implants, Cosmetic Consults"
                : "Private Villa Tours, VIP Showings",
          })
          .select()
          .single();

        if (createdOrg) {
          currentOrgId = createdOrg.id;
          await supabase.from("organization_members").insert({
            organization_id: createdOrg.id,
            user_id: userId,
            role: "owner",
          });
          await supabase
            .from("ai_agent_configs")
            .insert({ organization_id: createdOrg.id });

          setOrgName(createdOrg.name);
          setIndustry(createdOrg.industry);
          setIsApproved(Boolean(createdOrg.is_approved));
          setDepositVisitTypes(createdOrg.deposit_visit_types || "");
          setNewLead((prev) => ({
            ...prev,
            category:
              createdOrg.industry === "dental"
                ? "Dental Implants"
                : "3BHK Buyer Inquiry",
          }));
        }
      } else {
        const orgData = (membership as any)?.organizations;
        if (orgData?.name) setOrgName(orgData.name);
        if (orgData?.industry) {
          setIndustry(orgData.industry);
          setNewLead((prev) => ({
            ...prev,
            category:
              orgData.industry === "dental"
                ? "Dental Implants"
                : "3BHK Buyer Inquiry",
          }));
        }
        if (typeof orgData?.is_approved === "boolean")
          setIsApproved(orgData.is_approved);
        if (typeof orgData?.deposit_enabled === "boolean")
          setDepositEnabled(orgData.deposit_enabled);
        if (orgData?.deposit_amount_usd !== undefined)
          setDepositAmount(String(orgData.deposit_amount_usd));
        if (orgData?.deposit_visit_types)
          setDepositVisitTypes(orgData.deposit_visit_types);
      }

      setOrgId(currentOrgId);
      return currentOrgId;
    },
    []
  );

  const loadWorkspaceData = useCallback(async (targetOrgId: string) => {
    if (!supabase || !targetOrgId) return;

    const [callsRes, leadsRes, apptsRes, followUpsRes, configRes] =
      await Promise.all([
        supabase
          .from("call_logs")
          .select("*")
          .eq("organization_id", targetOrgId)
          .order("created_at", { ascending: false }),
        supabase
          .from("leads")
          .select("*")
          .eq("organization_id", targetOrgId)
          .order("created_at", { ascending: false }),
        supabase
          .from("appointments")
          .select("*")
          .eq("organization_id", targetOrgId)
          .order("scheduled_for", { ascending: true }),
        supabase
          .from("follow_ups")
          .select("*")
          .eq("organization_id", targetOrgId)
          .order("scheduled_at", { ascending: true }),
        supabase
          .from("ai_agent_configs")
          .select("*")
          .eq("organization_id", targetOrgId)
          .maybeSingle(),
      ]);

    if (callsRes.data) setCalls(callsRes.data);
    if (leadsRes.data) setLeads(leadsRes.data);
    if (apptsRes.data) setAppointments(apptsRes.data);
    if (followUpsRes.data) setFollowUps(followUpsRes.data);
    if (configRes.data) {
      setAgentConfig({
        agent_name: configRes.data.agent_name || "Zyntax Front Desk",
        greeting_message: configRes.data.greeting_message || "",
        voice_provider: configRes.data.voice_provider || "Polly.Joanna",
        language: configRes.data.language || "en-US",
        system_instructions: configRes.data.system_instructions || "",
        escalation_phone: configRes.data.escalation_phone || "",
        escalation_rules: configRes.data.escalation_rules || "",
      });
      if (configRes.data.call_flow_rules) {
        setCallFlowRules((prev) => ({
          ...prev,
          ...configRes.data.call_flow_rules,
        }));
      }
      if (configRes.data.business_hours) {
        setBusinessHours((prev) => ({
          ...prev,
          ...configRes.data.business_hours,
        }));
      }
      if (Array.isArray(configRes.data.approved_knowledge_base)) {
        setKbItems(configRes.data.approved_knowledge_base);
      }
    }

    try {
      const intRes = await fetch("/api/integrations/status");
      if (intRes.ok) {
        const intData = await intRes.json();
        setIntegrationStatuses(intData.integrations || []);
      }
    } catch {
      // Ignore if endpoint is not yet deployed
    }
  }, []);

  useEffect(() => {
    let active = true;
    async function init() {
      if (!supabase) {
        setLoading(false);
        return;
      }
      const { data } = await supabase.auth.getSession();
      const user = data.session?.user;

      if (!user || !user.email_confirmed_at) {
        if (data.session) await supabase.auth.signOut();
        router.replace("/login");
        return;
      }

      if (!active) return;
      setUserEmail(user.email || "");
      const resolvedOrgId = await bootstrapWorkspace(
        user.id,
        user.email || "user@zyntax.ai",
        user.user_metadata
      );
      if (resolvedOrgId && active) {
        await loadWorkspaceData(resolvedOrgId);
      }
      if (active) setLoading(false);
    }

    init();
    return () => {
      active = false;
    };
  }, [router, bootstrapWorkspace, loadWorkspaceData]);

  const runCommandPrompt = async (promptText: string) => {
    if (!promptText.trim() || commandLoading) return;
    setCommandInput(promptText);
    setCommandLoading(true);
    setCommandReply(null);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `[Workspace Mode: ${
            industry === "dental" ? "Dental Practice" : "Real Estate Agency"
          }] ${promptText}`,
        }),
      });
      const data = await res.json();
      setCommandReply(data.reply || data.error || "Command executed.");
    } catch {
      setCommandReply("Unable to reach AI Command Engine.");
    } finally {
      setCommandLoading(false);
    }
  };

  const handleSaveAgentConfig = async () => {
    if (!supabase || !orgId) return;
    const { error } = await supabase.from("ai_agent_configs").upsert({
      organization_id: orgId,
      ...agentConfig,
      approved_knowledge_base: kbItems,
      call_flow_rules: callFlowRules,
      business_hours: businessHours,
      updated_at: new Date().toISOString(),
    });
    if (error) notify("error", error.message);
    else notify("success", "AI Receptionist configuration saved.");
  };

  const handleRunAgentTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testPrompt.trim()) return;
    setTestingAgent(true);
    setTestReply(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `[Instructions: ${agentConfig.system_instructions}] [KB: ${JSON.stringify(
            kbItems
          )}] Caller asks: ${testPrompt}`,
        }),
      });
      const data = await res.json();
      setTestReply(data.reply || data.error || "No response.");
    } catch {
      setTestReply("Error reaching Gemini API.");
    } finally {
      setTestingAgent(false);
    }
  };

  const handleAddLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !orgId) return;
    const { error } = await supabase.from("leads").insert({
      organization_id: orgId,
      ...newLead,
      status: "new",
    });
    if (error) notify("error", error.message);
    else {
      notify("success", "Lead added to pipeline.");
      setNewLead({
        full_name: "",
        phone: "",
        source: "website_form",
        score: "hot",
        category:
          industry === "dental" ? "Dental Implants" : "3BHK Buyer Inquiry",
      });
      loadWorkspaceData(orgId);
    }
  };

  const handleAddAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !orgId || !newAppt.scheduled_for) return;
    const { error } = await supabase.from("appointments").insert({
      organization_id: orgId,
      patient_or_client_name: newAppt.patient_or_client_name,
      phone: newAppt.phone,
      appointment_type: newAppt.appointment_type,
      scheduled_for: new Date(newAppt.scheduled_for).toISOString(),
      estimated_value: Number(newAppt.estimated_value || 0),
      status: "upcoming",
    });
    if (error) notify("error", error.message);
    else {
      notify("success", "Booking confirmed in schedule.");
      setNewAppt({
        patient_or_client_name: "",
        phone: "",
        appointment_type: "Consultation",
        scheduled_for: "",
        estimated_value: "350",
      });
      loadWorkspaceData(orgId);
    }
  };

  const handleTriggerRecovery = async (workflowType: string) => {
    if (!supabase || !orgId) return;
    const targetLead = leads[0];
    if (!targetLead) {
      notify(
        "error",
        `Add at least one ${
          industry === "dental" ? "patient" : "buyer"
        } lead in the Lead Pipeline tab first.`
      );
      return;
    }
    const { error } = await supabase.from("follow_ups").insert({
      organization_id: orgId,
      lead_id: targetLead.id,
      workflow_type: workflowType,
      channel: "sms",
      message_body: `Hi ${targetLead.full_name}, following up from ${orgName} to confirm your ${
        industry === "dental" ? "appointment" : "site visit"
      }. Reply STOP to opt out.`,
      scheduled_at: new Date().toISOString(),
      status: "pending",
    });
    if (error) notify("error", error.message);
    else {
      notify("success", `Recovery workflow (${workflowType}) queued.`);
      loadWorkspaceData(orgId);
    }
  };

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    router.replace("/login");
  };

  const isDental = industry === "dental";
  const accentText = isDental ? "text-emerald-400" : "text-cyan-400";
  const accentBtn = isDental
    ? "bg-emerald-500 hover:bg-emerald-400 text-black"
    : "bg-cyan-400 hover:bg-cyan-300 text-black";

  const displayMetrics = previewSampleMode
    ? {
        totalCalls: 42,
        qualifiedLeads: 19,
        bookedCount: 11,
        pendingFollowUps: 6,
        estimatedRev: 4950,
        verifiedRev: 550,
      }
    : {
        totalCalls: calls.length,
        qualifiedLeads: leads.length,
        bookedCount: appointments.filter((a) => a.status !== "cancelled").length,
        pendingFollowUps: followUps.filter((f) => f.status === "pending").length,
        estimatedRev: appointments.reduce(
          (s, a) => s + Number(a.estimated_value || 0),
          0
        ),
        verifiedRev: appointments.reduce(
          (s, a) => s + Number(a.verified_paid || 0),
          0
        ),
      };

  const quickChips = isDental
    ? [
        "Draft SMS follow-up for unaccepted implant estimate",
        "Summarize today's urgent toothache calls",
        "Write 6-month hygiene recall script",
      ]
    : [
        "Qualify hot Zillow buyer for weekend site visit",
        "Draft WhatsApp brochure message for 3BHK inquiry",
        "Summarize today's property tour bookings",
      ];

  const navItems: { id: SidebarSection; label: string; icon: React.ReactNode }[] = [
    { id: "overview", label: "Command Center", icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: "receptionist", label: "AI Receptionist", icon: <Bot className="w-4 h-4" /> },
    { id: "calls", label: "Call Logs", icon: <PhoneCall className="w-4 h-4" /> },
    {
      id: "leads",
      label: isDental ? "Patient Leads" : "Buyer Pipeline",
      icon: <Users className="w-4 h-4" />,
    },
    {
      id: "appointments",
      label: isDental ? "Chair Bookings" : "Site Visits",
      icon: <Calendar className="w-4 h-4" />,
    },
    { id: "followups", label: "Follow-up Engine", icon: <Repeat className="w-4 h-4" /> },
    { id: "recovery", label: "Recovery Center", icon: <HeartPulse className="w-4 h-4" /> },
    { id: "analytics", label: "Revenue Analytics", icon: <BarChart3 className="w-4 h-4" /> },
    { id: "integrations", label: "Integrations", icon: <Plug className="w-4 h-4" /> },
    { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
  ];

  const agentTabs: AgentTab[] = [
    "General",
    "Voice",
    "Instructions",
    "Knowledge Base",
    "Call Flow",
    "Availability",
    "Escalation",
    "Test Agent",
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05080c] text-slate-300 flex items-center justify-center text-sm">
        Initializing Zyntax AI Command Center...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 flex flex-col lg:flex-row font-sans">
      {/* Left Sidebar (Strictly Locked to Single Vertical) */}
      <aside className="w-full lg:w-64 bg-[#070b11] border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col justify-between shrink-0">
        <div>
          <div className="h-16 px-5 border-b border-slate-800/80 flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-4 h-4 text-black"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 7h14L5 17h14" />
                </svg>
              </div>
              <span className="font-extrabold text-white tracking-tight text-base">
                Zyntax AI
              </span>
            </Link>

            <span className="inline-flex items-center space-x-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>ONLINE</span>
            </span>
          </div>

          {/* Read-Only Locked Workspace Badge (No Switcher!) */}
          <div className="p-3 border-b border-slate-800/70">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 px-1">
              Account Workspace
            </div>
            <div
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center space-x-2 border ${
                isDental
                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                  : "bg-cyan-500/15 text-cyan-300 border-cyan-500/30"
              }`}
            >
              {isDental ? (
                <>
                  <Stethoscope className="w-4 h-4 shrink-0" />
                  <span>Dental Practice Console</span>
                </>
              ) : (
                <>
                  <Building2 className="w-4 h-4 shrink-0" />
                  <span>Realtor Agency Console</span>
                </>
              )}
            </div>
          </div>

          <nav className="p-3 space-y-1 overflow-x-auto flex lg:block">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                  activeNav === item.id
                    ? isDental
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/35"
                      : "bg-cyan-500/20 text-cyan-300 border border-cyan-500/35"
                    : "text-slate-400 hover:text-white hover:bg-[#0d141c]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800/80 hidden lg:block space-y-3">
          <div className="bg-[#0b1118] border border-slate-800 rounded-xl p-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
              Signed in as
            </div>
            <div className="text-xs text-slate-200 font-medium truncate mt-0.5">
              {userEmail}
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2 px-3 rounded-xl bg-[#0d141c] border border-slate-800 hover:border-rose-500/40 text-xs font-semibold text-slate-300 hover:text-rose-400 flex items-center justify-center space-x-2 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        <header className="h-16 px-6 border-b border-slate-800/80 bg-[#05080c]/90 backdrop-blur-xl flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center space-x-3">
            <span className={`text-xs font-bold uppercase tracking-widest ${accentText}`}>
              {isDental ? "DENTAL COMMAND CENTER" : "REALTOR COMMAND CENTER"}
            </span>
            <span className="hidden sm:inline text-slate-600">•</span>
            <span className="hidden sm:inline text-xs text-slate-400">{orgName}</span>
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              type="button"
              onClick={() => setPreviewSampleMode((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl border text-xs font-semibold flex items-center space-x-1.5 transition ${
                previewSampleMode
                  ? "bg-amber-500/15 border-amber-500/40 text-amber-300"
                  : "bg-[#0b1118] border-slate-800 text-slate-300 hover:border-slate-700"
              }`}
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{previewSampleMode ? "Demo Preview: ON" : "Preview Demo Data"}</span>
            </button>

            <button
              type="button"
              onClick={() => orgId && loadWorkspaceData(orgId)}
              className="px-3 py-1.5 rounded-xl bg-[#0b1118] border border-slate-800 text-xs font-semibold text-slate-300 flex items-center space-x-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${accentText}`} />
              <span className="hidden sm:inline">Sync</span>
            </button>

            <Link
              href="/billing"
              className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition ${accentBtn}`}
            >
              Billing
            </Link>
          </div>
        </header>

        {!isApproved && (
          <div className="mx-6 mt-4 px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs">
            <strong>Pending Admin Approval:</strong> Your account is verified and awaiting
            approval from the Zyntax AI Admin Panel before live calls are activated.
          </div>
        )}

        {toast && (
          <div
            className={`mx-6 mt-4 p-3 rounded-xl text-xs font-semibold flex items-center space-x-2 ${
              toast.type === "success"
                ? "bg-emerald-500/15 border border-emerald-500/40 text-emerald-300"
                : "bg-rose-500/15 border border-rose-500/40 text-rose-300"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        <main className="p-6 space-y-6 max-w-7xl w-full">
          {/* 1. OVERVIEW */}
          {activeNav === "overview" && (
            <>
              <div className="bg-gradient-to-r from-[#0b1118] via-[#0e1722] to-[#0b1118] border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runCommandPrompt(commandInput);
                  }}
                  className="flex items-center space-x-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <Sparkles className={`w-4 h-4 ${accentText}`} />
                  </div>
                  <input
                    type="text"
                    value={commandInput}
                    onChange={(e) => setCommandInput(e.target.value)}
                    placeholder={
                      isDental
                        ? "Ask Zyntax AI: Which patients have unaccepted crown estimates or urgent calls?"
                        : "Ask Zyntax AI: Which hot buyers are ready for a weekend property tour?"
                    }
                    className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={commandLoading}
                    className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center space-x-1.5 shrink-0 ${accentBtn}`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{commandLoading ? "Running..." : "Ask AI"}</span>
                  </button>
                </form>

                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-800/70">
                  {quickChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => runCommandPrompt(chip)}
                      className="text-[11px] px-3 py-1 rounded-lg bg-[#070b10] border border-slate-800 hover:border-slate-600 text-slate-300 transition"
                    >
                      {chip}
                    </button>
                  ))}
                </div>

                {commandReply && (
                  <div className="mt-3 p-3.5 rounded-xl bg-[#070b10] border border-emerald-500/30 text-xs text-slate-200 leading-relaxed">
                    {commandReply}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#0b1118] border border-slate-800 rounded-2xl p-5">
                  <div className="text-[11px] font-bold uppercase text-slate-400 mb-2">
                    Calls Handled
                  </div>
                  <div className="text-3xl font-extrabold text-cyan-400">
                    {displayMetrics.totalCalls}
                  </div>
                </div>
                <div className="bg-[#0b1118] border border-slate-800 rounded-2xl p-5">
                  <div className="text-[11px] font-bold uppercase text-slate-400 mb-2">
                    {isDental ? "Booked Chairs" : "Booked Site Visits"}
                  </div>
                  <div className="text-3xl font-extrabold text-emerald-400">
                    {displayMetrics.bookedCount}
                  </div>
                </div>
                <div className="bg-[#0b1118] border border-slate-800 rounded-2xl p-5">
                  <div className="text-[11px] font-bold uppercase text-slate-400 mb-2">
                    {isDental ? "Patient Leads" : "Buyer Leads"}
                  </div>
                  <div className="text-3xl font-extrabold text-purple-400">
                    {displayMetrics.qualifiedLeads}
                  </div>
                </div>
                <div className="bg-[#0b1118] border border-slate-800 rounded-2xl p-5">
                  <div className="text-[11px] font-bold uppercase text-slate-400 mb-2">
                    Advance Deposit Set
                  </div>
                  <div className="text-3xl font-extrabold text-amber-400">
                    {depositEnabled ? `$${depositAmount}` : "$0"}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-6 bg-gradient-to-b from-[#0d1622] to-[#080d14] border border-slate-800 rounded-3xl p-6 flex flex-col items-center text-center">
                  <div className="w-full flex items-center justify-between text-[10px] font-bold uppercase text-emerald-400 mb-4">
                    <span className="flex items-center space-x-1">
                      <Activity className="w-3.5 h-3.5" />
                      <span>VOICE NODE READY</span>
                    </span>
                    <span>{agentConfig.language}</span>
                  </div>
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-400/60 flex items-center justify-center mb-3">
                    <Bot className="w-8 h-8 text-emerald-400" />
                  </div>
                  <div className="text-base font-extrabold text-white">
                    {agentConfig.agent_name}
                  </div>
                  <div className="flex items-center justify-center space-x-1.5 h-8 mt-3">
                    {[35, 70, 100, 60, 90, 45, 85, 100].map((bar, i) => (
                      <span
                        key={i}
                        style={{ height: `${bar}%`, animationDelay: `${i * 110}ms` }}
                        className="w-1.5 rounded-full bg-gradient-to-t from-emerald-500 to-cyan-400 animate-pulse"
                      />
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveNav("receptionist");
                      setActiveAgentTab("Test Agent");
                    }}
                    className={`mt-5 px-6 py-2.5 rounded-xl font-bold text-xs ${accentBtn}`}
                  >
                    Simulate Live Caller
                  </button>
                </div>

                <div className="lg:col-span-6 bg-[#0b1118] border border-slate-800 rounded-3xl p-6 space-y-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                    How Your {isDental ? "Dental" : "Realtor"} Console Works
                  </h2>
                  <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
                    <li>
                      • <strong>AI Receptionist:</strong> Customize greetings, FAQs, hours,
                      and escalation rules.
                    </li>
                    <li>
                      • <strong>{isDental ? "Patient Leads" : "Buyer Pipeline"}:</strong> Track
                      every Hot, Warm, and Cold inquiry.
                    </li>
                    <li>
                      • <strong>{isDental ? "Chair Bookings" : "Site Visits"}:</strong>{" "}
                      Manage scheduled visits and custom advance deposits (
                      {depositEnabled ? `$${depositAmount}` : "$0"}).
                    </li>
                    <li>
                      • <strong>Recovery Center:</strong> Launch automated SMS follow-ups for{" "}
                      {isDental
                        ? "unaccepted treatment plans, recalls & no-shows."
                        : "unscheduled buyers & portal speed-to-lead."}
                    </li>
                  </ul>
                </div>
              </div>
            </>
          )}

          {/* 2. AI RECEPTIONIST (All 8 Tabs Populated) */}
          {activeNav === "receptionist" && (
            <div className="bg-[#0b1118] border border-slate-800 rounded-2xl p-6 space-y-6">
              <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
                {agentTabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveAgentTab(tab)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                      activeAgentTab === tab
                        ? accentBtn
                        : "bg-[#070b10] text-slate-300 border border-slate-800"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeAgentTab === "General" && (
                <div className="space-y-4 max-w-xl">
                  <p className="text-xs text-slate-400">
                    Set the name and opening greeting your AI uses when answering calls.
                  </p>
                  <input
                    type="text"
                    value={agentConfig.agent_name}
                    onChange={(e) =>
                      setAgentConfig({ ...agentConfig, agent_name: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                  />
                  <textarea
                    rows={3}
                    value={agentConfig.greeting_message}
                    onChange={(e) =>
                      setAgentConfig({ ...agentConfig, greeting_message: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                  />
                </div>
              )}

              {activeAgentTab === "Voice" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
                  <select
                    value={agentConfig.voice_provider}
                    onChange={(e) =>
                      setAgentConfig({ ...agentConfig, voice_provider: e.target.value })
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                  >
                    <option value="Polly.Joanna">Joanna (Warm US Female)</option>
                    <option value="Polly.Matthew">Matthew (Calm US Male)</option>
                  </select>
                  <select
                    value={agentConfig.language}
                    onChange={(e) =>
                      setAgentConfig({ ...agentConfig, language: e.target.value })
                    }
                    className="px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                  >
                    <option value="en-US">English (US)</option>
                    <option value="es-US">Spanish (US)</option>
                  </select>
                </div>
              )}

              {activeAgentTab === "Instructions" && (
                <div className="space-y-2 max-w-2xl">
                  <p className="text-xs text-slate-400">
                    Define strict guardrails (e.g., no medical advice or unapproved discounts).
                  </p>
                  <textarea
                    rows={5}
                    value={agentConfig.system_instructions}
                    onChange={(e) =>
                      setAgentConfig({
                        ...agentConfig,
                        system_instructions: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                  />
                </div>
              )}

              {activeAgentTab === "Knowledge Base" && (
                <div className="space-y-4 max-w-2xl">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={kbInput}
                      onChange={(e) => setKbInput(e.target.value)}
                      placeholder={
                        isDental
                          ? "Add approved clinic FAQ (e.g., We accept Delta Dental PPO)"
                          : "Add approved listing info (e.g., 3BHK Villa starts at $420,000)"
                      }
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!kbInput.trim()) return;
                        setKbItems([
                          ...kbItems,
                          { q: "Approved Info", a: kbInput.trim() },
                        ]);
                        setKbInput("");
                      }}
                      className={`px-4 py-2 rounded-xl font-bold text-xs ${accentBtn}`}
                    >
                      Add
                    </button>
                  </div>
                  {kbItems.length === 0 ? (
                    <p className="text-xs text-slate-400">
                      No custom facts added yet. Add insurance, pricing, or property details
                      above.
                    </p>
                  ) : (
                    kbItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[#070b10] border border-slate-800 text-xs flex justify-between"
                      >
                        <span>{item.a}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setKbItems(kbItems.filter((_, i) => i !== idx))
                          }
                          className="text-rose-400 font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeAgentTab === "Call Flow" && (
                <div className="space-y-3 max-w-xl text-xs text-slate-300">
                  <p className="text-slate-400 mb-2">
                    Control what steps your AI completes during every call:
                  </p>
                  {[
                    { key: "collect_name", label: "Collect caller's full name" },
                    { key: "collect_phone", label: "Confirm callback phone number" },
                    {
                      key: "allow_booking",
                      label: `Book open ${
                        isDental ? "chair slot" : "site visit"
                      } automatically`,
                    },
                    {
                      key: "send_sms_summary",
                      label: "Send SMS confirmation & directions after call",
                    },
                  ].map((rule) => (
                    <label
                      key={rule.key}
                      className="flex items-center space-x-2.5 p-3 rounded-xl bg-[#070b10] border border-slate-800 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={(callFlowRules as any)[rule.key]}
                        onChange={(e) =>
                          setCallFlowRules({
                            ...callFlowRules,
                            [rule.key]: e.target.checked,
                          })
                        }
                        className="accent-emerald-500"
                      />
                      <span>{rule.label}</span>
                    </label>
                  ))}
                </div>
              )}

              {activeAgentTab === "Availability" && (
                <div className="space-y-4 max-w-xl">
                  <div className="flex items-center space-x-2 text-xs text-slate-400">
                    <Clock className="w-4 h-4 text-emerald-400" />
                    <span>Operating hours for live bookings and staff escalation:</span>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div>
                      <label className="block text-slate-400 mb-1">Monday – Friday</label>
                      <input
                        type="text"
                        value={businessHours.mon_fri}
                        onChange={(e) =>
                          setBusinessHours({ ...businessHours, mon_fri: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1">Saturday</label>
                      <input
                        type="text"
                        value={businessHours.sat}
                        onChange={(e) =>
                          setBusinessHours({ ...businessHours, sat: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1">Sunday / After-Hours</label>
                      <input
                        type="text"
                        value={businessHours.sun}
                        onChange={(e) =>
                          setBusinessHours({ ...businessHours, sun: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeAgentTab === "Escalation" && (
                <div className="space-y-4 max-w-xl">
                  <input
                    type="tel"
                    value={agentConfig.escalation_phone}
                    onChange={(e) =>
                      setAgentConfig({
                        ...agentConfig,
                        escalation_phone: e.target.value,
                      })
                    }
                    placeholder="+1 415 555 0144"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                  />
                  <textarea
                    rows={3}
                    value={agentConfig.escalation_rules}
                    onChange={(e) =>
                      setAgentConfig({
                        ...agentConfig,
                        escalation_rules: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                  />
                </div>
              )}

              {activeAgentTab === "Test Agent" && (
                <form onSubmit={handleRunAgentTest} className="space-y-4 max-w-xl">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={testPrompt}
                      onChange={(e) => setTestPrompt(e.target.value)}
                      placeholder={
                        isDental
                          ? "Ask: Do you accept Delta Dental PPO?"
                          : "Ask: Is the 3BHK Villa open for a tour Saturday?"
                      }
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                    />
                    <button
                      type="submit"
                      disabled={testingAgent}
                      className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center space-x-1 ${accentBtn}`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{testingAgent ? "Testing..." : "Test"}</span>
                    </button>
                  </div>
                  {testReply && (
                    <div className="p-4 rounded-xl bg-[#070b10] border border-emerald-500/30 text-xs text-emerald-300">
                      {testReply}
                    </div>
                  )}
                </form>
              )}

              {activeAgentTab !== "Test Agent" && (
                <button
                  type="button"
                  onClick={handleSaveAgentConfig}
                  className={`px-6 py-2.5 rounded-xl font-bold text-xs ${accentBtn}`}
                >
                  Save Configuration
                </button>
              )}
            </div>
          )}

          {/* 3. CALL LOGS */}
          {activeNav === "calls" && (
            <div className="bg-[#0b1118] border border-slate-800 rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-2.5" />
                  <input
                    type="text"
                    value={callSearch}
                    onChange={(e) => setCallSearch(e.target.value)}
                    placeholder="Search phone number..."
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                  />
                </div>
                <select
                  value={callStatusFilter}
                  onChange={(e) => setCallStatusFilter(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                >
                  <option value="all">All Statuses</option>
                  <option value="completed">Completed</option>
                  <option value="booked">Booked</option>
                  <option value="missed">Missed</option>
                </select>
              </div>
              {calls.length === 0 ? (
                <div className="py-10 px-4 text-center text-xs text-slate-400 bg-[#070b10] rounded-xl border border-slate-800">
                  No call records yet. Once your Twilio line receives or places a call, the
                  caller number, duration, transcript, and AI summary will appear here.
                </div>
              ) : (
                <div className="space-y-2 text-xs">
                  {calls
                    .filter(
                      (c) =>
                        (callStatusFilter === "all" || c.status === callStatusFilter) &&
                        (!callSearch || c.phone?.includes(callSearch))
                    )
                    .map((c) => (
                      <div
                        key={c.id}
                        className="p-3 rounded-xl bg-[#070b10] border border-slate-800 flex justify-between"
                      >
                        <span className="font-mono text-white">{c.phone}</span>
                        <span className={`${accentText} capitalize`}>{c.status}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}

          {/* 4. LEADS */}
          {activeNav === "leads" && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddLead}
                className="bg-[#0b1118] border border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder={isDental ? "Patient Name" : "Buyer / Renter Name"}
                  value={newLead.full_name}
                  onChange={(e) => setNewLead({ ...newLead, full_name: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                />
                <input
                  type="tel"
                  required
                  placeholder="+1 415 555 0199"
                  value={newLead.phone}
                  onChange={(e) => setNewLead({ ...newLead, phone: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                />
                <input
                  type="text"
                  value={newLead.category}
                  onChange={(e) => setNewLead({ ...newLead, category: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                />
                <select
                  value={newLead.score}
                  onChange={(e) => setNewLead({ ...newLead, score: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                >
                  <option value="hot">Hot</option>
                  <option value="warm">Warm</option>
                  <option value="cold">Cold</option>
                </select>
                <button
                  type="submit"
                  className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center justify-center space-x-1 ${accentBtn}`}
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Lead</span>
                </button>
              </form>
              <div className="bg-[#0b1118] border border-slate-800 rounded-2xl p-6 space-y-2">
                {leads.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">
                    No {isDental ? "patient" : "buyer"} leads yet. Add one above to test your
                    CRM pipeline and recovery follow-ups.
                  </p>
                ) : (
                  leads
                    .filter((l) => leadScoreFilter === "all" || l.score === leadScoreFilter)
                    .map((l) => (
                      <div
                        key={l.id}
                        className="p-3 rounded-xl bg-[#070b10] border border-slate-800 flex justify-between text-xs"
                      >
                        <span className="text-white font-semibold">
                          {l.full_name} •{" "}
                          <span className="text-slate-400 font-normal">{l.category}</span>
                        </span>
                        <span className={`${accentText} uppercase font-bold`}>
                          {l.score}
                        </span>
                      </div>
                    ))
                )}
              </div>
            </div>
          )}

          {/* 5. APPOINTMENTS / SITE VISITS */}
          {activeNav === "appointments" && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddAppointment}
                className="bg-[#0b1118] border border-slate-800 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder={isDental ? "Patient Name" : "Buyer Name"}
                  value={newAppt.patient_or_client_name}
                  onChange={(e) =>
                    setNewAppt({
                      ...newAppt,
                      patient_or_client_name: e.target.value,
                    })
                  }
                  className="px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone"
                  value={newAppt.phone}
                  onChange={(e) => setNewAppt({ ...newAppt, phone: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                />
                <input
                  type="text"
                  required
                  placeholder={isDental ? "Visit Type" : "Property Showing"}
                  value={newAppt.appointment_type}
                  onChange={(e) =>
                    setNewAppt({ ...newAppt, appointment_type: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                />
                <input
                  type="datetime-local"
                  required
                  value={newAppt.scheduled_for}
                  onChange={(e) =>
                    setNewAppt({ ...newAppt, scheduled_for: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                />
                <button
                  type="submit"
                  className={`px-4 py-2 rounded-xl font-bold text-xs ${accentBtn}`}
                >
                  {isDental ? "Book Chair" : "Book Showing"}
                </button>
              </form>
              <div className="bg-[#0b1118] border border-slate-800 rounded-2xl p-6 space-y-2 text-xs">
                {appointments.length === 0 ? (
                  <p className="text-slate-400 text-center py-6">
                    No {isDental ? "appointments" : "site visits"} scheduled yet.
                  </p>
                ) : (
                  appointments.map((a) => (
                    <div
                      key={a.id}
                      className="p-3 rounded-xl bg-[#070b10] border border-slate-800 flex justify-between"
                    >
                      <span className="text-white font-semibold">
                        {a.patient_or_client_name}
                      </span>
                      <span className="text-cyan-400">{a.appointment_type}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* 6. FOLLOW-UPS */}
          {activeNav === "followups" && (
            <div className="bg-[#0b1118] border border-slate-800 rounded-2xl p-6 space-y-3 text-xs">
              <div className="text-slate-300 font-semibold">
                Automated Follow-Up Queue (Stops automatically on reply or STOP opt-out)
              </div>
              {followUps.length === 0 ? (
                <p className="text-slate-400 text-center py-8 bg-[#070b10] rounded-xl border border-slate-800">
                  No follow-ups queued yet. Go to <strong>Recovery Center</strong> and click{" "}
                  <strong>Launch</strong> on any workflow to queue an SMS follow-up.
                </p>
              ) : (
                followUps.map((f) => (
                  <div
                    key={f.id}
                    className="p-3 rounded-xl bg-[#070b10] border border-slate-800 flex justify-between"
                  >
                    <span>{f.message_body}</span>
                    <span className="text-amber-400 uppercase font-bold">
                      {f.status}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 7. RECOVERY CENTER (Strictly Single Vertical) */}
          {activeNav === "recovery" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {(isDental
                ? [
                    {
                      id: "unaccepted_treatment",
                      title: "Unaccepted Treatment Plan Recovery",
                      desc: "Follow up on pending crown, implant, or Invisalign estimates.",
                    },
                    {
                      id: "inactive_recall",
                      title: "Automated 6-Month Hygiene Recall",
                      desc: "Reconnect with overdue cleaning and checkup patients.",
                    },
                    {
                      id: "missed_call",
                      title: "Missed & After-Hours Call Recovery",
                      desc: "Send instant SMS slot links to unanswered clinic callers.",
                    },
                    {
                      id: "no_show",
                      title: "No-Show Chair Recovery",
                      desc: "Re-engage missed appointments to fill empty chair time.",
                    },
                  ]
                : [
                    {
                      id: "property_followup",
                      title: "60-Second Zillow / Portal Speed-to-Lead",
                      desc: "Instant callback and SMS brochure for new buyer inquiries.",
                    },
                    {
                      id: "missed_call",
                      title: "Unscheduled Site Visit Follow-Up",
                      desc: "Reconnect with warm buyers who haven't booked a property tour.",
                    },
                  ]
              ).map((wf) => (
                <div
                  key={wf.id}
                  className="bg-[#0b1118] border border-slate-800 rounded-2xl p-6 flex items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-bold text-white">{wf.title}</div>
                    <div className="text-xs text-slate-400 mt-1">{wf.desc}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleTriggerRecovery(wf.id)}
                    className={`px-4 py-2 rounded-xl font-bold text-xs shrink-0 ${accentBtn}`}
                  >
                    Launch
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* 8. ANALYTICS */}
          {activeNav === "analytics" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#0b1118] border border-slate-800 rounded-2xl p-6">
                <div className="text-xs text-cyan-400 font-bold uppercase mb-1">
                  Estimated Pipeline Value
                </div>
                <div className="text-3xl font-extrabold text-white">
                  ${displayMetrics.estimatedRev.toLocaleString("en-US")}
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  Sum of estimated value across scheduled{" "}
                  {isDental ? "appointments." : "property tours."}
                </p>
              </div>
              <div className="bg-[#0b1118] border border-emerald-500/30 rounded-2xl p-6">
                <div className="text-xs text-emerald-400 font-bold uppercase mb-1">
                  Verified Collected Payments
                </div>
                <div className="text-3xl font-extrabold text-emerald-400">
                  ${displayMetrics.verifiedRev.toLocaleString("en-US")}
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  Confirmed advance deposits and verified payments logged in Supabase.
                </p>
              </div>
            </div>
          )}

          {/* 9. INTEGRATIONS */}
          {activeNav === "integrations" && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {integrationStatuses.length === 0 ? (
                <div className="col-span-full p-6 rounded-2xl bg-[#0b1118] border border-slate-800 text-xs text-slate-400">
                  Add <code className="text-emerald-400">app/api/integrations/status/route.ts</code>{" "}
                  to display live server connection checks for Supabase, Twilio, Resend, and Gemini.
                </div>
              ) : (
                integrationStatuses.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#0b1118] border border-slate-800 rounded-2xl p-5"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-white">{item.name}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                          item.connected
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {item.statusLabel}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 10. SETTINGS */}
          {activeNav === "settings" && (
            <div className="space-y-6 max-w-2xl">
              <div className="bg-[#0b1118] border border-slate-800 rounded-2xl p-6 space-y-4">
                <h2 className="text-sm font-bold text-white">
                  Customizable Advance Booking Deposit
                </h2>
                <p className="text-xs text-slate-400">
                  Set your own advance deposit amount ($0 to disable) for high-value bookings.
                </p>

                <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={depositEnabled}
                    onChange={(e) => setDepositEnabled(e.target.checked)}
                    className="accent-emerald-500"
                  />
                  <span>Enable Optional Advance Deposit Link via SMS</span>
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Advance Amount (USD)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={5}
                      value={depositAmount}
                      onChange={(e) => setDepositAmount(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Apply To Visit Types
                    </label>
                    <input
                      type="text"
                      value={depositVisitTypes}
                      onChange={(e) => setDepositVisitTypes(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleSaveDepositSettings}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs ${accentBtn}`}
                >
                  Save Deposit Settings
                </button>
              </div>

              <div className="bg-[#0b1118] border border-slate-800 rounded-2xl p-6 space-y-2 text-xs">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold">
                  <Shield className="w-4 h-4" />
                  <span>Multi-Tenant RLS Active • Vertical Locked</span>
                </div>
                <p className="text-slate-400">
                  Tenant ID: <code className="text-emerald-400">{orgId}</code>
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
