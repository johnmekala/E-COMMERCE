import { createFileRoute, Link } from "@tanstack/react-router";
import { Layout } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { CATEGORIES } from "@/lib/products";
import { getCMSProducts, getCMSPageContent } from "@/lib/db-service";
import { ScrollReveal } from "@/components/site/ScrollReveal";

type Search = { category?: string; sort?: "featured" | "price-asc" | "price-desc"; q?: string };

export const Route = createFileRoute("/shop")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    category: typeof s.category === "string" ? s.category : undefined,
    sort:
      s.sort === "price-asc" || s.sort === "price-desc" || s.sort === "featured"
        ? s.sort
        : undefined,
    q: typeof s.q === "string" ? s.q : undefined,
  }),
  loader: async () => {
    const products = await getCMSProducts();
    const shopPage = await getCMSPageContent("shop");
    return { products, shopPage };
  },
  head: () => ({
    meta: [
      { title: "Shop — Lumen" },
      { name: "description", content: "Browse the full Lumen collection." },
    ],
  }),
  component: Shop,
});

function Shop() {
  const { category, sort, q } = Route.useSearch();
  const { products: dbProducts = [], shopPage } = Route.useLoaderData();

  const activeCat = CATEGORIES.find((c) => c.id === category);


  let products = category
    ? dbProducts.filter((p) => p.category === category)
    : dbProducts;

  if (q) {
    const query = q.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.tagline?.toLowerCase().includes(query) ||
        p.description?.toLowerCase().includes(query)
    );
  }

  if (sort === "price-asc") products = [...products].sort((a, b) => a.price - b.price);
  if (sort === "price-desc") products = [...products].sort((a, b) => b.price - a.price);


  return (
    <Layout>
      <section className="container-app pt-12 pb-6">
        <ScrollReveal variant="fade-up" duration={600}>
          <div className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
            {activeCat ? activeCat.name : "All products"}
          </div>
          <h1 className="mt-2 text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
            {activeCat ? activeCat.name : (shopPage?.hero?.title || "The collection")}
          </h1>
          {shopPage?.hero?.description && !activeCat && (
            <p className="mt-2 text-sm text-muted-foreground max-w-xl">
              {shopPage.hero.description}
            </p>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            {products.length} {products.length === 1 ? "product" : "products"}
          </p>
        </ScrollReveal>
      </section>

      <section className="container-app pb-24">
        <ScrollReveal variant="fade-in" delay={100} duration={700}>
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <Link
              to="/shop"
              search={{}}
              className={`px-4 py-2 rounded-full text-xs font-semibold hairline transition-all hover:scale-102 cursor-pointer ${
                !category 
                  ? "bg-foreground text-background shadow-sm" 
                  : "hover:bg-secondary text-muted-foreground hover:text-foreground"
              }`}
            >
              All
            </Link>
            {CATEGORIES.map((c) => (
              <Link
                key={c.id}
                to="/shop"
                search={{ category: c.id }}
                className={`px-4 py-2 rounded-full text-xs font-semibold hairline transition-all hover:scale-102 cursor-pointer ${
                  category === c.id
                    ? "bg-foreground text-background shadow-sm"
                    : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                }`}
              >
                {c.name}
              </Link>
            ))}
            <div className="ml-auto">
              <select
                value={sort ?? "featured"}
                onChange={(e) => {
                  const v = e.target.value as Search["sort"];
                  window.history.replaceState(
                    null,
                    "",
                    `?${new URLSearchParams({
                      ...(category ? { category } : {}),
                      ...(v && v !== "featured" ? { sort: v } : {}),
                    }).toString()}`,
                  );
                  location.reload();
                }}
                className="bg-elevated border border-input rounded-full px-4 py-2 text-xs font-semibold outline-none cursor-pointer hover:bg-secondary focus:border-accent/40 transition-colors"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </ScrollReveal>

        {products.length === 0 ? (
          <ScrollReveal variant="scale-up" delay={200}>
            <div className="flex flex-col items-center justify-center py-20 text-center glass rounded-3xl border border-dashed border-border/60">
              <p className="text-lg font-semibold text-foreground">No products found</p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs mx-auto">Try adjusting your search or filters to find what you're looking for.</p>
            </div>
          </ScrollReveal>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((p, idx) => (
              <ScrollReveal key={p.id} variant="fade-up" delay={idx * 50} duration={600}>
                <ProductCard product={p} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </section>
    </Layout>
  );
}
