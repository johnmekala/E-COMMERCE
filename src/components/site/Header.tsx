import { Link, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  type User as FirebaseAuthUser
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { getCMSProducts, checkAdminSetup } from "@/lib/db-service";
import { useCart, formatPrice } from "@/lib/cart-store";
import { CATEGORIES, type Product } from "@/lib/products";
import logoUrl from "@/assets/logo.png";
import { 
  Search, 
  ShoppingBag, 
  User as UserIcon, 
  X, 
  Mail, 
  KeyRound, 
  Loader2, 
  LogOut, 
  ShieldCheck, 
  AlertCircle,
  ArrowRight
} from "lucide-react";

export function Header() {
  const count = useCart((s) =>
    s.lines.reduce((a, l) => a + l.quantity, 0),
  );
  const openCart = useCart((s) => s.setOpen);
  const navigate = useNavigate();

  // Authentication State
  const [currentUser, setCurrentUser] = useState<FirebaseAuthUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  // Form inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);

  // Search State
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Custom states for premium animation system
  const [isScrolled, setIsScrolled] = useState(false);
  const [logoMounted, setLogoMounted] = useState(false);
  const [cartBouncing, setCartBouncing] = useState(false);
  const prevCount = useRef(count);

  // Handle scroll trigger for glassmorphic navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 15);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Handle entry animation on mount
  useEffect(() => {
    setLogoMounted(true);
  }, []);

  // Trigger bounce effect on cart quantity increase
  useEffect(() => {
    if (count > prevCount.current) {
      setCartBouncing(true);
      const timer = setTimeout(() => setCartBouncing(false), 500);
      return () => clearTimeout(timer);
    }
    prevCount.current = count;
  }, [count]);

  // Authenticate user check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user && user.email) {
        try {
          const adminEmail = await checkAdminSetup();
          setIsAdmin(adminEmail?.toLowerCase() === user.email.toLowerCase());
        } catch (error) {
          console.error("Error checking admin status:", error);
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Fetch products when search overlay is open
  useEffect(() => {
    if (isSearchOpen) {
      const loadProducts = async () => {
        try {
          const products = await getCMSProducts();
          setAllProducts(products);
        } catch (error) {
          console.error("Failed to load products for search:", error);
        }
      };
      loadProducts();
      // Autofocus the search input
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 80);
    } else {
      setSearchQuery("");
      setSearchResults([]);
    }
  }, [isSearchOpen]);

  // Real-time product search filter
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const query = searchQuery.toLowerCase();
    const filtered = allProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.tagline?.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query)
    );
    setSearchResults(filtered.slice(0, 5)); // Limit to top 5 quick results
  }, [searchQuery, allProducts]);

  // Forms submit
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);

    if (authMode === "register") {
      if (password !== confirmPassword) {
        setAuthError("Passwords do not match.");
        setAuthLoading(false);
        return;
      }
      if (password.length < 6) {
        setAuthError("Password must be at least 6 characters.");
        setAuthLoading(false);
        return;
      }
    }

    try {
      if (authMode === "login") {
        await signInWithEmailAndPassword(auth, email, password);
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
      }
      // Reset form and close
      setIsAuthOpen(false);
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      console.error("Auth error:", err);
      // Clean up common firebase errors
      let errMsg = err.message || "Failed to authenticate.";
      if (err.code === "auth/wrong-password" || err.code === "auth/user-not-found") {
        errMsg = "Incorrect email or password.";
      } else if (err.code === "auth/email-already-in-use") {
        errMsg = "This email is already in use.";
      } else if (err.code === "auth/invalid-email") {
        errMsg = "Invalid email address format.";
      }
      setAuthError(errMsg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setIsUserMenuOpen(false);
      navigate({ to: "/" });
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      navigate({ to: "/shop", search: { q: searchQuery.trim() } });
    }
  };

  const handleAccountClick = () => {
    if (currentUser) {
      setIsUserMenuOpen(!isUserMenuOpen);
    } else {
      setIsAuthOpen(true);
    }
  };

  return (
    <>
      <header className={`sticky top-0 z-40 transition-all duration-500 ${
        isScrolled 
          ? "glass bg-surface/75 backdrop-blur-md shadow-sm border-b border-border py-1" 
          : "bg-transparent border-b border-transparent py-2"
      }`}>
        <div className="container-app flex h-16 items-center gap-8">
          <Link 
            to="/" 
            className={`flex items-center gap-2 font-semibold tracking-tight transition-all duration-700 ease-[var(--ease-premium-out)] ${
              logoMounted ? "opacity-100 translate-y-0 scale-100" : "opacity-0 -translate-y-2 scale-95"
            }`}
          >
            <img src={logoUrl} alt="Lumen Logo" className="h-7 w-auto object-contain invert hover:scale-105 transition-transform duration-300" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <Link
              to="/shop"
              style={{
                transitionDelay: "80ms",
                transitionProperty: "opacity, transform",
                transitionDuration: "500ms",
                transitionTimingFunction: "var(--ease-premium-out)"
              }}
              className={`hover:text-foreground transition-colors link-underline-anim relative group ${
                logoMounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
              }`}
              activeProps={{ className: "text-foreground font-semibold" }}
            >
              Shop all
              <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-accent opacity-0 group-data-[status=active]:opacity-100 transition-opacity shadow-glow" />
            </Link>
            {CATEGORIES.map((c, idx) => (
              <Link
                key={c.id}
                to="/shop"
                search={{ category: c.id }}
                style={{
                  transitionDelay: `${120 + idx * 40}ms`,
                  transitionProperty: "opacity, transform",
                  transitionDuration: "500ms",
                  transitionTimingFunction: "var(--ease-premium-out)"
                }}
                className={`hover:text-foreground transition-colors link-underline-anim relative group ${
                  logoMounted ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
                }`}
                activeProps={{ className: "text-foreground font-semibold" }}
              >
                {c.name}
                <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-accent opacity-0 group-data-[status=active]:opacity-100 transition-opacity shadow-glow" />
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2 relative">
            <button
              aria-label="Search"
              onClick={() => setIsSearchOpen(true)}
              className="h-10 w-10 grid place-items-center rounded-full hover:bg-secondary transition-colors hover:scale-105 active:scale-95 duration-200 cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
            
            <button
              aria-label="Account"
              onClick={handleAccountClick}
              className={`h-10 w-10 grid place-items-center rounded-full hover:bg-secondary transition-colors relative hover:scale-105 active:scale-95 duration-200 cursor-pointer ${
                currentUser ? "text-accent" : ""
              }`}
            >
              <UserIcon className="h-4 w-4" />
              {currentUser && (
                <span className="absolute bottom-2 right-2 h-1.5 w-1.5 rounded-full bg-accent shadow-glow" />
              )}
            </button>

            {/* User Dropdown Menu */}
            {currentUser && (
              <>
                <div 
                  className={`fixed inset-0 z-40 transition-opacity duration-300 ${
                    isUserMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
                  }`} 
                  onClick={() => setIsUserMenuOpen(false)} 
                />
                <div className={`absolute right-0 top-12 w-64 glass rounded-2xl p-3 shadow-xl z-50 transition-all duration-300 origin-top-right ${
                  isUserMenuOpen 
                    ? "opacity-100 scale-100 translate-y-0" 
                    : "opacity-0 scale-95 -translate-y-2 pointer-events-none"
                }`}>
                  <div className="px-3 py-2.5 border-b border-border">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Logged in as</p>
                    <p className="text-sm font-medium text-foreground truncate mt-0.5">{currentUser.email}</p>
                  </div>
                  
                  <div className="p-1 mt-1.5 flex flex-col gap-0.5">
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-accent hover:bg-secondary transition-colors"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        Admin Panel
                      </Link>
                    )}
                    
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-colors text-left w-full cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      Log Out
                    </button>
                  </div>
                </div>
              </>
            )}

            <button
              aria-label={`Cart (${count} items)`}
              onClick={() => openCart(true)}
              className={`relative h-10 w-10 grid place-items-center rounded-full hover:bg-secondary transition-colors hover:scale-105 active:scale-95 duration-200 cursor-pointer ${
                cartBouncing ? "animate-cart-shake text-accent" : ""
              }`}
            >
              <ShoppingBag className="h-4 w-4" />
              {count > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-5 h-5 px-1 rounded-full bg-accent text-accent-foreground text-[10px] font-semibold grid place-items-center shadow-glow">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Authentication Modal */}
      {isAuthOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div 
            className="fixed inset-0 -z-10" 
            onClick={() => setIsAuthOpen(false)} 
          />
          <div className="w-full max-w-md glass rounded-3xl p-6 md:p-8 relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Glow decoration */}
            <div
              aria-hidden
              className="absolute -right-20 -top-20 -z-10 h-40 w-40 rounded-full blur-[80px]"
              style={{ backgroundColor: "oklch(0.72 0.18 38 / 0.15)" }}
            />
            
            <button
              onClick={() => setIsAuthOpen(false)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors p-1.5 rounded-full hover:bg-secondary"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="text-center mb-6">
              <h2 className="text-2xl font-semibold tracking-tight text-foreground">
                {authMode === "login" ? "Welcome Back" : "Create Account"}
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {authMode === "login" 
                  ? "Access your Lumen user account" 
                  : "Sign up for faster checkout and order tracking"}
              </p>
            </div>

            {/* Tabs */}
            <div className="grid grid-cols-2 bg-secondary/50 rounded-xl p-1 mb-5">
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthError(null);
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                  authMode === "login"
                    ? "bg-elevated text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMode("register");
                  setAuthError(null);
                }}
                className={`py-2 text-xs font-semibold rounded-lg transition-colors ${
                  authMode === "register"
                    ? "bg-elevated text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Register
              </button>
            </div>

            {authError && (
              <div className="mb-4 rounded-xl bg-red-500/10 border border-red-500/20 p-3 flex gap-2.5 text-xs text-red-400">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground" htmlFor="auth-email">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-2xl bg-elevated border border-input pl-11 pr-5 py-3 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground" htmlFor="auth-password">
                  Password
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="auth-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-2xl bg-elevated border border-input pl-11 pr-5 py-3 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow"
                  />
                </div>
              </div>

              {authMode === "register" && (
                <div className="flex flex-col gap-1.5 animate-in slide-in-from-top-2 duration-200">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground" htmlFor="confirm-password">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <KeyRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <input
                      id="confirm-password"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-2xl bg-elevated border border-input pl-11 pr-5 py-3 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="mt-3 rounded-full bg-foreground text-background py-3.5 text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
              >
                {authLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {authMode === "login" ? "Signing In..." : "Registering..."}
                  </>
                ) : authMode === "login" ? (
                  "Sign In"
                ) : (
                  "Create Account"
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Instant Search Overlay */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-md flex flex-col animate-in fade-in duration-200">
          <div className="w-full max-w-4xl mx-auto flex flex-col flex-1 px-4 py-8">
            {/* Search Input Bar */}
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-4 border-b border-border pb-6">
              <Search className="h-6 w-6 text-muted-foreground" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, categories, features..."
                className="flex-1 bg-transparent text-xl font-medium outline-none placeholder:text-muted-foreground border-none focus:ring-0 p-0"
              />
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                className="p-2 rounded-full hover:bg-secondary transition-colors"
                aria-label="Close search"
              >
                <X className="h-6 w-6" />
              </button>
            </form>

            {/* Results Section */}
            <div className="flex-1 overflow-y-auto py-8">
              {searchQuery.trim() === "" ? (
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                    Popular Categories
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => (
                      <Link
                        key={c.id}
                        to="/shop"
                        search={{ category: c.id }}
                        onClick={() => setIsSearchOpen(false)}
                        className="px-4 py-2.5 rounded-full text-sm bg-secondary hover:bg-foreground hover:text-background transition-all duration-200 font-medium"
                      >
                        {c.name}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                      Products
                    </h3>
                    
                    {searchResults.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-4">
                        No products match your search. Press enter to search all fields.
                      </p>
                    ) : (
                      <div className="divide-y divide-border">
                        {searchResults.map((p) => (
                          <Link
                            key={p.id}
                            to="/product/$slug"
                            params={{ slug: p.slug }}
                            onClick={() => setIsSearchOpen(false)}
                            className="flex items-center gap-4 py-4 hover:bg-secondary/30 px-3 -mx-3 rounded-2xl transition-colors group"
                          >
                            <img
                              src={p.image}
                              alt={p.name}
                              className="h-14 w-14 rounded-xl object-cover bg-secondary"
                            />
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-foreground group-hover:text-accent transition-colors truncate">
                                {p.name}
                              </h4>
                              <p className="text-xs text-muted-foreground truncate mt-0.5">
                                {p.tagline}
                              </p>
                            </div>
                            <div className="text-sm font-semibold text-foreground">
                              {formatPrice(p.price)}
                            </div>
                            <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  {searchResults.length > 0 && (
                    <div className="pt-4 border-t border-border">
                      <button
                        onClick={handleSearchSubmit}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-accent/80 transition-colors"
                      >
                        See all results for "{searchQuery}"
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
