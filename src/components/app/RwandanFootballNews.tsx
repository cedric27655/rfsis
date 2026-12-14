import { useState, useEffect, useMemo } from "react";
import {
  Newspaper,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  ExternalLink,
  Radio,
  Clock,
  Sparkles,
  Tag,
  Check,
  AlertCircle,
} from "lucide-react";
import {
  getRwandanFootballNews,
  saveRwandanFootballNews,
  type RwandanFootballNewsItem,
  type NewsCategory,
} from "@/lib/news";
import { getAllPhotos, type PlayerPhoto } from "@/lib/photos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const CATEGORIES: NewsCategory[] = [
  "Licensing",
  "League",
  "Finance",
  "Infrastructure",
  "Governance",
  "Sporting",
];

const CATEGORY_STYLES: Record<NewsCategory, string> = {
  Licensing: "bg-[#176B4D]/15 text-[#176B4D] border-[#176B4D]/30",
  League: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  Finance: "bg-[#D5A441]/15 text-[#9E6D15] dark:text-[#D5A441] border-[#D5A441]/30",
  Infrastructure: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 border-cyan-500/30",
  Governance: "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30",
  Sporting: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30",
};

export function RwandanFootballNewsWidget({ className }: { className?: string }) {
  const [news, setNews] = useState<RwandanFootballNewsItem[]>(() => getRwandanFootballNews());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openAllDialog, setOpenAllDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory | "All">("All");

  // Load official match & player photographs from ferwafa-club-licensing/Photo
  const photos = useMemo(() => getAllPhotos(), []);
  const currentPhoto = photos.length > 0 ? photos[currentIdx % photos.length] : null;

  // Form State for Adding/Updating News
  const [formData, setFormData] = useState({
    title: "",
    summary: "",
    category: "Licensing" as NewsCategory,
    source: "FERWAFA Communications",
    urgent: false,
  });

  // Listen to cross-component news updates
  useEffect(() => {
    const handleNewsUpdate = () => {
      setNews(getRwandanFootballNews());
    };
    window.addEventListener("rfsis_news_updated", handleNewsUpdate);
    return () => window.removeEventListener("rfsis_news_updated", handleNewsUpdate);
  }, []);

  // Auto-advance news ticker every 6.5s (paused on hover)
  useEffect(() => {
    if (isHovered || news.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % news.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isHovered, news.length]);

  const currentItem = news[currentIdx] || news[0];

  const handleNext = () => {
    setCurrentIdx((prev) => (prev + 1) % news.length);
  };

  const handlePrev = () => {
    setCurrentIdx((prev) => (prev - 1 + news.length) % news.length);
  };

  const handlePublishNews = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.summary.trim()) {
      toast.error("Please provide both a headline and summary.");
      return;
    }

    const created = saveRwandanFootballNews({
      title: formData.title.trim(),
      summary: formData.summary.trim(),
      category: formData.category,
      source: formData.source.trim() || "RFSIS Intelligence",
      urgent: formData.urgent,
    });

    setNews(getRwandanFootballNews());
    setCurrentIdx(0);
    setOpenAddDialog(false);
    setFormData({
      title: "",
      summary: "",
      category: "Licensing",
      source: "FERWAFA Communications",
      urgent: false,
    });

    toast.success("Rwandan football news update published successfully!", {
      description: created.title,
    });
  };

  const filteredNews = useMemo(() => {
    if (selectedCategory === "All") return news;
    return news.filter((n) => n.category === selectedCategory);
  }, [news, selectedCategory]);

  return (
    <>
      {/* =========================================================================
          COMPACT RWANDAN FOOTBALL NEWS TICKER / CARD (PAGE HEADER WIDGET)
         ========================================================================= */}
      <div
        className={cn(
          "shrink-0 flex flex-col justify-between rounded-lg border border-border bg-card p-3 shadow-xs transition-all hover:shadow-sm md:w-72 xl:w-80",
          className
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Header Bar: Live Indicator + Title + Controls */}
        <div className="flex items-center justify-between gap-2 border-b border-border/80 pb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22966B] opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22966B]" />
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground truncate">
              Rwandan Football News
            </span>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handlePrev}
              className="flex h-5 w-5 items-center justify-center rounded border border-border/80 bg-background text-muted-foreground hover:bg-accent hover:text-foreground transition"
              aria-label="Previous news update"
              title="Previous update"
            >
              <ChevronLeft className="h-3 w-3" />
            </button>
            <span className="tabular text-[10px] text-muted-foreground font-medium px-0.5">
              {currentIdx + 1}/{news.length}
            </span>
            <button
              type="button"
              onClick={handleNext}
              className="flex h-5 w-5 items-center justify-center rounded border border-border/80 bg-background text-muted-foreground hover:bg-accent hover:text-foreground transition"
              aria-label="Next news update"
              title="Next update"
            >
              <ChevronRight className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* Current News Item Body with authentic photo from Photo/ */}
        <div className="py-2 flex-1 min-h-[58px] flex items-center gap-2.5">
          {currentPhoto && (
            <div
              onClick={() => setOpenAllDialog(true)}
              className="relative h-13 w-13 shrink-0 overflow-hidden rounded-md border border-border bg-muted cursor-pointer group/photo shadow-xs"
              title={`${currentPhoto.playerName} (${currentPhoto.clubName}) — Click to view news bulletin`}
            >
              <img
                src={currentPhoto.src}
                alt={currentPhoto.alt}
                className="h-full w-full object-cover object-top transition-transform duration-300 group-hover/photo:scale-110"
                loading="eager"
              />
              <span className="absolute bottom-0 inset-x-0 bg-black/60 px-0.5 py-0.2 text-[7.5px] font-semibold text-white truncate text-center backdrop-blur-[1px]">
                {currentPhoto.clubName.split(" ")[0]}
              </span>
            </div>
          )}

          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <div className="flex items-center gap-1.5 mb-1">
              <span
                className={cn(
                  "inline-flex items-center rounded-xs border px-1.5 py-0.2 text-[9px] font-semibold",
                  CATEGORY_STYLES[currentItem.category] || "bg-muted text-foreground"
                )}
              >
                {currentItem.category}
              </span>
              {currentItem.urgent && (
                <span className="inline-flex items-center gap-0.5 rounded-xs border border-red-500/30 bg-red-500/10 px-1 py-0.2 text-[9px] font-bold text-red-600 dark:text-red-400">
                  Notice
                </span>
              )}
              <span className="text-[10px] text-muted-foreground truncate ml-auto">
                {currentItem.date}
              </span>
            </div>

            <h4
              onClick={() => setOpenAllDialog(true)}
              className="text-xs font-semibold leading-snug text-foreground hover:text-[#176B4D] cursor-pointer transition-colors line-clamp-2"
              title={`${currentItem.title} — Click to read full newsfeed`}
            >
              {currentItem.title}
            </h4>
          </div>
        </div>

        {/* Footer Action Row: Update News Button + View All */}
        <div className="flex items-center justify-between border-t border-border/80 pt-2 text-[10px]">
          <button
            type="button"
            onClick={() => setOpenAddDialog(true)}
            className="inline-flex items-center gap-1 font-semibold text-[#176B4D] hover:text-[#22966B] transition-colors"
          >
            <PlusCircle className="h-3 w-3" />
            <span>Update News</span>
          </button>

          <button
            type="button"
            onClick={() => setOpenAllDialog(true)}
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            <span>All Updates ({news.length})</span>
            <ExternalLink className="h-2.5 w-2.5" />
          </button>
        </div>
      </div>

      {/* =========================================================================
          DIALOG 1: UPDATE / POST RWANDAN FOOTBALL NEWS
         ========================================================================= */}
      <Dialog open={openAddDialog} onOpenChange={setOpenAddDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#176B4D]/10 text-[#176B4D]">
                <Radio className="h-4 w-4" />
              </span>
              <div>
                <DialogTitle className="text-base font-bold text-foreground">
                  Update Rwandan Football News
                </DialogTitle>
                <DialogDescription className="text-xs">
                  Broadcast notices, regulatory bulletins, and Rwandan league developments to RFSIS.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handlePublishNews} className="space-y-3.5 py-1">
            <div className="space-y-1.5">
              <Label htmlFor="news-title" className="text-xs font-semibold">
                Headline / Title *
              </Label>
              <Input
                id="news-title"
                placeholder="e.g. FERWAFA issues updated club licensing guidelines"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="news-category" className="text-xs font-semibold">
                  Category
                </Label>
                <Select
                  value={formData.category}
                  onValueChange={(val) => setFormData({ ...formData, category: val as NewsCategory })}
                >
                  <SelectTrigger id="news-category" className="text-xs">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((cat) => (
                      <SelectItem key={cat} value={cat} className="text-xs">
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="news-source" className="text-xs font-semibold">
                  Source / Authority
                </Label>
                <Input
                  id="news-source"
                  placeholder="e.g. FERWAFA Communications"
                  value={formData.source}
                  onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                  className="text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="news-summary" className="text-xs font-semibold">
                Summary / Details *
              </Label>
              <Textarea
                id="news-summary"
                placeholder="Key details of the announcement, compliance requirement, or league update..."
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                rows={3}
                required
                className="text-xs"
              />
            </div>

            <div className="flex items-center gap-2 rounded-md border border-border bg-muted/40 p-2.5">
              <input
                type="checkbox"
                id="urgent-checkbox"
                checked={formData.urgent}
                onChange={(e) => setFormData({ ...formData, urgent: e.target.checked })}
                className="h-4 w-4 rounded border-border text-[#176B4D] focus:ring-[#176B4D]"
              />
              <Label htmlFor="urgent-checkbox" className="text-xs font-medium cursor-pointer">
                Mark as Priority Notice (Highlights badge in bulletin)
              </Label>
            </div>

            <DialogFooter className="gap-2 sm:gap-0 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setOpenAddDialog(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-[#176B4D] hover:bg-[#22966B] text-white text-xs font-semibold"
              >
                Publish Update
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* =========================================================================
          DIALOG 2: ALL RWANDAN FOOTBALL NEWSFEED
         ========================================================================= */}
      <Dialog open={openAllDialog} onOpenChange={setOpenAllDialog}>
        <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
          <DialogHeader>
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#176B4D]/10 text-[#176B4D]">
                  <Newspaper className="h-5 w-5" />
                </span>
                <div>
                  <DialogTitle className="text-lg font-bold text-foreground">
                    Rwandan Football News &amp; Bulletins
                  </DialogTitle>
                  <DialogDescription className="text-xs">
                    Official announcements, league governance updates, and club licensing determinations.
                  </DialogDescription>
                </div>
              </div>

              <Button
                type="button"
                size="sm"
                onClick={() => {
                  setOpenAllDialog(false);
                  setOpenAddDialog(true);
                }}
                className="bg-[#176B4D] hover:bg-[#22966B] text-white text-xs shrink-0"
              >
                <PlusCircle className="mr-1.5 h-3.5 w-3.5" />
                Post Update
              </Button>
            </div>
          </DialogHeader>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-border pb-3">
            <button
              type="button"
              onClick={() => setSelectedCategory("All")}
              className={cn(
                "rounded-full px-2.5 py-1 text-xs font-semibold transition",
                selectedCategory === "All"
                  ? "bg-[#142B45] text-white dark:bg-white dark:text-[#142B45]"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              All ({news.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = news.filter((n) => n.category === cat).length;
              return (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "rounded-full px-2.5 py-1 text-xs font-semibold transition",
                    selectedCategory === cat
                      ? "bg-[#176B4D] text-white"
                      : "bg-muted text-muted-foreground hover:bg-muted/80"
                  )}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>

          {/* News Feed List */}
          <div className="flex-1 overflow-y-auto space-y-3 py-2 pr-1">
            {filteredNews.length === 0 ? (
              <div className="py-12 text-center text-xs text-muted-foreground">
                No news items found under this category.
              </div>
            ) : (
              filteredNews.map((item, itemIdx) => {
                const itemPhoto = photos.length > 0 ? photos[itemIdx % photos.length] : null;
                return (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row gap-3.5 rounded-lg border border-border bg-card p-3.5 shadow-xs transition hover:border-[#176B4D]/40"
                  >
                    {itemPhoto && (
                      <div className="relative h-28 sm:h-24 sm:w-28 w-full shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                        <img
                          src={itemPhoto.src}
                          alt={itemPhoto.alt}
                          className="h-full w-full object-cover object-top"
                          loading="lazy"
                        />
                        <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent p-1.5 text-white">
                          <p className="text-[9.5px] font-semibold truncate leading-tight">{itemPhoto.playerName}</p>
                          <p className="text-[8px] text-slate-300 truncate">{itemPhoto.clubName}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "inline-flex items-center rounded-xs border px-2 py-0.5 text-[10px] font-semibold",
                                CATEGORY_STYLES[item.category] || "bg-muted text-foreground"
                              )}
                            >
                              {item.category}
                            </span>
                            {item.urgent && (
                              <span className="inline-flex items-center gap-1 rounded-xs border border-red-500/30 bg-red-500/10 px-1.5 py-0.5 text-[10px] font-bold text-red-600 dark:text-red-400">
                                Priority Notice
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {item.date}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-foreground mb-1 leading-snug">
                          {item.title}
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
                        <span>Source: <strong className="text-foreground">{item.source}</strong></span>
                        <span className="text-[10px] text-[#176B4D] font-medium">FERWAFA Verified</span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <DialogFooter className="border-t border-border pt-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setOpenAllDialog(false)}
              className="text-xs"
            >
              Close Feed
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
