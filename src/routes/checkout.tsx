import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Lock } from "lucide-react";
import { Layout } from "@/components/site/Layout";
import { useCart, getCartDetails, formatPrice } from "@/lib/cart-store";

export const Route = createFileRoute("/checkout")({
  head: () => ({
    meta: [{ title: "Checkout — Lumen" }],
  }),
  component: Checkout,
});

function Checkout() {
  const navigate = useNavigate();
  const { lines, clear } = useCart();
  const { items, subtotal, shipping, tax, total } = getCartDetails(lines);
  const [placed, setPlaced] = useState(false);

  if (items.length === 0 && !placed) {
    return (
      <Layout>
        <div className="container-app py-32 text-center">
          <h1 className="text-3xl font-semibold">Your cart is empty</h1>
          <Link
            to="/shop"
            className="mt-6 inline-block rounded-full bg-foreground text-background px-6 py-3 text-sm font-medium"
          >
            Shop the collection
          </Link>
        </div>
      </Layout>
    );
  }

  if (placed) {
    return (
      <Layout>
        <div className="container-app py-32 text-center max-w-md mx-auto">
          <div className="h-14 w-14 mx-auto rounded-full bg-accent text-accent-foreground grid place-items-center">
            <Check className="h-6 w-6" />
          </div>
          <h1 className="mt-6 text-3xl font-semibold tracking-tight">
            Thank you.
          </h1>
          <p className="mt-3 text-muted-foreground">
            Your order has been placed. A confirmation email is on its way.
          </p>
          <Link
            to="/"
            className="mt-8 inline-block rounded-full bg-foreground text-background px-6 py-3 text-sm font-medium"
          >
            Back to home
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <section className="container-app pt-10 pb-24 grid lg:grid-cols-[1fr_420px] gap-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPlaced(true);
            clear();
            setTimeout(() => navigate({ to: "/" }), 4000);
          }}
          className="space-y-10"
        >
          <header>
            <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
              Checkout
            </h1>
            <p className="mt-2 text-muted-foreground text-sm flex items-center gap-2">
              <Lock className="h-3.5 w-3.5" /> Secure, encrypted payment
            </p>
          </header>

          <Section title="Contact">
            <Field label="Email" type="email" name="email" required />
          </Section>

          <Section title="Shipping address">
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="First name" name="firstName" required />
              <Field label="Last name" name="lastName" required />
            </div>
            <Field label="Address" name="address" required />
            <div className="grid sm:grid-cols-3 gap-4">
              <Field label="City" name="city" required />
              <Field label="State" name="state" required />
              <Field label="ZIP" name="zip" required />
            </div>
          </Section>

          <Section title="Payment">
            <Field label="Card number" name="card" placeholder="1234 5678 9012 3456" required />
            <div className="grid grid-cols-2 gap-4">
              <Field label="Expiry" name="exp" placeholder="MM / YY" required />
              <Field label="CVC" name="cvc" placeholder="123" required />
            </div>
            <p className="text-xs text-muted-foreground">
              Demo only — no real charges. Wire Stripe in the next step to take real payments.
            </p>
          </Section>

          <button
            type="submit"
            className="w-full rounded-full bg-foreground text-background py-4 text-sm font-medium hover:opacity-90"
          >
            Pay {formatPrice(total)}
          </button>
        </form>

        <aside className="lg:sticky lg:top-24 self-start glass rounded-2xl p-6 h-fit">
          <h2 className="font-medium mb-4">Order summary</h2>
          <ul className="space-y-4 mb-4">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="flex gap-3 items-center">
                <div className="relative h-14 w-14 rounded-lg overflow-hidden bg-elevated shrink-0">
                  <img
                    src={product.image}
                    alt={product.name}
                    width={56}
                    height={56}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                  <span className="absolute -top-1 -right-1 h-5 min-w-5 px-1 rounded-full bg-foreground text-background text-[10px] font-semibold grid place-items-center">
                    {quantity}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm truncate">{product.name}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {product.tagline}
                  </p>
                </div>
                <span className="text-sm font-medium">
                  {formatPrice(product.price * quantity)}
                </span>
              </li>
            ))}
          </ul>
          <div className="h-px bg-border my-4" />
          <div className="space-y-2 text-sm">
            <Row label="Subtotal" value={formatPrice(subtotal)} />
            <Row
              label="Shipping"
              value={shipping === 0 ? "Free" : formatPrice(shipping)}
            />
            <Row label="Tax" value={formatPrice(tax)} />
          </div>
          <div className="h-px bg-border my-4" />
          <Row label="Total" value={formatPrice(total)} bold />
        </aside>
      </section>
    </Layout>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h2 className="text-sm uppercase tracking-[0.2em] text-muted-foreground">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({
  label,
  ...rest
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="block">
      <span className="block text-xs text-muted-foreground mb-1.5">{label}</span>
      <input
        {...rest}
        className="w-full rounded-xl bg-elevated border border-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring transition-shadow"
      />
    </label>
  );
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div
      className={`flex justify-between ${
        bold ? "text-base font-semibold" : "text-muted-foreground text-sm"
      }`}
    >
      <span>{label}</span>
      <span className="text-foreground">{value}</span>
    </div>
  );
}
