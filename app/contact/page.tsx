"use client";

import React, { useState } from "react";
import { Mail, Send, ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [business, setBusiness] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError("");
    setSent(false);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, business, message })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not send message.");
      } else {
        setSent(true);
        setName("");
        setEmail("");
        setBusiness("");
        setMessage("");
      }
    } catch {
      setError("Network error. You can also email zyntaxai@gmail.com directly.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100 p-6 md:p-12">
      <div className="max-w-2xl mx-auto space-y-8">
        <a
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4 text-emerald-400" />
          <span>Back to Zyntax AI</span>
        </a>

        <div className="space-y-2">
          <h1 className="text-3xl font-black text-white">Contact Zyntax AI</h1>
          <p className="text-xs text-slate-400">
            Have questions about custom clinic/brokerage deployment or enterprise plans? Send us a message or email us directly.
          </p>
        </div>

        {/* Official App Email Card */}
        <div className="bg-[#111827] border border-emerald-500/30 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
              <Mail className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="text-[11px] text-slate-400">Official Support &amp; Sales Email</div>
              <a
                href="mailto:zyntaxai@gmail.com"
                className="text-sm font-extrabold text-emerald-400 hover:underline"
              >
                zyntaxai@gmail.com
              </a>
            </div>
          </div>

          <a
            href="mailto:zyntaxai@gmail.com?subject=Zyntax%20AI%20Inquiry"
            className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs transition"
          >
            Open in Mail App
          </a>
        </div>

        {/* Direct Message Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-[#111827] border border-[#1F2937] rounded-2xl p-6 md:p-8 space-y-4"
        >
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Your Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Sharma / Rahul Verma"
                className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Your Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@clinic.com"
                className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">
              Clinic / Real Estate Agency Name (Optional)
            </label>
            <input
              type="text"
              value={business}
              onChange={(e) => setBusiness(e.target.value)}
              placeholder="Smile Care Dental / Skyline Properties"
              className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Message</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us about your call volume or requirements..."
              className="w-full bg-[#0B0F19] border border-[#1F2937] focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
            />
          </div>

          {error && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs p-3 rounded-xl">
              {error}
            </div>
          )}

          {sent && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs p-3.5 rounded-xl flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Message sent directly to zyntaxai@gmail.com! We will reply shortly.</span>
            </div>
          )}

          <button
            type="submit"
            disabled={sending}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3.5 rounded-xl text-xs transition flex items-center justify-center gap-2"
          >
            {sending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Sending to zyntaxai@gmail.com...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
