"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { ShieldCheck, CheckCircle2, XCircle, ArrowLeft } from "lucide-react";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export default function AdminApprovalPanel() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [orgs, setOrgs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadOrganizations = async () => {
    const { data, error: fetchErr } = await supabase
      .from("organizations")
      .select("id, name, industry, is_approved, deposit_amount_usd, created_at")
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

  const toggleApproval = async (id: string, currentStatus: boolean) => {
    const { error: updErr } = await supabase
      .from("organizations")
      .update({ is_approved: !currentStatus })
      .eq("id", id);

    if (!updErr) {
      loadOrganizations();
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
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2.5">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <h1 className="text-xl font-bold text-white">Zyntax AI Admin Panel</h1>
          </div>
          <Link
            href="/dashboard"
            className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-300 hover:text-emerald-400"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Console</span>
          </Link>
        </div>

        {error ? (
          <div className="p-4 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-sm">
            {error}
          </div>
        ) : (
          <div className="bg-[#0b1118] border border-slate-800 rounded-2xl overflow-hidden">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="bg-[#070b10] border-b border-slate-800 text-slate-400">
                  <th className="py-3.5 px-5">Organization</th>
                  <th className="py-3.5 px-5">Vertical</th>
                  <th className="py-3.5 px-5">Advance Deposit</th>
                  <th className="py-3.5 px-5">Status</th>
                  <th className="py-3.5 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {orgs.map((org) => (
                  <tr key={org.id}>
                    <td className="py-3.5 px-5 font-semibold text-white">{org.name}</td>
                    <td className="py-3.5 px-5 capitalize text-cyan-300">
                      {org.industry === "dental" ? "Doctor / Dental" : "Realtor / Real Estate"}
                    </td>
                    <td className="py-3.5 px-5 text-emerald-400 font-semibold">
                      ${Number(org.deposit_amount_usd ?? 50)}
                    </td>
                    <td className="py-3.5 px-5">
                      {org.is_approved ? (
                        <span className="inline-flex items-center space-x-1 text-emerald-400 font-bold text-xs">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Approved</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-amber-400 font-bold text-xs">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Pending</span>
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => toggleApproval(org.id, org.is_approved)}
                        className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                          org.is_approved
                            ? "bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                            : "bg-emerald-500 text-black hover:bg-emerald-400"
                        }`}
                      >
                        {org.is_approved ? "Revoke Access" : "Approve Account"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
