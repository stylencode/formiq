// utils/firebase.ts — Firebase client, created once and only in the browser,
// so static builds never need the env vars.
import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth } from "firebase/auth";
import { getFirestore, type Firestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

/** False when the NEXT_PUBLIC_FIREBASE_* vars were missing at build time */
export const firebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);

export const NOT_CONFIGURED_MSG =
  "Sign-in isn't set up on this deployment yet (Firebase environment variables are missing).";

function firebaseApp(): FirebaseApp {
  if (!firebaseConfigured) {
    throw Object.assign(new Error(NOT_CONFIGURED_MSG), { code: "app/not-configured" });
  }
  if (typeof window === "undefined") {
    throw new Error("Firebase client is only available in the browser");
  }
  return getApps().length ? getApp() : initializeApp(firebaseConfig);
}

export function getFirebaseAuth(): Auth {
  return getAuth(firebaseApp());
}

export function getDb(): Firestore {
  return getFirestore(firebaseApp());
}

/** Firestore profile document: profiles/{uid} */
export type Profile = { user_name: string };

/** Readable message for common Firebase Auth / Firestore error codes */
export function friendlyError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? "";
  switch (code) {
    case "auth/invalid-email":
      return "That email address doesn't look right.";
    case "auth/missing-password":
      return "Please enter your password.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Email or password is incorrect.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in.";
    case "auth/weak-password":
      return "Password should be at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in was cancelled.";
    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in window. Allow pop-ups and try again.";
    case "auth/unauthorized-domain":
      return "This domain isn't authorised for sign-in yet (Firebase → Authentication → Settings → Authorized domains).";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
    case "app/not-configured":
    case "auth/invalid-api-key":
      return NOT_CONFIGURED_MSG;
    case "permission-denied":
      return "Couldn't access your profile (permission denied).";
    default:
      return (err as { message?: string })?.message || "Something went wrong. Please try again.";
  }
}

/**
 * Read profiles/{uid}; create it with `user_name` if it doesn't exist yet
 * (same behaviour as the old Supabase `profiles` table).
 */
export async function ensureProfile(uid: string, userName = ""): Promise<Profile> {
  const { doc, getDoc, setDoc, serverTimestamp } = await import("firebase/firestore");
  const ref = doc(getDb(), "profiles", uid);
  const snap = await getDoc(ref);
  if (snap.exists()) return snap.data() as Profile;
  const profile: Profile = { user_name: userName };
  await setDoc(ref, { ...profile, created_at: serverTimestamp() });
  return profile;
}
