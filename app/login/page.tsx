"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { Lock, Mail, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes

function AuthFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isSignUp, setIsSignUp] = useState(false);
  const [clinicName, setClinicName] = useState("");
  const [industry, setIndustry] = useState<"dental" | "real_estate">("dental");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [verificationSentTo, setVerificationSentTo] = useState<string | null>(null);

  const nextPath = searchParams.get("next") || "/dashboard";

  useEffect(() => {
    if (searchParams.get("mode") === "signup") {
      setIsSignUp(true);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!supabase) {
      setCheckingSession(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      const user = data.session?.user;
      if (user && user.email_confirmed_at) {
        router.replace(nextPath);
      } else {
        setCheckingSession(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user?.email_confirmed_at) {
        router.replace(nextPath);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [router, nextPath]);

  const getLockoutStatus = (targetEmail: string) => {
    if (typeof window === "undefined") return { locked: false, minsLeft: 0 };
    const raw = localStorage.getItem(`auth_lock_${targetEmail}`);
    if (!raw) return { locked: false, minsLeft: 0 };
    const parsed = JSON.parse(raw);
    if (parsed.lockUntil && Date.now() < parsed.lockUntil) {
      return {
        locked: true,
        minsLeft: Math.ceil((parsed.lockUntil - Date.now()) / 60000),
      };
    }
    return { locked: false, minsLeft: 0 };
  };

  const recordFailedAttempt = (targetEmail: string) => {
    if (typeof window === "undefined") return;
    const key = `auth_lock_${targetEmail}`;
    const raw = localStorage.getItem(key);
    const current = raw ? JSON.parse(raw) : { count: 0, lockUntil: 0 };
    const nextCount = (current.count || 0) + 1;

    if (nextCount >= MAX_ATTEMPTS) {
      localStorage.setItem(
        key,
        JSON.stringify({ count: 0, lockUntil: Date.now() + LOCKOUT_MS })
      );
    } else {
      localStorage.setItem(key, JSON.stringify({ count: nextCount, lockUntil: 0 }));
    }
  };

  const clearAttempts = (targetEmail: string) => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(`auth_lock_${targetEmail}`);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!supabase) {
      setErrorMsg("Authentication service is not configured.");
      return;
    }
    setLoading(true);
    setErrorMsg(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${nextPath}`,
      },
    });
    if (error) {
      setErrorMsg(error.message);
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setErrorMsg("Authentication service is not configured.");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    const lock = getLockoutStatus(cleanEmail);
    if (lock.locked) {
      setErrorMsg(
        `Too many failed attempts. Account login temporarily locked for ${lock.minsLeft} minute(s).`
      );
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setVerificationSentTo(null);

    try {
      if (isSignUp) {
        if (password.length < 8) {
          setErrorMsg("Password must be at least 8 characters long.");
          setLoading(false);
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { clinic_name: clinicName.trim(), industry },
            emailRedirectTo: `${window.location.origin}${nextPath}`,
          },
        });

        if (error) {
          setErrorMsg(error.message);
        } else if (data.user && data.user.identities && data.user.identities.length === 0) {
          setErrorMsg("This email is already registered. Please sign in instead.");
        } else {
          if (data.session) await supabase.auth.signOut();
          setVerificationSentTo(cleanEmail);
          setIsSignUp(false);
          setPassword("");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) {
          recordFailedAttempt(cleanEmail);
          const msg = error.message.toLowerCase();
          if (msg.includes("email not confirmed")) {
            setErrorMsg(
              "Please confirm your email address from your inbox before signing in."
            );
          } else if (msg.includes("invalid login credentials")) {
            setErrorMsg(
              "Invalid email or password. After 5 failed attempts, login locks for 15 minutes."
            );
          } else if (msg.includes("rate limit")) {
            setErrorMsg("Too many requests. Please wait a few minutes and try again.");
          } else {
            setErrorMsg(error.message);
          }
        } else if (data.session && !data.user?.email_confirmed_at) {
          await supabase.auth.signOut();
          setErrorMsg("Please verify your email address before entering the console.");
        } else if (data.session) {
          clearAttempts(cleanEmail);
          router.replace(nextPath);
          return;
        }
      }
    } catch {
      setErrorMsg("Network error during authentication. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#05080c] text-slate-400 flex items-center justify-center text-sm">
        Checking workspace session...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05080c] text-slate-100 flex flex-col justify-between px-4 py-8">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="w-4 h-4 text-black"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 7h14L5 17h14" />
            </svg>
          </div>
          <span className="text-lg font-extrabold text-white">Zyntax AI</span>
        </Link>
        <Link href="/" className="text-xs font-semibold text-slate-400 hover:text-white">
          ← Back to Home
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto my-auto">
        <div className="bg-[#0b1118] border border-slate-800 rounded-3xl p-7 sm:p-9 shadow-2xl">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-white">
              {isSignUp ? "Create Clinic / Realtor Account" : "Sign in to Zyntax AI"}
            </h1>
            <p className="text-xs text-slate-400 mt-1.5">
              Access is restricted to verified Doctors and Realtors approved by Admin.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm transition flex items-center justify-center space-x-2.5"
          >
            <span>Continue with Google</span>
          </button>

          <div className="my-5 flex items-center space-x-3">
            <div className="flex-1 h-px bg-slate-800" />
            <span className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
              or with email
            </span>
            <div className="flex-1 h-px bg-slate-800" />
          </div>

          <form onSubmit={handleEmailAuth} className="space-y-4">
            {isSignUp && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Business Type
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setIndustry("dental")}
                      className={`py-2 rounded-xl text-xs font-bold border transition ${
                        industry === "dental"
                          ? "bg-emerald-500 text-black border-emerald-500"
                          : "bg-[#070b10] text-slate-300 border-slate-800"
                      }`}
                    >
                      Dental Practice
                    </button>
                    <button
                      type="button"
                      onClick={() => setIndustry("real_estate")}
                      className={`py-2 rounded-xl text-xs font-bold border transition ${
                        industry === "real_estate"
                          ? "bg-cyan-400 text-black border-cyan-400"
                          : "bg-[#070b10] text-slate-300 border-slate-800"
                      }`}
                    >
                      Real Estate / Realtor
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Clinic / Agency Name
                  </label>
                  <input
                    type="text"
                    required
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder="Oakridge Dental / Skyline Realty"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Work Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#070b10] border border-slate-800 text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>

            {verificationSentTo && (
              <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs flex items-start space-x-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  Confirmation link sent to <strong>{verificationSentTo}</strong>. Verify your
                  email, then wait for Admin approval.
                </span>
              </div>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-medium">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition flex items-center justify-center space-x-2"
            >
              <span>{loading ? "Please wait..." : isSignUp ? "Create Account" : "Sign In"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800/80 text-center text-xs text-slate-400">
            {isSignUp ? (
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(false);
                  setErrorMsg(null);
                }}
                className="text-emerald-400 font-bold hover:underline"
              >
                Already have an account? Sign in
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsSignUp(true);
                  setErrorMsg(null);
                }}
                className="text-emerald-400 font-bold hover:underline"
              >
                New Doctor or Realtor? Create an account
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="text-center text-[11px] text-slate-500 flex items-center justify-center space-x-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span>Brute-force protected • Admin-approved access for Doctors &amp; Realtors</span>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#05080c] text-slate-400 flex items-center justify-center text-sm">
          Loading...
        </div>
      }
    >
      <AuthFormContent />
    </Suspense>
  );
}
