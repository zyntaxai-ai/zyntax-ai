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
  Eye,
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

  const simulateSampleGraph = () => {
    setStats({
      totalCallsHandled: 68,
      confirmedChairs: 42,
      depositsCollected: 2100,
      pendingFollowups: 14,
    });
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
      <div className="min-h-screen bg-[#070b10] text-slate-300 flex items-center justify-center text-sm">
        Loading Zyntax AI Closer Console...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b10] text-slate-100 font-sans">
      {/* Unified Header with Exact Same Zyntax AI Logo */}
      <header className="border-b border-slate-800/80 bg-[#070b10]/95">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center shadow-md shadow-emerald-500/20">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="w-4.5 h-4.5 text-black"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 7h14L5 17h14" />
              </svg>
            </div>
            <span className="text-lg font-extrabold tracking-tight text-white">Zyntax AI</span>
          </Link>

          <div className="flex items-center space-x-4">
            {userEmail && (
              <span className="hidden sm:inline text-xs text-slate-400">{userEmail}</span>
            )}
            <button
              onClick={handleLogout}
              className="inline-flex items-center space-x-1.5 px-3.5 py-2 rounded-lg bg-[#0d141c] border border-slate-800 hover:border-rose-500/40 text-xs font-semibold text-slate-300 hover:text-rose-400 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Closer Console */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Closer Console</h1>
            <p className="text-xs text-slate-400 mt-1">
              Live clinic call telemetry, confirmed chair bookings &amp; USD deposit tracking
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={fetchLiveTelemetry}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#0d141c] border border-slate-800 hover:border-cyan-500/40 text-xs font-semibold text-cyan-400 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Sync Live Calls</span>
            </button>

            <button
              onClick={simulateSampleGraph}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 hover:bg-emerald-500/20 text-xs font-semibold text-emerald-400 transition"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview Graph</span>
            </button>

            <button
              onClick={resetConsoleToZero}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-[#0d141c] border border-slate-800 hover:border-emerald-500/40 text-xs font-semibold text-slate-300 transition"
            >
              <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
              <span>Reset Metrics (0)</span>
            </button>
          </div>
        </div>

        {/* 4 Metric Cards (USD) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-[#0d141c] border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Calls Handled</span>
              <PhoneCall className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-3xl font-extrabold text-white">{stats.totalCallsHandled}</div>
          </div>

          <div className="bg-[#0d141c] border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Confirmed Chairs</span>
              <CalendarCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-3xl font-extrabold text-white">{stats.confirmedChairs}</div>
          </div>

          <div className="bg-[#0d141c] border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Deposits Collected</span>
              <DollarSign className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-3xl font-extrabold text-emerald-400">
              ${stats.depositsCollected.toLocaleString("en-US")}
            </div>
          </div>

          <div className="bg-[#0d141c] border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
              <span>Pending Follow-Ups</span>
              <RefreshCw className="w-4 h-4 text-violet-400" />
            </div>
            <div className="text-3xl font-extrabold text-white">{stats.pendingFollowups}</div>
          </div>
        </div>

        {/* Interactive Circle / Donut Analytics Graph Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-8">
          {/* Left: Colourful Circle Ring Graph */}
          <div className="lg:col-span-7 bg-[#0d141c] border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white flex items-center space-x-2">
                  <PieChart className="w-4 h-4 text-emerald-400" />
                  <span>Revenue &amp; Call Conversion Ring</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Visual breakdown of handled calls, booked chairs, USD deposits &amp; follow-ups
                </p>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                Live Telemetry
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-around gap-8 my-auto py-2">
              <div className="relative w-48 h-48 flex items-center justify-center shrink-0">
                <svg className="w-48 h-48 -rotate-90" viewBox="0 0 180 180">
                  <circle
                    cx="90"
                    cy="90"
                    r={radius}
                    fill="transparent"
                    stroke="#1e293b"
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
                    Chair Rate
                  </span>
                </div>
              </div>

              {/* Colourful Legend Markers */}
              <div className="w-full sm:w-auto space-y-3.5 text-xs">
                <div className="flex items-center justify-between sm:justify-start space-x-3 bg-[#080d13] border border-slate-800/80 px-4 py-2.5 rounded-xl">
                  <span className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee] shrink-0" />
                  <span className="text-slate-300 font-medium min-w-[115px]">Calls Handled</span>
                  <span className="font-bold text-white">{stats.totalCallsHandled}</span>
                </div>

                <div className="flex items-center justify-between sm:justify-start space-x-3 bg-[#080d13] border border-slate-800/80 px-4 py-2.5 rounded-xl">
                  <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] shrink-0" />
                  <span className="text-slate-300 font-medium min-w-[115px]">Confirmed Chairs</span>
                  <span className="font-bold text-emerald-400">{stats.confirmedChairs}</span>
                </div>

                <div className="flex items-center justify-between sm:justify-start space-x-3 bg-[#080d13] border border-slate-800/80 px-4 py-2.5 rounded-xl">
                  <span className="w-3 h-3 rounded-full bg-amber-500 shadow-[0_0_8px_#f59e0b] shrink-0" />
                  <span className="text-slate-300 font-medium min-w-[115px]">Deposits Money</span>
                  <span className="font-bold text-amber-400">
                    ${stats.depositsCollected.toLocaleString("en-US")}
                  </span>
                </div>

                <div className="flex items-center justify-between sm:justify-start space-x-3 bg-[#080d13] border border-slate-800/80 px-4 py-2.5 rounded-xl">
                  <span className="w-3 h-3 rounded-full bg-purple-500 shadow-[0_0_8px_#a855f7] shrink-0" />
                  <span className="text-slate-300 font-medium min-w-[115px]">Pending Follow-Ups</span>
                  <span className="font-bold text-purple-400">{stats.pendingFollowups}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Outcome Progress Bars (USD) */}
          <div className="lg:col-span-5 bg-[#0d141c] border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-bold text-white mb-1">Revenue Recovery Target</h3>
              <p className="text-xs text-slate-400 mb-6">
                Monthly deposit &amp; chair booking milestone tracker
              </p>

              <div className="space-y-5">
                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-300">Deposit Goal ($5,000)</span>
                    <span className="text-amber-400">
                      ${stats.depositsCollected.toLocaleString("en-US")}
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#080d13] rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-700"
                      style={{
                        width: `${Math.min(100, (stats.depositsCollected / 5000) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-300">Monthly Chair Quota (150)</span>
                    <span className="text-emerald-400">{stats.confirmedChairs} / 150</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#080d13] rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-gradient-to-r from-cyan-400 to-emerald-500 transition-all duration-700"
                      style={{
                        width: `${Math.min(100, (stats.confirmedChairs / 150) * 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-300">Inbound Call Resolution</span>
                    <span className="text-cyan-400">{stats.totalCallsHandled} Calls</span>
                  </div>
                  <div className="w-full h-2.5 bg-[#080d13] rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="h-full bg-cyan-400 transition-all duration-700"
                      style={{
                        width: `${Math.min(100, (stats.totalCallsHandled / 100) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Supabase Telemetry Sync</span>
              <span className="text-emerald-400 font-semibold">Auto-updates on live call</span>
            </div>
          </div>
        </div>

        {/* Live Call Logs Table (Shows 0 empty state until first call happens) */}
        <div className="bg-[#0d141c] border border-slate-800 rounded-3xl p-6 sm:p-8">
          <h3 className="text-base font-bold text-white mb-4">Recent AI Closer Call Logs</h3>
          {recentLogs.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm font-semibold text-white mb-1">No Active Calls Yet (0)</p>
              <p className="text-xs text-slate-400">
                Trigger a live demo call from the home page to see real-time call status and post-call
                SMS logs here.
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
