import React from "react";
import { ArrowLeft } from "lucide-react";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 px-6 py-12">
      <div className="max-w-3xl mx-auto space-y-6 text-xs text-slate-300 leading-relaxed">
        <a href="/" className="inline-flex items-center gap-2 font-bold text-emerald-400 hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </a>
        <h1 className="text-2xl font-black text-white">Terms of Service</h1>
        <p className="text-slate-400">Last Updated: November 2026</p>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-white">1. Service Scope &amp; Telephony Compliance</h2>
          <p>
            Customers using Zyntax AI agree to comply with all applicable telecommunications regulations (including TCPA and local call-recording disclosure laws) and to use the service exclusively for legitimate business scheduling and lead follow-up.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-white">2. Subscriptions &amp; Usage Overages</h2>
          <p>
            Monthly plans include a fixed allotment of AI voice minutes (300 on Starter, 1,000 on Growth, 3,000 on Enterprise). Minutes exceeding the monthly allowance are billed at the published per-minute overage rate for your tier ($0.35/min, $0.28/min, or $0.22/min).
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-white">3. Revenue Estimates Disclaimer</h2>
          <p>
            Any revenue recovery figures shown in the website estimator are illustrative projections based on user-supplied inputs and do not constitute a guarantee of financial performance.
          </p>
        </section>
      </div>
    </div>
  );
}
