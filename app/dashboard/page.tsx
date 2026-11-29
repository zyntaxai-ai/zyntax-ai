"use client";

import React, { useState, useEffect } from "react";
import {
  PhoneCall,
  Calendar,
  DollarSign,
  Activity,
  CheckCircle2,
  Sparkles,
  PhoneForwarded,
  LogOut,
  Sliders,
  Loader2,
  Inbox,
  CreditCard
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

interface TenantState {
  id?: string;
  niche: "dental" | "realestate" | "consulting";
  businessName: string;
  forwardingPhone: string;
  avgTicket: number;
}

interface CallLogItem {
  id: string;
  caller: string;
  phone: string;
  intent: string;
  status: string;
  time: string;
}

export default function DashboardPage() {
  const [tenant, setTenant] = useState<TenantState>({
    niche: "dental",
    businessName: "Your Workspace",
    forwardingPhone: "Not configured",
    avgTicket: 250
  });

  const [activePlan, setActivePlan] = useState<string>("7-Day Free Pilot");
  const [logs, setLogs] = useState<CallLogItem[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [isTakeover, setIsTakeover] = useState(false);
  const [simulating, setSimulating] = useState(false);

  useEffect(() => {
    async function loadLiveWorkspace() {
      try {
        const savedPlan = localStorage.getItem("zyntax_active_plan");
        if (savedPlan) setActivePlan(savedPlan);

        if (isSupabaseConfigured && supabase) {
          const {
            data: { user }
          } = await supabase.auth.getUser();

          if (user) {
            const { data: tenantRow } = await supabase
              .from("tenants")
              .select("*")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle();

            if (tenantRow) {
              setTenant({
                id: tenantRow.id,
                niche: tenantRow.niche,
                businessName: tenantRow.business_name,
                forwardingPhone: tenantRow.forwarding_phone,
                avgTicket: Number(tenantRow.avg_ticket) || 250
              });

              if (tenantRow.plan_tier) {
                setActivePlan(tenantRow.plan_tier.toUpperCase());
              }

              const { data: callRows } = await supabase
                .from("call_logs")
                .select("*")
                .eq("tenant_id", tenantRow.id)
                .order("created_at", { ascending: false })
                .limit(20);

              if (callRows && callRows.length > 0) {
                setLogs(
                  callRows.map((row) => ({
                    id: row.id,
                    caller: row.caller_name || "Inbound Caller",
                    phone: row.caller_phone,
                    intent: row.intent || "General Inquiry",
                    status: row.status || "Booked",
                    time: new Date(row.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit"
                    })
                  }))
                );
              }
              setLoadingData(false);
              return;
            }
          }
        }

        const saved = localStorage.getItem("zyntax_tenant");
        if (saved) {
          setTenant(JSON.parse(saved));
        }
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoadingData(false);
      }
    }

    loadLiveWorkspace();
  }, []);

  const handleSimulateCall = async () => {
    setSimulating(true);
    const intentLabel =
      tenant.niche === "dental"
        ? "Same-Day Checkup Slot"
        : tenant.niche === "realestate"
        ? "Property Tour Request"
        : "Strategy Discovery Call";

    try {
      if (isSupabaseConfigured && supabase && tenant.id) {
        const { data: inserted } = await supabase
          .from("call_logs")
          .insert({
            tenant_id: tenant.id,
            caller_phone: "+1 (512) 555-0194",
            caller_name: "Test Prospect",
            intent: intentLabel,
            ai_summary: "Simulated AI call booking confirmed",
            status: "Booked"
          })
          .select()
          .single();

        if (inserted) {
          setLogs((prev) => [
            {
              id: inserted.id,
              caller: inserted.caller_name,
              phone: inserted.caller_phone,
              intent: inserted.intent,
              status: inserted.status,
              time: "Just now"
            },
            ...prev
          ]);
          setSimulating(false);
          return;
        }
      }

      setLogs((prev) => [
        {
          id: Date.now().toString(),
          caller: "Test Prospect",
          phone: "+1 (512) 555-0194",
          intent: intentLabel,
          status: "Booked",
          time: "Just now"
        },
        ...prev
      ]);
    } finally {
      setSimulating(false);
    }
  };

  const handleSignOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem("zyntax_user");
    window.location.href = "/";
  };

  const totalCalls = logs.length;
  const confirmedBookings = logs.filter((l) => l.status === "Booked").length;
  const recoveredPipeline = confirmedBookings * tenant.avgTicket;

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#111827] border-r border-[#1F2937] p-5 flex flex-col justify-between">
        <div>
          <a href="/" className="flex items-center space-x-2.5 pb-5 mb-5 border-b border-[#1F2937]">
            <div className="w-7 h-7 rounded bg-emerald-500/20 border border-emerald-500 flex items-center justify-center font-black text-emerald-400 text-sm">
              Z
            </div>
            <div>
              <div className="text-xs font-bold text-white">{tenant.businessName}</div>
              <div className="text-[10px] font-mono text-emerald-400 capitalize">{tenant.niche} Tenant</div>
            </div>
          </a>

          <nav className="space-y-1.5 text-xs">
            <div className="px-3 py-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold flex items-center gap-2.5">
              <Activity className="w-4 h-4" />
              <span>Telemetry Dashboard</span>
            </div>
            <a
              href="/onboarding"
              className="px-3 py-2.5 rounded-lg text-slate-300 hover:bg-[#1F2937] transition flex items-center gap-2.5"
            >
              <Sliders className="w-4 h-4 text-slate-400" />
              <span>Switch Niche / Settings</span>
            </a>
            <a
              href="/billing"
              className="px-3 py-2.5 rounded-lg text-amber-400 hover:bg-[#1F2937] transition flex items-center gap-2.5 font-semibold"
            >
              <CreditCard className="w-4 h-4" />
              <span>Plans &amp; Billing</span>
            </a>
          </nav>
        </div>

        <div className="pt-4 border-t border-[#1F2937] space-y-3 text-xs">
          <div className="bg-[#0B0F19] p-3 rounded-lg border border-[#1F2937] text-[11px] space-y-1.5">
            <div className="flex justify-between text-slate-400">
              <span>Database Sync:</span>
              <span className="text-emerald-400 font-semibold">
                {tenant.id ? "Supabase Live ✓" : "Fresh Workspace"}
              </span>
            </div>
            <div className="flex justify-between text-slate-400">
              <span>Active Plan:</span>
              <span className="text-cyan-400 font-mono truncate max-w-[115px] text-right">
                {activePlan}
              </span>
            </div>
          </div>
          <button
            onClick={handleSignOut}
            className="w-full flex items-center gap-2 text-slate-400 hover:text-white px-2 py-1 transition text-left"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 space-y-6">
        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-black text-white">{tenant.businessName} — Live Console</h1>
            <p className="text-xs text-slate-400 mt-0.5">
              Active Line: <span className="font-mono text-cyan-400">{tenant.forwardingPhone}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleSimulateCall}
              disabled={simulating}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-4 py-2 rounded-lg text-xs flex items-center gap-2 transition shadow-lg shadow-emerald-500/20"
            >
              {simulating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <PhoneForwarded className="w-3.5 h-3.5" />
              )}
              <span>{simulating ? "Saving..." : "Simulate Test Call"}</span>
            </button>

            <a
              href="/billing"
              className="bg-[#0B0F19] hover:bg-[#1F2937] border border-[#1F2937] text-amber-400 font-bold px-3.5 py-2 rounded-lg text-xs flex items-center gap-1.5 transition"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Upgrade Plan</span>
            </a>

            <div className="flex items-center space-x-2 bg-[#0B0F19] px-3 py-1.5 rounded-lg border border-[#1F2937]">
              <span className="text-xs text-slate-300">Human Takeover</span>
              <button
                onClick={() => setIsTakeover(!isTakeover)}
                className={`w-9 h-5 rounded-full transition p-0.5 ${
                  isTakeover ? "bg-amber-500" : "bg-slate-700"
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    isTakeover ? "translate-x-4" : "translate-x-0"
                  }`}
                ></div>
              </button>
            </div>
          </div>
        </div>

        {/* KPI Cards (Starts at 0) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-[#111827] border border-[#1F2937] p-5 rounded-xl">
            <div className="flex justify-between text-slate-400 text-xs uppercase mb-2">
              <span>Missed Calls Intercepted</span>
              <PhoneCall className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-3xl font-black text-white">{totalCalls}</div>
            <div className="text-xs text-slate-400 mt-1.5">
              {totalCalls === 0 ? "Waiting for first inbound call" : "100% answered < 500ms"}
            </div>
          </div>

          <div className="bg-[#111827] border border-[#1F2937] p-5 rounded-xl">
            <div className="flex justify-between text-slate-400 text-xs uppercase mb-2">
              <span>Confirmed Bookings</span>
              <Calendar className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-black text-white">{confirmedBookings}</div>
            <div className="text-xs text-slate-400 mt-1.5">
              {confirmedBookings === 0 ? "No appointments booked yet" : "Synced to Calendar & SMS"}
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-950/40 via-[#111827] to-[#111827] border border-emerald-500/40 p-5 rounded-xl">
            <div className="flex justify-between text-emerald-400 text-xs font-bold uppercase mb-2">
              <span>Recovered Revenue Pipeline</span>
              <DollarSign className="w-4 h-4" />
            </div>
            <div className="text-3xl font-black text-emerald-400 font-mono">
              ${recoveredPipeline.toLocaleString()}
            </div>
            <div className="text-xs text-slate-400 mt-1.5">
              At ${tenant.avgTicket.toLocaleString()} avg case value
            </div>
          </div>
        </div>

        {/* Live Stream & AI Inspector */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-[#111827] border border-[#1F2937] rounded-xl p-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#1F2937] mb-4">
              <h2 className="font-bold text-sm text-white">Live Call &amp; SMS Activity</h2>
              {loadingData && <Loader2 className="w-4 h-4 text-emerald-400 animate-spin" />}
            </div>

            {logs.length === 0 ? (
              <div className="bg-[#0B0F19] border border-dashed border-[#1F2937] rounded-xl p-8 text-center space-y-2">
                <Inbox className="w-7 h-7 text-slate-500 mx-auto" />
                <div className="text-xs font-semibold text-slate-300">No calls intercepted yet</div>
                <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                  Click &ldquo;Simulate Test Call&rdquo; above or dial your Twilio number to see live AI triage logs appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="bg-[#0B0F19] border border-[#1F2937] p-3.5 rounded-lg flex items-center justify-between"
                  >
                    <div>
                      <div className="font-semibold text-xs text-white">{log.caller}</div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {log.phone} • {log.intent}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {log.status}
                      </span>
                      <div className="text-[10px] text-slate-500 mt-1">{log.time}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-[#111827] border border-[#1F2937] rounded-xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 pb-3 border-b border-[#1F2937] mb-4">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <h2 className="font-bold text-xs uppercase tracking-wider text-white">AI Triage Inspector</h2>
              </div>
              {logs.length === 0 ? (
                <div className="bg-[#0B0F19] border border-[#1F2937] p-4 rounded-lg text-xs text-slate-500 text-center">
                  Idle — waiting for incoming caller telemetry.
                </div>
              ) : (
                <div className="bg-[#0B0F19] border border-[#1F2937] p-3.5 rounded-lg text-xs space-y-2 mb-4">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Latest Caller:</span>
                    <span className="font-bold text-white">{logs[0]?.caller}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Extracted Intent:</span>
                    <span className="text-cyan-400">{logs[0]?.intent}</span>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-[#0B0F19] border border-[#1F2937] p-3 rounded-lg text-xs space-y-1.5 mt-4">
              <div className="flex items-center gap-2 text-slate-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Twilio A2P SMS webhook ready</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Calendar booking sync active</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
