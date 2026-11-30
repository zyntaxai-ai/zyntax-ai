import React from "react";
import { ArrowLeft } from "lucide-react";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 px-6 py-12">
      <div className="max-w-3xl mx-auto space-y-6 text-xs text-slate-300 leading-relaxed">
        <a href="/" className="inline-flex items-center gap-2 font-bold text-emerald-400 hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </a>
        <h1 className="text-2xl font-black text-white">Privacy Policy</h1>
        <p className="text-slate-400">Last Updated: November 2026</p>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-white">1. Information We Collect</h2>
          <p>
            Zyntax AI collects account registration details (name, business email, business name) and call/SMS scheduling logs (caller phone number, timestamp, and non-clinical scheduling intent) necessary to operate your receptionist workspace.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-white">2. Non-PHI Policy for Healthcare &amp; Dental Clients</h2>
          <p>
            Zyntax AI is strictly an appointment-scheduling and front-desk routing tool. We do not request, store, or process Protected Health Information (PHI), medical diagnoses, or treatment records. Callers are instructed not to share sensitive medical details during automated intake.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-sm font-bold text-white">3. SMS Opt-In &amp; Opt-Out Rights</h2>
          <p>
            Automated SMS follow-ups are sent only after an inbound call or explicit web form opt-in. Recipients may reply <strong>STOP</strong> at any time to immediately opt out of further text messages.
          </p>
        </section>
      </div>
    </div>
  );
}
