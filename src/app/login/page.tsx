import { isSupabaseConfigured } from "@/lib/supabase/config";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="brand-mark">A</div>
        <p className="eyebrow">ABSOLUTE SYSTEM · PLAYER ACCOUNT</p>
        <h1>Enter the System.</h1>
        <p className="muted">Create an account or sign in to sync your single-player progress across devices.</p>
        {isSupabaseConfigured() ? <LoginForm /> : (
          <div className="notice warning">
            Supabase is not configured yet. Copy <code>.env.example</code> to <code>.env.local</code>, enter your project URL and publishable key, then restart the app.
          </div>
        )}
      </section>
    </main>
  );
}
