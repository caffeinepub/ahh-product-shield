import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import { LogIn, LogOut, Menu, Shield, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function Navbar() {
  const { login, clear, identity, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isLoggedIn = !!identity;

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 backdrop-blur-xl bg-background/80">
      <div className="container flex items-center justify-between h-16 px-4 sm:px-6">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-3 group"
          data-ocid="nav.home_link"
        >
          <div className="relative w-10 h-10 shrink-0">
            <img
              src="/assets/generated/ahh-product-shield-logo-transparent.dim_300x300.png"
              alt="AHH Product Shield"
              className="w-10 h-10 object-contain group-hover:scale-110 transition-transform duration-200"
            />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-display font-bold text-base text-gold tracking-wide">
              AHH Product Shield
            </span>
            <span className="text-[10px] text-muted-foreground font-body tracking-widest uppercase">
              Authenticity Platform
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          <Link to="/" data-ocid="nav.home_link">
            {({ isActive }) => (
              <span
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-body font-medium transition-colors ${
                  isActive
                    ? "text-gold bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                }`}
              >
                <Shield className="w-4 h-4" />
                Home
              </span>
            )}
          </Link>
          <Link to="/admin" data-ocid="nav.admin_link">
            {({ isActive }) => (
              <span
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-body font-medium transition-colors ${
                  isActive
                    ? "text-gold bg-primary/10"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                }`}
              >
                <Shield className="w-4 h-4" />
                Admin
              </span>
            )}
          </Link>
        </nav>

        {/* Auth Button */}
        <div className="hidden md:flex items-center gap-3">
          {isLoggedIn ? (
            <Button
              variant="outline"
              size="sm"
              onClick={clear}
              data-ocid="nav.logout_button"
              className="border-border/60 text-muted-foreground hover:text-foreground hover:border-border gap-2"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={login}
              disabled={isLoggingIn || isInitializing}
              data-ocid="nav.login_button"
              className="bg-primary text-primary-foreground hover:bg-primary/90 gap-2 font-body font-semibold"
            >
              <LogIn className="w-4 h-4" />
              {isLoggingIn ? "Connecting..." : "Login"}
            </Button>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          className="md:hidden p-2 text-muted-foreground hover:text-foreground"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-t border-border/40 bg-background/95 backdrop-blur-xl"
          >
            <div className="container px-4 py-4 flex flex-col gap-2">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                data-ocid="nav.home_link"
                className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-body font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
              >
                <Shield className="w-4 h-4" />
                Home
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                data-ocid="nav.admin_link"
                className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-body font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
              >
                <Shield className="w-4 h-4" />
                Admin
              </Link>
              <div className="pt-2 border-t border-border/40">
                {isLoggedIn ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      clear();
                      setMobileOpen(false);
                    }}
                    data-ocid="nav.logout_button"
                    className="w-full border-border/60 gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    onClick={() => {
                      login();
                      setMobileOpen(false);
                    }}
                    disabled={isLoggingIn || isInitializing}
                    data-ocid="nav.login_button"
                    className="w-full bg-primary text-primary-foreground gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    {isLoggingIn ? "Connecting..." : "Login"}
                  </Button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
