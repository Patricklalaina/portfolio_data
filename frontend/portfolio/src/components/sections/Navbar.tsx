import { useEffect, useState } from "react";
import { Menu, X, Sun, Moon, Download } from "lucide-react";
import { useGetProfile } from "@workspace/api-client-react";
import { useTheme } from "@/contexts/theme-context";
import { apiUrl } from "@/lib/api-base";

const LINKS = [
  { name: "Projects", href: "#projects" },
  { name: "Certifications", href: "#certifications" },
  { name: "Journey", href: "#journey" },
  { name: "Skills", href: "#skills" },
  { name: "Contact", href: "#contact" },
];

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { data: profile } = useGetProfile();

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const themeLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  return (
    <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center gap-3">
        <a href="#top" className="flex items-center gap-2.5 shrink-0 rounded-full" aria-label="Back to top">
          <span className="h-10 w-10 rounded-full bg-primary text-primary-foreground grid place-items-center font-display font-bold text-sm">
            {profile?.initials ?? "PR"}
          </span>
        </a>

        {/* Pinterest-style pill strip */}
        <nav aria-label="Sections" className="hidden md:flex flex-1 items-center gap-1 rounded-full bg-secondary p-1">
          {LINKS.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="flex-1 text-center rounded-full px-4 py-2 text-sm font-semibold text-secondary-foreground hover:bg-background transition-colors"
            >
              {link.name}
            </a>
          ))}
        </nav>

        <div className="ml-auto md:ml-0 flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={themeLabel}
            className="h-10 w-10 rounded-full grid place-items-center text-foreground hover:bg-secondary transition-colors"
          >
            {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
          <a
            href={apiUrl("/api/portfolio/resume")}
            target="_blank"
            rel="noreferrer"
            download="resume.pdf"
            className="hidden sm:inline-flex items-center gap-2 h-10 rounded-full bg-foreground text-background px-5 text-sm font-semibold hover:opacity-90 transition-opacity"
          >
            <Download className="w-4 h-4" />
            Resume
          </a>
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="md:hidden h-10 w-10 rounded-full grid place-items-center hover:bg-secondary transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 bg-background flex flex-col px-4 pt-3 pb-8 md:hidden">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="h-10 w-10 rounded-full grid place-items-center hover:bg-secondary"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav aria-label="Sections" className="flex flex-col gap-2 mt-6">
            {LINKS.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-2xl bg-secondary px-5 py-4 font-display text-2xl font-bold"
              >
                {link.name}
              </a>
            ))}
          </nav>
          <a
            href={apiUrl("/api/portfolio/resume")}
            target="_blank"
            rel="noreferrer"
            download="resume.pdf"
            className="mt-auto inline-flex items-center justify-center gap-2 h-12 rounded-full bg-foreground text-background font-semibold"
          >
            <Download className="w-4 h-4" />
            Download resume
          </a>
        </div>
      )}
    </header>
  );
}
