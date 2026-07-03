import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCMSProducts, seedDatabase, getCMSData } from "@/lib/db-service";
import { ShoppingBag, RefreshCw, Layers, Database, ShieldAlert, Sparkles, Loader2, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const queryClient = useQueryClient();
  const [seeding, setSeeding] = useState(false);
  const [success, setSuccess] = useState(false);

  const { data: products = [], isLoading: productsLoading } = useQuery({
    queryKey: ["cms-products"],
    queryFn: getCMSProducts,
  });

  const { data: rawDb, isLoading: dbLoading } = useQuery({
    queryKey: ["cms-raw-db"],
    queryFn: getCMSData,
  });

  const handleReseed = async () => {
    if (!confirm("Are you sure you want to restore all defaults? This will overwrite existing custom products and page contents with defaults.")) {
      return;
    }
    setSeeding(true);
    setSuccess(false);
    try {
      await seedDatabase();
      // Invalidate queries to refresh values
      await queryClient.invalidateQueries({ queryKey: ["cms-products"] });
      await queryClient.invalidateQueries({ queryKey: ["cms-raw-db"] });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("Reseed database error:", error);
      alert("Failed to seed database. Check console for details.");
    } finally {
      setSeeding(false);
    }
  };

  const categories = Array.from(new Set(products.filter(Boolean).map((p) => p.category)));

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1">Overview of your storefront content and products</p>
        </div>
      </div>

      {/* Grid of stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass rounded-2xl p-6 flex items-center gap-4">
          <div className="p-3 bg-accent/10 text-accent rounded-xl">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Total Products</div>
            <div className="text-2xl font-semibold mt-1">
              {productsLoading ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : products.length}
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 flex items-center gap-4">
          <div className="p-3 bg-accent/10 text-accent rounded-xl">
            <Layers className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Active Categories</div>
            <div className="text-2xl font-semibold mt-1">
              {productsLoading ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : categories.length}
            </div>
          </div>
        </div>

        <div className="glass rounded-2xl p-6 flex items-center gap-4">
          <div className="p-3 bg-accent/10 text-accent rounded-xl">
            <Database className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs text-muted-foreground">Database Nodes</div>
            <div className="text-2xl font-semibold mt-1">
              {dbLoading ? <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /> : rawDb ? Object.keys(rawDb).length : 0}
            </div>
          </div>
        </div>
      </div>

      {/* Database control card */}
      <div className="glass rounded-3xl p-6 md:p-8 relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex gap-4">
            <div className="p-3.5 bg-red-500/10 text-red-400 rounded-2xl h-fit">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-foreground">Reset & Seed Store Data</h3>
              <p className="text-sm text-muted-foreground mt-1 max-w-lg">
                Re-seeds the Firebase database with the default products list and standard page sections. This is useful to restore the system to a clean, structured state.
              </p>
            </div>
          </div>

          <button
            onClick={handleReseed}
            disabled={seeding}
            className="w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 text-red-400 px-6 py-3 text-sm font-semibold hover:bg-red-500/25 transition-colors disabled:opacity-50"
          >
            {seeding ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Seeding...
              </>
            ) : success ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-green-400" />
                Completed!
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4" />
                Restore Defaults
              </>
            )}
          </button>
        </div>
      </div>

      {/* Guide card */}
      <div className="glass rounded-3xl p-6 md:p-8 flex flex-col md:flex-row gap-8">
        <div className="flex-1 flex flex-col gap-3">
          <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.2em] text-accent font-semibold">
            <Sparkles className="h-3.5 w-3.5" />
            Quick Guide
          </span>
          <h3 className="text-xl font-semibold">How to manage your store content</h3>
          <ul className="text-sm text-muted-foreground space-y-3 mt-2 list-disc list-inside">
            <li>
              Go to <Link to="/admin/products" className="underline hover:text-foreground">Products</Link> to manage the catalog. You can edit names, descriptions, tags, features, prices, and upload custom images directly using the built-in Cloudinary file uploader.
            </li>
            <li>
              Navigate to <Link to="/admin/pages" className="underline hover:text-foreground">Pages Content</Link> to edit text copy (Heros, taglines, editorial stories, buttons) and change images on the home page.
            </li>
            <li>
              Any changes made in this CMS are saved directly to Firebase Realtime Database and are reflected instantly on the storefront in real-time.
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
