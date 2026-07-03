import { Link } from "@tanstack/react-router";
import { X, Minus, Plus, Trash2 } from "lucide-react";
import { useCart, getCartDetails, formatPrice } from "@/lib/cart-store";

export function CartDrawer() {
  const { isOpen, setOpen, lines, setQty, remove } = useCart();
  const { items, subtotal, shipping, tax, total, count } = getCartDetails(lines);

  return (
    <>
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-50 bg-black/60 backdrop-blur-sm transition-opacity ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
      />
      <aside
        className={`fixed right-0 top-0 z-50 h-full w-full max-w-md bg-surface border-l border-border flex flex-col transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!isOpen}
      >
        <div className="flex items-center justify-between px-6 h-16 border-b border-border">
          <h2 className="font-medium">
            Cart <span className="text-muted-foreground">({count})</span>
          </h2>
          <button
            onClick={() => setOpen(false)}
            aria-label="Close cart"
            className="h-9 w-9 grid place-items-center rounded-full hover:bg-secondary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="h-full grid place-items-center text-center text-sm text-muted-foreground">
              <div>
                <p className="mb-2">Your cart is empty.</p>
                <button
                  onClick={() => setOpen(false)}
                  className="text-foreground underline underline-offset-4 cursor-pointer"
                >
                  Continue shopping
                </button>
              </div>
            </div>
          ) : (
            <ul className="space-y-5">
              {items.map(({ product, quantity }, idx) => (
                <li 
                  key={product.id} 
                  style={{
                    transitionDelay: isOpen ? `${idx * 60}ms` : "0ms",
                    transitionProperty: "opacity, transform",
                    transitionDuration: "500ms",
                    transitionTimingFunction: "var(--ease-premium-out)"
                  }}
                  className={`flex gap-4 ${
                    isOpen 
                      ? "opacity-100 translate-y-0" 
                      : "opacity-0 translate-y-4"
                  }`}
                >
                  <div className="h-20 w-20 shrink-0 rounded-xl overflow-hidden bg-elevated hairline group">
                    <img
                      src={product.image}
                      alt={product.name}
                      width={80}
                      height={80}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate text-foreground">{product.name}</p>
                        <p className="text-xs text-muted-foreground truncate mt-0.5">
                          {product.tagline}
                        </p>
                      </div>
                      <div className="text-sm font-semibold text-foreground">
                        {formatPrice(product.price * quantity)}
                      </div>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center hairline rounded-full">
                        <button
                          aria-label="Decrease"
                          onClick={() => setQty(product.id, quantity - 1)}
                          className="h-8 w-8 grid place-items-center hover:bg-secondary rounded-l-full cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center text-sm font-medium text-foreground">{quantity}</span>
                        <button
                          aria-label="Increase"
                          onClick={() => setQty(product.id, quantity + 1)}
                          className="h-8 w-8 grid place-items-center hover:bg-secondary rounded-r-full cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        onClick={() => remove(product.id)}
                        aria-label="Remove"
                        className="text-muted-foreground hover:text-red-500 p-1 cursor-pointer transition-colors duration-200"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-border px-6 py-5 space-y-3 bg-surface">
            <Row label="Subtotal" value={formatPrice(subtotal)} />
            <Row
              label="Shipping"
              value={shipping === 0 ? "Free" : formatPrice(shipping)}
            />
            <Row label="Tax" value={formatPrice(tax)} />
            <div className="h-px bg-border" />
            <Row label="Total" value={formatPrice(total)} bold />
            <Link
              to="/checkout"
              onClick={() => setOpen(false)}
              className="mt-2 block w-full text-center rounded-full bg-foreground text-background py-3 text-sm font-semibold hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 cursor-pointer shadow-sm"
            >
              Checkout
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div
      className={`flex justify-between text-sm ${
        bold ? "font-semibold text-base" : "text-muted-foreground"
      }`}
    >
      <span>{label}</span>
      <span className={bold ? "text-foreground" : "text-foreground"}>{value}</span>
    </div>
  );
}
