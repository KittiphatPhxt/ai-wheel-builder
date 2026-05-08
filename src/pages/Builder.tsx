import { useEffect, useMemo, useState } from "react";
import {
  FunctionsFetchError,
  FunctionsHttpError,
} from "@supabase/functions-js";
import { useAuth } from "@/contexts/AuthContext";
import { useLang } from "@/contexts/LanguageContext";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/layout/AppShell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  Sparkles,
  ScanEye,
  Loader2,
  Save,
  Eye,
  Code2,
  Image as ImageIcon,
  Coins,
  Database,
  FileCode,
} from "lucide-react";
import { toast } from "sonner";
import { mergeFiles, type SiteFiles } from "@/lib/zip";
import { LoadingGame } from "@/components/LoadingGame";

type LandingType = "standard" | "product-sales" | "lead-gen" | "event-promo" | "app-launch" | "portfolio" | "coming-soon" | "restaurant-menu" | "personal-brand";

const VISION_SURCHARGE = 50;

const COLOR_OPTIONS = [
  { id: "auto", th: "อัตโนมัติ", en: "Auto", colorClass: "bg-gradient-to-r from-gray-200 to-gray-400 dark:from-gray-700 dark:to-gray-600" },
  { id: "blue", th: "น้ำเงิน/ฟ้า", en: "Blue", colorClass: "bg-blue-500" },
  { id: "purple", th: "ม่วง", en: "Purple", colorClass: "bg-purple-500" },
  { id: "green", th: "เขียว", en: "Green", colorClass: "bg-emerald-500" },
  { id: "orange", th: "ส้ม", en: "Orange", colorClass: "bg-orange-500" },
  { id: "red", th: "แดง", en: "Red", colorClass: "bg-red-500" },
  { id: "pink", th: "ชมพู", en: "Pink", colorClass: "bg-pink-500" },
  { id: "yellow", th: "เหลือง/ทอง", en: "Yellow/Gold", colorClass: "bg-yellow-400" },
  { id: "monochrome", th: "ขาวดำ/เทา", en: "Monochrome/Gray", colorClass: "bg-gradient-to-r from-gray-800 to-gray-400" },
];

const THEME_OPTIONS = [
  { id: "auto", th: "อัตโนมัติ", en: "Auto" },
  { id: "modern", th: "Modern Clean (คลีน ทันสมัย)", en: "Modern Clean" },
  { id: "luxury", th: "Luxury (เรียบหรู ดูแพง)", en: "Luxury" },
  { id: "cyberpunk", th: "Cyberpunk (แนวดาร์ก ล้ำยุค)", en: "Cyberpunk" },
  { id: "minimalist", th: "Minimalist (มินิมอล)", en: "Minimalist" },
  { id: "playful", th: "Playful (สนุกสนาน น่ารัก)", en: "Playful" },
];

const LANDING_TYPES: { id: LandingType; price: number; th: string; en: string }[] = [
  { id: "standard", price: 150, th: "แลนดิ้งเพจทั่วไป (Standard)", en: "Standard Landing Page" },
  { id: "coming-soon", price: 150, th: "Coming Soon / เปิดตัวเร็วๆ นี้", en: "Coming Soon / Pre-Launch" },
  { id: "lead-gen", price: 200, th: "เก็บข้อมูลลูกค้า (Lead Gen)", en: "Lead Generation" },
  { id: "event-promo", price: 250, th: "โปรโมทอีเว้นท์/งาน", en: "Event / Webinar Promo" },
  { id: "restaurant-menu", price: 250, th: "ร้านอาหาร / คาเฟ่", en: "Restaurant / Café" },
  { id: "personal-brand", price: 300, th: "Personal Brand / Resume", en: "Personal Brand / Resume" },
  { id: "portfolio", price: 350, th: "แสดงผลงาน (Portfolio)", en: "Portfolio Showcase" },
  { id: "product-sales", price: 400, th: "หน้าขายสินค้า/บริการ", en: "Product / Service Sales" },
  { id: "app-launch", price: 500, th: "เปิดตัวแอป/ซอฟต์แวร์", en: "App / Software Launch" },
];

