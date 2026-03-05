import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  FileText,
  Loader2,
  Package,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  Tag,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import type { PublicVerificationResult } from "../backend.d";
import { useVerifyProduct } from "../hooks/useQueries";

function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function AuthenticResult({
  data,
}: {
  data: Extract<
    PublicVerificationResult,
    { __kind__: "authentic" }
  >["authentic"];
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative overflow-hidden rounded-xl border border-success/30 bg-success/5 p-6 glow-green"
      data-ocid="checker.result.success_state"
    >
      {/* Background shimmer */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-br from-success/10 via-transparent to-transparent" />
      </div>

      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-full bg-success/20 flex items-center justify-center border border-success/30">
            <ShieldCheck
              className="w-6 h-6 text-success"
              style={{ color: "oklch(0.7 0.2 145)" }}
            />
          </div>
          <div>
            <h3
              className="font-display font-bold text-xl"
              style={{ color: "oklch(0.82 0.18 145)" }}
            >
              Authentic Product
            </h3>
            <p
              className="text-sm font-body"
              style={{ color: "oklch(0.65 0.15 145)" }}
            >
              This product is verified and genuine
            </p>
          </div>
          <Badge
            className="ml-auto font-body font-semibold"
            style={{
              background: "oklch(0.7 0.2 145 / 0.2)",
              color: "oklch(0.82 0.18 145)",
              border: "1px solid oklch(0.7 0.2 145 / 0.4)",
            }}
          >
            <CheckCircle2 className="w-3 h-3 mr-1" />
            VERIFIED
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoItem icon={Package} label="Product Name" value={data.name} />
          <InfoItem icon={Building2} label="Brand" value={data.brand} />
          <InfoItem icon={Tag} label="Category" value={data.category} />
          <InfoItem
            icon={Calendar}
            label="Registered"
            value={formatDate(data.registeredAt)}
          />
          <div className="sm:col-span-2">
            <InfoItem
              icon={FileText}
              label="Description"
              value={data.description}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function InactiveResult({
  data,
}: {
  data: Extract<PublicVerificationResult, { __kind__: "inactive" }>["inactive"];
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative overflow-hidden rounded-xl border border-warning/30 bg-warning/5 p-6"
      style={{ boxShadow: "0 0 20px oklch(0.78 0.18 60 / 0.2)" }}
      data-ocid="checker.result.error_state"
    >
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-warning/10 via-transparent to-transparent" />
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-5">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center border"
            style={{
              background: "oklch(0.78 0.18 60 / 0.2)",
              borderColor: "oklch(0.78 0.18 60 / 0.3)",
            }}
          >
            <ShieldAlert
              className="w-6 h-6"
              style={{ color: "oklch(0.82 0.16 60)" }}
            />
          </div>
          <div>
            <h3
              className="font-display font-bold text-xl"
              style={{ color: "oklch(0.85 0.15 60)" }}
            >
              Product Deactivated
            </h3>
            <p className="text-sm font-body text-muted-foreground">
              This product has been deactivated by the brand
            </p>
          </div>
          <Badge
            className="ml-auto font-body font-semibold"
            style={{
              background: "oklch(0.78 0.18 60 / 0.2)",
              color: "oklch(0.85 0.15 60)",
              border: "1px solid oklch(0.78 0.18 60 / 0.4)",
            }}
          >
            <AlertTriangle className="w-3 h-3 mr-1" />
            INACTIVE
          </Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InfoItem icon={Package} label="Product Name" value={data.name} />
          <InfoItem icon={Building2} label="Brand" value={data.brand} />
          <InfoItem icon={Tag} label="Category" value={data.category} />
          <InfoItem
            icon={Calendar}
            label="Registered"
            value={formatDate(data.registeredAt)}
          />
        </div>
      </div>
    </motion.div>
  );
}

function NotFoundResult() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="relative overflow-hidden rounded-xl border border-destructive/30 bg-destructive/5 p-6 glow-red"
      data-ocid="checker.result.error_state"
    >
      <div className="absolute inset-0 pointer-events-none bg-gradient-to-br from-destructive/10 via-transparent to-transparent" />
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-destructive/20 flex items-center justify-center border border-destructive/30">
            <ShieldX className="w-6 h-6 text-destructive" />
          </div>
          <div>
            <h3 className="font-display font-bold text-xl text-destructive">
              Product Not Found
            </h3>
            <p className="text-sm font-body text-muted-foreground">
              This product could not be verified
            </p>
          </div>
          <Badge
            variant="destructive"
            className="ml-auto font-body font-semibold"
          >
            <XCircle className="w-3 h-3 mr-1" />
            NOT FOUND
          </Badge>
        </div>
        <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-4">
          <p className="text-sm font-body text-muted-foreground leading-relaxed">
            ⚠️ The code you entered was not found in our registry. This product
            may be <strong className="text-destructive">counterfeit</strong> or
            the code may have been entered incorrectly. Please check the code
            and try again, or contact the brand directly for assistance.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

function InfoItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-lg bg-secondary/30 border border-border/40 p-3">
      <Icon className="w-4 h-4 text-gold mt-0.5 shrink-0" />
      <div className="min-w-0">
        <p className="text-xs font-body font-medium text-muted-foreground uppercase tracking-wider mb-0.5">
          {label}
        </p>
        <p className="text-sm font-body font-medium text-foreground truncate">
          {value}
        </p>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div
      className="rounded-xl border border-border/40 p-6 space-y-4"
      data-ocid="checker.result.loading_state"
    >
      <div className="flex items-center gap-3">
        <Skeleton className="w-12 h-12 rounded-full bg-secondary/60" />
        <div className="space-y-2">
          <Skeleton className="h-5 w-40 bg-secondary/60" />
          <Skeleton className="h-3 w-28 bg-secondary/60" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {["s1", "s2", "s3", "s4"].map((k) => (
          <Skeleton key={k} className="h-16 rounded-lg bg-secondary/60" />
        ))}
      </div>
    </div>
  );
}

// Sample products for hero section display
const sampleProducts = [
  {
    code: "AHH-2024-LUXWT-001",
    name: "Premium Swiss Watch",
    brand: "Chronocraft",
  },
  { code: "AHH-2024-LTHR-002", name: "Leather Handbag", brand: "MaisonLux" },
  {
    code: "AHH-2024-ELEC-003",
    name: "Wireless Earbuds Pro",
    brand: "SonicPure",
  },
];

export default function CheckerPage() {
  const [inputValue, setInputValue] = useState("");
  const [result, setResult] = useState<PublicVerificationResult | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const { mutate: verifyProduct, isPending } = useVerifyProduct();

  const handleVerify = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    setHasSearched(true);
    setResult(null);

    verifyProduct(
      { productCode: trimmed, serialNumber: null },
      {
        onSuccess: (data) => {
          setResult(data);
          setTimeout(() => {
            resultRef.current?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }, 100);
        },
      },
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleVerify();
  };

  return (
    <div className="min-h-[calc(100vh-4rem-80px)]">
      {/* Hero Section */}
      <section className="relative pt-16 pb-12 px-4 sm:px-6 overflow-hidden">
        {/* Decorative background */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full blur-3xl"
            style={{ background: "oklch(0.78 0.16 72 / 0.06)" }}
          />
          <div
            className="absolute top-20 left-1/4 w-[300px] h-[300px] rounded-full blur-3xl"
            style={{ background: "oklch(0.45 0.12 255 / 0.1)" }}
          />
        </div>

        <div className="relative container max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col items-center gap-6"
          >
            {/* Logo */}
            <div className="relative">
              <div
                className="absolute inset-0 rounded-full blur-2xl"
                style={{ background: "oklch(0.78 0.16 72 / 0.2)" }}
              />
              <motion.img
                animate={{ y: [0, -8, 0] }}
                transition={{
                  repeat: Number.POSITIVE_INFINITY,
                  duration: 3,
                  ease: "easeInOut",
                }}
                src="/assets/generated/ahh-product-shield-logo-transparent.dim_300x300.png"
                alt="AHH Product Shield"
                className="relative w-28 h-28 sm:w-36 sm:h-36 object-contain drop-shadow-2xl"
              />
            </div>

            {/* Title */}
            <div>
              <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-6xl mb-3">
                <span className="text-gold">AHH</span>{" "}
                <span className="text-foreground">Product Shield</span>
              </h1>
              <p className="font-body text-lg sm:text-xl text-muted-foreground max-w-lg mx-auto">
                Verify the authenticity of your product instantly — powered by
                blockchain
              </p>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {[
                "Blockchain Verified",
                "Instant Results",
                "Counterfeit Protection",
              ].map((badge) => (
                <span
                  key={badge}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-body font-medium border"
                  style={{
                    background: "oklch(0.78 0.16 72 / 0.08)",
                    borderColor: "oklch(0.78 0.16 72 / 0.25)",
                    color: "oklch(0.85 0.14 72)",
                  }}
                >
                  <Shield className="w-3 h-3" />
                  {badge}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Checker Section */}
      <section className="px-4 sm:px-6 pb-8">
        <div className="container max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="navy-panel rounded-2xl p-6 sm:p-8 glow-gold"
          >
            <div className="flex items-center gap-2 mb-6">
              <Search className="w-5 h-5 text-gold" />
              <h2 className="font-display font-semibold text-lg text-foreground">
                Verify Product Code
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="product-code"
                  className="block text-sm font-body font-medium text-muted-foreground mb-2"
                >
                  Enter product code or serial number
                </label>
                <div className="relative">
                  <Input
                    id="product-code"
                    type="text"
                    placeholder="e.g. AHH-2024-LUXWT-001"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    data-ocid="checker.search_input"
                    className="pr-4 h-12 text-base font-mono bg-secondary/40 border-border/60 focus:border-primary/60 placeholder:text-muted-foreground/50"
                  />
                </div>
              </div>

              <Button
                onClick={handleVerify}
                disabled={!inputValue.trim() || isPending}
                data-ocid="checker.submit_button"
                className="w-full h-12 text-base font-body font-semibold bg-primary text-primary-foreground hover:bg-primary/90 gap-2 shadow-gold"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Verify Authenticity
                  </>
                )}
              </Button>
            </div>

            {/* Sample codes hint */}
            <div className="mt-4 pt-4 border-t border-border/30">
              <p className="text-xs font-body text-muted-foreground mb-2">
                Sample product codes to try:
              </p>
              <div className="flex flex-col gap-1.5">
                {sampleProducts.map((p) => (
                  <button
                    type="button"
                    key={p.code}
                    onClick={() => setInputValue(p.code)}
                    className="text-left text-xs font-mono px-3 py-1.5 rounded-md transition-colors hover:bg-secondary/60 text-muted-foreground hover:text-foreground border border-transparent hover:border-border/40"
                  >
                    <span className="text-gold">{p.code}</span>
                    <span className="ml-2 opacity-60">
                      — {p.name} by {p.brand}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Result Section */}
      <section className="px-4 sm:px-6 pb-16" ref={resultRef}>
        <div className="container max-w-2xl mx-auto">
          <AnimatePresence mode="wait">
            {(isPending || hasSearched) && (
              <div data-ocid="checker.result.card">
                {isPending ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <LoadingSkeleton />
                  </motion.div>
                ) : result ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    {result.__kind__ === "authentic" && (
                      <AuthenticResult data={result.authentic} />
                    )}
                    {result.__kind__ === "inactive" && (
                      <InactiveResult data={result.inactive} />
                    )}
                    {result.__kind__ === "notFound" && <NotFoundResult />}
                  </motion.div>
                ) : null}
              </div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* How It Works */}
      {!hasSearched && (
        <section className="px-4 sm:px-6 pb-16">
          <div className="container max-w-3xl mx-auto">
            <h2 className="font-display font-bold text-2xl text-center mb-8 text-foreground">
              How It Works
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                {
                  step: "01",
                  icon: Search,
                  title: "Enter Code",
                  desc: "Find the product code printed on your item's packaging or label",
                },
                {
                  step: "02",
                  icon: Shield,
                  title: "Blockchain Check",
                  desc: "We instantly verify against our tamper-proof blockchain registry",
                },
                {
                  step: "03",
                  icon: ShieldCheck,
                  title: "Get Results",
                  desc: "Receive a definitive authentic, inactive, or counterfeit verdict",
                },
              ].map((item) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="navy-panel rounded-xl p-5 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className="font-mono text-2xl font-bold"
                      style={{ color: "oklch(0.78 0.16 72 / 0.5)" }}
                    >
                      {item.step}
                    </span>
                    <div
                      className="w-8 h-8 rounded-lg flex items-center justify-center"
                      style={{
                        background: "oklch(0.78 0.16 72 / 0.12)",
                        border: "1px solid oklch(0.78 0.16 72 / 0.25)",
                      }}
                    >
                      <item.icon className="w-4 h-4 text-gold" />
                    </div>
                  </div>
                  <h3 className="font-display font-semibold text-base text-foreground">
                    {item.title}
                  </h3>
                  <p className="text-sm font-body text-muted-foreground leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
