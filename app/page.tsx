// app/page.tsx — sign in / sign up
"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "firebase/auth";
import {
  NOT_CONFIGURED_MSG,
  ensureProfile,
  firebaseConfigured,
  friendlyError,
  getFirebaseAuth,
} from "@/utils/firebase";

const SIGNUP_OK = "Account created. We've sent you a verification email.";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [msg, setMsg] = useState(firebaseConfigured ? "" : NOT_CONFIGURED_MSG);
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  // set while sign-up finishes its extra steps, so the redirect waits for them
  const [finishingSignUp, setFinishingSignUp] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (finishingSignUp || !firebaseConfigured) return;
    const unsub = onAuthStateChanged(getFirebaseAuth(), (user) => {
      if (user) router.replace("/profile"); // replace so / isn't in history
    });
    return unsub;
  }, [router, finishingSignUp]);

  const onSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    setFinishingSignUp(true);
    try {
      const { user } = await createUserWithEmailAndPassword(getFirebaseAuth(), email, password);
      const name = username.trim();
      if (name) await updateProfile(user, { displayName: name });
      await ensureProfile(user.uid, name);
      try {
        await sendEmailVerification(user);
      } catch {
        /* verification email is best-effort */
      }
      setMsg(SIGNUP_OK);
      setTimeout(() => router.replace("/profile"), 1200);
    } catch (err) {
      setMsg(friendlyError(err));
      setFinishingSignUp(false);
    } finally {
      setBusy(false);
    }
  };

  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    try {
      await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
      router.push("/profile/"); // client-side nav
    } catch (err) {
      setMsg(friendlyError(err));
    } finally {
      setBusy(false);
    }
  };

  const onGoogle = async () => {
    setBusy(true);
    setMsg("");
    setFinishingSignUp(true);
    try {
      const { user } = await signInWithPopup(getFirebaseAuth(), new GoogleAuthProvider());
      await ensureProfile(user.uid, user.displayName ?? "");
      router.replace("/profile");
    } catch (err) {
      setMsg(friendlyError(err));
      setFinishingSignUp(false);
    } finally {
      setBusy(false);
    }
  };

  const isSignUp = mode === "signup";
  const msgIsError = msg !== "" && msg !== SIGNUP_OK;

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

          <button type="submit" disabled={busy} className="btn btn-primary w-full">
            {busy ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-[13px] text-text-muted" aria-hidden="true">
          <span className="h-px flex-1 bg-border" />
          or
          <span className="h-px flex-1 bg-border" />
        </div>

        <button
          type="button"
          onClick={onGoogle}
          disabled={busy}
          className="btn btn-secondary !h-12 w-full"
        >
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
            <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
          </svg>
          Continue with Google
        </button>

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
