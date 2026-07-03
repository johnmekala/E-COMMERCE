import { createFileRoute, Link, Outlet, useNavigate, useLocation } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Layout } from "@/components/site/Layout";
import { LayoutDashboard, ShoppingBag, FileText, LogOut, ArrowLeft, Loader2 } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
      
      // If not logged in and not already on the login page, redirect to login
      if (!u && location.pathname !== "/admin/login") {
        navigate({ to: "/admin/login" });
      }
    });

    return () => unsubscribe();
  }, [navigate, location.pathname]);

  if (loading) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] flex-col items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
          <p className="mt-4 text-sm text-muted-foreground">Authenticating admin...</p>
        </div>
      </Layout>
    );
  }

  // If not logged in and we are on the login page, just show the login view
  if (!user && location.pathname === "/admin/login") {
    return <Outlet />;
  }

  // If not logged in and not on login page, show nothing (redirecting)
  if (!user) {
    return null;
  }

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate({ to: "/admin/login" });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const navItems = [
    { to: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/products", label: "Products", icon: ShoppingBag },
    { to: "/admin/pages", label: "Pages Content", icon: FileText },
  ];

  return (
    <Layout>
      <div className="container-app py-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar */}
        <aside className="md:col-span-1 flex flex-col gap-6">
          <div className="glass rounded-2xl p-6 flex flex-col gap-6">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-accent">Lumen CMS</div>
              <h2 className="text-lg font-semibold tracking-tight mt-1 text-foreground">Control Panel</h2>
              <p className="text-xs text-muted-foreground mt-1 truncate">{user.email}</p>
            </div>

            <nav className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.to;
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? "bg-foreground text-background"
                        : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="h-px bg-border" />

            <div className="flex flex-col gap-2">
              <Link
                to="/"
                className="flex items-center gap-3 px-4 py-2 rounded-xl text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Store
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-2 rounded-xl text-sm text-red-400 hover:bg-red-500/10 transition-colors text-left w-full"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        </aside>

        {/* CMS Page Content */}
        <main className="md:col-span-3">
          <Outlet />
        </main>
      </div>
    </Layout>
  );
}
