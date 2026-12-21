"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { ShieldCheck, CheckCircle2, XCircle, ArrowLeft, Save } from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export default function AdminApprovalPanel() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [orgs, setOrgs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const loadOrganizations = async () => {
    const { data, error: fetchErr } = await supabase
      .from("organizations")
      .select(
        "id, name, industry, is_approved, deposit_enabled, deposit_amount_usd, deposit_visit_types, created_at"
      )
      .order("created_at", { ascending: false });

    if (fetchErr) setError(fetchErr.message);
    else setOrgs(data || []);
  };

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      const email = data.session?.user?.email;
      if (!email) {
        router.replace("/login?next=/admin");
        return;
      }

      const { data: adminRow } = await supabase
        .from("platform_admins")
        .select("email")
        .eq("email", email)
        .maybeSingle();

      if (!adminRow) {
        setError("Access denied: Only platform admins can view this panel.");
        setLoading(false);
        return;
      }

      await loadOrganizations();
      setLoading(false);
    });
  }, [router]);

  const updateLocalOrg = (id: string, patch: Partial<any>) => {
    setOrgs((prev) =>
      prev.map((org) => (org.id === id ? { ...org, ...patch } : org))
    );
  };

  const handleSaveOrg = async (org: any) => {
    setSavingId(org.id);
    setToast(null);

    const { error: updErr } = await supabase
      .from("organizations")
      .update({
        industry: org.industry,
        is_approved: org.is_approved,
        deposit_enabled: org.deposit_enabled,
        deposit_amount_usd: Number(org.deposit_amount_usd || 0),
        deposit_visit_types: org.deposit_visit_types || "",
      })
      .eq("id", org.id);

    setSavingId(null);

    if (updErr) {
      setError(updErr.message);
    } else {
      setToast(`Saved changes for ${org.name}.`);
      setTimeout(() => setToast(null), 3000);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#05080c] text-slate-400 flex items-center justify-center text-sm">
        Checking Admin Access...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 p-6 sm:p-10">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2.5">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <div>
              <h1 className="text-xl font-bold text-white">
                Zyntax AI Admin Panel
              </h1>
              <p className="text-xs text-slate-400">
                Approve accounts, lock each user to Dental or Realtor, and customize deposits.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-400"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Console</span>
          </Link>
        </div>

        {toast && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-semibold">
            {toast}
          </div>
        )}

        {error ? (
          <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm">
            {error}
          </div>
        ) : orgs.length === 0 ? (
          <div className="p-8 rounded-2xl bg-[#0b1118] border border-slate-800 text-center text-sm text-slate-400">
            No Doctor or Realtor organizations registered yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {orgs.map((org) => (
              <div
                key={org.id}
                className="bg-[#0b1118] border border-slate-800 rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-end"
              >
                <div className="lg:col-span-3">
                  <div className="text-[10px] font-bold uppercase text-slate-500 mb-1">
                    Organization
                  </div>
                  <div className="text-sm font-bold text-white">{org.name}</div>
                  <div className="mt-1">
                    {org.is_approved ? (
                      <span className="inline-flex items-center space-x-1 text-emerald-400 text-[11px] font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approved</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center space-x-1 text-amber-400 text-[11px] font-bold">
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Pending Approval</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Locked Vertical
                  </label>
                  <select
                    value={org.industry}
                    onChange={(e) =>
                      updateLocalOrg(org.id, { industry: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                  >
                    <option value="dental">Dental (Doctor)</option>
                    <option value="real_estate">Real Estate (Realtor)</option>
                  </select>
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Deposit (USD)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={5}
                    value={org.deposit_amount_usd ?? 50}
                    onChange={(e) =>
                      updateLocalOrg(org.id, {
                        deposit_amount_usd: e.target.value,
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-[#070b10] border border-slate-800 text-xs text-white"
                  />
                </div>

                <div className="lg:col-span-2">
                  <label className="block text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Access Status
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      updateLocalOrg(org.id, { is_approved: !org.is_approved })
                    }
                    className={`w-full py-2 rounded-xl text-xs font-bold transition ${
                      org.is_approved
                        ? "bg-rose-500/15 text-rose-300 border border-rose-500/30"
                        : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                    }`}
                  >
                    {org.is_approved ? "Revoke" : "Approve"}
                  </button>
                </div>

                <div className="lg:col-span-3">
                  <button
                    type="button"
                    disabled={savingId === org.id}
                    onClick={() => handleSaveOrg(org)}
                    className="w-full py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs flex items-center justify-center space-x-1.5 transition"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingId === org.id ? "Saving..." : "Save Changes"}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
