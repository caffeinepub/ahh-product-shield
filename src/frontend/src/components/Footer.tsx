import { Shield } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(
    window.location.hostname,
  )}`;

  return (
    <footer className="border-t border-border/40 py-6 mt-auto">
      <div className="container px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted-foreground font-body">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-gold" />
          <span>© {year} AHH Product Shield. All rights reserved.</span>
        </div>
        <a
          href={caffeineUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-foreground transition-colors"
        >
          Built with ❤️ using{" "}
          <span className="text-gold font-medium">caffeine.ai</span>
        </a>
      </div>
    </footer>
  );
}
