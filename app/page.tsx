"tsx"
"import React, { useState } from 'react';
import Link from 'next/link';
import { Phone, Calendar, ShieldCheck, DollarSign, ArrowRight, CheckCircle, Zap, Globe, Sparkles } from 'lucide-react';

export default function ZyntaxAILanding() {
  const [currency, setCurrency] = useState<'USD' | 'INR'>('USD');
  const [chatOpen, setChatOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-black">
      
      {/* Top Banner / Navigation */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-slate-950/80 border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Sparkles className="w-5 h-5 text-black" />
            </div>
            <span className="text-xl font-bold tracking-tight text-white">Zyntax AI</span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 font-medium">v2.0 Live</span>
          </div>

          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-cyan-400 transition">Features</a>
            <a href="#demo" className="hover:text-cyan-400 transition">Live Feed</a>
            <a href="#pricing" className="hover:text-cyan-400 transition">Pricing</a>
            <a href="/contact" className="hover:text-cyan-400 transition">Contact</a>
          </nav>

          <div className="flex items-center space-x-4">
            {/* Currency Toggle */}
            <button 
              onClick={() => setCurrency(currency === 'USD' ? 'INR' : 'USD')}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-semibold hover:border-slate-700 transition"
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>{currency === 'USD' ? 'USD ($)' : 'INR (₹)'}</span>
            </button>

            <Link href="/login" className="hidden sm:inline-flex px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-semibold text-sm transition shadow-lg shadow-cyan-500/20">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-cyan-900/20 via-slate-950/0 to-slate-950/0 pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-medium text-cyan-400 mb-6">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>Autonomous Revenue Closer for Dental & Real Estate</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 leading-tight">
            Turn Every Missed Call & Dead Lead Into <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Paid Appointments</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Stop losing patients and buyers to voicemail. Zyntax AI answers inbound calls instantly, qualifies leads, locks calendar slots, and collects booking deposits autonomously.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <Link href="/login" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black font-bold text-base hover:opacity-90 transition shadow-xl shadow-cyan-500/20 flex items-center justify-center space-x-2">
              <span>Deploy AI Closer Free</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a href="#demo" className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-white font-semibold text-base transition flex items-center justify-center space-x-2">
              <Phone className="w-5 h-5 text-cyan-400" />
              <span>Watch Live Feed</span>
            </a>
          </div>

          {/* Trust Badges */}
          <div className="mt-16 pt-10 border-t border-slate-900 flex flex-wrap items-center justify-center gap-8 text-xs font-medium text-slate-500">
            <span className="flex items-center space-x-1.5"><ShieldCheck className="w-4 h-4 text-cyan-500" /> <span>HIPAA Ready</span></span>
            <span className="flex items-center space-x-1.5"><ShieldCheck className="w-4 h-4 text-cyan-500" /> <span>GDPR Compliant</span></span>
            <span className="flex items-center space-x-1.5"><ShieldCheck className="w-4 h-4 text-cyan-500" /> <span>SOC2 Encrypted</span></span>
            <span className="flex items-center space-x-1.5"><CheckCircle className="w-4 h-4 text-cyan-500" /> <span>Zero Setup Lag</span></span>
          </div>
        </div>
      </section>

      {/* Live Action Feed Simulation Section */}
      <section id="demo" className="py-20 bg-slate-900/40 border-y border-slate-900">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">See Zyntax AI In Action</h2>
            <p className="text-slate-400">Real-time telemetry of an active call handling an emergency inquiry.</p>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 px-4 py-1.5 bg-emerald-500/10 border-b border-l border-emerald-500/20 rounded-bl-xl text-emerald-400 text-xs font-bold flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>LIVE CALL ACTIVE</span>
            </div>

            <div className="space-y-4 font-mono text-sm">
              <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-cyan-400 font-bold">[0:02s]</span>
                <span className="text-slate-300">Call Answered instantly from +1 (555) 382-9100.</span>
              </div>
              <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-cyan-400 font-bold">[0:08s]</span>
                <span className="text-slate-300">Urgent toothache detected 🦷. Triggering pain-triage protocol.</span>
              </div>
              <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-cyan-400 font-bold">[0:18s]</span>
                <span className="text-slate-300">Calendar slot locked for Tomorrow @ 10:00 AM. SMS deposit link dispatched.</span>
              </div>
              <div className="flex items-start space-x-3 p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30">
                <span className="text-emerald-400 font-bold">[0:25s]</span>
                <span className="text-emerald-300 font-semibold">✓ $50 Refundable Deposit Collected via Razorpay/Stripe Link. Appointment Confirmed!</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section with Currency Toggle */}
      <section id="pricing" className="py-24 max-w-7xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-4">Simple, Transparent Investment</h2>
          <p className="text-slate-400">Choose the right tier to automate your inbound bookings.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Solo Plan */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between relative hover:border-cyan-500/50 transition">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Solo Practice</h3>
              <p className="text-sm text-slate-400 mb-6">For independent clinics and solo realtors.</p>
              <div className="text-4xl font-extrabold text-white mb-6">
                {currency === 'USD' ? '$99' : '₹8,999'} <span className="text-sm font-normal text-slate-400">/mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-center space-x-2"><CheckCircle className="w-4 h-4 text-cyan-400" /><span>1,000 Voice Minutes /mo</span></li>
                <li className="flex items-center space-x-2"><CheckCircle className="w-4 h-4 text-cyan-400" /><span>Instant Missed Call SMS Back</span></li>
                <li className="flex items-center space-x-2"><CheckCircle className="w-4 h-4 text-cyan-400" /><span>Google Calendar Sync</span></li>
              </ul>
            </div>
            <a href="/billing" className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-center transition">
              Get Started Solo
            </a>
          </div>

          {/* Growth Plan (Featured) */}
          <div className="bg-gradient-to-b from-cyan-950/40 to-slate-900 border-2 border-cyan-500 rounded-3xl p-8 flex flex-col justify-between relative shadow-xl shadow-cyan-500/10">
            <div className="absolute -top-3.5 left-1/2 transform -translate-x-1/2 px-3 py-1 bg-cyan-500 text-black text-xs font-bold rounded-full">
              MOST POPULAR
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Growth Agency</h3>
              <p className="text-sm text-slate-400 mb-6">For multi-provider practices & teams.</p>
              <div className="text-4xl font-extrabold text-white mb-6">
                {currency === 'USD' ? '$249' : '₹21,999'} <span className="text-sm font-normal text-slate-400">/mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-center space-x-2"><CheckCircle className="w-4 h-4 text-cyan-400" /><span>5,000 Voice Minutes /mo</span></li>
                <li className="flex items-center space-x-2"><CheckCircle className="w-4 h-4 text-cyan-400" /><span>In-Call Deposit Payment Links</span></li>
                <li className="flex items-center space-x-2"><CheckCircle className="w-4 h-4 text-cyan-400" /><span>Dead-Lead CSV Resurrection</span></li>
                <li className="flex items-center space-x-2"><CheckCircle className="w-4 h-4 text-cyan-400" /><span>Priority Support</span></li>
              </ul>
            </div>
            <a href="/billing" className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold text-center transition shadow-lg shadow-cyan-500/20">
              Start Growth Pilot
            </a>
          </div>

          {/* Enterprise Plan */}
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8 flex flex-col justify-between relative hover:border-cyan-500/50 transition">
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Enterprise</h3>
              <p className="text-sm text-slate-400 mb-6">Custom scaling for hospitals & agencies.</p>
              <div className="text-4xl font-extrabold text-white mb-6">
                {currency === 'USD' ? '$599' : '₹49,999'} <span className="text-sm font-normal text-slate-400">/mo</span>
              </div>
              <ul className="space-y-3 text-sm text-slate-300 mb-8">
                <li className="flex items-center space-x-2"><CheckCircle className="w-4 h-4 text-cyan-400" /><span>Unlimited Voice Minutes</span></li>
                <li className="flex items-center space-x-2"><CheckCircle className="w-4 h-4 text-cyan-400" /><span>Custom Voice Cloning</span></li>
                <li className="flex items-center space-x-2"><CheckCircle className="w-4 h-4 text-cyan-400" /><span>Dedicated Account Manager</span></li>
              </ul>
            </div>
            <a href="/billing" className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-center transition">
              Contact Enterprise
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 py-12 text-center text-sm text-slate-500">
        <p>© 2026 Zyntax AI Inc. All rights reserved. Built for high-performance revenue conversion.</p>
      </footer>
    </div>
  );
}
