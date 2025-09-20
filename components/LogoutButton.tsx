// components/LogoutButton.tsx
"use client";

import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const supabase = createClient();
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <button className="px-4 py-2 bg-red-600 text-white rounded mt-4" onClick={handleLogout}>
      Log out
    </button>
  );
}
