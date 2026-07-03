import { Link } from "@tanstack/react-router";
import { type Product } from "@/lib/products";
import { formatPrice } from "@/lib/cart-store";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to="/product/$slug"
      params={{ slug: product.slug }}
      className="group block hover-lift rounded-2xl p-2 -m-2 transition-all duration-300 cursor-pointer"
    >
      <div className="relative aspect-square overflow-hidden rounded-2xl bg-surface hairline">
        {/* Shine Sweep Overlay */}
        <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-[shine-sweep_1.2s_var(--ease-premium-out)] z-10 pointer-events-none" />
        
        {product.badge && (
          <span className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-full text-[10px] uppercase tracking-wider font-semibold bg-background/75 backdrop-blur text-foreground shadow-sm">
            {product.badge}
          </span>
        )}
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          width={1024}
          height={1024}
          className="h-full w-full object-cover transition-transform duration-700 ease-[var(--ease-premium-out)] group-hover:scale-103"
        />
        
        {/* Quick View Slide-up Overlay */}
        <div className="absolute inset-x-0 bottom-3 flex justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-350 ease-[var(--ease-premium-out)] z-20">
          <span className="bg-foreground text-background px-4 py-2 rounded-full text-xs font-semibold shadow-md backdrop-blur-md">
            View Details
          </span>
        </div>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-sm font-medium truncate text-foreground group-hover:text-accent transition-colors duration-300">{product.name}</h3>
          <p className="text-xs text-muted-foreground truncate mt-0.5">
            {product.tagline}
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-sm font-semibold text-foreground group-hover:scale-[1.03] transition-transform duration-300">
            {formatPrice(product.price)}
          </div>
          {product.compareAt && (
            <div className="text-xs text-muted-foreground line-through mt-0.5">
              {formatPrice(product.compareAt)}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
