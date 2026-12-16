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

export default function ZyntaxCommandCenter() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [orgId, setOrgId] = useState<string | null>(null);
  const [orgName, setOrgName] = useState("Zyntax Workspace");
  const [industry, setIndustry] = useState<"dental" | "real_estate">("dental");
  const [activeNav, setActiveNav] = useState<SidebarSection>("overview");
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Sample Preview Toggle (Clearly labeled for live client demos when DB is empty)
  const [previewSampleMode, setPreviewSampleMode] = useState(false);

  // Top AI Command Bar State (AiVARE style)
  const [commandInput, setCommandInput] = useState("");
  const [commandReply, setCommandReply] = useState<string | null>(null);
  const [commandLoading, setCommandLoading] = useState(false);

  // Real Database States
  const [calls, setCalls] = useState<any[]>([]);
  const [leads, setLeads] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [followUps, setFollowUps] = useState<any[]>([]);
  const [integrationStatuses, setIntegrationStatuses] = useState<any[]>([]);

  // AI Receptionist 8-Tab State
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

  const handleIndustrySwitch = async (nextIndustry: "dental" | "real_estate") => {
    setIndustry(nextIndustry);
    setNewLead((prev) => ({
      ...prev,
      category: nextIndustry === "dental" ? "Dental Implants" : "3BHK Buyer Inquiry",
    }));
    if (supabase && orgId) {
      await supabase.from("organizations").update({ industry: nextIndustry }).eq("id", orgId);
    }
    notify(
      "success",
      `Switched workspace to ${nextIndustry === "dental" ? "Dental Practice" : "Real Estate Agency"} mode.`
    );
  };

  const bootstrapWorkspace = useCallback(async (userId: string, email: string) => {
    if (!supabase) return;

    const { data: membership } = await supabase
      .from("organization_members")
      .select("organization_id, organizations(name, industry)")
      .eq("user_id", userId)
      .limit(1)
      .maybeSingle();

    let currentOrgId = membership?.organization_id || null;

    if (!currentOrgId) {
      const defaultName = email.split("@")[0] + " Workspace";
      const { data: createdOrg } = await supabase
        .from("organizations")
        .insert({ name: defaultName, industry: "dental" })
        .select()
        .single();

      if (createdOrg) {
        currentOrgId = createdOrg.id;
        await supabase.from("organization_members").insert({
          organization_id: createdOrg.id,
          user_id: userId,
          role: "owner",
        });
        await supabase.from("ai_agent_configs").insert({ organization_id: createdOrg.id });
        setOrgName(createdOrg.name);
        setIndustry(createdOrg.industry);
      }
    } else {
      const orgData = (membership as any)?.organizations;
      if (orgData?.name) setOrgName(orgData.name);
      if (orgData?.industry) setIndustry(orgData.industry);
    }

    setOrgId(currentOrgId);
    return currentOrgId;
  }, []);

  const loadWorkspaceData = useCallback(async (targetOrgId: string) => {
    if (!supabase || !targetOrgId) return;

    const [callsRes, leadsRes, apptsRes, followUpsRes, configRes] = await Promise.all([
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
      // Handled gracefully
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
      const resolvedOrgId = await bootstrapWorkspace(user.id, user.email || "user@zyntax.ai");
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

  // Top AI Command Bar Execution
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
        category: industry === "dental" ? "Dental Implants" : "3BHK Buyer Inquiry",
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
      notify("error", "Add or capture at least one lead first before launching a workflow.");
      return;
    }
    const { error } = await supabase.from("follow_ups").insert({
      organization_id: orgId,
      lead_id: targetLead.id,
      workflow_type: workflowType,
      channel: "sms",
      message_body: `Hi ${targetLead.full_name}, following up from ${orgName} to confirm your schedule. Reply STOP to opt out.`,
      scheduled_at: new Date().toISOString(),
      status: "pending",
    });
    if (error) notify("error", error.message);
    else {
      notify("success", `Recovery sequence (${workflowType}) queued.`);
      loadWorkspaceData(orgId);
    }
  };

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    router.replace("/login");
  };

  // Real Metrics vs. Labeled Sample Preview Metrics
  const displayMetrics = previewSampleMode
    ? {
        totalCalls: 42,
        qualifiedLeads: 19,
        bookedCount: 11,
        pendingFollowUps: 6,
        estimatedRev: 4950,
        verifiedRev: 550,
        hotLeads: 8,
        warmLeads: 7,
        coldLeads: 4,
      }
    : {
        totalCalls: calls.length,
        qualifiedLeads: leads.length,
        bookedCount: appointments.filter((a) => a.status !== "cancelled").length,
        pendingFollowUps: followUps.filter((f) => f.status === "pending").length,
        estimatedRev: appointments.reduce((s, a) => s + Number(a.estimated_value || 0), 0),
        verifiedRev: appointments.reduce((s, a) => s + Number(a.verified_paid || 0), 0),
        hotLeads: leads.filter((l) => l.score === "hot").length,
        warmLeads: leads.filter((l) => l.score === "warm").length,
        coldLeads: leads.filter((l) => l.score === "cold").length,
      };

  const quickChips =
    industry === "dental"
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
    { id: "leads", label: "Lead Pipeline", icon: <Users className="w-4 h-4" /> },
    {
      id: "appointments",
      label: industry === "dental" ? "Chair Bookings" : "Site Visits",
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
    <div className="min-h-screen bg-[#05080c] text-slate-100 flex flex-col lg:flex-row font-sans selection:bg-emerald-500 selection:text-black">
      {/* Left Sidebar (AiVARE + AI EVE Dark Command Navigation) */}
      <aside className="w-full lg:w-64 bg-[#070b11] border-b lg:border-b-0 lg:border-r border-slate-800/80 flex flex-col justify-between shrink-0">
        <div>
          {/* Brand Logo */}
          <div className="h-16 px-5 border-b border-slate-800/80 flex items-center justify-between">
            <Link href="/" className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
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
              <span className="font-extrabold text-white tracking-tight text-base">Zyntax AI</span>
            </Link>

            <span className="inline-flex items-center space-x-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span>ONLINE</span>
            </span>
          </div>

          {/* Dedicated Dental vs. Realtor Workspace Switcher */}
          <div className="p-3 border-b border-slate-800/70">
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2 px-1">
              Active Vertical Mode
            </div>
            <div className="grid grid-cols-2 gap-1.5 bg-[#05080c] p-1 rounded-xl border border-slate-800">
              <button
                type="button"
                onClick={() => handleIndustrySwitch("dental")}
                className={`py-2 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center space-x-1.5 transition ${
                  industry === "dental"
                    ? "bg-emerald-500 text-black shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>Dental</span>
              </button>
              <button
                type="button"
                onClick={() => handleIndustrySwitch("real_estate")}
                className={`py-2 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center space-x-1.5 transition ${
                  industry === "real_estate"
                    ? "bg-cyan-400 text-black shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Realtor</span>
              </button>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 overflow-x-auto flex lg:block">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
                  activeNav === item.id
                    ? "bg-gradient-to-r from-emerald-500/20 to-cyan-500/10 text-emerald-300 border border-emerald-500/35 shadow-[0_0_20px_rgba(16,185,129,0.1)]"
                    : "text-slate-400 hover:text-white hover:bg-[#0d141c]"
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Bottom Profile & Logout */}
        <div className="p-4 border-t border-slate-800/80 hidden lg:block space-y-3">
          <div className="bg-[#0b1118] border border-slate-800 rounded-xl p-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
              Signed in as
            </div>
            <div className="text-xs text-slate-200 font-medium truncate mt-0.5">{userEmail}</div>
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

      {/* Main Command Center Canvas */}
      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* Ambient Glow */}
        <div className="pointer-events-none absolute top-0 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[130px]" />

        {/* Top Header */}
        <header className="h-16 px-6 border-b border-slate-800/80 bg-[#05080c]/90 backdrop-blur-xl flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center space-x-3">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
              {industry === "dental" ? "DENTAL COMMAND CENTER" : "REALTOR COMMAND CENTER"}
            </span>
            <span className="hidden sm:inline text-slate-600">•</span>
            <span className="hidden sm:inline text-xs text-slate-400">{orgName}</span>
          </div>

          <div className="flex items-center space-x-2.5">
            {/* Clearly Labeled Sample Layout Preview Toggle */}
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
              className="px-3 py-1.5 rounded-xl bg-[#0b1118] border border-slate-800 hover:border-emerald-500/40 text-xs font-semibold text-slate-300 flex items-center space-x-1.5 transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Sync</span>
            </button>

            <Link
              href="/billing"
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition"
            >
              Upgrade Plan
            </Link>
          </div>
        </header>

        {/* Demo Mode Warning Banner (Ensures 100% transparency) */}
        {previewSampleMode && (
          <div className="mx-6 mt-4 px-4 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between">
            <span>
              <strong>Sample Demo View Active:</strong> Showing example metrics for presentation.
              Toggle off to view your live Supabase database records (`0` until calls arrive).
            </span>
            <button
              type="button"
              onClick={() => setPreviewSampleMode(false)}
              className="underline font-bold ml-4 shrink-0"
            >
              Switch to Live DB
            </button>
          </div>
        )}

        {/* Toast Alert */}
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

        {/* Main Workspace Content */}
        <main className="p-6 space-y-6 max-w-7xl w-full">
          {/* 1. COMMAND CENTER OVERVIEW (AiVARE + AI EVE Inspired) */}
          {activeNav === "overview" && (
            <>
              {/* Top Interactive AI Command Bar (AiVARE Style) */}
              <div className="bg-gradient-to-r from-[#0b1118] via-[#0e1722] to-[#0b1118] border border-emerald-500/30 rounded-2xl p-4 sm:p-5 shadow-xl">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    runCommandPrompt(commandInput);
                  }}
                  className="flex items-center space-x-3"
                >
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                  </div>
                  <input
                    type="text"
                    value={commandInput}
                    onChange={(e) => setCommandInput(e.target.value)}
                    placeholder={
                      industry === "dental"
                        ? "Ask Zyntax AI: Which patients have unaccepted crown estimates or urgent calls today?"
                        : "Ask Zyntax AI: Which hot buyers are ready for a weekend property tour?"
                    }
                    className="flex-1 bg-transparent text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={commandLoading}
                    className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center space-x-1.5 transition shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{commandLoading ? "Running..." : "Ask AI"}</span>
                  </button>
                </form>

                {/* Quick Command Suggestion Chips */}
                <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-800/70">
                  {quickChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => runCommandPrompt(chip)}
                      className="text-[11px] px-3 py-1 rounded-lg bg-[#070b10] border border-slate-800 hover:border-emerald-500/40 text-slate-300 hover:text-emerald-300 transition"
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

              {/* 4 Glowing KPI Telemetry Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-[#0b1118] border border-slate-800/90 hover:border-cyan-500/40 rounded-2xl p-5 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Calls Handled
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-400 font-bold">
                      VOICE
                    </span>
                  </div>
                  <div className="text-3xl font-extrabold text-cyan-400">
                    {displayMetrics.totalCalls}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {previewSampleMode ? "Sample activity" : "Live database count"}
                  </div>
                </div>

                <div className="bg-[#0b1118] border border-slate-800/90 hover:border-emerald-500/40 rounded-2xl p-5 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      {industry === "dental" ? "Booked Chairs" : "Booked Site Visits"}
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 font-bold">
                      CONFIRMED
                    </span>
                  </div>
                  <div className="text-3xl font-extrabold text-emerald-400">
                    {displayMetrics.bookedCount}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">Synced to schedule</div>
                </div>

                <div className="bg-[#0b1118] border border-slate-800/90 hover:border-purple-500/40 rounded-2xl p-5 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Qualified Leads
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/15 text-purple-400 font-bold">
                      CRM
                    </span>
                  </div>
                  <div className="text-3xl font-extrabold text-purple-400">
                    {displayMetrics.qualifiedLeads}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {displayMetrics.pendingFollowUps} follow-ups queued
                  </div>
                </div>

                <div className="bg-[#0b1118] border border-slate-800/90 hover:border-amber-500/40 rounded-2xl p-5 transition">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Verified Collected
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 font-bold">
                      STRIPE
                    </span>
                  </div>
                  <div className="text-3xl font-extrabold text-amber-400">
                    ${displayMetrics.verifiedRev.toLocaleString("en-US")}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Est. pipeline: ${displayMetrics.estimatedRev.toLocaleString("en-US")}
                  </div>
                </div>
              </div>

              {/* Center Grid: Lead Pipeline Card + AI EVE Live Voice Node + Target Tracker */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left (4 cols): Hot / Warm / Cold Lead Pipeline */}
                <div className="lg:col-span-4 bg-[#0b1118] border border-slate-800/90 rounded-3xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        Lead Qualification Pipeline
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveNav("leads")}
                        className="text-[11px] text-emerald-400 font-semibold hover:underline"
                      >
                        Open CRM →
                      </button>
                    </div>

                    <div className="space-y-3">
                      <div className="p-3.5 rounded-2xl bg-[#070b10] border border-slate-800 flex items-center justify-between">
                        <div className="flex items-center space-x-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
                          <span className="text-xs font-semibold text-white">
                            {industry === "dental" ? "High-Value / Urgent" : "Hot Buyers"}
                          </span>
                        </div>
                        <span className="text-sm font-extrabold text-emerald-400">
                          {displayMetrics.hotLeads}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-[#070b10] border border-slate-800 flex items-center justify-between">
                        <div className="flex items-center space-x-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_10px_#fbbf24]" />
                          <span className="text-xs font-semibold text-white">
                            {industry === "dental" ? "Pending Estimates" : "Warm Inquiries"}
                          </span>
                        </div>
                        <span className="text-sm font-extrabold text-amber-400">
                          {displayMetrics.warmLeads}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-2xl bg-[#070b10] border border-slate-800 flex items-center justify-between">
                        <div className="flex items-center space-x-2.5">
                          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
                          <span className="text-xs font-semibold text-white">
                            {industry === "dental" ? "Recall / Routine" : "Early-Stage Cold"}
                          </span>
                        </div>
                        <span className="text-sm font-extrabold text-cyan-400">
                          {displayMetrics.coldLeads}
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveNav("recovery")}
                    className="mt-6 w-full py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 hover:bg-emerald-500/25 text-emerald-400 font-bold text-xs transition"
                  >
                    Launch {industry === "dental" ? "Dental" : "Realtor"} Recovery Flow
                  </button>
                </div>

                {/* Center (4 cols): AI EVE Style Live Voice Receptionist Node */}
                <div className="lg:col-span-4 bg-gradient-to-b from-[#0d1622] to-[#080d14] border border-emerald-500/35 rounded-3xl p-6 flex flex-col items-center justify-between text-center shadow-[0_0_40px_rgba(16,185,129,0.08)]">
                  <div className="w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <span className="flex items-center space-x-1.5 text-emerald-400">
                      <Activity className="w-3.5 h-3.5" />
                      <span>VOICE NODE READY</span>
                    </span>
                    <span>{agentConfig.language}</span>
                  </div>

                  <div className="my-5 flex flex-col items-center">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400/20 to-cyan-500/20 border-2 border-emerald-400/60 flex items-center justify-center shadow-[0_0_30px_rgba(16,185,129,0.3)] mb-3">
                      <Bot className="w-9 h-9 text-emerald-400" />
                    </div>
                    <div className="text-base font-extrabold text-white">
                      {agentConfig.agent_name}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {industry === "dental"
                        ? "24/7 Dental Triage & Chair Booker"
                        : "60s Speed-to-Lead & Showing Booker"}
                    </div>

                    {/* Glowing Equalizer Wave */}
                    <div className="flex items-center justify-center space-x-1.5 h-10 mt-4">
                      {[35, 70, 100, 60, 90, 45, 85, 100, 65, 40].map((bar, i) => (
                        <span
                          key={i}
                          style={{ height: `${bar}%`, animationDelay: `${i * 110}ms` }}
                          className="w-1.5 rounded-full bg-gradient-to-t from-emerald-500 via-cyan-400 to-purple-400 animate-pulse"
                        />
                      ))}
                    </div>

                    <div className="mt-3 text-2xl font-extrabold text-white tracking-tight">
                      &lt; 800ms
                    </div>
                    <div className="text-[10px] uppercase tracking-widest text-emerald-400 font-semibold">
                      Target Voice Latency
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveNav("receptionist");
                      setActiveAgentTab("Test Agent");
                    }}
                    className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition"
                  >
                    Simulate Live Caller
                  </button>
                </div>

                {/* Right (4 cols): Quick Actions & Upcoming Schedule */}
                <div className="lg:col-span-4 bg-[#0b1118] border border-slate-800/90 rounded-3xl p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                        {industry === "dental" ? "Upcoming Appointments" : "Upcoming Site Visits"}
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveNav("appointments")}
                        className="text-[11px] text-emerald-400 font-semibold hover:underline"
                      >
                        + Book Slot
                      </button>
                    </div>

                    {appointments.length === 0 && !previewSampleMode ? (
                      <div className="p-5 rounded-2xl bg-[#070b10] border border-slate-800 text-center space-y-2">
                        <p className="text-xs text-slate-400">
                          No {industry === "dental" ? "patient appointments" : "property tours"}{" "}
                          scheduled yet.
                        </p>
                        <button
                          type="button"
                          onClick={() => setActiveNav("appointments")}
                          className="text-xs font-bold text-emerald-400 hover:underline"
                        >
                          Schedule first booking →
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5 text-xs">
                        {(previewSampleMode
                          ? [
                              {
                                id: "demo-1",
                                patient_or_client_name:
                                  industry === "dental" ? "Sarah Jenkins" : "Marcus Vance",
                                appointment_type:
                                  industry === "dental"
                                    ? "Implant Consult ($50 Deposit)"
                                    : "Oakridge Villa Showing",
                                scheduled_for: new Date().toISOString(),
                              },
                              {
                                id: "demo-2",
                                patient_or_client_name:
                                  industry === "dental" ? "David Morales" : "Elena Rostova",
                                appointment_type:
                                  industry === "dental"
                                    ? "Urgent Toothache Exam"
                                    : "Downtown Penthouse Tour",
                                scheduled_for: new Date(Date.now() + 7200000).toISOString(),
                              },
                            ]
                          : appointments.slice(0, 3)
                        ).map((appt) => (
                          <div
                            key={appt.id}
                            className="p-3 rounded-xl bg-[#070b10] border border-slate-800"
                          >
                            <div className="font-bold text-white">
                              {appt.patient_or_client_name}
                            </div>
                            <div className="text-[11px] text-emerald-400 mt-0.5">
                              {appt.appointment_type}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs">
                    <span className="text-slate-400">Public Landing Page:</span>
                    <Link
                      href={industry === "dental" ? "/" : "/real-estate"}
                      className="text-cyan-400 font-bold hover:underline"
                    >
                      View {industry === "dental" ? "Dental" : "Realtor"} Page →
                    </Link>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 2. AI RECEPTIONIST (8 Tabs) */}
          {activeNav === "receptionist" && (
            <div className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-6 space-y-6">
              <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
                {agentTabs.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveAgentTab(tab)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                      activeAgentTab === tab
                        ? "bg-emerald-500 text-black"
                        : "bg-[#070b10] text-slate-300 border border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeAgentTab === "General" && (
                <div className="space-y-4 max-w-xl">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      AI Assistant Name
                    </label>
                    <input
                      type="text"
                      value={agentConfig.agent_name}
                      onChange={(e) =>
                        setAgentConfig({ ...agentConfig, agent_name: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Opening Greeting
                    </label>
                    <textarea
                      rows={3}
                      value={agentConfig.greeting_message}
                      onChange={(e) =>
                        setAgentConfig({ ...agentConfig, greeting_message: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                    />
                  </div>
                </div>
              )}

              {activeAgentTab === "Voice" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Voice Persona
                    </label>
                    <select
                      value={agentConfig.voice_provider}
                      onChange={(e) =>
                        setAgentConfig({ ...agentConfig, voice_provider: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                    >
                      <option value="Polly.Joanna">Joanna (Warm US Female)</option>
                      <option value="Polly.Matthew">Matthew (Calm US Male)</option>
                      <option value="Polly.Salli">Salli (Crisp Receptionist)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Language
                    </label>
                    <select
                      value={agentConfig.language}
                      onChange={(e) => setAgentConfig({ ...agentConfig, language: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                    >
                      <option value="en-US">English (US)</option>
                      <option value="es-US">Spanish (US)</option>
                    </select>
                  </div>
                </div>
              )}

              {activeAgentTab === "Instructions" && (
                <div className="max-w-2xl">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    System Guardrails &amp; Conversation Instructions
                  </label>
                  <textarea
                    rows={5}
                    value={agentConfig.system_instructions}
                    onChange={(e) =>
                      setAgentConfig({ ...agentConfig, system_instructions: e.target.value })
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
                        industry === "dental"
                          ? "Add approved clinic policy (e.g., We accept Delta Dental PPO)"
                          : "Add approved listing fact (e.g., 3BHK starts at $420,000, RERA verified)"
                      }
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (!kbInput.trim()) return;
                        setKbItems([...kbItems, { q: "Approved Info", a: kbInput.trim() }]);
                        setKbInput("");
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs"
                    >
                      Add Fact
                    </button>
                  </div>
                  <div className="space-y-2">
                    {kbItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-slate-300 flex justify-between"
                      >
                        <span>{item.a}</span>
                        <button
                          type="button"
                          onClick={() => setKbItems(kbItems.filter((_, i) => i !== idx))}
                          className="text-rose-400 font-bold"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(activeAgentTab === "Call Flow" || activeAgentTab === "Availability") && (
                <div className="p-4 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-slate-300 max-w-2xl space-y-2">
                  <p className="font-bold text-white">Active Call Flow &amp; Hours</p>
                  <p>• Collect caller name, phone number, and visit intent before scheduling.</p>
                  <p>• Operating Hours: Mon–Fri 8:00 AM – 6:00 PM; After-hours calls route to priority booking.</p>
                </div>
              )}

              {activeAgentTab === "Escalation" && (
                <div className="space-y-4 max-w-xl">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Human Handoff / Transfer Phone Number
                    </label>
                    <input
                      type="tel"
                      value={agentConfig.escalation_phone}
                      onChange={(e) =>
                        setAgentConfig({ ...agentConfig, escalation_phone: e.target.value })
                      }
                      placeholder="+1 415 555 0144"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Escalation Rules
                    </label>
                    <textarea
                      rows={3}
                      value={agentConfig.escalation_rules}
                      onChange={(e) =>
                        setAgentConfig({ ...agentConfig, escalation_rules: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white"
                    />
                  </div>
                </div>
              )}

              {activeAgentTab === "Test Agent" && (
                <form onSubmit={handleRunAgentTest} className="space-y-4 max-w-xl">
                  <label className="block text-xs font-semibold text-slate-300">
                    Simulate Caller Question Against Your Saved Instructions &amp; KB
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={testPrompt}
                      onChange={(e) => setTestPrompt(e.target.value)}
                      placeholder="Type a patient or buyer question..."
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                    />
                    <button
                      type="submit"
                      disabled={testingAgent}
                      className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs flex items-center space-x-1"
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
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs transition"
                >
                  Save Configuration
                </button>
              )}
            </div>
          )}

          {/* 3. CALL LOGS */}
          {activeNav === "calls" && (
            <div className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row gap-3 justify-between">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-2.5" />
                  <input
                    type="text"
                    value={callSearch}
                    onChange={(e) => setCallSearch(e.target.value)}
                    placeholder="Search phone number or summary..."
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
                <div className="py-12 text-center text-xs text-slate-400">
                  No call records in your organization database yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400">
                        <th className="pb-3">Caller</th>
                        <th className="pb-3">Status</th>
                        <th className="pb-3">Duration</th>
                        <th className="pb-3">AI Summary</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {calls
                        .filter(
                          (c) =>
                            (callStatusFilter === "all" || c.status === callStatusFilter) &&
                            (!callSearch ||
                              c.phone?.includes(callSearch) ||
                              c.ai_summary?.toLowerCase().includes(callSearch.toLowerCase()))
                        )
                        .map((call) => (
                          <tr key={call.id}>
                            <td className="py-3 font-mono text-white">{call.phone}</td>
                            <td className="py-3 capitalize text-emerald-400 font-semibold">
                              {call.status}
                            </td>
                            <td className="py-3 text-slate-400">{call.duration_seconds || 0}s</td>
                            <td className="py-3 text-slate-300">
                              {call.ai_summary || "Logged via Twilio webhook"}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 4. LEAD PIPELINE CRM */}
          {activeNav === "leads" && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddLead}
                className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder={industry === "dental" ? "Patient Name" : "Buyer / Renter Name"}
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
                  placeholder={
                    industry === "dental" ? "Treatment (e.g., Implants)" : "Property (e.g., 3BHK Villa)"
                  }
                  value={newLead.category}
                  onChange={(e) => setNewLead({ ...newLead, category: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                />
                <select
                  value={newLead.score}
                  onChange={(e) => setNewLead({ ...newLead, score: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                >
                  <option value="hot">Hot Lead</option>
                  <option value="warm">Warm Lead</option>
                  <option value="cold">Cold Lead</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs flex items-center justify-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Lead</span>
                </button>
              </form>

              <div className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-sm font-bold text-white">Active Leads ({leads.length})</h2>
                  <select
                    value={leadScoreFilter}
                    onChange={(e) => setLeadScoreFilter(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                  >
                    <option value="all">All Scores</option>
                    <option value="hot">Hot</option>
                    <option value="warm">Warm</option>
                    <option value="cold">Cold</option>
                  </select>
                </div>

                {leads.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    No leads in CRM yet. Add one above or connect inbound lead forms.
                  </p>
                ) : (
                  <div className="space-y-2.5 text-xs">
                    {leads
                      .filter((l) => leadScoreFilter === "all" || l.score === leadScoreFilter)
                      .map((lead) => (
                        <div
                          key={lead.id}
                          className="p-3.5 rounded-xl bg-[#070b10] border border-slate-800 flex items-center justify-between"
                        >
                          <div>
                            <div className="font-bold text-white">{lead.full_name}</div>
                            <div className="text-slate-400">
                              {lead.phone} • {lead.category}
                            </div>
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 font-bold uppercase text-[10px]">
                            {lead.score}
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 5. APPOINTMENTS / SITE VISITS */}
          {activeNav === "appointments" && (
            <div className="space-y-6">
              <form
                onSubmit={handleAddAppointment}
                className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
              >
                <input
                  type="text"
                  required
                  placeholder={industry === "dental" ? "Patient Name" : "Buyer Name"}
                  value={newAppt.patient_or_client_name}
                  onChange={(e) =>
                    setNewAppt({ ...newAppt, patient_or_client_name: e.target.value })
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
                  placeholder={industry === "dental" ? "Procedure / Visit" : "Property Showing"}
                  value={newAppt.appointment_type}
                  onChange={(e) => setNewAppt({ ...newAppt, appointment_type: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                />
                <input
                  type="datetime-local"
                  required
                  value={newAppt.scheduled_for}
                  onChange={(e) => setNewAppt({ ...newAppt, scheduled_for: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs"
                >
                  {industry === "dental" ? "Book Chair" : "Book Showing"}
                </button>
              </form>

              <div className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-6">
                <h2 className="text-sm font-bold text-white mb-4">
                  {industry === "dental" ? "Scheduled Appointments" : "Scheduled Site Visits"}
                </h2>
                {appointments.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    No bookings scheduled yet.
                  </p>
                ) : (
                  <div className="space-y-2.5 text-xs">
                    {appointments.map((appt) => (
                      <div
                        key={appt.id}
                        className="p-3.5 rounded-xl bg-[#070b10] border border-slate-800 flex items-center justify-between"
                      >
                        <div>
                          <div className="font-bold text-white">{appt.patient_or_client_name}</div>
                          <div className="text-slate-400">
                            {appt.appointment_type} •{" "}
                            {new Date(appt.scheduled_for).toLocaleString()}
                          </div>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 font-semibold capitalize">
                          {appt.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 6. FOLLOW-UPS */}
          {activeNav === "followups" && (
            <div className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-6 space-y-4">
              <div>
                <h2 className="text-sm font-bold text-white">Automated Follow-Up Engine</h2>
                <p className="text-xs text-slate-400">
                  Stops sequences automatically upon reply or STOP opt-out.
                </p>
              </div>
              {followUps.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-8">
                  No follow-up jobs queued yet. Launch a sequence from Recovery Center.
                </p>
              ) : (
                <div className="space-y-2.5 text-xs">
                  {followUps.map((f) => (
                    <div
                      key={f.id}
                      className="p-3.5 rounded-xl bg-[#070b10] border border-slate-800 flex items-center justify-between"
                    >
                      <div>
                        <div className="font-bold text-white capitalize">
                          {f.workflow_type.replace("_", " ")} ({f.channel.toUpperCase()})
                        </div>
                        <div className="text-slate-400">{f.message_body}</div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-400 font-bold uppercase text-[10px]">
                        {f.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 7. RECOVERY CENTER (Dental & Realtor Workflows) */}
          {activeNav === "recovery" && (
            <div className="space-y-6">
              {industry === "dental" ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[
                    {
                      id: "unaccepted_treatment",
                      title: "Unaccepted Treatment Plan Recovery",
                      desc: "Reconnect with patients who received crown, implant, or Invisalign estimates without booking.",
                    },
                    {
                      id: "inactive_recall",
                      title: "Automated 6-Month Hygiene Recall",
                      desc: "Send scheduled reminders to overdue hygiene patients.",
                    },
                    {
                      id: "missed_call",
                      title: "Missed & After-Hours Call Recovery",
                      desc: "Instant callback and SMS slot link for unanswered clinic calls.",
                    },
                    {
                      id: "no_show",
                      title: "No-Show Chair Recovery",
                      desc: "Automated rescheduling outreach for missed appointments.",
                    },
                  ].map((wf) => (
                    <div
                      key={wf.id}
                      className="bg-[#0b1118] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4"
                    >
                      <div>
                        <h3 className="text-sm font-bold text-white mb-1">{wf.title}</h3>
                        <p className="text-xs text-slate-400">{wf.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTriggerRecovery(wf.id)}
                        className="self-start px-4 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 font-bold text-xs hover:bg-emerald-500/25 transition"
                      >
                        Launch Dental Workflow
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[
                    {
                      id: "property_followup",
                      title: "60-Second Zillow / Portal Speed-to-Lead",
                      desc: "Instant callback and SMS property brochure for new buyer and renter inquiries.",
                    },
                    {
                      id: "missed_call",
                      title: "Unscheduled Site Visit Follow-Up",
                      desc: "Re-engage Warm/Hot buyers who viewed listing pricing without booking a property tour.",
                    },
                  ].map((wf) => (
                    <div
                      key={wf.id}
                      className="bg-[#0b1118] border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-4"
                    >
                      <div>
                        <h3 className="text-sm font-bold text-white mb-1">{wf.title}</h3>
                        <p className="text-xs text-slate-400">{wf.desc}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleTriggerRecovery(wf.id)}
                        className="self-start px-4 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-cyan-400 font-bold text-xs hover:bg-cyan-500/25 transition"
                      >
                        Launch Realtor Workflow
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 8. ANALYTICS */}
          {activeNav === "analytics" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-6">
                <div className="text-xs font-bold uppercase text-cyan-400 mb-1">
                  Estimated Pipeline Value
                </div>
                <div className="text-3xl font-extrabold text-white mb-2">
                  ${displayMetrics.estimatedRev.toLocaleString("en-US")}
                </div>
                <p className="text-xs text-slate-400">
                  Projected value across scheduled bookings in your workspace.
                </p>
              </div>

              <div className="bg-[#0b1118] border border-emerald-500/30 rounded-2xl p-6">
                <div className="text-xs font-bold uppercase text-emerald-400 mb-1">
                  Verified Collected Payments
                </div>
                <div className="text-3xl font-extrabold text-emerald-400 mb-2">
                  ${displayMetrics.verifiedRev.toLocaleString("en-US")}
                </div>
                <p className="text-xs text-slate-400">
                  Confirmed Stripe deposits and paid bookings recorded in Supabase.
                </p>
              </div>
            </div>
          )}

          {/* 9. INTEGRATIONS */}
          {activeNav === "integrations" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {integrationStatuses.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        {item.category}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                          item.connected
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                        }`}
                      >
                        {item.statusLabel}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white mb-1">{item.name}</h3>
                    <p className="text-xs text-slate-400">
                      {item.connected
                        ? "Environment credentials verified on server."
                        : "Add required environment keys in Vercel to activate."}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 10. SETTINGS */}
          {activeNav === "settings" && (
            <div className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-6 space-y-6 max-w-2xl">
              <div>
                <h2 className="text-sm font-bold text-white mb-1">Organization &amp; Security</h2>
                <p className="text-xs text-slate-400">
                  Tenant ID: <code className="text-emerald-400">{orgId}</code>
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#070b10] border border-slate-800 space-y-2 text-xs">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold">
                  <Shield className="w-4 h-4" />
                  <span>Row Level Security &amp; Multi-Tenant Isolation Active</span>
                </div>
                <p className="text-slate-400">
                  Role: <strong className="text-white">Owner</strong> ({userEmail})
                </p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
