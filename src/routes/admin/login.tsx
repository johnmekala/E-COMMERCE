import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut 
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { checkAdminSetup, setupAdmin, seedDatabase } from "@/lib/db-service";
import { KeyRound, Mail, Sparkles, Loader2, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/admin/login")({
  component: LoginPage,
});

function LoginPage() {
  const [isSetup, setIsSetup] = useState<boolean | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkLoading, setCheckLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const runCheck = async () => {
      try {
        const adminEmail = await checkAdminSetup();
        setIsSetup(adminEmail !== null);
      } catch (err) {
        console.error("Check admin setup error:", err);
        setIsSetup(false); // Default to allowing setup if check fails
      } finally {
        setCheckLoading(false);
      }
    };
    runCheck();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const adminEmail = await checkAdminSetup();
      
      const credential = await signInWithEmailAndPassword(auth, email, password);
      
      // Ensure the logged in email matches the adminEmail
      if (adminEmail && credential.user.email?.toLowerCase() !== adminEmail.toLowerCase()) {
        await signOut(auth);
        throw new Error("Unauthorized: This email is not registered as the administrator.");
      }

      navigate({ to: "/admin" });
    } catch (err: any) {
      console.error("Login error:", err);
      setError(err?.message || "Failed to log in. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      setLoading(false);
      return;
    }

    try {
      // 1. Create firebase auth user
      await createUserWithEmailAndPassword(auth, email, password);
      
      // 2. Set admin email in Realtime Database config
      await setupAdmin(email);
      
      // 3. Seed database with defaults
      await seedDatabase();

      navigate({ to: "/admin" });
    } catch (err: any) {
      console.error("Setup error:", err);
      setError(err?.message || "Failed to register admin. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (checkLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
        <Loader2 className="h-8 w-8 animate-spin text-accent" />
        <p className="mt-4 text-sm text-muted-foreground">Checking setup status...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-md glass rounded-3xl p-8 md:p-10 relative overflow-hidden">
        {/* Glow decoration */}
        <div
          aria-hidden
          className="absolute -right-20 -top-20 -z-10 h-40 w-40 rounded-full blur-[80px]"
          style={{ backgroundColor: "oklch(0.72 0.18 38 / 0.2)" }}
        />

        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.25em] text-accent font-semibold">
            <Sparkles className="h-3 w-3" />
            {isSetup ? "Lumen Portal" : "First Time Setup"}
          </span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
            {isSetup ? "Admin Login" : "Create Admin Account"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {isSetup
              ? "Access your store content manager"
              : "Register the administrator account and seed default data"}
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 p-4 flex gap-3 text-sm text-red-400">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={isSetup ? handleLogin : handleSetup} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-muted-foreground" htmlFor="email">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@lumen.com"
                className="w-full rounded-2xl bg-elevated border border-input pl-11 pr-5 py-3.5 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-xs font-medium text-muted-foreground" htmlFor="password">
              Password
            </label>
            <div className="relative">
              <KeyRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-2xl bg-elevated border border-input pl-11 pr-5 py-3.5 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 rounded-full bg-foreground text-background py-4 text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {isSetup ? "Logging in..." : "Setting up..."}
              </>
            ) : isSetup ? (
              "Log In"
            ) : (
              "Complete Setup & Seed DB"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
