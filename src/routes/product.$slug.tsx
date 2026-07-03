import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState, useRef } from "react";
import { Star, Truck, Shield, RotateCcw, Check, ArrowRight } from "lucide-react";
import { Layout } from "@/components/site/Layout";
import { ProductCard } from "@/components/site/ProductCard";
import { useCart, formatPrice } from "@/lib/cart-store";
import { getCMSProducts } from "@/lib/db-service";
import { ScrollReveal } from "@/components/site/ScrollReveal";

export const Route = createFileRoute("/product/$slug")({
  loader: async ({ params }) => {
    const products = await getCMSProducts();
    const product = products.find((p) => p.slug === params.slug);
    if (!product) throw notFound();
    return { product, products };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.product.name} — Lumen` },
          { name: "description", content: loaderData.product.tagline },
          { property: "og:title", content: `${loaderData.product.name} — Lumen` },
          { property: "og:description", content: loaderData.product.tagline },
          { property: "og:image", content: loaderData.product.image },
          { name: "twitter:image", content: loaderData.product.image },
        ]
      : [],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <Layout>
      <div className="container-app py-32 text-center">
        <h1 className="text-3xl font-semibold">Product not found</h1>
        <Link
          to="/shop"
          className="mt-6 inline-block underline underline-offset-4"
        >
          Back to shop
        </Link>
      </div>
    </Layout>
  ),
  errorComponent: () => (
    <Layout>
      <div className="container-app py-32 text-center text-muted-foreground">
        Something went wrong loading this product.
      </div>
    </Layout>
  ),
});

function ProductPage() {
  const { product, products } = Route.useLoaderData();
  const add = useCart((s) => s.add);
  const [added, setAdded] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  const related = products.filter(
    (p) => p.id !== product.id && p.category === product.category,
  ).slice(0, 4);

  const handleAddToCart = () => {
    if (imgRef.current) {
      const imgBound = imgRef.current.getBoundingClientRect();
      const cartElement = document.querySelector('button[aria-label*="Cart"]');
      if (cartElement) {
        const cartBound = cartElement.getBoundingClientRect();

        const clone = document.createElement("img");
        clone.src = product.image;
        clone.style.position = "fixed";
        clone.style.left = `${imgBound.left}px`;
        clone.style.top = `${imgBound.top}px`;
        clone.style.width = `${imgBound.width}px`;
        clone.style.height = `${imgBound.height}px`;
        clone.style.borderRadius = "24px";
        clone.style.zIndex = "9999";
        clone.style.pointerEvents = "none";
        clone.style.objectFit = "cover";
        clone.style.transition = "all 0.75s cubic-bezier(0.16, 1, 0.3, 1)";
        
        document.body.appendChild(clone);

        requestAnimationFrame(() => {
          clone.style.left = `${cartBound.left + 8}px`;
          clone.style.top = `${cartBound.top + 8}px`;
          clone.style.width = "16px";
          clone.style.height = "16px";
          clone.style.opacity = "0.15";
          clone.style.transform = "scale(0.1)";
        });

        setTimeout(() => {
          clone.remove();
        }, 800);
      }
    }

    add(product.id, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <Layout>

      <section className="container-app pt-10">
        <div className="text-xs text-muted-foreground">
          <Link to="/" className="hover:text-foreground">Home</Link>
          <span className="mx-2">/</span>
          <Link to="/shop" className="hover:text-foreground">Shop</Link>
          <span className="mx-2">/</span>
          <span className="text-foreground">{product.name}</span>
        </div>
      </section>

      <section className="container-app mt-6 grid md:grid-cols-2 gap-10 lg:gap-16">
        <ScrollReveal variant="fade-in" duration={800} className="rounded-3xl overflow-hidden hairline bg-surface aspect-square">
          <img
            ref={imgRef}
            src={product.image}
            alt={product.name}
            width={1024}
            height={1024}
            fetchPriority="high"
            className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.02] ease-[var(--ease-premium-out)]"
          />
        </ScrollReveal>

        <ScrollReveal variant="fade-up" delay={100} className="flex flex-col">
          {product.badge && (
            <span className="self-start text-[10px] uppercase tracking-[0.2em] text-accent font-semibold">
              {product.badge}
            </span>
          )}
          <h1 className="mt-2 text-4xl md:text-5xl font-semibold tracking-tight text-foreground">
            {product.name}
          </h1>
          <p className="mt-2 text-lg text-muted-foreground">{product.tagline}</p>

          <div className="mt-4 flex items-center gap-3 text-sm text-muted-foreground">
            <div className="flex items-center gap-1 text-accent">
              <Star className="h-4 w-4 fill-current" />
              <span className="text-foreground font-medium">{product.rating}</span>
            </div>
            <span>·</span>
            <span>{product.reviews.toLocaleString()} reviews</span>
            {product.inStock && (
              <>
                <span>·</span>
                <span className="text-foreground">In stock</span>
              </>
            )}
          </div>

          <div className="mt-6 flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-foreground">
              {formatPrice(product.price)}
            </span>
            {product.compareAt && (
              <span className="text-muted-foreground line-through">
                {formatPrice(product.compareAt)}
              </span>
            )}
          </div>

          <p className="mt-6 text-muted-foreground leading-relaxed text-sm">
            {product.description}
          </p>

          <ul className="mt-6 grid grid-cols-2 gap-2">
            {product.features.map((f: string) => (
              <li
                key={f}
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <Check className="h-4 w-4 text-accent shrink-0" />
                {f}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex gap-3">
            <button
              onClick={handleAddToCart}
              className="flex-1 rounded-full bg-foreground text-background py-4 text-sm font-semibold hover:opacity-90 active:scale-97 transition-all cursor-pointer shadow-sm"
            >
              {added ? "Added to cart" : "Add to cart"}
            </button>
            <Link
              to="/checkout"
              onClick={() => add(product.id, 1)}
              className="rounded-full hairline px-6 py-4 text-sm font-semibold hover:bg-secondary active:scale-97 transition-all cursor-pointer"
            >
              Buy now
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-3 gap-3 text-xs text-muted-foreground">
            <Info icon={Truck} label="Free shipping over ₹200" />
            <Info icon={RotateCcw} label="30-day returns" />
            <Info icon={Shield} label="2-year warranty" />
          </div>
        </ScrollReveal>
      </section>

      {related.length > 0 && (
        <section className="container-app mt-24">
          <ScrollReveal variant="fade-up">
            <div className="flex items-end justify-between mb-8">
              <h2 className="text-3xl font-semibold tracking-tight text-foreground">
                You might also like
              </h2>
              <Link
                to="/shop"
                className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground group cursor-pointer"
              >
                View all 
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1 duration-300" />
              </Link>
            </div>
          </ScrollReveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {related.map((p, idx) => (
              <ScrollReveal key={p.id} variant="fade-up" delay={idx * 60} duration={600}>
                <ProductCard product={p} />
              </ScrollReveal>
            ))}
          </div>
        </section>
      )}
    </Layout>
  );
}

function Info({
  icon: Icon,
  label,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <div className="hairline rounded-xl px-3 py-2 flex items-center gap-2">
      <Icon className="h-4 w-4 text-accent shrink-0" />
      <span>{label}</span>
    </div>
  );
}
