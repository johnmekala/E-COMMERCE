import { database } from "./firebase";
import { ref, set, remove, get } from "firebase/database";
import { DEFAULT_PRODUCTS, type Product } from "./products";

const RTDB_URL = "https://lumen-6137b-default-rtdb.asia-southeast1.firebasedatabase.app";

export interface CMSHomeHero {
  tag: string;
  title1: string;
  title2: string;
  description: string;
  primaryBtnText: string;
  primaryBtnLink: string;
  secondaryBtnText: string;
  secondaryBtnLink: string;
  image: string;
}

export interface CMSValueItem {
  icon: string;
  label: string;
}

export interface CMSEditorial {
  tag: string;
  title: string;
  description: string;
  linkText: string;
  linkUrl: string;
  image: string;
}

export interface CMSNewsletter {
  title: string;
  description: string;
}

export interface CMSCategoryItem {
  id: string;
  name: string;
  image: string;
}

export interface CMSSectionConfig {
  title: string;
  subtitle?: string;
  image?: string;
}

export interface CMSHome {
  hero: CMSHomeHero;
  valueStrip: CMSValueItem[];
  editorial: CMSEditorial;
  newsletter: CMSNewsletter;
  categoriesSection?: {
    title: string;
    items?: Record<string, CMSCategoryItem>;
  };
  bestSellersSection?: CMSSectionConfig;
  newArrivalsSection?: CMSSectionConfig;
}

export interface CMSShop {
  hero: {
    title: string;
    description: string;
  };
}

export interface CMSData {
  config: {
    adminEmail?: string;
  };
  pages: {
    home: CMSHome;
    shop: CMSShop;
  };
  products: Record<string, Product>;
}

// Default content for fallback & seeding
export const DEFAULT_HOME_CONTENT: CMSHome = {
  hero: {
    tag: "New season · Winter '26",
    title1: "Objects designed",
    title2: "to last.",
    description: "A small catalog of considered things — built from honest materials, sold without theatrics.",
    primaryBtnText: "Shop the collection",
    primaryBtnLink: "/shop",
    secondaryBtnText: "Featured: Aurora Pro",
    secondaryBtnLink: "/product/aurora-pro-headphones",
    image: "", // Empty or default local image path
  },
  valueStrip: [
    { icon: "Truck", label: "Free shipping over ₹200" },
    { icon: "Shield", label: "2-year warranty on everything" },
    { icon: "Sparkles", label: "30-day no-fuss returns" },
  ],
  editorial: {
    tag: "Field note",
    title: "Fewer, better things.",
    description: "We launch ~6 products a year. Each one is the version we wanted to own ourselves — designed once, refined endlessly.",
    linkText: "Read the manifesto",
    linkUrl: "/shop",
    image: "",
  },
  newsletter: {
    title: "New work, in your inbox.",
    description: "One email a month. New releases, field notes, no noise.",
  },
  categoriesSection: {
    title: "Shop by category",
    items: {
      audio: { id: "audio", name: "Audio", image: "" },
      wearables: { id: "wearables", name: "Wearables", image: "" },
      workspace: { id: "workspace", name: "Workspace", image: "" },
      home: { id: "home", name: "Home", image: "" },
      apparel: { id: "apparel", name: "Apparel", image: "" },
    }
  },
  bestSellersSection: {
    title: "Best sellers",
    subtitle: "Loved by thousands",
    image: ""
  },
  newArrivalsSection: {
    title: "New arrivals",
    subtitle: "Just dropped",
    image: ""
  }
};

export const DEFAULT_SHOP_CONTENT: CMSShop = {
  hero: {
    title: "The collection",
    description: "Browse the full Lumen collection.",
  },
};

/**
 * Public reads - REST fetches (works identically in SSR/server and browser client)
 */

export async function getCMSData(): Promise<CMSData | null> {
  try {
    const res = await fetch(`${RTDB_URL}/.json`);
    if (!res.ok) throw new Error("Failed to load database JSON");
    const data = await res.json();
    return data;
  } catch (error) {
    console.error("DB Service getCMSData error:", error);
    return null;
  }
}

export async function getCMSProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${RTDB_URL}/products.json`);
    if (!res.ok) throw new Error("Failed to load products");
    const data = await res.json();
    if (!data) return DEFAULT_PRODUCTS;
    const productsArray = (Array.isArray(data) ? data : Object.values(data)) as Product[];
    return productsArray.filter((p) => p !== null && p !== undefined);
  } catch (error) {
    console.error("DB Service getCMSProducts error:", error);
    return DEFAULT_PRODUCTS;
  }
}


export async function getCMSPageContent<T extends "home" | "shop">(
  page: T
): Promise<T extends "home" ? CMSHome : CMSShop> {
  try {
    const res = await fetch(`${RTDB_URL}/pages/${page}.json`);
    if (!res.ok) throw new Error(`Failed to load ${page} page content`);
    const data = await res.json();
    if (!data) {
      return (page === "home" ? DEFAULT_HOME_CONTENT : DEFAULT_SHOP_CONTENT) as any;
    }
    return data;
  } catch (error) {
    console.error(`DB Service getCMSPageContent error for ${page}:`, error);
    return (page === "home" ? DEFAULT_HOME_CONTENT : DEFAULT_SHOP_CONTENT) as any;
  }
}

export async function checkAdminSetup(): Promise<string | null> {
  try {
    const res = await fetch(`${RTDB_URL}/config/adminEmail.json`);
    if (!res.ok) throw new Error("Failed to check admin setup");
    const data = await res.json();
    return data || null;
  } catch (error) {
    console.error("DB Service checkAdminSetup error:", error);
    return null;
  }
}

/**
 * Admin writes - Browser client SDK (only executed in client interactions)
 */

export async function saveProduct(product: Product): Promise<void> {
  const productRef = ref(database, `products/${product.id}`);
  await set(productRef, product);
}

export async function deleteProduct(productId: string): Promise<void> {
  const productRef = ref(database, `products/${productId}`);
  await remove(productRef);
}

export async function savePageContent<T extends "home" | "shop">(
  page: T,
  content: T extends "home" ? CMSHome : CMSShop
): Promise<void> {
  const pageRef = ref(database, `pages/${page}`);
  await set(pageRef, content);
}

export async function setupAdmin(email: string): Promise<void> {
  const adminRef = ref(database, "config/adminEmail");
  await set(adminRef, email);
}

export async function seedDatabase(): Promise<void> {
  const rootRef = ref(database, "/");
  const productsMap: Record<string, Product> = {};
  DEFAULT_PRODUCTS.forEach((p) => {
    productsMap[p.id] = p;
  });

  const initialData = {
    pages: {
      home: DEFAULT_HOME_CONTENT,
      shop: DEFAULT_SHOP_CONTENT,
    },
    products: productsMap,
  };

  // Seed everything except config (which retains the adminEmail if set)
  const pagesRef = ref(database, "pages");
  const productsRef = ref(database, "products");
  
  await set(pagesRef, initialData.pages);
  await set(productsRef, initialData.products);
}
