import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Truck, Shield, Sparkles } from "lucide-react";
import heroImg from "@/assets/hero.jpg";
import { Layout } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { CATEGORIES, setDynamicProducts } from "@/lib/products";
import { getCMSProducts, getCMSPageContent } from "@/lib/db-service";
import { useEffect, useState, useRef } from "react";
import { ScrollReveal } from "@/components/site/ScrollReveal";

export const Route = createFileRoute("/")({
  loader: async () => {
    const products = await getCMSProducts();
    const homePage = await getCMSPageContent("home");
    return { products, homePage };
  },
  head: () => ({
    meta: [
      { title: "Lumen — Objects designed to last" },
      { name: "description", content: "Premium everyday objects. Audio, wearables, workspace, home." },
    ],
  }),
  component: Home,
});

function Home() {
  const { products: dbProducts = [], homePage } = Route.useLoaderData();

  useEffect(() => {
    if (dbProducts.length > 0) {
      setDynamicProducts(dbProducts);
    }
  }, [dbProducts]);

  const hero = homePage?.hero;
  const editorial = homePage?.editorial;
  const newsletter = homePage?.newsletter;

  const bestSellers = dbProducts.slice(0, 4);
  const newArrivals = dbProducts.slice(2, 6);

  // Parallax tracking states for 3D Hero image
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const heroCardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!heroCardRef.current) return;
    const rect = heroCardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setCoords({ x, y });
  };

  const handleMouseLeave = () => {
    setCoords({ x: 0, y: 0 });
  };

  return (
    <Layout>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage: `radial-gradient(60% 80% at 70% 40%, oklch(0.72 0.18 38 / 0.18) 0%, transparent 60%)`,
          }}
        />
        {/* Floating particles in background */}
        <div 
          aria-hidden 
          className="absolute top-1/4 left-10 h-72 w-72 rounded-full bg-accent/5 blur-[80px] -z-10 pointer-events-none"
          style={{
            animation: "particle-move 20s infinite alternate ease-in-out"
          }}
        />
        <div 
          aria-hidden 
          className="absolute bottom-1/4 right-10 h-96 w-96 rounded-full bg-primary/5 blur-[100px] -z-10 pointer-events-none"
          style={{
            animation: "particle-move 28s infinite alternate-reverse ease-in-out"
          }}
        />
        <div className="container-app pt-16 pb-24 md:pt-24 md:pb-32 grid md:grid-cols-2 gap-12 items-center">
          <div className="flex flex-col gap-1">
            <ScrollReveal variant="fade-up" delay={50} duration={600}>
              <span className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-accent font-semibold">
                <Sparkles className="h-3 w-3" />
                {hero?.tag || "New season · Winter '26"}
              </span>
            </ScrollReveal>
            
            <ScrollReveal variant="fade-up" delay={150} duration={750}>
              <h1 className="mt-4 text-5xl md:text-7xl font-semibold tracking-tight text-balance leading-[1.02] text-foreground">
                {hero?.title1 || "Objects designed"}
                <br />
                <span className="text-muted-foreground">{hero?.title2 || "to last."}</span>
              </h1>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={250} duration={750}>
              <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-md text-balance leading-relaxed">
                {hero?.description || "A small catalog of considered things — built from honest materials, sold without theatrics."}
              </p>
            </ScrollReveal>

            <ScrollReveal variant="fade-up" delay={350} duration={750}>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={(hero?.primaryBtnLink || "/shop") as any}
                  className="inline-flex items-center gap-2 rounded-full bg-foreground text-background px-6 py-3.5 text-sm font-semibold hover:scale-105 active:scale-95 duration-200 transition-transform shadow-glow cursor-pointer"
                >
                  {hero?.primaryBtnText || "Shop the collection"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
                {hero?.secondaryBtnLink && (
                  hero.secondaryBtnLink.startsWith("/product/") ? (
                    <Link
                      to="/product/$slug"
                      params={{ slug: hero.secondaryBtnLink.replace("/product/", "") }}
                      className="inline-flex items-center gap-2 rounded-full hairline px-6 py-3.5 text-sm font-semibold hover:bg-secondary hover:scale-105 active:scale-95 duration-200 transition-all cursor-pointer"
                    >
                      {hero.secondaryBtnText || "Featured"}
                    </Link>
                  ) : (
                    <Link
                      to={hero.secondaryBtnLink as any}
                      className="inline-flex items-center gap-2 rounded-full hairline px-6 py-3.5 text-sm font-semibold hover:bg-secondary hover:scale-105 active:scale-95 duration-200 transition-all cursor-pointer"
                    >
                      {hero.secondaryBtnText || "Featured"}
                    </Link>
                  )
                )}
              </div>
            </ScrollReveal>
          </div>
          
          <div className="relative">
            <ScrollReveal variant="scale-up" delay={200} duration={900}>
              <div 
                ref={heroCardRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                style={{
                  transform: coords.x !== 0 || coords.y !== 0 
                    ? `perspective(1000px) rotateY(${coords.x * 15}deg) rotateX(${-coords.y * 15}deg) scale3d(1.02, 1.02, 1.02)` 
                    : "perspective(1000px) rotateY(0deg) rotateX(0deg) scale3d(1, 1, 1)",
                  transition: coords.x === 0 && coords.y === 0 ? "transform 0.6s var(--ease-premium-out)" : "none",
                }}
                className="aspect-[4/5] md:aspect-square rounded-3xl overflow-hidden hairline bg-surface shadow-card animate-float-3d cursor-pointer"
              >
                <img
                  src={hero?.image || heroImg}
                  alt="Featured product"
                  width={1920}
                  height={1280}
                  fetchPriority="high"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* Value strip */}
      <section className="container-app">
        <ScrollReveal variant="fade-in" delay={300} duration={1000}>
          <div className="glass rounded-2xl px-6 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm shadow-sm">
            {(homePage?.valueStrip || [
              { icon: Truck, label: "Free shipping over ₹200" },
              { icon: Shield, label: "2-year warranty on everything" },
              { icon: Sparkles, label: "30-day no-fuss returns" },
            ]).map((item: any, idx: number) => {
              const iconMap: Record<string, any> = { Truck, Shield, Sparkles };
              const Icon = typeof item.icon === "string" ? (iconMap[item.icon] || Sparkles) : item.icon;
              return (
                <div key={idx} className="flex items-center gap-3 group hover:scale-[1.01] transition-transform duration-300">
                  <Icon className="h-4 w-4 text-accent animate-pulse-soft" />
                  <span className="text-muted-foreground">{item.label}</span>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
      </section>

      {/* Categories */}
      <section className="container-app mt-24">
        <ScrollReveal variant="fade-up">
          <div className="flex items-end justify-between mb-8">
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-foreground">
              {homePage?.categoriesSection?.title || "Shop by category"}
            </h2>
          </div>
        </ScrollReveal>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {CATEGORIES.map((c, idx) => {
            const customItem = homePage?.categoriesSection?.items?.[c.id];
            const categoryName = customItem?.name || c.name;
            const categoryImage = customItem?.image || c.image;
            
            return (
              <ScrollReveal key={c.id} variant="scale-up" delay={idx * 60} duration={600}>
                <Link
                  to="/shop"
                  search={{ category: c.id }}
                  className="group relative aspect-[5/6] rounded-2xl overflow-hidden hairline bg-surface flex items-end p-5 transition-all duration-300 hover:scale-[1.03] hover:shadow-lg cursor-pointer"
                >
                  {/* Background Image */}
                  <img 
                    src={categoryImage} 
                    alt={categoryName} 
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-premium-out)] group-hover:scale-105"
                    loading="lazy"
                  />
                  
                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent transition-opacity duration-300 group-hover:from-black/70 z-10" />
                  
                  {/* Shine Sweep */}
                  <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/10 to-transparent group-hover:animate-[shine-sweep_1.2s_var(--ease-premium-out)] z-20 pointer-events-none" />

                  {/* Content Overlay */}
                  <div className="relative z-30 w-full flex items-center">
                    <span className="text-sm font-semibold text-white transition-transform group-hover:translate-x-1 duration-300">{categoryName}</span>
                    <ArrowRight className="ml-auto h-4 w-4 -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300 text-white shrink-0" />
                  </div>
                </Link>
              </ScrollReveal>
            );
          })}
        </div>
      </section>

      {/* Best sellers */}
      <Section 
        title={homePage?.bestSellersSection?.title || "Best sellers"} 
        subtitle={homePage?.bestSellersSection?.subtitle || "Loved by thousands"}
        image={homePage?.bestSellersSection?.image}
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((p, idx) => (
            <ScrollReveal key={p.id} variant="fade-up" delay={idx * 70} duration={700}>
              <ProductCard product={p} />
            </ScrollReveal>
          ))}
        </div>
      </Section>

      {/* Editorial split */}
      <section className="container-app mt-24">
        <ScrollReveal variant="fade-up" duration={800}>
          <div className="rounded-3xl overflow-hidden hairline bg-surface grid md:grid-cols-2 shadow-sm">
            <div className="p-10 md:p-14 flex flex-col justify-center">
              <span className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
                {editorial?.tag || "Field note"}
              </span>
              <h3 className="mt-3 text-3xl md:text-4xl font-semibold tracking-tight text-balance text-foreground leading-tight">
                {editorial?.title || "Fewer, better things."}
              </h3>
              <p className="mt-4 text-muted-foreground max-w-md leading-relaxed text-sm">
                {editorial?.description || "We launch ~6 products a year. Each one is the version we wanted to own ourselves — designed once, refined endlessly."}
              </p>
              {editorial?.linkText && (
                <Link
                  to={(editorial.linkUrl || "/shop") as any}
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent hover:text-accent/80 transition-colors w-fit group cursor-pointer"
                >
                  {editorial.linkText} 
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 duration-300" />
                </Link>
              )}
            </div>
            <div className="aspect-[4/3] md:aspect-auto bg-elevated overflow-hidden group">
              <img
                src={editorial?.image || heroImg}
                alt=""
                loading="lazy"
                width={1920}
                height={1280}
                className="h-full w-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* New arrivals */}
      <Section 
        title={homePage?.newArrivalsSection?.title || "New arrivals"} 
        subtitle={homePage?.newArrivalsSection?.subtitle || "Just dropped"}
        image={homePage?.newArrivalsSection?.image}
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {newArrivals.map((p, idx) => (
            <ScrollReveal key={p.id} variant="fade-up" delay={idx * 70} duration={700}>
              <ProductCard product={p} />
            </ScrollReveal>
          ))}
        </div>
      </Section>

      {/* Newsletter */}
      <section className="container-app mt-24">
        <ScrollReveal variant="scale-up" duration={800}>
          <div className="glass rounded-3xl p-10 md:p-14 text-center relative overflow-hidden shadow-sm">
            <div
              aria-hidden
              className="absolute -left-20 -bottom-20 -z-10 h-40 w-40 rounded-full blur-[80px]"
              style={{ backgroundColor: "oklch(0.65 0.18 50 / 0.08)" }}
            />
            
            <h3 className="text-3xl md:text-4xl font-semibold tracking-tight text-balance text-foreground leading-tight">
              {newsletter?.title || "New work, in your inbox."}
            </h3>
            <p className="mt-3 text-sm text-muted-foreground max-w-sm mx-auto">
              {newsletter?.description || "One email a month. New releases, field notes, no noise."}
            </p>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="mt-6 mx-auto max-w-md flex gap-2"
            >
              <input
                type="email"
                required
                placeholder="you@domain.com"
                className="flex-1 rounded-full bg-elevated px-5 py-3 text-sm outline-none ring-0 border border-input focus:border-accent/40 focus:ring-2 focus:ring-accent/15 transition-all duration-300"
              />
              <button className="rounded-full bg-foreground text-background px-6 py-3 text-sm font-semibold hover:opacity-90 hover:scale-102 active:scale-98 transition-all duration-200 cursor-pointer shadow-sm">
                Subscribe
              </button>
            </form>
          </div>
        </ScrollReveal>
      </section>
    </Layout>
  );
}

