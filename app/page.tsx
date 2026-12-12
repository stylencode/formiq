// app/login/page.tsx
"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";


export default function LoginPage() {

    const router = useRouter();
    

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [msg, setMsg] = useState("");
  // UI only: chooses which of the existing handlers the form submits to
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  // browser-only client: the page is statically prerendered, where the
  // Supabase env vars may be absent. Handlers and effects only run in the browser.
  const supabase = useMemo(
    () => (typeof window === "undefined" ? null : createClient()),
    []
  );

  // ✅ Redirect if already logged in
  useEffect(() => {
    if (!supabase) return;
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        router.replace("/profile"); // replace so /login isn't in history
      }
    };
    checkUser();
  }, [supabase, router]);

  const onSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data, error } = await supabase!.auth.signUp({
      email,
      password,
      options: {
        data: { user_name: username }, // optional metadata
        emailRedirectTo: `${location.origin}/verified/`,
      },
    });
    setMsg(error ? error.message : "Please check your email to confirm.");
  };


  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase!.auth.signInWithPassword({ email, password });
    if (error) {
      setMsg(error.message);
    } else {
      router.push("/profile/"); // client-side nav
    }
    
  };

  const isSignUp = mode === "signup";
  const msgIsError = msg !== "" && msg !== "Please check your email to confirm.";

  return (
    <div className="min-h-[calc(100dvh-4rem)] flex items-start md:items-center justify-center px-5 py-10 md:py-16 bg-surface">
      <div className="w-full max-w-md card p-6 md:p-8 shadow-sm">
        <h1 className="text-[28px] md:text-[32px] leading-tight font-semibold tracking-tight">
          {isSignUp ? "Create your account" : "Sign in to FormIQ"}
        </h1>
        <p className="mt-2 text-[15px] text-text-muted">
          {isSignUp
            ? "Get real-time feedback on your form, powered by computer vision."
            : "Welcome back. Pick up where you left off."}
        </p>

        <form className="mt-6 space-y-4" onSubmit={isSignUp ? onSignUp : onLogin}>
          <label className="block">
            <span className="block text-sm font-medium mb-1.5">Email</span>
            <input
              className="field"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="block text-sm font-medium mb-1.5">Password</span>
            <input
              className="field"
              type="password"
              autoComplete={isSignUp ? "new-password" : "current-password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          {isSignUp && (
            <label className="block">
              <span className="block text-sm font-medium mb-1.5">
                Username <span className="text-text-muted font-normal">(optional)</span>
              </span>
              <input
                className="field"
                autoComplete="username"
                placeholder="How should we greet you?"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </label>
          )}

          {msg && (
            <p
              role="status"
              className={`text-sm rounded-xl px-3.5 py-2.5 border ${
                msgIsError
                  ? "text-danger bg-danger/5 border-danger/20"
                  : "text-success bg-success/5 border-success/20"
              }`}
            >
              {msg}
            </p>
          )}

          <button type="submit" className="btn btn-primary w-full">
            {isSignUp ? "Create account" : "Sign in"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-text-muted">
          {isSignUp ? "Already have an account?" : "New to FormIQ?"}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(isSignUp ? "signin" : "signup");
              setMsg("");
            }}
            className="font-medium text-text underline underline-offset-4 min-h-11 px-1"
          >
            {isSignUp ? "Sign in" : "Create an account"}
          </button>
        </p>
      </div>
    </div>
  );
}
