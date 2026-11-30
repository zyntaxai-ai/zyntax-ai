import React from "react";
import { ArrowLeft, ShieldCheck, PhoneCall, Sparkles } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 px-6 py-12">
      <div className="max-w-3xl mx-auto space-y-8">
        <a href="/" className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </a>

        <div className="space-y-3">
          <span className="text-xs font-mono uppercase text-cyan-400 font-bold">About Zyntax AI</span>
          <h1 className="text-3xl font-black text-white">Built to Eliminate Missed-Call Revenue Leaks</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            Local service businesses—especially dental clinics, real estate agencies, and boutique consultancies—lose high-intent inquiries every day when front-desk staff are busy with in-person clients. Zyntax AI provides an automated voice and SMS triage layer that answers unanswered calls, logs scheduling requests, and keeps prospects engaged without replacing human staff.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-2">
            <PhoneCall className="w-5 h-5 text-emerald-400" />
            <h2 className="font-bold text-sm text-white">Front-Desk First Design</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Businesses keep their existing phone numbers and toggle Human Takeover anytime from a live telemetry console.
            </p>
          </div>
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-5 space-y-2">
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <h2 className="font-bold text-sm text-white">Privacy-Focused Intake</h2>
            <p className="text-xs text-slate-400 leading-relaxed">
              Designed exclusively for non-PHI scheduling logistics—capturing names, callback numbers, and preferred time slots.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