function Section({
  title,
  subtitle,
  image,
  children,
}: {
  title: string;
  subtitle?: string;
  image?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="container-app mt-24">
      <ScrollReveal variant="fade-up">
        {image ? (
          <div className="relative aspect-[21/9] w-full rounded-3xl overflow-hidden hairline bg-surface mb-8 shadow-sm group">
            {/* Background image zoom */}
            <img 
              src={image} 
              alt={title} 
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-[var(--ease-premium-out)] group-hover:scale-103" 
            />
            
            {/* Linear overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent z-10" />
            
            {/* Content overlay */}
            <div className="absolute bottom-6 left-6 md:bottom-8 md:left-8 z-20 text-white flex flex-col gap-1">
              {subtitle && (
                <div className="text-xs uppercase tracking-[0.2em] font-semibold opacity-90">
                  {subtitle}
                </div>
              )}
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight leading-tight">{title}</h2>
            </div>
            
            {/* View all overlay top-right */}
            <Link
              to="/shop"
              className="absolute top-6 right-6 md:top-8 md:right-8 z-20 inline-flex items-center gap-2 rounded-full glass bg-white/10 hover:bg-white/20 text-white text-xs font-semibold px-4 py-2 transition-all group/btn"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-1 duration-300" />
            </Link>
          </div>
        ) : (
          <div className="flex items-end justify-between mb-8 gap-4">
            <div>
              {subtitle && (
                <div className="text-xs uppercase tracking-[0.2em] text-accent font-semibold">
                  {subtitle}
                </div>
              )}
              <h2 className="mt-2 text-3xl md:text-4xl font-semibold tracking-tight text-foreground">
                {title}
              </h2>
            </div>
            <Link
              to="/shop"
              className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors group cursor-pointer"
            >
              View all 
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 duration-300" />
            </Link>
          </div>
        )}
      </ScrollReveal>
      {children}
    </section>
  );
}
