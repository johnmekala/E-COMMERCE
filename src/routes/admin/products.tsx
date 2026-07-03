import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCMSProducts, saveProduct, deleteProduct } from "@/lib/db-service";
import { uploadImageToServer } from "@/lib/cloudinary-server";
import { type Product, CATEGORIES } from "@/lib/products";
import { 
  Plus, Edit, Trash2, Search, Image as ImageIcon, Loader2, X, Check,
  AlertCircle, ChevronRight, CheckSquare, Square
} from "lucide-react";

export const Route = createFileRoute("/admin/products")({
  component: AdminProducts,
});

function AdminProducts() {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Form states
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [tagline, setTagline] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState(0);
  const [compareAt, setCompareAt] = useState<number | undefined>(undefined);
  const [category, setCategory] = useState<Product["category"]>("audio");
  const [rating, setRating] = useState(5.0);
  const [reviews, setReviews] = useState(0);
  const [inStock, setInStock] = useState(true);
  const [badge, setBadge] = useState("");
  const [features, setFeatures] = useState<string[]>([]);
  const [featureInput, setFeatureInput] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Fetch products
  const { data: products = [], isLoading } = useQuery({
    queryKey: ["cms-products"],
    queryFn: getCMSProducts,
  });

  // Mutation for saving
  const saveMutation = useMutation({
    mutationFn: saveProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cms-products"] });
      closeModal();
    },
    onError: (err: any) => {
      setFormError(err?.message || "Failed to save product.");
    }
  });

  // Mutation for deleting
  const deleteMutation = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cms-products"] });
    },
    onError: (err: any) => {
      alert(err?.message || "Failed to delete product.");
    }
  });

  const openAddModal = () => {
    setEditingProduct(null);
    setName("");
    setSlug("");
    setTagline("");
    setDescription("");
    setPrice(0);
    setCompareAt(undefined);
    setCategory("audio");
    setRating(5.0);
    setReviews(0);
    setInStock(true);
    setBadge("");
    setFeatures([]);
    setImageUrl("");
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setSlug(p.slug);
    setTagline(p.tagline);
    setDescription(p.description);
    setPrice(p.price);
    setCompareAt(p.compareAt);
    setCategory(p.category);
    setRating(p.rating);
    setReviews(p.reviews);
    setInStock(p.inStock);
    setBadge(p.badge || "");
    setFeatures(p.features || []);
    setImageUrl(p.image);
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
    setFormError(null);
  };

  // Auto-generate slug from name
  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingProduct) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
      );
    }
  };

  const addFeature = () => {
    if (featureInput.trim()) {
      setFeatures([...features, featureInput.trim()]);
      setFeatureInput("");
    }
  };

  const removeFeature = (idx: number) => {
    setFeatures(features.filter((_, i) => i !== idx));
  };

  // Cloudinary image upload handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setFormError(null);

    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64 = reader.result as string;
        try {
          // Call secure server function
          const result = await uploadImageToServer(base64);
          setImageUrl(result.secure_url);
        } catch (uploadErr: any) {
          setFormError(uploadErr?.message || "Failed to upload image.");
        } finally {
          setUploading(false);
        }
      };
      reader.onerror = () => {
        setFormError("Failed to read selected file.");
        setUploading(false);
      };
    } catch (err) {
      console.error(err);
      setFormError("Error processing file upload.");
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) return setFormError("Product name is required.");
    if (!slug.trim()) return setFormError("Product slug is required.");
    if (price <= 0) return setFormError("Price must be greater than 0.");
    if (!imageUrl.trim()) return setFormError("Product image is required.");

    // Generate unique ID if new, or preserve if editing
    const id = editingProduct ? editingProduct.id : Date.now().toString();

    const productPayload: Product = {
      id,
      slug,
      name,
      tagline,
      description,
      price,
      compareAt: compareAt || undefined,
      category,
      rating,
      reviews,
      inStock,
      badge: badge.trim() ? badge : undefined,
      features,
      image: imageUrl,
    };

    saveMutation.mutate(productPayload);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete ${name}?`)) {
      deleteMutation.mutate(id);
    }
  };

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.slug.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.tagline.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Products Catalog</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage, add, and delete products shown on the store</p>
        </div>
        <button
          onClick={openAddModal}
          className="rounded-full bg-foreground text-background px-5 py-3 text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name, slug or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-full bg-elevated border border-input pl-11 pr-5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="bg-elevated border border-input rounded-full px-5 py-2.5 text-sm outline-none cursor-pointer"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* Products list */}
      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="glass rounded-3xl p-12 text-center text-muted-foreground">
          No products found matching your search.
        </div>
      ) : (
        <div className="glass rounded-3xl overflow-hidden overflow-x-auto hairline border-collapse">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-border bg-elevated/40 text-muted-foreground text-xs uppercase tracking-wider font-semibold">
                <th className="p-4 pl-6">Product</th>
                <th className="p-4">Category</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredProducts.map((p) => (
                <tr key={p.id} className="hover:bg-elevated/20 transition-colors group">
                  <td className="p-4 pl-6 flex items-center gap-4">
                    <div className="h-12 w-12 rounded-xl overflow-hidden hairline shrink-0 bg-surface">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div>
                      <div className="font-medium text-foreground">{p.name}</div>
                      <div className="text-xs text-muted-foreground mt-0.5 max-w-[200px] truncate">
                        {p.tagline}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 capitalize text-muted-foreground">{p.category}</td>
                  <td className="p-4 font-medium">
                    ₹{p.price}
                    {p.compareAt && (
                      <span className="text-muted-foreground line-through text-xs ml-1.5">
                        ₹{p.compareAt}
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    {p.inStock ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-500/10 text-green-400 px-2.5 py-0.5 text-xs font-medium">
                        In Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-500/10 text-red-400 px-2.5 py-0.5 text-xs font-medium">
                        Out of Stock
                      </span>
                    )}
                  </td>
                  <td className="p-4 pr-6 text-right">
                    <div className="flex items-center justify-end gap-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEditModal(p)}
                        className="p-2 text-muted-foreground hover:text-foreground hover:bg-secondary rounded-xl transition-colors"
                        title="Edit Product"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id, p.name)}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-colors"
                        title="Delete Product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-2xl glass rounded-3xl p-6 md:p-8 max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col gap-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">
                  {editingProduct ? "Edit Product" : "Add Product"}
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  Fill in the details to publish or edit this product
                </p>
              </div>
              <button
                onClick={closeModal}
                className="p-2 rounded-full hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="rounded-2xl bg-red-500/10 border border-red-500/20 p-4 flex gap-3 text-sm text-red-400">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              {/* Row 1: Name & Slug */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-muted-foreground">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    placeholder="e.g. Apollo Speaker"
                    className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-muted-foreground">Slug (URL string) *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="e.g. apollo-speaker"
                    className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              {/* Row 2: Tagline */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Tagline / Short Subtitle</label>
                <input
                  type="text"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  placeholder="e.g. Reference-grade wireless acoustic speaker"
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                />
              </div>

              {/* Row 3: Description */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Long Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="A detailed explanation of the product's quality, build, and functionality..."
                  rows={4}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring resize-none"
                />
              </div>

              {/* Row 4: Pricing & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-muted-foreground">Price (₹) *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-muted-foreground">Compare At Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={compareAt || ""}
                    onChange={(e) => setCompareAt(e.target.value ? Number(e.target.value) : undefined)}
                    placeholder="e.g. Original MSRP"
                    className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-muted-foreground">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Product["category"])}
                    className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none cursor-pointer"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 5: Badge, Stock & Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-muted-foreground">Badge Label</label>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    placeholder="e.g. New / Best Seller"
                    className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold text-muted-foreground">Rating (0 - 5)</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>

                <div className="flex items-center gap-3 mt-6 sm:mt-0 select-none">
                  <button
                    type="button"
                    onClick={() => setInStock(!inStock)}
                    className="flex items-center gap-2 text-sm font-medium text-foreground cursor-pointer"
                  >
                    {inStock ? (
                      <CheckSquare className="h-5 w-5 text-accent fill-accent text-background" />
                    ) : (
                      <Square className="h-5 w-5 text-muted-foreground" />
                    )}
                    <span>In Stock Status</span>
                  </button>
                </div>
              </div>

              {/* Features List Section */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Key Features / Specs</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    placeholder="Add key feature, e.g. Wireless charger included"
                    className="flex-1 rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-ring"
                  />
                  <button
                    type="button"
                    onClick={addFeature}
                    className="rounded-2xl bg-secondary px-5 py-3 text-sm font-semibold hover:bg-border transition-colors flex items-center gap-1"
                  >
                    Add
                  </button>
                </div>
                {features.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2 p-3 bg-elevated/40 rounded-2xl border border-border/40">
                    {features.map((f, i) => (
                      <span
                        key={i}
                        className="inline-flex items-center gap-1.5 rounded-full bg-secondary text-foreground text-xs px-3 py-1 font-medium border border-border"
                      >
                        {f}
                        <button
                          type="button"
                          onClick={() => removeFeature(i)}
                          className="text-muted-foreground hover:text-red-400 transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Image Section */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Product Image *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* File Upload to Cloudinary */}
                  <div className="rounded-2xl border border-dashed border-input p-4 flex flex-col items-center justify-center gap-2 text-center bg-elevated/20 relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                    />
                    {uploading ? (
                      <>
                        <Loader2 className="h-6 w-6 animate-spin text-accent" />
                        <span className="text-xs text-muted-foreground">Uploading to Cloudinary...</span>
                      </>
                    ) : (
                      <>
                        <ImageIcon className="h-6 w-6 text-muted-foreground" />
                        <span className="text-xs font-medium text-foreground">Upload via Cloudinary</span>
                        <span className="text-[10px] text-muted-foreground">PNG, JPG or WEBP formats</span>
                      </>
                    )}
                  </div>

                  {/* Manual URL Input */}
                  <div className="flex flex-col justify-center gap-2">
                    <span className="text-xs text-muted-foreground self-center">OR</span>
                    <input
                      type="text"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="Paste image URL directly..."
                      className="rounded-2xl bg-elevated border border-input px-4 py-3.5 text-sm outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                </div>

                {imageUrl && (
                  <div className="mt-3 flex items-center gap-3 p-3 bg-secondary/50 rounded-2xl hairline max-w-sm">
                    <img
                      src={imageUrl}
                      alt="Uploaded preview"
                      className="h-16 w-16 object-cover rounded-xl shrink-0 bg-surface"
                    />
                    <div className="overflow-hidden">
                      <div className="text-xs font-semibold text-foreground">Image Preview</div>
                      <div className="text-[10px] text-muted-foreground truncate">{imageUrl}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setImageUrl("")}
                      className="p-1.5 ml-auto text-muted-foreground hover:text-red-400 transition-colors"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="mt-4 rounded-full bg-foreground text-background py-4 text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                {saveMutation.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                {editingProduct ? "Save Changes" : "Create Product"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
