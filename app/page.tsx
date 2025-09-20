// app/login/page.tsx
"use client";
import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";


export default function LoginPage() {

    const router = useRouter();
    

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [msg, setMsg] = useState("");

  const supabase = createClient();

  // ✅ Redirect if already logged in
  useEffect(() => {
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
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { user_name: username }, // optional metadata
        emailRedirectTo: `${location.origin}/auth/callback`,
      },
    });
    setMsg(error ? error.message : "Check your email to confirm.");
  };


  const onLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setMsg(error.message);
    } else {
      router.push("/profile/"); // client-side nav
    }
    
  };

  return (
    <form className="max-w-sm mx-auto p-4 space-y-3">
      <input className="w-full border p-2" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
      <input className="w-full border p-2" type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />
      <input className="w-full border p-2" placeholder="Username (optional)" value={username} onChange={e=>setUsername(e.target.value)} />
      <div className="flex gap-2">
        <button onClick={onLogin} className="px-3 py-2 bg-blue-600 text-white rounded">Log In</button>
        <button onClick={onSignUp} className="px-3 py-2 bg-green-600 text-white rounded">Sign Up</button>
      </div>
      {msg && <p className="text-sm mt-2">{msg}</p>}
    </form>
  );
}
