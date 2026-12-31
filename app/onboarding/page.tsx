"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { Stethoscope, Building2, ArrowRight, ShieldCheck } from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export default function OnboardingPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [businessName, setBusinessName] = useState("");
  const [selectedIndustry, setSelectedIndustry] = useState<"dental" | "real_estate" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const currentUser = data.session?.user;
      if (!currentUser) {
        router.replace("/login");
        return;
      }

      // Check if user already has a locked workspace (prevent re-selecting)
      const { data: membership } = await supabase
        .from("organization_members")
        .select("organization_id")
        .eq("user_id", currentUser.id)
        .limit(1)
        .maybeSingle();

      if (membership?.organization_id) {
        router.replace("/dashboard");
        return;
      }

      setUser(currentUser);
      setLoading(false);
    });
  }, [router]);

  const handleCompleteSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIndustry || !user) {
      setErrorMsg("Please select whether you are a Dental Practice or Real Estate Agency.");
      return;
    }

    setSaving(true);
    setErrorMsg(null);

    try {
      const finalName =
        businessName.trim() ||
        user.email?.split("@")[0] +
          (selectedIndustry === "dental" ? " Dental Practice" : " Realty");

      const visitTypes =
        selectedIndustry === "dental"
          ? "Implants, Cosmetic Consults"
          : "Private Villa Tours, VIP Showings";

      const { error: rpcErr } = await supabase.rpc("create_workspace", {
        p_name: finalName,
        p_industry: selectedIndustry,
        p_deposit_visit_types: visitTypes,
      });

      if (rpcErr) throw new Error(rpcErr.message);

      router.replace("/dashboard");
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not complete workspace setup.");
      setSaving(false);
    }
  };


      if (orgErr || !createdOrg) {
        throw new Error(orgErr?.message || "Failed to create workspace.");
      }

      // 2. Link user as owner
      const { error: memErr } = await supabase.from("organization_members").insert({
        organization_id: createdOrg.id,
        user_id: user.id,
        role: "owner",
      });
      if (memErr) throw new Error(memErr.message);

      // 3. Create default AI Agent config
      await supabase.from("ai_agent_configs").insert({
        organization_id: createdOrg.id,
        agent_name:
          selectedIndustry === "dental" ? `${finalName} Receptionist` : `${finalName} Sales AI`,
      });

      // 4. Redirect to locked single-vertical dashboard
      router.replace("/dashboard");
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not complete workspace setup.");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05080c] text-slate-400 flex items-center justify-center text-sm">
        Loading workspace setup...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 flex flex-col items-center justify-center p-4">
      <div className="max-w-2xl w-full bg-[#0b1118] border border-slate-800 rounded-3xl p-7 sm:p-10 shadow-2xl space-y-7">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[11px] font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Step 2 of 2 • Workspace Lock</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
            Who are you setting up Zyntax AI for?
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            Choose your industry once. Your console will be strictly customized and locked to that
            vertical for security.
          </p>
        </div>

        <form onSubmit={handleCompleteSetup} className="space-y-6">
          {/* Two Distinct Vertical Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => setSelectedIndustry("dental")}
              className={`text-left p-6 rounded-2xl border-2 transition space-y-3 ${
                selectedIndustry === "dental"
                  ? "bg-emerald-500/15 border-emerald-500 shadow-[0_0_25px_rgba(16,185,129,0.18)]"
                  : "bg-[#070b10] border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <Stethoscope className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Dental Practice (Doctor)</h2>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  AI Receptionist, Chair Bookings, Emergency Triage, 6-Month Recalls &amp; Pending
                  Treatment Recovery.
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setSelectedIndustry("real_estate")}
              className={`text-left p-6 rounded-2xl border-2 transition space-y-3 ${
                selectedIndustry === "real_estate"
                  ? "bg-cyan-500/15 border-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.18)]"
                  : "bg-[#070b10] border-slate-800 hover:border-slate-700"
              }`}
            >
              <div className="w-11 h-11 rounded-xl bg-cyan-500/20 flex items-center justify-center">
                <Building2 className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Real Estate Agency (Realtor)</h2>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                  60s Speed-to-Lead, Hot/Warm/Cold Buyer Scoring, Site Visit Booking &amp; Listing
                  Follow-Ups.
                </p>
              </div>
            </button>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              {selectedIndustry === "real_estate"
                ? "Agency / Brokerage Name"
                : "Clinic / Practice Name"}
            </label>
            <input
              type="text"
              required
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              placeholder={
                selectedIndustry === "real_estate"
                  ? "e.g., Skyline Realty Group"
                  : "e.g., Oakridge Dental Care"
              }
              className="w-full px-4 py-3 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={saving || !selectedIndustry}
            className="w-full py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black font-bold text-sm transition flex items-center justify-center space-x-2"
          >
            <span>{saving ? "Locking Your Workspace..." : "Enter My Dashboard"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
