import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getCMSPageContent, savePageContent } from "@/lib/db-service";
import { uploadImageToServer } from "@/lib/cloudinary-server";
import { 
  type CMSHome, type CMSShop, 
  DEFAULT_HOME_CONTENT, DEFAULT_SHOP_CONTENT 
} from "@/lib/db-service";
import { 
  Loader2, Check, Sparkles, AlertCircle, Save, FileText, LayoutDashboard,
  Image as ImageIcon, X
} from "lucide-react";

export const Route = createFileRoute("/admin/pages")({
  component: AdminPages,
});

function AdminPages() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<"home" | "shop">("home");
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Home Page Form states
  const [homeHeroTag, setHomeHeroTag] = useState("");
  const [homeHeroTitle1, setHomeHeroTitle1] = useState("");
  const [homeHeroTitle2, setHomeHeroTitle2] = useState("");
  const [homeHeroDesc, setHomeHeroDesc] = useState("");
  const [homeHeroPBtnText, setHomeHeroPBtnText] = useState("");
  const [homeHeroPBtnLink, setHomeHeroPBtnLink] = useState("");
  const [homeHeroSBtnText, setHomeHeroSBtnText] = useState("");
  const [homeHeroSBtnLink, setHomeHeroSBtnLink] = useState("");
  const [homeHeroImage, setHomeHeroImage] = useState("");
  const [homeHeroUploading, setHomeHeroUploading] = useState(false);

  const [homeEditorialTag, setHomeEditorialTag] = useState("");
  const [homeEditorialTitle, setHomeEditorialTitle] = useState("");
  const [homeEditorialDesc, setHomeEditorialDesc] = useState("");
  const [homeEditorialLText, setHomeEditorialLText] = useState("");
  const [homeEditorialLUrl, setHomeEditorialLUrl] = useState("");
  const [homeEditorialImage, setHomeEditorialImage] = useState("");
  const [homeEditorialUploading, setHomeEditorialUploading] = useState(false);

  const [homeNewsletterTitle, setHomeNewsletterTitle] = useState("");
  const [homeNewsletterDesc, setHomeNewsletterDesc] = useState("");

  // Categories Section states
  const [homeCategoriesTitle, setHomeCategoriesTitle] = useState("");
  // Individual categories name and image fields
  const [catAudioName, setCatAudioName] = useState("");
  const [catAudioImage, setCatAudioImage] = useState("");
  const [catAudioUploading, setCatAudioUploading] = useState(false);

  const [catWearablesName, setCatWearablesName] = useState("");
  const [catWearablesImage, setCatWearablesImage] = useState("");
  const [catWearablesUploading, setCatWearablesUploading] = useState(false);

  const [catWorkspaceName, setCatWorkspaceName] = useState("");
  const [catWorkspaceImage, setCatWorkspaceImage] = useState("");
  const [catWorkspaceUploading, setCatWorkspaceUploading] = useState(false);

  const [catHomeName, setCatHomeName] = useState("");
  const [catHomeImage, setCatHomeImage] = useState("");
  const [catHomeUploading, setCatHomeUploading] = useState(false);

  const [catApparelName, setCatApparelName] = useState("");
  const [catApparelImage, setCatApparelImage] = useState("");
  const [catApparelUploading, setCatApparelUploading] = useState(false);

  // Best Sellers Section states
  const [homeBestSellersTitle, setHomeBestSellersTitle] = useState("");
  const [homeBestSellersSubtitle, setHomeBestSellersSubtitle] = useState("");
  const [homeBestSellersImage, setHomeBestSellersImage] = useState("");
  const [homeBestSellersUploading, setHomeBestSellersUploading] = useState(false);

  // New Arrivals Section states
  const [homeNewArrivalsTitle, setHomeNewArrivalsTitle] = useState("");
  const [homeNewArrivalsSubtitle, setHomeNewArrivalsSubtitle] = useState("");
  const [homeNewArrivalsImage, setHomeNewArrivalsImage] = useState("");
  const [homeNewArrivalsUploading, setHomeNewArrivalsUploading] = useState(false);

  // Shop Page Form states
  const [shopTitle, setShopTitle] = useState("");
  const [shopDesc, setShopDesc] = useState("");

  // Fetch page contents
  const { data: homeContent, isLoading: homeLoading } = useQuery({
    queryKey: ["cms-page-home"],
    queryFn: () => getCMSPageContent("home"),
  });

  const { data: shopContent, isLoading: shopLoading } = useQuery({
    queryKey: ["cms-page-shop"],
    queryFn: () => getCMSPageContent("shop"),
  });

  // Load query data into form states
  useEffect(() => {
    if (homeContent) {
      setHomeHeroTag(homeContent.hero?.tag || DEFAULT_HOME_CONTENT.hero.tag);
      setHomeHeroTitle1(homeContent.hero?.title1 || DEFAULT_HOME_CONTENT.hero.title1);
      setHomeHeroTitle2(homeContent.hero?.title2 || DEFAULT_HOME_CONTENT.hero.title2);
      setHomeHeroDesc(homeContent.hero?.description || DEFAULT_HOME_CONTENT.hero.description);
      setHomeHeroPBtnText(homeContent.hero?.primaryBtnText || DEFAULT_HOME_CONTENT.hero.primaryBtnText);
      setHomeHeroPBtnLink(homeContent.hero?.primaryBtnLink || DEFAULT_HOME_CONTENT.hero.primaryBtnLink);
      setHomeHeroSBtnText(homeContent.hero?.secondaryBtnText || DEFAULT_HOME_CONTENT.hero.secondaryBtnText);
      setHomeHeroSBtnLink(homeContent.hero?.secondaryBtnLink || DEFAULT_HOME_CONTENT.hero.secondaryBtnLink);
      setHomeHeroImage(homeContent.hero?.image || DEFAULT_HOME_CONTENT.hero.image);

      setHomeEditorialTag(homeContent.editorial?.tag || DEFAULT_HOME_CONTENT.editorial.tag);
      setHomeEditorialTitle(homeContent.editorial?.title || DEFAULT_HOME_CONTENT.editorial.title);
      setHomeEditorialDesc(homeContent.editorial?.description || DEFAULT_HOME_CONTENT.editorial.description);
      setHomeEditorialLText(homeContent.editorial?.linkText || DEFAULT_HOME_CONTENT.editorial.linkText);
      setHomeEditorialLUrl(homeContent.editorial?.linkUrl || DEFAULT_HOME_CONTENT.editorial.linkUrl);
      setHomeEditorialImage(homeContent.editorial?.image || DEFAULT_HOME_CONTENT.editorial.image);

      setHomeNewsletterTitle(homeContent.newsletter?.title || DEFAULT_HOME_CONTENT.newsletter.title);
      setHomeNewsletterDesc(homeContent.newsletter?.description || DEFAULT_HOME_CONTENT.newsletter.description);

      // Initialize categories section
      setHomeCategoriesTitle(
        homeContent.categoriesSection?.title || 
        (DEFAULT_HOME_CONTENT.categoriesSection?.title as string)
      );

      const items = homeContent.categoriesSection?.items || {};
      const defaultItems = DEFAULT_HOME_CONTENT.categoriesSection?.items || {};
      
      setCatAudioName(items.audio?.name || defaultItems.audio?.name || "Audio");
      setCatAudioImage(items.audio?.image || defaultItems.audio?.image || "");
      
      setCatWearablesName(items.wearables?.name || defaultItems.wearables?.name || "Wearables");
      setCatWearablesImage(items.wearables?.image || defaultItems.wearables?.image || "");

      setCatWorkspaceName(items.workspace?.name || defaultItems.workspace?.name || "Workspace");
      setCatWorkspaceImage(items.workspace?.image || defaultItems.workspace?.image || "");

      setCatHomeName(items.home?.name || defaultItems.home?.name || "Home");
      setCatHomeImage(items.home?.image || defaultItems.home?.image || "");

      setCatApparelName(items.apparel?.name || defaultItems.apparel?.name || "Apparel");
      setCatApparelImage(items.apparel?.image || defaultItems.apparel?.image || "");

      // Initialize bestSellers and newArrivals sections
      setHomeBestSellersTitle(
        homeContent.bestSellersSection?.title || 
        (DEFAULT_HOME_CONTENT.bestSellersSection?.title as string)
      );
      setHomeBestSellersSubtitle(
        homeContent.bestSellersSection?.subtitle || 
        DEFAULT_HOME_CONTENT.bestSellersSection?.subtitle || ""
      );
      setHomeBestSellersImage(
        homeContent.bestSellersSection?.image || 
        DEFAULT_HOME_CONTENT.bestSellersSection?.image || ""
      );

      setHomeNewArrivalsTitle(
        homeContent.newArrivalsSection?.title || 
        (DEFAULT_HOME_CONTENT.newArrivalsSection?.title as string)
      );
      setHomeNewArrivalsSubtitle(
        homeContent.newArrivalsSection?.subtitle || 
        DEFAULT_HOME_CONTENT.newArrivalsSection?.subtitle || ""
      );
      setHomeNewArrivalsImage(
        homeContent.newArrivalsSection?.image || 
        DEFAULT_HOME_CONTENT.newArrivalsSection?.image || ""
      );
    }
  }, [homeContent]);

  useEffect(() => {
    if (shopContent) {
      setShopTitle(shopContent.hero?.title || DEFAULT_SHOP_CONTENT.hero.title);
      setShopDesc(shopContent.hero?.description || DEFAULT_SHOP_CONTENT.hero.description);
    }
  }, [shopContent]);

  // Mutations
  const saveHomeMutation = useMutation({
    mutationFn: (data: CMSHome) => savePageContent("home", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cms-page-home"] });
      showSuccess("Homepage sections saved successfully.");
    },
    onError: (err: any) => {
      showError(err?.message || "Failed to save homepage.");
    }
  });

  const saveShopMutation = useMutation({
    mutationFn: (data: CMSShop) => savePageContent("shop", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cms-page-shop"] });
      showSuccess("Shop page copy saved successfully.");
    },
    onError: (err: any) => {
      showError(err?.message || "Failed to save shop page.");
    }
  });

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  const showError = (msg: string) => {
    setErrorMsg(msg);
    setTimeout(() => setErrorMsg(null), 4000);
  };

  // Image Upload helper
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    setTarget: (url: string) => void,
    setLoadingState: (l: boolean) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoadingState(true);
    setErrorMsg(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64 = reader.result as string;
        try {
          const result = await uploadImageToServer(base64);
          setTarget(result.secure_url);
        } catch (uploadErr: any) {
          showError(uploadErr?.message || "Image upload failed.");
        } finally {
          setLoadingState(false);
        }
      };
      reader.onerror = () => {
        showError("Failed to read file.");
        setLoadingState(false);
      };
    } catch (err) {
      console.error(err);
      showError("Error processing file upload.");
      setLoadingState(false);
    }
  };

  const renderCategoryInputs = (
    label: string, 
    nameVal: string, 
    setName: (v: string) => void, 
    imageVal: string, 
    setImage: (v: string) => void, 
    uploading: boolean, 
    setUploading: (v: boolean) => void
  ) => {
    return (
      <div className="border border-border/40 rounded-2xl p-4 bg-elevated/10 flex flex-col gap-4">
        <h4 className="text-sm font-semibold capitalize text-foreground">{label} Category</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-muted-foreground">Category Name</label>
            <input
              type="text"
              value={nameVal}
              onChange={(e) => setName(e.target.value)}
              className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-muted-foreground">Background Photo</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="rounded-2xl border border-dashed border-input p-2.5 flex flex-col items-center justify-center gap-1.5 text-center bg-elevated/20 relative">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, setImage, setUploading)}
                  disabled={uploading}
                  className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                />
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin text-accent" />
                ) : (
                  <>
                    <ImageIcon className="h-4 w-4 text-muted-foreground" />
                    <span className="text-[10px] font-semibold text-foreground">Upload File</span>
                  </>
                )}
              </div>
              <input
                type="text"
                value={imageVal}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Direct URL..."
                className="rounded-2xl bg-elevated border border-input px-3 py-2.5 text-xs outline-none self-center w-full"
              />
            </div>
          </div>
        </div>
        {imageVal && (
          <div className="flex items-center gap-2 p-2 bg-secondary/50 rounded-xl hairline">
            <img
              src={imageVal}
              alt=""
              className="h-10 w-10 object-cover rounded-lg shrink-0 bg-surface"
            />
            <div className="overflow-hidden min-w-0 flex-1">
              <div className="text-[10px] text-muted-foreground truncate">{imageVal}</div>
            </div>
            <button
              type="button"
              onClick={() => setImage("")}
              className="p-1 text-muted-foreground hover:text-red-400"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  const handleSaveHome = (e: React.FormEvent) => {
    e.preventDefault();
    if (!homeHeroTitle1 || !homeHeroTitle2) {
      showError("Hero title fields cannot be empty.");
      return;
    }

    const payload: CMSHome = {
      hero: {
        tag: homeHeroTag,
        title1: homeHeroTitle1,
        title2: homeHeroTitle2,
        description: homeHeroDesc,
        primaryBtnText: homeHeroPBtnText,
        primaryBtnLink: homeHeroPBtnLink,
        secondaryBtnText: homeHeroSBtnText,
        secondaryBtnLink: homeHeroSBtnLink,
        image: homeHeroImage,
      },
      valueStrip: homeContent?.valueStrip || DEFAULT_HOME_CONTENT.valueStrip,
      editorial: {
        tag: homeEditorialTag,
        title: homeEditorialTitle,
        description: homeEditorialDesc,
        linkText: homeEditorialLText,
        linkUrl: homeEditorialLUrl,
        image: homeEditorialImage,
      },
      newsletter: {
        title: homeNewsletterTitle,
        description: homeNewsletterDesc,
      },
      categoriesSection: {
        title: homeCategoriesTitle,
        items: {
          audio: { id: "audio", name: catAudioName, image: catAudioImage },
          wearables: { id: "wearables", name: catWearablesName, image: catWearablesImage },
          workspace: { id: "workspace", name: catWorkspaceName, image: catWorkspaceImage },
          home: { id: "home", name: catHomeName, image: catHomeImage },
          apparel: { id: "apparel", name: catApparelName, image: catApparelImage },
        }
      },
      bestSellersSection: {
        title: homeBestSellersTitle,
        subtitle: homeBestSellersSubtitle,
        image: homeBestSellersImage
      },
      newArrivalsSection: {
        title: homeNewArrivalsTitle,
        subtitle: homeNewArrivalsSubtitle,
        image: homeNewArrivalsImage
      }
    };

    saveHomeMutation.mutate(payload);
  };

  const handleSaveShop = (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopTitle) {
      showError("Shop title is required.");
      return;
    }

    const payload: CMSShop = {
      hero: {
        title: shopTitle,
        description: shopDesc,
      },
    };

    saveShopMutation.mutate(payload);
  };

  const isLoading = activeTab === "home" ? homeLoading : shopLoading;

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground">Page Copy CMS</h1>
          <p className="text-sm text-muted-foreground mt-1">Manage copy, banners and layouts for core pages</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border gap-6">
        <button
          onClick={() => setActiveTab("home")}
          className={`pb-3 text-sm font-semibold border-b-2 px-1 transition-colors cursor-pointer ${
            activeTab === "home"
              ? "border-accent text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Homepage
        </button>
        <button
          onClick={() => setActiveTab("shop")}
          className={`pb-3 text-sm font-semibold border-b-2 px-1 transition-colors cursor-pointer ${
            activeTab === "shop"
              ? "border-accent text-foreground"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Shop Page
        </button>
      </div>

      {/* Feedback Alerts */}
      {successMsg && (
        <div className="rounded-2xl bg-green-500/10 border border-green-500/20 p-4 flex gap-3 text-sm text-green-400">
          <Check className="h-5 w-5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="rounded-2xl bg-red-500/10 border border-red-500/20 p-4 flex gap-3 text-sm text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {isLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </div>
      ) : activeTab === "home" ? (
        /* HOMEPAGE CMS FORM */
        <form onSubmit={handleSaveHome} className="flex flex-col gap-8">
          {/* Section 1: Hero */}
          <div className="glass rounded-3xl p-6 md:p-8 flex flex-col gap-6">
            <h3 className="text-lg font-semibold border-b border-border/60 pb-3">Hero Section</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Season Tag</label>
                <input
                  type="text"
                  value={homeHeroTag}
                  onChange={(e) => setHomeHeroTag(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Title Line 1</label>
                <input
                  type="text"
                  value={homeHeroTitle1}
                  onChange={(e) => setHomeHeroTitle1(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Title Line 2 (Gray/Muted)</label>
                <input
                  type="text"
                  value={homeHeroTitle2}
                  onChange={(e) => setHomeHeroTitle2(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-muted-foreground">Subheading Description</label>
              <textarea
                value={homeHeroDesc}
                onChange={(e) => setHomeHeroDesc(e.target.value)}
                rows={3}
                className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Primary Btn Text</label>
                <input
                  type="text"
                  value={homeHeroPBtnText}
                  onChange={(e) => setHomeHeroPBtnText(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Primary Btn Link</label>
                <input
                  type="text"
                  value={homeHeroPBtnLink}
                  onChange={(e) => setHomeHeroPBtnLink(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Secondary Btn Text</label>
                <input
                  type="text"
                  value={homeHeroSBtnText}
                  onChange={(e) => setHomeHeroSBtnText(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Secondary Btn Link</label>
                <input
                  type="text"
                  value={homeHeroSBtnLink}
                  onChange={(e) => setHomeHeroSBtnLink(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
            </div>

            {/* Hero Image */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-muted-foreground">Hero Image Banner</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-dashed border-input p-4 flex flex-col items-center justify-center gap-2 text-center bg-elevated/20 relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, setHomeHeroImage, setHomeHeroUploading)}
                    disabled={homeHeroUploading}
                    className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  {homeHeroUploading ? (
                    <>
                      <Loader2 className="h-6 w-6 animate-spin text-accent" />
                      <span className="text-xs text-muted-foreground">Uploading...</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-6 w-6 text-muted-foreground" />
                      <span className="text-xs font-medium text-foreground">Upload via Cloudinary</span>
                    </>
                  )}
                </div>

                <div className="flex flex-col justify-center gap-2">
                  <span className="text-xs text-muted-foreground self-center">OR</span>
                  <input
                    type="text"
                    value={homeHeroImage}
                    onChange={(e) => setHomeHeroImage(e.target.value)}
                    placeholder="Image URL directly..."
                    className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                  />
                </div>
              </div>

              {homeHeroImage && (
                <div className="mt-3 flex items-center gap-3 p-3 bg-secondary/50 rounded-2xl hairline max-w-sm">
                  <img
                    src={homeHeroImage}
                    alt="Hero Banner Preview"
                    className="h-16 w-16 object-cover rounded-xl shrink-0 bg-surface"
                  />
                  <div className="overflow-hidden">
                    <div className="text-xs font-semibold text-foreground">Banner Preview</div>
                    <div className="text-[10px] text-muted-foreground truncate">{homeHeroImage}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHomeHeroImage("")}
                    className="p-1.5 ml-auto text-muted-foreground hover:text-red-400 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Section 2: Editorial Split */}
          <div className="glass rounded-3xl p-6 md:p-8 flex flex-col gap-6">
            <h3 className="text-lg font-semibold border-b border-border/60 pb-3">Editorial Section ("Field note")</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Section Tag</label>
                <input
                  type="text"
                  value={homeEditorialTag}
                  onChange={(e) => setHomeEditorialTag(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Title</label>
                <input
                  type="text"
                  value={homeEditorialTitle}
                  onChange={(e) => setHomeEditorialTitle(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-muted-foreground">Description Text</label>
              <textarea
                value={homeEditorialDesc}
                onChange={(e) => setHomeEditorialDesc(e.target.value)}
                rows={3}
                className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none resize-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Link / Action Text</label>
                <input
                  type="text"
                  value={homeEditorialLText}
                  onChange={(e) => setHomeEditorialLText(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Link / Action Url</label>
                <input
                  type="text"
                  value={homeEditorialLUrl}
                  onChange={(e) => setHomeEditorialLUrl(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
            </div>

            {/* Editorial Image */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-muted-foreground">Section Photo</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-dashed border-input p-4 flex flex-col items-center justify-center gap-2 text-center bg-elevated/20 relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, setHomeEditorialImage, setHomeEditorialUploading)}
                    disabled={homeEditorialUploading}
                    className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  {homeEditorialUploading ? (
                    <>
                      <Loader2 className="h-6 w-6 animate-spin text-accent" />
                      <span className="text-xs text-muted-foreground">Uploading...</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-6 w-6 text-muted-foreground" />
                      <span className="text-xs font-medium text-foreground">Upload via Cloudinary</span>
                    </>
                  )}
                </div>

                <div className="flex flex-col justify-center gap-2">
                  <span className="text-xs text-muted-foreground self-center">OR</span>
                  <input
                    type="text"
                    value={homeEditorialImage}
                    onChange={(e) => setHomeEditorialImage(e.target.value)}
                    placeholder="Image URL directly..."
                    className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                  />
                </div>
              </div>

              {homeEditorialImage && (
                <div className="mt-3 flex items-center gap-3 p-3 bg-secondary/50 rounded-2xl hairline max-w-sm">
                  <img
                    src={homeEditorialImage}
                    alt="Editorial Section Preview"
                    className="h-16 w-16 object-cover rounded-xl shrink-0 bg-surface"
                  />
                  <div className="overflow-hidden">
                    <div className="text-xs font-semibold text-foreground">Photo Preview</div>
                    <div className="text-[10px] text-muted-foreground truncate">{homeEditorialImage}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHomeEditorialImage("")}
                    className="p-1.5 ml-auto text-muted-foreground hover:text-red-400 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Section 3: Newsletter */}
          <div className="glass rounded-3xl p-6 md:p-8 flex flex-col gap-6">
            <h3 className="text-lg font-semibold border-b border-border/60 pb-3">Newsletter Copy</h3>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Title</label>
                <input
                  type="text"
                  value={homeNewsletterTitle}
                  onChange={(e) => setHomeNewsletterTitle(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Description tagline</label>
                <input
                  type="text"
                  value={homeNewsletterDesc}
                  onChange={(e) => setHomeNewsletterDesc(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Shop By Category Section Settings */}
          <div className="glass rounded-3xl p-6 md:p-8 flex flex-col gap-6">
            <h3 className="text-lg font-semibold border-b border-border/60 pb-3">Shop By Category Section</h3>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Section Title</label>
                <input
                  type="text"
                  value={homeCategoriesTitle}
                  onChange={(e) => setHomeCategoriesTitle(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>

              <div className="flex flex-col gap-4 mt-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Category Cards Content</label>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {renderCategoryInputs("audio", catAudioName, setCatAudioName, catAudioImage, setCatAudioImage, catAudioUploading, setCatAudioUploading)}
                  {renderCategoryInputs("wearables", catWearablesName, setCatWearablesName, catWearablesImage, setCatWearablesImage, catWearablesUploading, setCatWearablesUploading)}
                  {renderCategoryInputs("workspace", catWorkspaceName, setCatWorkspaceName, catWorkspaceImage, setCatWorkspaceImage, catWorkspaceUploading, setCatWorkspaceUploading)}
                  {renderCategoryInputs("home", catHomeName, setCatHomeName, catHomeImage, setCatHomeImage, catHomeUploading, setCatHomeUploading)}
                  {renderCategoryInputs("apparel", catApparelName, setCatApparelName, catApparelImage, setCatApparelImage, catApparelUploading, setCatApparelUploading)}
                </div>
              </div>
            </div>
          </div>

          {/* Section 5: Best Sellers Section Settings */}
          <div className="glass rounded-3xl p-6 md:p-8 flex flex-col gap-6">
            <h3 className="text-lg font-semibold border-b border-border/60 pb-3">Best Sellers Section</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Section Title</label>
                <input
                  type="text"
                  value={homeBestSellersTitle}
                  onChange={(e) => setHomeBestSellersTitle(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Section Subtitle</label>
                <input
                  type="text"
                  value={homeBestSellersSubtitle}
                  onChange={(e) => setHomeBestSellersSubtitle(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
            </div>

            {/* Section Photo */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-muted-foreground">Section Banner Photo (Optional)</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-dashed border-input p-4 flex flex-col items-center justify-center gap-2 text-center bg-elevated/20 relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, setHomeBestSellersImage, setHomeBestSellersUploading)}
                    disabled={homeBestSellersUploading}
                    className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  {homeBestSellersUploading ? (
                    <>
                      <Loader2 className="h-6 w-6 animate-spin text-accent" />
                      <span className="text-xs text-muted-foreground">Uploading...</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-6 w-6 text-muted-foreground" />
                      <span className="text-xs font-medium text-foreground">Upload via Cloudinary</span>
                    </>
                  )}
                </div>

                <div className="flex flex-col justify-center gap-2">
                  <span className="text-xs text-muted-foreground self-center">OR</span>
                  <input
                    type="text"
                    value={homeBestSellersImage}
                    onChange={(e) => setHomeBestSellersImage(e.target.value)}
                    placeholder="Image URL directly..."
                    className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                  />
                </div>
              </div>

              {homeBestSellersImage && (
                <div className="mt-3 flex items-center gap-3 p-3 bg-secondary/50 rounded-2xl hairline max-w-sm">
                  <img
                    src={homeBestSellersImage}
                    alt="Section Banner Preview"
                    className="h-16 w-16 object-cover rounded-xl shrink-0 bg-surface"
                  />
                  <div className="overflow-hidden">
                    <div className="text-xs font-semibold text-foreground">Banner Preview</div>
                    <div className="text-[10px] text-muted-foreground truncate">{homeBestSellersImage}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHomeBestSellersImage("")}
                    className="p-1.5 ml-auto text-muted-foreground hover:text-red-400 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Section 6: New Arrivals Section Settings */}
          <div className="glass rounded-3xl p-6 md:p-8 flex flex-col gap-6">
            <h3 className="text-lg font-semibold border-b border-border/60 pb-3">New Arrivals Section</h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Section Title</label>
                <input
                  type="text"
                  value={homeNewArrivalsTitle}
                  onChange={(e) => setHomeNewArrivalsTitle(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Section Subtitle</label>
                <input
                  type="text"
                  value={homeNewArrivalsSubtitle}
                  onChange={(e) => setHomeNewArrivalsSubtitle(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>
            </div>

            {/* Section Photo */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-muted-foreground">Section Banner Photo (Optional)</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-dashed border-input p-4 flex flex-col items-center justify-center gap-2 text-center bg-elevated/20 relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, setHomeNewArrivalsImage, setHomeNewArrivalsUploading)}
                    disabled={homeNewArrivalsUploading}
                    className="absolute inset-0 opacity-0 cursor-pointer disabled:cursor-not-allowed"
                  />
                  {homeNewArrivalsUploading ? (
                    <>
                      <Loader2 className="h-6 w-6 animate-spin text-accent" />
                      <span className="text-xs text-muted-foreground">Uploading...</span>
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-6 w-6 text-muted-foreground" />
                      <span className="text-xs font-medium text-foreground">Upload via Cloudinary</span>
                    </>
                  )}
                </div>

                <div className="flex flex-col justify-center gap-2">
                  <span className="text-xs text-muted-foreground self-center">OR</span>
                  <input
                    type="text"
                    value={homeNewArrivalsImage}
                    onChange={(e) => setHomeNewArrivalsImage(e.target.value)}
                    placeholder="Image URL directly..."
                    className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                  />
                </div>
              </div>

              {homeNewArrivalsImage && (
                <div className="mt-3 flex items-center gap-3 p-3 bg-secondary/50 rounded-2xl hairline max-w-sm">
                  <img
                    src={homeNewArrivalsImage}
                    alt="Section Banner Preview"
                    className="h-16 w-16 object-cover rounded-xl shrink-0 bg-surface"
                  />
                  <div className="overflow-hidden">
                    <div className="text-xs font-semibold text-foreground">Banner Preview</div>
                    <div className="text-[10px] text-muted-foreground truncate">{homeNewArrivalsImage}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setHomeNewArrivalsImage("")}
                    className="p-1.5 ml-auto text-muted-foreground hover:text-red-400 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={saveHomeMutation.isPending}
            className="rounded-full bg-foreground text-background py-4 text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            {saveHomeMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Homepage CMS Changes
          </button>
        </form>
      ) : (
        /* SHOP PAGE CMS FORM */
        <form onSubmit={handleSaveShop} className="flex flex-col gap-6">
          <div className="glass rounded-3xl p-6 md:p-8 flex flex-col gap-6">
            <h3 className="text-lg font-semibold border-b border-border/60 pb-3">Shop Landing Copy</h3>

            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Main Title</label>
                <input
                  type="text"
                  value={shopTitle}
                  onChange={(e) => setShopTitle(e.target.value)}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground">Description tagline</label>
                <textarea
                  value={shopDesc}
                  onChange={(e) => setShopDesc(e.target.value)}
                  rows={3}
                  className="rounded-2xl bg-elevated border border-input px-4 py-3 text-sm outline-none resize-none"
                />
              </div>
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={saveShopMutation.isPending}
            className="rounded-full bg-foreground text-background py-4 text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            {saveShopMutation.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Shop Page CMS Changes
          </button>
        </form>
      )}
    </div>
  );
}
