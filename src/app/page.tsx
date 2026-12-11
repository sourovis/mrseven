import Link from "next/link";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  if (!isSupabaseConfigured()) {
    return (
      <main className="setup-screen">
        <div className="setup-card">
          <div className="brand-mark">A</div>
          <p className="eyebrow">ABSOLUTE SYSTEM · PROJECT SETUP</p>
          <h1>Your game project is ready to configure.</h1>
          <p className="muted">Add your Supabase project URL and publishable key to <code>.env.local</code>, run the SQL migration, and then create your player account.</p>
          <ol className="setup-steps">
            <li>Create a free Supabase project.</li>
            <li>Copy <code>.env.example</code> to <code>.env.local</code> and add the project credentials.</li>
            <li>Run <code>supabase/migrations/0001_player_saves.sql</code> in the Supabase SQL Editor.</li>
            <li>Restart the Next.js development server.</li>
          </ol>
          <Link className="button primary" href="/login">Open account screen</Link>
        </div>
      </main>
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  redirect(user ? "/game" : "/login");
}
