"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  PhoneIncoming,
  CalendarCheck,
  Flame,
  AlertTriangle,
  Sparkles,
  CheckCircle2,
  CreditCard,
  LogOut,
  UserCheck,
  MessageSquare
} from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

const SAMPLE_CLOSER_LOGS = [
  {
    id: "CL-104",
    caller: "+91 98260 44120",
    niche: "Dental Clinic",
    intent: "Severe Tooth Pain & Swelling",
    tag: "EMERGENCY TRIAGE",
    tagColor: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    action: "Priority 5:00 PM Slot Booked + Doctor Alerted",
    time: "12 mins ago"
  },
  {
    id: "CL-103",
    caller: "+91 99812 77309",
    niche: "Real Estate",
    intent: "3 BHK Buy • Budget ₹1.5 Cr • Shifting in 2 Months",
    tag: "HOT LEAD (₹1.5 Cr)",
    tagColor: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    action: "PDF Brochure Sent + Saturday 11 AM Site Visit Locked",
    time: "38 mins ago"
  },
  {
    id: "CL-102",
    caller: "+91 94251 19844",
    niche: "Dental Clinic",
    intent: "6-Month Post-Root Canal Recall Checkup",
    tag: "RECALL BOOKED",
    tagColor: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    action: "Tomorrow 11:30 AM Slot Confirmed + Maps Pin Sent",
    time: "2 hours ago"
  },
  {
    id: "CL-101",
    caller: "+91 91098 65210",
    niche: "Real Estate",
    intent: "99acres Inquiry • 2 BHK Investment • ₹75L Budget",
    tag: "SITE VISIT LOCKED",
    tagColor: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    action: "10-Sec Speed-to-Lead Call Completed + Brochure Sent",
    time: "4 hours ago"
  }
];

function DashboardContent() {
  const searchParams = useSearchParams();
  const pilotJustActivated = searchParams.get("pilot") === "activated";
  const paymentSuccess = searchParams.get("payment") === "success";

  const [userEmail, setUserEmail] = useState("");
  const [activePlan, setActivePlan] = useState("7-Day Free Pilot");
  const [humanTakeover, setHumanTakeover] = useState(false);

  useEffect(() => {
    async function loadSession() {
      const savedPlan = localStorage.getItem("zyntax_active_plan");
      if (savedPlan) setActivePlan(savedPlan);

      if (isSupabaseConfigured && supabase) {
        const {
          data: { session }
        } = await supabase.auth.getSession();
        if (session?.user) {
          setUserEmail(session.user.email || "");
          return;
        }
      }

      const localUser = localStorage.getItem("zyntax_user");
      if (localUser) {
        try {
          setUserEmail(JSON.parse(localUser).email || "");
        } catch {}
      } else {
        window.location.href = "/login";
      }
    }
    loadSession();
  }, []);

  const handleLogout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem("zyntax_user");
    localStorage.removeItem("zyntax_active_plan");
    window.location.href = "/";
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 p-5 md:p-8">
      <div className="max-w-6xl mx-auto space-y-7">
        {/* Top Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1F2937] pb-5">
          <div className="flex items-center gap-3">
            <a href="/" className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="Zyntax AI"
                className="w-9 h-9 rounded-lg object-cover border border-cyan-500/40"
              />
              <div>
                <span className="font-extrabold text-base text-white block leading-none">
                  Zyntax AI Closer Console
                </span>
                <span className="text-[11px] text-slate-400">{userEmail || "Verified Workspace"}</span>
              </div>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-[#111827] border border-emerald-500/30 px-3 py-1.5 rounded-xl text-xs">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-bold text-emerald-400">{activePlan}</span>
            </div>

            <a
              href="/billing"
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-3.5 py-2 rounded-xl text-xs inline-flex items-center gap-1.5 transition"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Upgrade Plan</span>
            </a>

            <button
              type="button"
              onClick={handleLogout}
              className="bg-[#111827] hover:border-rose-500/50 text-slate-300 hover:text-rose-400 border border-[#1F2937] px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Status Banners */}
        {(pilotJustActivated || paymentSuccess) && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 flex items-center gap-3 text-xs text-emerald-300">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>
              {paymentSuccess
                ? "Payment confirmed! Your paid Zyntax AI Closer tier is now active."
                : "Your 7-Day Free Pilot is active! Hinglish & English AI Closer workflows are ready."}
            </span>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>AI Handled Calls</span>
              <PhoneIncoming className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-white">142</div>
            <div className="text-[11px] text-emerald-400">100% answered under 1.2 sec</div>
          </div>

          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Qualified Hot Leads</span>
              <Flame className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl font-black text-emerald-400">38</div>
            <div className="text-[11px] text-slate-400">Budget &amp; timeline verified</div>
          </div>

          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Appointments / Visits</span>
              <CalendarCheck className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl font-black text-white">29</div>
            <div className="text-[11px] text-cyan-400">Auto-synced with SMS/Location</div>
          </div>

          <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Emergency Alerts</span>
              <AlertTriangle className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-2xl font-black text-rose-400">6</div>
            <div className="text-[11px] text-slate-400">Priority routed to staff</div>
          </div>
        </div>

        {/* Human Takeover & Live Closer Feed */}
        <div className="bg-[#111827] border border-[#1F2937] rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1F2937] pb-4">
            <div>
              <h2 className="text-base font-bold text-white">Live AI Closer Activity Feed</h2>
              <p className="text-xs text-slate-400">
                Real-time lead qualification tags, emergency triage, and automated bookings
              </p>
            </div>

            <button
              type="button"
              onClick={() => setHumanTakeover(!humanTakeover)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border inline-flex items-center gap-2 transition ${
                humanTakeover
                  ? "bg-amber-500/20 border-amber-500 text-amber-300"
                  : "bg-[#0B0F19] border-[#1F2937] text-slate-300 hover:border-slate-600"
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>{humanTakeover ? "Human Takeover: ON" : "AI Autopilot: ACTIVE"}</span>
            </button>
          </div>

          <div className="space-y-3">
            {SAMPLE_CLOSER_LOGS.map((log) => (
              <div
                key={log.id}
                className="bg-[#0B0F19] border border-[#1F2937] rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-white">{log.caller}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-semibold">
                      {log.niche}
                    </span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full border font-extrabold ${log.tagColor}`}
                    >
                      {log.tag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300">{log.intent}</p>
                  <p className="text-[11px] text-emerald-400 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{log.action}</span>
                  </p>
                </div>

                <div className="text-[11px] text-slate-500 shrink-0">{log.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0B0F19] text-slate-400 p-10 text-xs">
          Loading closer console...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
