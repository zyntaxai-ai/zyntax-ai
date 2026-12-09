"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import {
  PhoneCall,
  CalendarCheck,
  DollarSign,
  LogOut,
  RefreshCw,
  PieChart,
  CreditCard,
  Copy,
  Check,
  Radio,
} from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

interface CallLog {
  id: string;
  phone: string;
  scenario: string;
  style: string;
  status: string;
  chair_booked: boolean;
  deposit_amount: number;
  followup_pending: boolean;
  created_at: string;
}

export default function CloserConsoleDashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string>("");
  const [recentLogs, setRecentLogs] = useState<CallLog[]>([]);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // Closer Console Metrics initialized strictly to 0 (USD)
  const [stats, setStats] = useState({
    totalCallsHandled: 0,
    confirmedChairs: 0,
    depositsCollected: 0,
    pendingFollowups: 0,
  });

  const fetchLiveTelemetry = async () => {
    if (!supabase) return;
    const { data, error } = await supabase
      .from("call_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      const totalCalls = data.length;
      const chairs = data.filter((row) => row.chair_booked).length;
      const deposits = data.reduce((sum, row) => sum + Number(row.deposit_amount || 0), 0);
      const followups = data.filter((row) => row.followup_pending).length;

      setStats({
        totalCallsHandled: totalCalls,
        confirmedChairs: chairs,
        depositsCollected: deposits,
        pendingFollowups: followups,
      });
      setRecentLogs(data.slice(0, 8));
    }
  };

  useEffect(() => {
    let mounted = true;

    async function verifySession() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      const { data } = await supabase.auth.getSession();
      if (!mounted) return;

      if (!data.session) {
        router.replace("/login");
      } else {
        setUserEmail(data.session.user.email || "");
        setLoading(false);
        fetchLiveTelemetry();
      }
    }

    verifySession();

    const { data: authListener } = supabase
      ? supabase.auth.onAuthStateChange((_event, session) => {
          if (!session && mounted) {
            router.replace("/login");
          } else if (session && mounted) {
            setUserEmail(session.user.email || "");
            setLoading(false);
            fetchLiveTelemetry();
          }
        })
      : { data: { subscription: { unsubscribe: () => {} } } };

    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, [router]);

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.replace("/login");
  };

  const resetConsoleToZero = () => {
    setStats({
      totalCallsHandled: 0,
      confirmedChairs: 0,
      depositsCollected: 0,
      pendingFollowups: 0,
    });
  };

  const copyWebhookUrl = () => {
    const url = `${window.location.origin}/api/call-status`;
    navigator.clipboard.writeText(url);
    setCopiedWebhook(true);
    setTimeout(() => setCopiedWebhook(false), 2000);
  };

  // Circle / Donut Graph Calculations (Pure SVG)
  const radius = 70;
  const circumference = 2 * Math.PI * radius;

  const callsVal = stats.totalCallsHandled;
  const chairsVal = stats.confirmedChairs;
  const followupsVal = stats.pendingFollowups;
  const depositUnits = Math.round(stats.depositsCollected / 50);

  const totalUnits = callsVal + chairsVal + depositUnits + followupsVal;

  const callsPct = totalUnits > 0 ? callsVal / totalUnits : 0;
  const chairsPct = totalUnits > 0 ? chairsVal / totalUnits : 0;
  const depositsPct = totalUnits > 0 ? depositUnits / totalUnits : 0;
  const followupsPct = totalUnits > 0 ? followupsVal / totalUnits : 0;

  const callsLen = callsPct * circumference;
  const chairsLen = chairsPct * circumference;
  const depositsLen = depositsPct * circumference;
  const followupsLen = followupsPct * circumference;

  const conversionRate =
    stats.totalCallsHandled > 0
      ? Math.round((stats.confirmedChairs / stats.totalCallsHandled) * 100)
      : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05080c] text-slate-300 flex items-center justify-center text-sm">
        Loading Zyntax AI Closer Console...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 font-sans">
      {/* Unified Header */}
      <header className="sticky top-0 z-30 backdrop-blur-xl border-b border-slate-800/80 bg-[#05080c]/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-md shadow-emerald-500/20">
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
            <span className="text-lg font-extrabold tracking-tight text-white">Zyntax AI</span>
          </Link>

          <div className="flex items-center space-x-3">
            {userEmail && (
              <span className="hidden md:inline text-xs text-slate-400 bg-[#0b1118] border border-slate-800 px-3 py-1.5 rounded-lg">
                {userEmail}
              </span>
            )}

            <Link
              href="/billing"
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/15 border border-emerald-500/35 hover:bg-emerald-500/25 text-xs font-bold text-emerald-400 transition"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span>Upgrade / Billing</span>
            </Link>

            <button
              onClick={handleLogout}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#0b1118] border border-slate-800 hover:border-rose-500/40 text-xs font-semibold text-slate-300 hover:text-rose-400 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Closer Console */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center space-x-1.5 text-[11px] font-semibold text-emerald-400 mb-1">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              <span>PIPELINE ACTIVE • 7-DAY FREE PILOT</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">Closer Console</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={fetchLiveTelemetry}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#0b1118] border border-slate-800 hover:border-cyan-500/40 text-xs font-semibold text-cyan-400 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Refresh Pipeline</span>
            </button>

            <button
              onClick={resetConsoleToZero}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#0b1118] border border-slate-800 hover:border-emerald-500/40 text-xs font-semibold text-slate-300 transition"
            >
              <span>Reset View (0)</span>
            </button>
          </div>
        </div>

        {/* 4 Clean Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Calls Handled</span>
              <PhoneCall className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-3xl font-extrabold text-white">{stats.totalCallsHandled}</div>
          </div>

          <div className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Confirmed Chairs</span>
              <CalendarCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-extrabold text-white">{stats.confirmedChairs}</div>
          </div>

          <div className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Deposits Collected</span>
              <DollarSign className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-3xl font-extrabold text-emerald-400">
              ${stats.depositsCollected.toLocaleString("en-US")}
            </div>
          </div>

          <div className="bg-[#0b1118] border border-slate-800/90 rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Pending Follow-Ups</span>
              <RefreshCw className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-3xl font-extrabold text-white">{stats.pendingFollowups}</div>
          </div>
        </div>

        {/* Circle Ring Graph + Pipeline Configuration */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Left: Colourful Circle Ring Graph */}
          <div className="lg:col-span-7 bg-[#0b1118] border border-slate-800/90 rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                  <PieChart className="w-4 h-4 text-emerald-400" />
                  <span>Conversion &amp; Deposit Ring</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Real-time distribution across calls, booked chairs &amp; USD deposits
                </p>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                {conversionRate}% Chair Rate
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-around gap-8 my-auto py-2">
              <div className="relative w-44 h-44 flex items-center justify-center shrink-0">
                <svg className="w-44 h-44 -rotate-90" viewBox="0 0 180 180">
                  <circle
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="transparent"
                    stroke="#16202e"
                    strokeWidth="16"
                  />

                  {totalUnits > 0 && (
                    <>
                      <circle
                        cx="90"
                        cy="90"
                        r={radius}
                        fill="transparent"
                        stroke="#22d3ee"
                        strokeWidth="16"
                        strokeDasharray={`${callsLen} ${circumference}`}
                        strokeDashoffset={0}
                        strokeLinecap="round"
                        className="transition-all duration-700"
                      />
                      <circle
                        cx="90"
                        cy="90"
                        r={radius}
                        fill="transparent"
                        stroke="#10b981"
                        strokeWidth="16"
                        strokeDasharray={`${chairsLen} ${circumference}`}
                        strokeDashoffset={-callsLen}
                        strokeLinecap="round"
                        className="transition-all duration-700"
                      />
                      <circle
                        cx="90"
                        cy="90"
                        r={radius}
                        fill="transparent"
                        stroke="#f59e0b"
                        strokeWidth="16"
                        strokeDasharray={`${depositsLen} ${circumference}`}
                        strokeDashoffset={-(callsLen + chairsLen)}
                        strokeLinecap="round"
                        className="transition-all duration-700"
                      />
                      <circle
                        cx="90"
                        cy="90"
                        r={radius}
                        fill="transparent"
                        stroke="#a855f7"
                        strokeWidth="16"
                        strokeDasharray={`${followupsLen} ${circumference}`}
                        strokeDashoffset={-(callsLen + chairsLen + depositsLen)}
                        strokeLinecap="round"
                        className="transition-all duration-700"
                      />
                    </>
                  )}
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-extrabold text-white">{conversionRate}%</span>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    Booked
                  </span>
                </div>
              </div>

              {/* Colourful Legend Markers */}
              <div className="w-full sm:w-auto space-y-3 text-xs">
                <div className="flex items-center justify-between space-x-4 bg-[#070b10] border border-slate-800/80 px-4 py-2.5 rounded-xl">
                  <div className="flex items-center space-x-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]" />
                    <span className="text-slate-300 font-medium">Calls Handled</span>
                  </div>
                  <span className="font-bold text-white">{stats.totalCallsHandled}</span>
                </div>

                <div className="flex items-center justify-between space-x-4 bg-[#070b10] border border-slate-800/80 px-4 py-2.5 rounded-xl">
                  <div className="flex items-center space-x-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                    <span className="text-slate-300 font-medium">Confirmed Chairs</span>
                  </div>
                  <span className="font-bold text-emerald-400">{stats.confirmedChairs}</span>
                </div>

                <div className="flex items-center justify-between space-x-4 bg-[#070b10] border border-slate-800/80 px-4 py-2.5 rounded-xl">
                  <div className="flex items-center space-x-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-[0_0_8px_#f59e0b]" />
                    <span className="text-slate-300 font-medium">Deposits Money</span>
                  </div>
                  <span className="font-bold text-amber-400">
                    ${stats.depositsCollected.toLocaleString("en-US")}
                  </span>
                </div>

                <div className="flex items-center justify-between space-x-4 bg-[#070b10] border border-slate-800/80 px-4 py-2.5 rounded-xl">
                  <div className="flex items-center space-x-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-purple-500 shadow-[0_0_8px_#a855f7]" />
                    <span className="text-slate-300 font-medium">Pending Follow-Ups</span>
                  </div>
                  <span className="font-bold text-purple-400">{stats.pendingFollowups}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Clinic Pipeline & Webhook Status */}
          <div className="lg:col-span-5 bg-[#0b1118] border border-slate-800/90 rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-1">Clinic Pipeline Status</h3>
              <p className="text-xs text-slate-400 mb-5">
                Active voice, post-call SMS deposit &amp; billing routing
              </p>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[#070b10] border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300 font-medium">Voice &amp; SMS Gateway</span>
                  <span className="text-emerald-400 font-bold">● Connected</span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#070b10] border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300 font-medium">In-Call Booking Deposit</span>
                  <span className="text-amber-400 font-bold">$50.00 Refundable</span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#070b10] border border-slate-800 flex items-center justify-between">
                  <span className="text-slate-300 font-medium">Active Subscription Tier</span>
                  <Link href="/billing" className="text-cyan-400 font-bold hover:underline">
                    Select Plan ($349 / $599) →
                  </Link>
                </div>

                <div className="pt-2">
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1.5">
                    Post-Call Webhook URL
                  </label>
                  <div className="flex items-center space-x-2">
                    <code className="flex-1 bg-[#070b10] border border-slate-800 rounded-xl px-3 py-2 text-[11px] text-slate-300 truncate">
                      /api/call-status
                    </code>
                    <button
                      type="button"
                      onClick={copyWebhookUrl}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white flex items-center space-x-1 transition"
                    >
                      {copiedWebhook ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-500 flex items-center justify-between">
              <span>Zeroed default state</span>
              <span className="text-emerald-400 font-semibold">Live DB Sync Ready</span>
            </div>
          </div>
        </div>

        {/* Live Call Logs Table */}
        <div className="bg-[#0b1118] border border-slate-800/90 rounded-3xl p-6 sm:p-8">
          <h3 className="text-base font-bold text-white mb-4">Recent Closer Call Logs</h3>
          {recentLogs.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-semibold text-white mb-1">No Active Calls Yet (0)</p>
              <p className="text-xs text-slate-400">
                Trigger a test call from the home page to see live call status, chair lock, and
                post-call SMS logs here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-3 font-semibold">Phone</th>
                    <th className="pb-3 font-semibold">Scenario</th>
                    <th className="pb-3 font-semibold">Style</th>
                    <th className="pb-3 font-semibold">Status</th>
                    <th className="pb-3 font-semibold text-right">Deposit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {recentLogs.map((log) => (
                    <tr key={log.id} className="text-slate-200">
                      <td className="py-3 font-mono">{log.phone}</td>
                      <td className="py-3 capitalize">{log.scenario}</td>
                      <td className="py-3">{log.style}</td>
                      <td className="py-3">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] bg-emerald-500/15 text-emerald-400 font-semibold">
                          {log.status}
                        </span>
                      </td>
                      <td className="py-3 text-right font-bold text-amber-400">
                        ${Number(log.deposit_amount || 0)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
