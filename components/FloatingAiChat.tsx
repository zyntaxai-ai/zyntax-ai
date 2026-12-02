"use client";

import React, { useState } from "react";
import { Bot, X, Send, Loader2, Sparkles } from "lucide-react";

export default function FloatingAiChat() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<{ role: "ai" | "user"; text: string }[]>([
    {
      role: "ai",
      text: "Hi! I'm Zyntax AI Assistant. Ask me about our 7-Day Free Pilot, Dental/Real Estate workflows, or USD/INR plans."
    }
  ]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed })
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: data.reply || "Reach us anytime at zyntaxai@gmail.com!" }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "ai", text: "Connection issue. Please email zyntaxai@gmail.com for quick help." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open ? (
        <div className="w-80 sm:w-96 bg-[#111827] border border-[#1F2937] rounded-2xl shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-[#0B0F19] border-b border-[#1F2937] px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-white">Zyntax AI Concierge</div>
                <div className="text-[10px] text-emerald-400">Online • Ask anything</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="p-3.5 space-y-2.5 max-h-72 overflow-y-auto text-xs">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`p-2.5 rounded-xl leading-relaxed ${
                  m.role === "user"
                    ? "bg-emerald-500 text-slate-950 font-semibold ml-8"
                    : "bg-[#0B0F19] border border-[#1F2937] text-slate-200 mr-6"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                <span>Thinking...</span>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="border-t border-[#1F2937] p-2.5 flex gap-2 bg-[#0B0F19]">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about pricing, pilot, API..."
              className="flex-1 bg-[#111827] border border-[#1F2937] focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-2 rounded-xl font-bold transition"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold px-4 py-3 rounded-full shadow-xl shadow-emerald-500/25 flex items-center gap-2 text-xs transition"
          title="Ask Zyntax AI"
        >
          <Bot className="w-4 h-4" />
          <span>Ask AI</span>
        </button>
      )}
    </div>
  );
}
