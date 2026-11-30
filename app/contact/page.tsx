"use client";

import React, { useState } from "react";
import { ArrowLeft, Mail, CheckCircle2, Send } from "lucide-react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 px-6 py-12">
      <div className="max-w-xl mx-auto space-y-8">
        <a href="/" className="inline-flex items-center gap-2 text-xs font-bold text-emerald-400 hover:underline">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </a>

        <div className="space-y-2">
          <h1 className="text-3xl font-black text-white">Contact &amp; Pilot Inquiries</h1>
          <p className="text-xs text-slate-400">
            Questions about onboarding, custom SIP trunking, or our 14-day pilot program? Send a message below.
          </p>
        </div>

        {submitted ? (
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-6 text-xs text-emerald-300 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Message received! Our onboarding team will respond within 1 business day.</span>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="bg-[#111827] border border-[#1F2937] rounded-2xl p-6 space-y-4"
          >
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Full Name</label>
              <input
                type="text"
                required
                placeholder="Dr. Aarav Sharma"
                className="w-full bg-[#0B0F19] border border-[#1F2937] rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Work Email</label>
              <input
                type="email"
                required
                placeholder="name@clinic.com"
                className="w-full bg-[#0B0F19] border border-[#1F2937] rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">How can we help?</label>
              <textarea
                rows={4}
                required
                placeholder="Tell us about your clinic or agency call volume..."
                className="w-full bg-[#0B0F19] border border-[#1F2937] rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 rounded-xl text-xs flex items-center justify-center gap-2 transition"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send Message</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