const Builder = () => {
  const { t, lang } = useLang();
  const { profile, refreshProfile, user, loading: authLoading } = useAuth();
  const [showBetaAlert, setShowBetaAlert] = useState(false);

  useEffect(() => {
    setShowBetaAlert(true);
  }, []);

  const [mode, setMode] = useState<"chat" | "vision">("chat");
  const [siteType, setSiteType] = useState<LandingType>("standard");
  const [selectedColor, setSelectedColor] = useState("auto");
  const [selectedTheme, setSelectedTheme] = useState("auto");
  const [prompt, setPrompt] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [files, setFiles] = useState<SiteFiles | null>(null);
  const [view, setView] = useState<"preview" | "html" | "css" | "js">(
    "preview",
  );
  const [title, setTitle] = useState("");
  const [previewKey, setPreviewKey] = useState(0);
  const [lastApiCall, setLastApiCall] = useState<number | null>(null);
  const [apiCooldown, setApiCooldown] = useState<number>(0);
  const [apiRetryCount, setApiRetryCount] = useState<number>(0);
  const [retryQueue, setRetryQueue] = useState<(() => void)[]>([]);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [circuitBreaker, setCircuitBreaker] = useState<{
    open: boolean;
    failures: number;
    lastFailure: number | null;
  }>({
    open: false,
    failures: 0,
    lastFailure: null,
  });

  const cost = useMemo(() => {
    const base = LANDING_TYPES.find((s) => s.id === siteType)?.price ?? 120;
    return (
      base +
      (mode === "vision" ? VISION_SURCHARGE : 0)
    );
  }, [siteType, mode]);

  const checkCircuitBreaker = () => {
    if (circuitBreaker.open) {
      const now = Date.now();
      const cooldownMs = 5 * 60 * 1000; // 5 minutes circuit breaker
      if (
        circuitBreaker.lastFailure &&
        now - circuitBreaker.lastFailure > cooldownMs
      ) {
        // Reset circuit breaker
        setCircuitBreaker({ open: false, failures: 0, lastFailure: null });
        return true;
      }
      return false;
    }
    return true;
  };

  const checkApiCooldown = () => {
    return apiCooldown === 0;
  };

  const recordFailure = () => {
    setCircuitBreaker((prev) => {
      const newFailures = prev.failures + 1;
      if (newFailures >= 5) {
        // Open circuit after 5 failures
        return { open: true, failures: newFailures, lastFailure: Date.now() };
      }
      return { ...prev, failures: newFailures };
    });
  };

  // API cooldown countdown timer
  useEffect(() => {
    if (apiCooldown > 0) {
      const timer = setTimeout(() => {
        setApiCooldown((prev) => {
          const newCooldown = Math.max(0, prev - 1);
          // Execute queued retries when cooldown ends
          if (newCooldown === 0 && retryQueue.length > 0) {
            const nextRetry = retryQueue[0];
            setRetryQueue((prev) => prev.slice(1));
            nextRetry();
          }
          return newCooldown;
        });
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [apiCooldown, retryQueue]);

  // Track elapsed time during generation
  useEffect(() => {
    if (!generating) {
      setElapsedTime(0);
      return;
    }
    const interval = setInterval(() => {
      setElapsedTime((prev) => prev + 1000);
    }, 1000);
    return () => clearInterval(interval);
  }, [generating]);

  const hasEnough = (profile?.points ?? 0) >= cost;
  const inputReady = mode === "chat" ? prompt.trim().length > 0 : !!imageFile;
  const canGenerate =
    hasEnough &&
    inputReady &&
    !generating &&
    apiCooldown === 0 &&
    !circuitBreaker.open;
  const mergedHtml = useMemo(() => (files ? mergeFiles(files) : ""), [files]);

  const handleImage = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error(lang === "th" ? "ไฟล์ต้องเป็นรูปภาพ" : "Must be an image");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error(lang === "th" ? "ไฟล์ใหญ่เกิน 8MB" : "Max 8MB");
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  };

  const generate = async () => {
    if (!user || !profile || authLoading) return;
    if (!hasEnough) {
      toast.error(t("builder_insufficient"));
      return;
    }
    if (mode === "chat" && !prompt.trim()) {
      toast.error(
        lang === "th" ? "กรุณาพิมพ์คำอธิบาย" : "Please enter a description",
      );
      return;
    }
    if (mode === "vision" && !imageFile) {
      toast.error(lang === "th" ? "กรุณาอัปโหลดภาพ" : "Please upload an image");
      return;
    }

    // Check circuit breaker
    if (!checkCircuitBreaker()) {
      toast.error(
        lang === "th"
          ? "ระบบ AI ทำงานผิดปกติชั่วคราว กรุณาลองใหม่ภายหลัง"
          : "AI system temporarily unavailable. Please try again later.",
      );
      return;
    }

    // Check API cooldown
    if (!checkApiCooldown()) {
      // Add to retry queue if not already generating
      if (!generating) {
        setRetryQueue((prev) => [...prev, () => generate()]);
        toast.info(
          lang === "th"
            ? `เพิ่มในคิวรอแล้ว จะทำงานอัตโนมัติเมื่อถึงเวลา`
            : `Added to retry queue. Will run automatically when ready.`,
        );
      }
      return;
    }

    const { error: authUserErr } = await supabase.auth.getUser();
    if (authUserErr) {
      toast.error(
        lang === "th"
          ? "เซสชันหมดอายุ — เข้าสู่ระบบใหม่"
          : "Session expired — sign in again",
      );
      return;
    }
    const { data: sessWrap } = await supabase.auth.getSession();
    if (!sessWrap.session?.access_token) {
      toast.error(
        lang === "th"
          ? "เซสชันหมดอายุ — เข้าสู่ระบบใหม่"
          : "Session expired — sign in again",
      );
      return;
    }

    const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    setGenerating(true);
    setGenerationError(null);
    setLastApiCall(Date.now());
    setFiles(null);
    const projectTitle =
      title.trim() ||
      prompt.slice(0, 60) ||
      (lang === "th" ? "เว็บไซต์ใหม่" : "New site");

    try {
      let imageBase64: string | undefined;
      if (mode === "vision" && imageFile) {
        imageBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement("canvas");
              let { width, height } = img;
              const MAX_DIM = 800;
              
              if (width > height) {
                if (width > MAX_DIM) {
                  height = Math.round((height * MAX_DIM) / width);
                  width = MAX_DIM;
                }
              } else {
                if (height > MAX_DIM) {
                  width = Math.round((width * MAX_DIM) / height);
                  height = MAX_DIM;
                }
              }
              
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext("2d");
              if (ctx) ctx.drawImage(img, 0, 0, width, height);
              resolve(canvas.toDataURL("image/jpeg", 0.6));
            };
            img.onerror = reject;
            img.src = event.target?.result as string;
          };
          reader.onerror = reject;
          reader.readAsDataURL(imageFile);
        });
      }

      const invokeOnce = async () => {
        const { data: s } = await supabase.auth.getSession();
        const token = s.session?.access_token;
        if (!token) {
          return { data: null, error: new FunctionsHttpError({ status: 401 }) };
        }
        return supabase.functions.invoke("build-site", {
          body: {
            mode,
            prompt,
            imageBase64,
            lang,
            siteType,
            theme: selectedTheme,
            color: selectedColor,
          },
          timeout: 180_000,
          headers: {
            Authorization: `Bearer ${token}`,
            apikey: publishableKey,
          },
        });
      };

      let { data: aiData, error: fnError } = await invokeOnce();
      if (
        fnError instanceof FunctionsHttpError &&
        fnError.context?.status === 401
      ) {
        await supabase.auth.refreshSession();
        const retry = await invokeOnce();
        aiData = retry.data;
        fnError = retry.error;
      }

      if (fnError) {
        if (fnError instanceof FunctionsHttpError) {
          const status = fnError.context?.status ?? 0;
          let serverDetail = "";
          try {
            const body = (await fnError.context.clone().json()) as {
              message?: string;
              error?: string;
            };
            serverDetail =
              body?.message ||
              (body?.error && body.error !== "build_site_failed"
                ? body.error
                : "") ||
              "";
          } catch {
            /* ignore */
          }
          if (status === 402) {
            const msg =
              lang === "th"
                ? "เครดิต AI หมด กรุณาเติม"
                : "AI credits exhausted. Top up.";
            setGenerationError(msg);
            toast.error(msg);
            setApiRetryCount(0); // Reset on credit exhaustion
            return;
          }
          if (status === 429) {
            setApiRetryCount((prev) => prev + 1);
            setLastApiCall(Date.now());
            recordFailure();
            const waitTime = Math.min(Math.pow(2, apiRetryCount + 1), 10) * 30; // In seconds
            const msg = t("builder_rate_limited").replace(
              "%d",
              waitTime.toString(),
            );
            setGenerationError(msg);
            toast.error(msg);
            return;
          }
          if (status === 401) {
            const msg =
              lang === "th"
                ? "เข้าสู่ระบบใหม่แล้วลองอีกครั้ง"
                : "Please sign in again and retry";
            setGenerationError(msg);
            toast.error(msg);
            setApiRetryCount(0);
            return;
          }
          if (status >= 500) {
            const errMsg =
              lang === "th"
                ? "เซิร์ฟเวอร์ AI มีข้อผิดพลาด — ลองใหม่อีกครั้ง"
                : "AI server error — try again";
            setGenerationError(errMsg);
            toast.error(errMsg);
            setApiRetryCount((prev) => prev + 1);
            recordFailure();
            return;
          }
        }
        if (fnError instanceof FunctionsFetchError) {
          const errMsg =
            lang === "th"
              ? "เครือข่ายมีปัญหา — ลองใหม่"
              : "Network error — try again";
          setGenerationError(errMsg);
          toast.error(errMsg);
          return;
        }
        toast.error(
          fnError.message || (lang === "th" ? "คำขอล้มเหลว" : "Request failed"),
        );
        setGenerationError(
          fnError.message || (lang === "th" ? "คำขอล้มเหลว" : "Request failed"),
        );
        return;
      }

      const payload = aiData as {
        files?: SiteFiles;
        fallback?: boolean;
        error?: string;
        message?: string;
      } | null;

      if (
        payload?.error &&
        !String(payload?.files?.["index.html"] ?? "").trim()
      ) {
        toast.error(
          lang === "th"
            ? "AI ไม่ได้ส่งเว็บไซต์ — ลองใหม่"
            : "AI did not return a website — try again",
        );
        return;
      }

      const f: SiteFiles | undefined = payload?.files;
      if (!f || !String(f["index.html"] ?? "").trim()) {
        toast.error(
          lang === "th"
            ? "ไม่ได้รับไฟล์เว็บจาก AI — ลองใหม่"
            : "No site files from AI — try again",
        );
        return;
      }

      const nextFiles: SiteFiles = {
        "index.html": f["index.html"],
        "styles.css": f["styles.css"] ?? "",
        "script.js": f["script.js"] ?? "",
      };
      setFiles(nextFiles);
      setPreviewKey((k) => k + 1);
      const usedAiFallback = !!payload?.fallback;

      const merged = mergeFiles(nextFiles);

      const { data: deductData, error: deductErr } = await supabase.rpc(
        "deduct_builder_points",
        {
          p_amount: cost,
        },
      );
      if (!deductErr) {
        const d = deductData as { ok?: boolean; error?: string } | null;
        if (!d?.ok) {
          toast.error(t("builder_insufficient"));
          return;
        }
      } else {
        const { data: row } = await supabase
          .from("profiles")
          .select("points")
          .eq("id", user.id)
          .single();
        if (!row || row.points < cost) {
          toast.error(t("builder_insufficient"));
          return;
        }
        const { data: updated, error: upErr } = await supabase
          .from("profiles")
          .update({ points: row.points - cost })
          .eq("id", user.id)
          .eq("points", row.points)
          .select("id")
          .maybeSingle();
        if (upErr || !updated) {
          toast.error(
            lang === "th"
              ? "แต้มเปลี่ยนแล้ว ลองใหม่"
              : "Balance changed — try again",
          );
          await refreshProfile();
          return;
        }
      }

      const { error: insertErr } = await supabase.from("sites").insert({
        user_id: user.id,
        title: projectTitle,
        description: prompt.slice(0, 200),
        html: merged,
        files: nextFiles as unknown as Record<string, string>,
        mode,
      });
      if (insertErr) {
        console.error(insertErr);
        toast.error(
          lang === "th"
            ? "สร้างแล้ว แต่บันทึกโปรเจกต์ไม่สำเร็จ — กดบันทึกด้านขวา"
            : "Generated, but save failed — use Save on the right",
        );
      } else if (usedAiFallback) {
        toast.warning(
          lang === "th"
            ? "บันทึกแล้ว แต่ได้เทมเพลตสำรอง — AI ไม่ส่งโครงสร้างไฟล์ครบ ลองสร้างอีกครั้ง"
            : "Saved with placeholder — AI did not return full site files. Try generating again.",
        );
      } else {
        toast.success(
          lang === "th"
            ? "✨ สร้างและบันทึกใน My Projects แล้ว!"
            : "✨ Saved to My Projects!",
        );
      }

      // Reset retry count on successful generation
      setApiRetryCount(0);
      // Reset circuit breaker on success
      setCircuitBreaker({ open: false, failures: 0, lastFailure: null });
      await refreshProfile();
    } catch (err) {
      console.error(err);
      const msg =
        err instanceof Error && err.name === "AbortError"
          ? lang === "th"
            ? "หมดเวลา ลองใหม่อีกครั้ง"
            : "Timed out — try again"
          : lang === "th"
            ? "เกิดข้อผิดพลาด"
            : "Something went wrong";
      setGenerationError(msg);
      toast.error(msg);
    } finally {
      setGenerating(false);
    }
  };



  if (authLoading || (user && !profile)) {
    return (
      <AppShell>
        <div className="container py-24 flex flex-col items-center justify-center gap-3 text-muted-foreground">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <p className="text-sm">
            {lang === "th" ? "กำลังโหลดโปรไฟล์..." : "Loading your profile..."}
          </p>
        </div>
      </AppShell>
    );
  }

  if (!user || !profile) {
    return null;
  }

  return (
    <AppShell>
      <div className="container py-10 max-w-7xl">
        <div className="mb-6">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-gradient">
            {t("builder_title")}
          </h1>
          <p className="text-muted-foreground mt-1">{t("tagline")}</p>
        </div>

        <Tabs
          value={mode}
          onValueChange={(v) => setMode(v as "chat" | "vision")}
        >
          <TabsList className="glass mb-6">
            <TabsTrigger
              value="chat"
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Sparkles className="h-4 w-4 mr-2" /> {t("builder_chat_title")}
            </TabsTrigger>
            <TabsTrigger
              value="vision"
              className="data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground"
            >
              <ScanEye className="h-4 w-4 mr-2" /> {t("builder_vision_title")}
              <span className="ml-2 text-xs opacity-80">
                +{VISION_SURCHARGE}
              </span>
            </TabsTrigger>
          </TabsList>

          <div className="grid lg:grid-cols-2 gap-6 stagger-fade-up">
            {/* Input panel */}
            <div className="glass-strong rounded-2xl p-6 space-y-4">
              {/* Site type selector */}
              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">
                  {lang === "th" ? "ประเภท Landing Page" : "Landing Page Type"}
                </div>
                <div className="grid grid-cols-2 gap-2 stagger-fade-up">
                  {LANDING_TYPES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSiteType(s.id)}
                      className={`hover-lift text-left p-3 rounded-xl border transition ${
                        siteType === s.id
                          ? "border-primary/50 bg-primary/10"
                          : "border-white/10 hover:border-white/20 hover:bg-white/5"
                      }`}
                    >
                      <div className="font-semibold text-sm truncate">
                        {lang === "th" ? s.th : s.en}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                        <Coins className="h-3 w-3" /> {s.price} {t("points")}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">
                  {lang === "th" ? "ชื่อโปรเจกต์" : "Project name"}
                </div>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    lang === "th"
                      ? "จะใช้เป็นชื่อใน My Projects"
                      : "Shown in My Projects"
                  }
                  maxLength={120}
                  className="text-sm"
                />
              </div>

              {/* THEME & COLOR PICKER */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">
                    {lang === "th" ? "สไตล์ธีม (Theme)" : "Theme Style"}
                  </div>
                  <Select value={selectedTheme} onValueChange={setSelectedTheme}>
                    <SelectTrigger className="w-full text-sm bg-background/50 border-white/10">
                      <SelectValue placeholder="Select theme" />
                    </SelectTrigger>
                    <SelectContent className="glass-strong border-primary/20 text-foreground">
                      {THEME_OPTIONS.map((t) => (
                        <SelectItem key={t.id} value={t.id} className="focus:bg-primary/20 cursor-pointer">
                          {lang === "th" ? t.th : t.en}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1.5">
                    {lang === "th" ? "โทนสี (Color)" : "Primary Color"}
                  </div>
                  <Select value={selectedColor} onValueChange={setSelectedColor}>
                    <SelectTrigger className="w-full text-sm bg-background/50 border-white/10">
                      <SelectValue placeholder="Select color" />
                    </SelectTrigger>
                    <SelectContent className="glass-strong border-primary/20 text-foreground">
                      {COLOR_OPTIONS.map((c) => (
                        <SelectItem key={c.id} value={c.id} className="focus:bg-primary/20 cursor-pointer">
                          <div className="flex items-center gap-2">
                            <div className={cn("w-3.5 h-3.5 rounded-full shadow-sm border border-white/20", c.colorClass)} />
                            {lang === "th" ? c.th : c.en}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <TabsContent value="chat" className="m-0 space-y-4">
                {/* Dynamic Prompt Guide (Placed ABOVE textarea to encourage reading) */}
                <div className="glass-strong border border-primary/20 bg-primary/5 rounded-xl p-4 text-xs text-muted-foreground space-y-2 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />
                  <div className="font-semibold text-primary flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4" /> 
                    {lang === "th"
                      ? `แนวทางเขียน Prompt สำหรับ ${LANDING_TYPES.find(s => s.id === siteType)?.th}`
                      : `Prompt Guide for ${LANDING_TYPES.find(s => s.id === siteType)?.en}`}
                  </div>

                  <ul className="space-y-1.5 list-disc pl-4 text-foreground/80">
                    {siteType === 'standard' && (
                      <>
                        <li>{lang === 'th' ? "ระบุจุดประสงค์หลักของหน้าเว็บ (เช่น นำเสนอบริษัท, ให้ข้อมูลทั่วไป)" : "Specify the main purpose (e.g., company overview, general info)"}</li>
                        <li>{lang === 'th' ? "บอกหัวข้อที่อยากให้นำเสนอ (เช่น เกี่ยวกับเรา, บริการหลัก, ติดต่อ)" : "Mention key sections (e.g., About Us, Services, Contact)"}</li>
                        <li>{lang === 'th' ? "เลือกโทนสีและสไตล์ที่เข้ากับแบรนด์ของคุณ" : "Choose a color tone and style that matches your brand"}</li>
                      </>
                    )}
                    {siteType === 'product-sales' && (
                      <>
                        <li>{lang === 'th' ? "ระบุสินค้า/บริการที่ต้องการขายให้ชัดเจน (เช่น คอร์สเรียน, สินค้าไอที)" : "Specify the product/service clearly"}</li>
                        <li>{lang === 'th' ? "บอกจุดเด่นหรือฟีเจอร์ที่อยากนำเสนอ (เช่น ขอตารางราคา 3 ระดับ, ขอ FAQ)" : "Mention key features (e.g., 3 pricing tiers, FAQ)"}</li>
                        <li>{lang === 'th' ? "เน้นปุ่ม Call to Action สั่งซื้อสินค้า" : "Focus on 'Buy Now' or purchase CTA buttons"}</li>
                      </>
                    )}
                    {siteType === 'lead-gen' && (
                      <>
                        <li>{lang === 'th' ? "ระบุสิ่งที่จะแลกเปลี่ยนกับข้อมูลลูกค้า (เช่น E-book ฟรี, ส่วนลด)" : "Specify the lead magnet (e.g., Free E-book, Discount)"}</li>
                        <li>{lang === 'th' ? "ขอฟอร์มกรอกข้อมูลที่โดดเด่น (ชื่อ, อีเมล, เบอร์โทร)" : "Request a prominent lead capture form (Name, Email)"}</li>
                        <li>{lang === 'th' ? "เน้นสร้างความน่าเชื่อถือ เช่น โลโก้พาร์ทเนอร์ หรือรีวิวสั้นๆ" : "Add social proof, partner logos, or short testimonials"}</li>
                      </>
                    )}
                    {siteType === 'event-promo' && (
                      <>
                        <li>{lang === 'th' ? "ระบุชื่องาน วันที่ เวลา และสถานที่ให้ชัดเจน" : "Specify event name, date, time, and location"}</li>
                        <li>{lang === 'th' ? "ขอตารางกำหนดการ (Agenda) และส่วนแนะนำวิทยากร (Speakers)" : "Request an Agenda schedule and Speakers section"}</li>
                        <li>{lang === 'th' ? "ขอปุ่ม 'ลงทะเบียนเข้าร่วมงาน'" : "Request a 'Register for Event' button"}</li>
                      </>
                    )}
                    {siteType === 'app-launch' && (
                      <>
                        <li>{lang === 'th' ? "บอกฟีเจอร์หลักของแอปหรือซอฟต์แวร์ (เช่น ช่วยลดเวลาทำงาน 50%)" : "Mention core app features/benefits"}</li>
                        <li>{lang === 'th' ? "ขอปุ่ม 'ดาวน์โหลดบน App Store' หรือ 'ทดลองใช้ฟรี'" : "Request 'Download on App Store' or 'Start Free Trial' buttons"}</li>
                        <li>{lang === 'th' ? "เน้นสไตล์ที่ดูล้ำสมัยและสะอาดตา" : "Focus on clean, modern, tech-focused design"}</li>
                      </>
                    )}
                    {siteType === 'portfolio' && (
                      <>
                        <li>{lang === 'th' ? "ระบุวิชาชีพหรือสายงาน (เช่น ช่างภาพ, กราฟิกดีไซเนอร์, โปรแกรมเมอร์)" : "Specify your profession/field"}</li>
                        <li>{lang === 'th' ? "ขอส่วนโชว์ผลงาน (Gallery / Projects) แบบ Grid สวยๆ" : "Request a beautiful Grid for Gallery / Projects"}</li>
                        <li>{lang === 'th' ? "ขอส่วนติดต่อจ้างงานด้านล่าง" : "Request a 'Hire Me' / Contact section at the bottom"}</li>
                      </>
                    )}
                    {siteType === 'coming-soon' && (
                      <>
                        <li>{lang === 'th' ? "ระบุชื่อโปรเจกต์และคำโปรยที่น่าตื่นเต้น" : "Specify project name and an exciting hook/tagline"}</li>
                        <li>{lang === 'th' ? "ขอฟอร์มกรอกอีเมลเพื่อรับการแจ้งเตือนเมื่อเปิดตัว" : "Request an email form to get notified on launch"}</li>
                        <li>{lang === 'th' ? "ขอไอคอน Social Media สำหรับติดตามข่าวสาร" : "Request Social Media icons for updates"}</li>
                      </>
                    )}
                    {siteType === 'restaurant-menu' && (
                      <>
                        <li>{lang === 'th' ? "ระบุประเภทร้านอาหาร (เช่น คาเฟ่มินิมอล, ร้านอาหารอิตาเลียน)" : "Specify restaurant type (e.g., Minimalist Cafe, Italian)"}</li>
                        <li>{lang === 'th' ? "ขอส่วนเมนูแนะนำ (Signature Dishes) พร้อมรูปภาพน่ากิน" : "Request Signature Dishes section with images"}</li>
                        <li>{lang === 'th' ? "ขอส่วนแผนที่การเดินทางและเวลาเปิด-ปิด" : "Request location map and opening hours"}</li>
                      </>
                    )}
                    {siteType === 'personal-brand' && (
                      <>
                        <li>{lang === 'th' ? "ระบุชื่อและสโลแกนประจำตัว" : "Specify your name and personal tagline"}</li>
                        <li>{lang === 'th' ? "ขอส่วนบอกเล่าเรื่องราว/ประวัติการทำงาน (My Journey)" : "Request a 'My Journey' or experience section"}</li>
                        <li>{lang === 'th' ? "ขอส่วนรวมลิงก์ช่องทางการติดตามทั้งหมด" : "Request a section with all social/contact links"}</li>
                      </>
                    )}
                  </ul>

                  <div className="pt-2 border-t border-primary/10">
                    <div className="font-semibold text-foreground/90 mb-1.5 flex items-center gap-1.5">
                      <Code2 className="h-3.5 w-3.5" />
                      {lang === "th" ? "✨ ตัวอย่างแบบก๊อปปี้ไปวางได้เลย:" : "✨ Example to copy-paste:"}
                    </div>
                    <div className="bg-black/40 border border-white/5 rounded-md p-2.5 text-foreground leading-relaxed">
                      {siteType === 'standard' && (lang === "th" ? "แลนดิ้งเพจบริษัทซอฟต์แวร์ โทนสีน้ำเงิน-ขาว สไตล์ Modern Clean ขอมีส่วน Hero แนะนำบริษัท, บริการที่เรามี, ผลงานที่ผ่านมา และฟอร์มติดต่อสอบถาม" : "Software company landing page, blue-white tone, modern clean style. Include hero, services, past work, and contact form.")}
                      {siteType === 'product-sales' && (lang === "th" ? "เซลล์เพจขายคอร์สเรียน AI โทนสีมืดสไตล์ Cyberpunk ขอพาดหัวดึงดูด มีตารางราคา 3 แพ็กเกจ และมีส่วนคำถามที่พบบ่อย (FAQ)" : "AI course sales page, dark cyberpunk style, big headline, 3 pricing tiers, and FAQ at the bottom.")}
                      {siteType === 'lead-gen' && (lang === "th" ? "หน้าแจก E-book สรุปเทรนด์มาร์เก็ตติ้งปีหน้า ขอเน้นฟอร์มกรอกอีเมลก้อนใหญ่ๆ ตรงกลาง มีโลโก้แบรนด์พาร์ทเนอร์เพื่อความน่าเชื่อถือ" : "E-book download page for marketing trends, central prominent email form, partner logos for trust.")}
                      {siteType === 'event-promo' && (lang === "th" ? "เว็บโปรโมทงานสัมมนา Tech Future 2026 โทนสีล้ำยุค มีบอกวันเวลาสถานที่ ตารางช่วงเช้า-บ่าย และปุ่มลงทะเบียนซื้อบัตร" : "Tech Future 2026 seminar page, futuristic, date/location, morning/afternoon agenda, ticket button.")}
                      {siteType === 'app-launch' && (lang === "th" ? "หน้าเปิดตัวแอปจัดตารางเวลา โทนสะอาดตาสไตล์ Apple มีภาพโชว์ UI แอปเป็นฮีโร่ และปุ่มโหลด App Store / Google Play" : "Time management app launch, clean Apple style, UI mockup hero, App Store/Google Play buttons.")}
                      {siteType === 'portfolio' && (lang === "th" ? "พอร์ตโฟลิโอของช่างภาพสายสตรีท โทนขาวดำ ดาร์กๆ มีแกลลอรีรูปโชว์ผลงานแบบ Grid และช่องทางติดต่อจ้างงาน" : "Street photographer portfolio, dark monochrome, grid gallery showcase, and hire me contact section.")}
                      {siteType === 'coming-soon' && (lang === "th" ? "หน้า Coming Soon โปรเจกต์ลับ โทนลึกลับ มีข้อความ 'เตรียมพบกับประสบการณ์ใหม่' และช่องให้กรอกอีเมลรับแจ้งเตือน" : "Coming Soon page for secret project, mysterious tone, 'Prepare for new experience' text, email notify form.")}
                      {siteType === 'restaurant-menu' && (lang === "th" ? "เว็บคาเฟ่สไตล์มินิมอลญี่ปุ่น โทนสีอบอุ่น มีเมนูกาแฟและขนมเด่นๆ โชว์รูปสวยๆ และแผนที่ร้านด้านล่าง" : "Japanese minimal cafe, warm tone, signature coffee and pastry menu, aesthetic photos, and bottom map.")}
                      {siteType === 'personal-brand' && (lang === "th" ? "เว็บเรซูเม่ของ Marketing Director โทนสีน้ำเงินน่าเชื่อถือ มีประวัติการทำงาน โปรเจกต์ที่เคยทำสำเร็จ และฟอร์มติดต่อ" : "Resume for Marketing Director, professional blue, work history timeline, successful projects, and contact form.")}
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <Textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={
                      lang === "th"
                        ? "พิมพ์ไอเดียเว็บของคุณที่นี่... (อ่านแนวทางด้านบนก่อนเพื่อผลลัพธ์ที่ดีที่สุด)"
                        : "Describe your website idea here... (read the guide above for best results)"
                    }
                    rows={6}
                    maxLength={2000}
                    className="resize-none"
                  />
                  <div className="text-xs text-muted-foreground text-right">
                    {prompt.length}/2000
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="vision" className="m-0 space-y-3">
                <label className="block">
                  <div className="glass border-2 border-dashed border-white/15 rounded-xl p-6 text-center cursor-pointer hover:bg-white/5 transition">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="preview"
                        className="max-h-56 mx-auto rounded-lg"
                      />
                    ) : (
                      <div className="space-y-2">
                        <ImageIcon className="h-10 w-10 mx-auto text-muted-foreground" />
                        <div className="text-sm font-medium">
                          {t("builder_upload_image")}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {t("builder_drop_hint")}
                        </div>
                      </div>
                    )}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleImage(e.target.files?.[0])}
                  />
                </label>
                <Textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={
                    lang === "th"
                      ? "คำอธิบายเพิ่มเติม (ไม่บังคับ)"
                      : "Optional extra notes"
                  }
                  rows={3}
                  maxLength={500}
                  className="resize-none"
                />
              </TabsContent>

              <Button
                onClick={generate}
                disabled={!canGenerate}
                className="w-full bg-gradient-hero text-primary-foreground border-0 h-12 text-base"
              >
                {generating ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />{" "}
                    {t("builder_generating")}
                  </>
                ) : circuitBreaker.open ? (
                  lang === "th" ? (
                    "ระบบ AI ทำงานผิดปกติ"
                  ) : (
                    "AI System Unavailable"
                  )
                ) : apiCooldown > 0 ? (
                  lang === "th" ? (
                    `รอ ${apiCooldown} วินาที`
                  ) : (
                    `Wait ${apiCooldown}s`
                  )
                ) : !hasEnough ? (
                  t("builder_insufficient")
                ) : !inputReady ? (
                  lang === "th" ? (
                    "กรอกข้อมูลให้ครบ"
                  ) : (
                    "Fill in required fields"
                  )
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />{" "}
                    {t("builder_generate")} ({cost} {t("points")})
                  </>
                )}
              </Button>
            </div>

            {/* Output panel */}
            <div className="glass-strong rounded-2xl overflow-hidden flex flex-col min-h-[600px] hover-lift">
              <div className="flex items-center justify-between p-3 border-b border-white/10 gap-2 flex-wrap">
                <Tabs
                  value={view}
                  onValueChange={(v) => setView(v as typeof view)}
                  className="flex-1 min-w-0"
                >
                  <TabsList className="glass h-auto min-h-8 flex-wrap justify-start">
                    <TabsTrigger value="preview" className="h-6 px-2 text-xs">
                      <Eye className="h-3.5 w-3.5 mr-1" />
                      Preview
                    </TabsTrigger>
                    <TabsTrigger value="html" className="h-6 px-2 text-xs">
                      <FileCode className="h-3.5 w-3.5 mr-1" />
                      HTML
                    </TabsTrigger>
                    <TabsTrigger value="css" className="h-6 px-2 text-xs">
                      <Code2 className="h-3.5 w-3.5 mr-1" />
                      CSS
                    </TabsTrigger>
                    <TabsTrigger value="js" className="h-6 px-2 text-xs">
                      <Code2 className="h-3.5 w-3.5 mr-1" />
                      JS
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
                {files && !generating && (
                  <Button
                    size="sm"
                    onClick={() => {
                      const blob = new Blob([mergedHtml], { type: 'text/html' });
                      const url = URL.createObjectURL(blob);
                      window.open(url, '_blank');
                    }}
                    className="bg-primary text-primary-foreground hover:opacity-90"
                  >
                    <Eye className="h-4 w-4 mr-1.5" /> {lang === 'th' ? 'ดูแบบเต็มหน้าจอ' : 'Full Preview'}
                  </Button>
                )}
              </div>

              <div className="flex-1 overflow-auto bg-background/50 relative">
                {generating && !files && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-gradient-hero animate-pulse-glow flex items-center justify-center">
                      <Sparkles className="h-6 w-6 text-primary-foreground" />
                    </div>
                    <div className="text-sm text-muted-foreground animate-pulse">
                      {t("builder_generating")}
                    </div>
                  </div>
                )}
                {!files && !generating && (
                  <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
                    {lang === "th"
                      ? "พรีวิวจะแสดงที่นี่"
                      : "Preview will appear here"}
                  </div>
                )}
                {files && view === "preview" && (
                  <iframe
                    key={previewKey}
                    srcDoc={mergedHtml}
                    title="preview"
                    className="w-full h-full min-h-[600px] bg-white"
                    sandbox="allow-scripts allow-forms allow-popups allow-downloads"
                  />
                )}
                {files && view === "html" && (
                  <pre className="p-4 text-xs font-mono text-foreground/80 whitespace-pre-wrap break-words">
                    {files["index.html"]}
                  </pre>
                )}
                {files && view === "css" && (
                  <pre className="p-4 text-xs font-mono text-foreground/80 whitespace-pre-wrap break-words">
                    {files["styles.css"] || `/* No custom CSS */`}
                  </pre>
                )}
                {files && view === "js" && (
                  <pre className="p-4 text-xs font-mono text-foreground/80 whitespace-pre-wrap break-words">
                    {files["script.js"] || `// No JS`}
                  </pre>
                )}
              </div>
            </div>
          </div>
        </Tabs>
      </div>

      {/* Loading overlay dialog */}
      <Dialog open={generating && !files} onOpenChange={() => {}} modal={true}>
        <DialogContent
          className="border-0 bg-transparent shadow-none p-0 max-w-full w-screen h-screen max-h-screen"
          onPointerDownOutside={(e) => e.preventDefault()}
          onEscapeKeyDown={(e) => e.preventDefault()}
        >
          <DialogTitle className="sr-only">Loading</DialogTitle>
          <DialogDescription className="sr-only">Generating website</DialogDescription>
          <LoadingGame
            lang={lang as "th" | "en"}
            elapsed={elapsedTime}
            error={generationError}
          />
        </DialogContent>
      </Dialog>
      {/* Beta Warning Dialog */}
      <Dialog open={showBetaAlert} onOpenChange={setShowBetaAlert}>
        <DialogContent className="glass-strong border-primary/20">
          <DialogTitle className="sr-only">Beta Notice</DialogTitle>
          <DialogDescription className="sr-only">Beta version information</DialogDescription>
          <DialogHeader>
            <DialogTitle className="text-xl flex items-center gap-2 text-primary">
              <Sparkles className="h-5 w-5" />
              {lang === "th" ? "ยินดีต้อนรับสู่โหมดเบต้า (Beta) 🚀" : "Welcome to Beta Mode 🚀"}
            </DialogTitle>
            <DialogDescription asChild className="text-foreground/80 pt-2 space-y-2">
              <div>
                <p>
                  {lang === "th" 
                    ? "ระบบ AI Builder ยังอยู่ในช่วงกำลังพัฒนาและเรียนรู้อย่างต่อเนื่อง บางครั้งอาจจะมีความล่าช้า หรือเกิด Error ได้บ้าง (เช่น โค้ดขาดหาย หรือแสดงผลเพี้ยน)" 
                    : "The AI Builder is currently in active development. You might occasionally experience delays or errors (e.g., missing code or visual glitches)."}
                </p>
                <div className="bg-primary/10 p-3 rounded-lg border border-primary/20 mt-2">
                  <span className="font-semibold text-primary">{lang === "th" ? "💡 คำแนะนำ:" : "💡 Recommendations:"}</span>
                  <ul className="list-disc pl-4 mt-1 space-y-1 text-xs text-foreground/80">
                    <li>{lang === "th" ? "หากหน้าเว็บออกมาว่างเปล่า ให้ลองกดสร้างใหม่อีกครั้ง" : "If the generated site is blank, try generating again."}</li>
                    <li>{lang === "th" ? "คุณสามารถดูเคล็ดลับการพิมพ์ Prompt ได้ในกล่องคำแนะนำด้านบน" : "Check the prompt guide box above for the best results."}</li>
                  </ul>
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button onClick={() => setShowBetaAlert(false)} className="bg-primary text-primary-foreground">
              {lang === "th" ? "รับทราบ ลุยเลย!" : "Got it, let's go!"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
};

export default Builder;
