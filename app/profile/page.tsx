// app/profile/page.tsx
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";

export default async function ProfilePage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/");

  let { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile) {
    const { data: inserted, error: insertErr } = await supabase
      .from("profiles")
      .insert({ id: user.id, user_name: "" })
      .select("*")
      .maybeSingle();
    if (insertErr) return <pre>{insertErr.message}</pre>;
    profile = inserted!;
  }

  return (
    <div className="max-w-lg mx-auto p-6">
      <h2 className="text-xl font-bold mb-2">Your Profile</h2>
      <p className="mb-4">Welcome back, {profile.user_name}</p>

      {/*JSON.stringify(profile, null, 2)*/}
      
      <p className="mb-4 pb-4">Get instant feedback on your pose, powered by computer vision. Whether you're holding a freeze or flowing through yoga, FormIQ helps you move smarter.</p>
      
        <div className="flex gap-4 flex-row pb-4">
        
          <a
            className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-[#383838] dark:hover:bg-[#ccc] font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 w-full sm:w-[158px]"
            href="/learn-moves"
            target="_self"
            rel="noopener noreferrer"
          >
          
            Learn Moves
          </a>
          <a
            className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] transition-colors flex items-center justify-center hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] hover:border-transparent font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 w-full sm:w-[158px]"
            href="/test-move"
            target="_self"
            rel="noopener noreferrer"
          >
            Test Move
          </a>
          <a
            className="rounded-full border border-solid border-black/[.08] dark:border-white/[.145] transition-colors flex items-center justify-center hover:bg-[#f2f2f2] dark:hover:bg-[#1a1a1a] hover:border-transparent font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 w-full sm:w-[158px]"
            href="/my-badges"
            target="_self"
            rel="noopener noreferrer"
          >
            My Badges
          </a>
        </div>

    </div>
  );
}
