import logoUrl from "@/assets/logo.png";

export function Footer() {
  return (
    <footer className="mt-32 border-t border-border">
      <div className="container-app py-16 grid gap-10 md:grid-cols-4 text-sm">
        <div>
          <div className="flex items-center gap-2 mb-3">
            <img src={logoUrl} alt="Lumen Logo" className="h-6 w-auto object-contain invert" />
          </div>
          <p className="text-muted-foreground max-w-xs">
            Objects designed to last. Made with care, shipped worldwide.
          </p>
        </div>
        {[
          { h: "Shop", l: ["New arrivals", "Best sellers", "Sale", "Gift cards"] },
          { h: "Support", l: ["Contact", "Shipping", "Returns", "FAQ"] },
          { h: "Company", l: ["About", "Journal", "Sustainability", "Press"] },
        ].map((col) => (
          <div key={col.h}>
            <div className="font-medium mb-3">{col.h}</div>
            <ul className="space-y-2 text-muted-foreground">
              {col.l.map((i) => (
                <li key={i}>
                  <a href="#" className="hover:text-foreground transition-colors">
                    {i}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border">
        <div className="container-app py-6 text-xs text-muted-foreground flex flex-wrap gap-2 justify-between">
          <span>© {new Date().getFullYear()} Lumen Goods, Inc.</span>
          <span>Crafted with intention.</span>
        </div>
      </div>
    </footer>
  );
}
