import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  ClipboardList,
  Copy,
  History,
  Loader2,
  Lock,
  LogIn,
  Package,
  Plus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { VerificationResult } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useGetAllProducts,
  useGetVerificationHistory,
  useIsCallerAdmin,
  useRegisterProduct,
  useSetProductActiveStatus,
} from "../hooks/useQueries";

function formatDate(timestamp: bigint): string {
  const ms = Number(timestamp / BigInt(1_000_000));
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatDateTime(timestamp: bigint): string {
  const ms = Number(timestamp / BigInt(1_000_000));
  return new Date(ms).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getVerificationResultBadge(result: VerificationResult) {
  if (result.__kind__ === "authentic") {
    return (
      <Badge
        className="font-body font-semibold gap-1"
        style={{
          background: "oklch(0.7 0.2 145 / 0.2)",
          color: "oklch(0.82 0.18 145)",
          border: "1px solid oklch(0.7 0.2 145 / 0.4)",
        }}
      >
        <ShieldCheck className="w-3 h-3" />
        AUTHENTIC
      </Badge>
    );
  }
  if (result.__kind__ === "inactive") {
    return (
      <Badge
        className="font-body font-semibold gap-1"
        style={{
          background: "oklch(0.78 0.18 60 / 0.2)",
          color: "oklch(0.85 0.15 60)",
          border: "1px solid oklch(0.78 0.18 60 / 0.4)",
        }}
      >
        <ShieldAlert className="w-3 h-3" />
        INACTIVE
      </Badge>
    );
  }
  return (
    <Badge variant="destructive" className="font-body font-semibold gap-1">
      <ShieldX className="w-3 h-3" />
      NOT FOUND
    </Badge>
  );
}

function NotAuthorized() {
  const { login, isLoggingIn, isInitializing } = useInternetIdentity();
  return (
    <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="navy-panel rounded-2xl p-8 sm:p-12 max-w-md w-full text-center"
      >
        <div
          className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 border"
          style={{
            background: "oklch(0.78 0.16 72 / 0.1)",
            borderColor: "oklch(0.78 0.16 72 / 0.3)",
          }}
        >
          <Lock className="w-8 h-8 text-gold" />
        </div>
        <h2 className="font-display font-bold text-2xl text-foreground mb-3">
          Admin Access Required
        </h2>
        <p className="font-body text-muted-foreground mb-6 leading-relaxed">
          This area is restricted to administrators. Please log in with your
          authorized account to continue.
        </p>
        <Button
          onClick={login}
          disabled={isLoggingIn || isInitializing}
          className="w-full h-12 bg-primary text-primary-foreground font-body font-semibold gap-2"
          data-ocid="nav.login_button"
        >
          <LogIn className="w-4 h-4" />
          {isLoggingIn ? "Connecting..." : "Login to Continue"}
        </Button>
      </motion.div>
    </div>
  );
}

function RegisterProductForm() {
  const [form, setForm] = useState({
    name: "",
    brand: "",
    category: "",
    description: "",
    serialNumber: "",
  });
  const [registeredCode, setRegisteredCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { mutate: registerProduct, isPending } = useRegisterProduct();

  const handleChange =
    (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.name ||
      !form.brand ||
      !form.category ||
      !form.description ||
      !form.serialNumber
    ) {
      toast.error("Please fill in all fields");
      return;
    }
    registerProduct(form, {
      onSuccess: (code) => {
        setRegisteredCode(code);
        setForm({
          name: "",
          brand: "",
          category: "",
          description: "",
          serialNumber: "",
        });
        toast.success("Product registered successfully!");
      },
      onError: (err) => {
        toast.error(err.message || "Failed to register product");
      },
    });
  };

  const handleCopy = () => {
    if (registeredCode) {
      navigator.clipboard.writeText(registeredCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast.success("Product code copied!");
    }
  };

  return (
    <div className="navy-panel rounded-xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{
            background: "oklch(0.78 0.16 72 / 0.12)",
            border: "1px solid oklch(0.78 0.16 72 / 0.25)",
          }}
        >
          <Plus className="w-5 h-5 text-gold" />
        </div>
        <h2 className="font-display font-bold text-xl text-foreground">
          Register New Product
        </h2>
      </div>

      {registeredCode && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 rounded-xl border p-4"
          style={{
            background: "oklch(0.7 0.2 145 / 0.08)",
            borderColor: "oklch(0.7 0.2 145 / 0.3)",
          }}
        >
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle2
              className="w-4 h-4"
              style={{ color: "oklch(0.82 0.18 145)" }}
            />
            <p
              className="text-sm font-body font-semibold"
              style={{ color: "oklch(0.82 0.18 145)" }}
            >
              Product registered! Share this code with the customer:
            </p>
          </div>
          <div className="flex items-center gap-2">
            <code
              className="flex-1 font-mono text-sm px-3 py-2 rounded-lg"
              style={{
                background: "oklch(0.08 0.02 255)",
                border: "1px solid oklch(0.78 0.16 72 / 0.4)",
                color: "oklch(0.85 0.14 72)",
              }}
            >
              {registeredCode}
            </code>
            <Button
              variant="outline"
              size="icon"
              onClick={handleCopy}
              className="shrink-0 border-border/60"
            >
              {copied ? (
                <CheckCircle2
                  className="w-4 h-4"
                  style={{ color: "oklch(0.82 0.18 145)" }}
                />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
          </div>
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="product-name"
              className="font-body text-sm font-medium text-muted-foreground"
            >
              Product Name *
            </Label>
            <Input
              id="product-name"
              placeholder="e.g. Premium Swiss Watch"
              value={form.name}
              onChange={handleChange("name")}
              data-ocid="admin.register_form.name_input"
              className="bg-secondary/40 border-border/60 focus:border-primary/60 font-body"
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="product-brand"
              className="font-body text-sm font-medium text-muted-foreground"
            >
              Brand *
            </Label>
            <Input
              id="product-brand"
              placeholder="e.g. Chronocraft"
              value={form.brand}
              onChange={handleChange("brand")}
              data-ocid="admin.register_form.brand_input"
              className="bg-secondary/40 border-border/60 focus:border-primary/60 font-body"
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="product-category"
              className="font-body text-sm font-medium text-muted-foreground"
            >
              Category *
            </Label>
            <Input
              id="product-category"
              placeholder="e.g. Luxury Watches"
              value={form.category}
              onChange={handleChange("category")}
              data-ocid="admin.register_form.category_input"
              className="bg-secondary/40 border-border/60 focus:border-primary/60 font-body"
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="product-serial"
              className="font-body text-sm font-medium text-muted-foreground"
            >
              Serial Number *
            </Label>
            <Input
              id="product-serial"
              placeholder="e.g. SN-2024-00187"
              value={form.serialNumber}
              onChange={handleChange("serialNumber")}
              data-ocid="admin.register_form.serial_input"
              className="bg-secondary/40 border-border/60 focus:border-primary/60 font-mono"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label
            htmlFor="product-desc"
            className="font-body text-sm font-medium text-muted-foreground"
          >
            Description *
          </Label>
          <Textarea
            id="product-desc"
            placeholder="Brief description of the product..."
            value={form.description}
            onChange={handleChange("description")}
            data-ocid="admin.register_form.description_input"
            className="bg-secondary/40 border-border/60 focus:border-primary/60 font-body resize-none"
            rows={3}
          />
        </div>
        <Button
          type="submit"
          disabled={isPending}
          data-ocid="admin.register_form.submit_button"
          className="w-full sm:w-auto h-10 bg-primary text-primary-foreground font-body font-semibold gap-2"
        >
          {isPending ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Registering...
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              Register Product
            </>
          )}
        </Button>
      </form>
    </div>
  );
}

function ProductsTable() {
  const { data: products, isLoading } = useGetAllProducts();
  const { mutate: setStatus, isPending: isSettingStatus } =
    useSetProductActiveStatus();
  const [togglingCode, setTogglingCode] = useState<string | null>(null);

  const handleToggle = (productCode: string, currentStatus: boolean) => {
    setTogglingCode(productCode);
    setStatus(
      { productCode, isActive: !currentStatus },
      {
        onSuccess: () => {
          toast.success(
            `Product ${!currentStatus ? "activated" : "deactivated"}`,
          );
          setTogglingCode(null);
        },
        onError: (err) => {
          toast.error(err.message || "Failed to update status");
          setTogglingCode(null);
        },
      },
    );
  };

  return (
    <div className="navy-panel rounded-xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{
            background: "oklch(0.78 0.16 72 / 0.12)",
            border: "1px solid oklch(0.78 0.16 72 / 0.25)",
          }}
        >
          <Package className="w-5 h-5 text-gold" />
        </div>
        <h2 className="font-display font-bold text-xl text-foreground">
          Registered Products
        </h2>
        {products && (
          <Badge className="ml-auto font-body" variant="secondary">
            {products.length} products
          </Badge>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-2" data-ocid="admin.products.table">
          {["p1", "p2", "p3"].map((k) => (
            <Skeleton key={k} className="h-14 bg-secondary/60 rounded-lg" />
          ))}
        </div>
      ) : !products || products.length === 0 ? (
        <div
          className="rounded-xl border border-border/30 p-8 text-center"
          data-ocid="admin.products.empty_state"
        >
          <Package className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
          <p className="font-body text-muted-foreground">
            No products registered yet.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table data-ocid="admin.products.table">
            <TableHeader>
              <TableRow className="border-border/40">
                <TableHead className="font-body text-muted-foreground">
                  Product
                </TableHead>
                <TableHead className="font-body text-muted-foreground hidden sm:table-cell">
                  Brand
                </TableHead>
                <TableHead className="font-body text-muted-foreground hidden md:table-cell">
                  Serial
                </TableHead>
                <TableHead className="font-body text-muted-foreground hidden lg:table-cell">
                  Registered
                </TableHead>
                <TableHead className="font-body text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="font-body text-muted-foreground text-right">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product, idx) => (
                <TableRow
                  key={product.productCode}
                  data-ocid={`admin.products.item.${idx + 1}`}
                  className="border-border/30 hover:bg-secondary/20 transition-colors"
                >
                  <TableCell>
                    <div>
                      <p className="font-body font-semibold text-sm text-foreground">
                        {product.name}
                      </p>
                      <p className="font-mono text-xs text-muted-foreground mt-0.5">
                        {product.productCode}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <span className="font-body text-sm text-muted-foreground">
                      {product.brand}
                    </span>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    <span className="font-mono text-xs text-muted-foreground">
                      {product.serialNumber}
                    </span>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    <span className="font-body text-xs text-muted-foreground">
                      {formatDate(product.registeredAt)}
                    </span>
                  </TableCell>
                  <TableCell>
                    {product.isActive ? (
                      <Badge
                        className="font-body font-semibold text-xs gap-1"
                        style={{
                          background: "oklch(0.7 0.2 145 / 0.15)",
                          color: "oklch(0.82 0.18 145)",
                          border: "1px solid oklch(0.7 0.2 145 / 0.3)",
                        }}
                      >
                        Active
                      </Badge>
                    ) : (
                      <Badge
                        variant="secondary"
                        className="font-body font-semibold text-xs"
                      >
                        Inactive
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className="text-xs font-body text-muted-foreground hidden sm:inline">
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                      <Switch
                        checked={product.isActive}
                        onCheckedChange={() =>
                          handleToggle(product.productCode, product.isActive)
                        }
                        disabled={
                          isSettingStatus &&
                          togglingCode === product.productCode
                        }
                        data-ocid={`admin.products.toggle.${idx + 1}`}
                        aria-label={`Toggle ${product.name}`}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

function VerificationHistoryTable() {
  const { data: history, isLoading } = useGetVerificationHistory(BigInt(20));

  return (
    <div className="navy-panel rounded-xl p-6">
      <div className="flex items-center gap-3 mb-6">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{
            background: "oklch(0.78 0.16 72 / 0.12)",
            border: "1px solid oklch(0.78 0.16 72 / 0.25)",
          }}
        >
          <History className="w-5 h-5 text-gold" />
        </div>
        <h2 className="font-display font-bold text-xl text-foreground">
          Verification History
        </h2>
        <Badge className="ml-auto font-body" variant="secondary">
          Last 20
        </Badge>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {["h1", "h2", "h3", "h4"].map((k) => (
            <Skeleton key={k} className="h-12 bg-secondary/60 rounded-lg" />
          ))}
        </div>
      ) : !history || history.length === 0 ? (
        <div
          className="rounded-xl border border-border/30 p-8 text-center"
          data-ocid="admin.history.empty_state"
        >
          <ClipboardList className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
          <p className="font-body text-muted-foreground">
            No verification attempts yet.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table data-ocid="admin.history.table">
            <TableHeader>
              <TableRow className="border-border/40">
                <TableHead className="font-body text-muted-foreground">
                  Product Code
                </TableHead>
                <TableHead className="font-body text-muted-foreground hidden sm:table-cell">
                  Serial
                </TableHead>
                <TableHead className="font-body text-muted-foreground">
                  Result
                </TableHead>
                <TableHead className="font-body text-muted-foreground hidden md:table-cell text-right">
                  Time
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {history.map((attempt, idx) => (
                <TableRow
                  key={`${attempt.productCode}-${idx}`}
                  data-ocid={`admin.history.item.${idx + 1}`}
                  className="border-border/30 hover:bg-secondary/20 transition-colors"
                >
                  <TableCell>
                    <span className="font-mono text-sm text-foreground">
                      {attempt.productCode}
                    </span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <span className="font-mono text-xs text-muted-foreground">
                      {attempt.serialNumber}
                    </span>
                  </TableCell>
                  <TableCell>
                    {getVerificationResultBadge(attempt.result)}
                  </TableCell>
                  <TableCell className="hidden md:table-cell text-right">
                    <span className="font-body text-xs text-muted-foreground">
                      {formatDateTime(attempt.timestamp)}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

export default function AdminPage() {
  const { identity } = useInternetIdentity();
  const { data: isAdmin, isLoading: isCheckingAdmin } = useIsCallerAdmin();

  // Not logged in — show login prompt
  if (!identity) {
    return <NotAuthorized />;
  }

  // Checking admin status
  if (isCheckingAdmin) {
    return (
      <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-gold" />
          <p className="font-body text-muted-foreground text-sm">
            Checking permissions...
          </p>
        </div>
      </div>
    );
  }

  // Logged in but not admin
  if (!isAdmin) {
    return (
      <div className="min-h-[calc(100vh-10rem)] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="navy-panel rounded-2xl p-8 sm:p-12 max-w-md w-full text-center"
        >
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6 border border-destructive/30"
            style={{ background: "oklch(0.62 0.24 27 / 0.1)" }}
          >
            <ShieldX className="w-8 h-8 text-destructive" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-3">
            Access Denied
          </h2>
          <p className="font-body text-muted-foreground leading-relaxed">
            Your account does not have administrator privileges. Please contact
            the platform administrator for access.
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 py-8">
      <div className="container max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4"
        >
          <div className="relative">
            <div
              className="absolute inset-0 rounded-2xl blur-xl"
              style={{ background: "oklch(0.78 0.16 72 / 0.2)" }}
            />
            <img
              src="/assets/generated/ahh-product-shield-logo-transparent.dim_300x300.png"
              alt="AHH Product Shield"
              className="relative w-12 h-12 object-contain"
            />
          </div>
          <div>
            <h1 className="font-display font-bold text-3xl text-foreground">
              Admin Dashboard
            </h1>
            <p className="font-body text-sm text-muted-foreground mt-0.5">
              Manage products and monitor verification activity
            </p>
          </div>
          <Badge
            className="ml-auto hidden sm:flex font-body font-semibold gap-1.5"
            style={{
              background: "oklch(0.78 0.16 72 / 0.12)",
              color: "oklch(0.85 0.14 72)",
              border: "1px solid oklch(0.78 0.16 72 / 0.3)",
            }}
          >
            <Shield className="w-3 h-3" />
            Admin Access
          </Badge>
        </motion.div>

        {/* Register Form */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <RegisterProductForm />
        </motion.div>

        {/* Products Table */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <ProductsTable />
        </motion.div>

        {/* Verification History */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <VerificationHistoryTable />
        </motion.div>
      </div>
    </div>
  );
}
