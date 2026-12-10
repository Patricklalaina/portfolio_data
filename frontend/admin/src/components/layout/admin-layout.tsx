import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard,
  Inbox,
  UserCircle,
  Briefcase,
  Award,
  Code2,
  GraduationCap,
  LogOut,
  FolderDot,
  FileText,
  Sun,
  Moon,
  ExternalLink,
} from "lucide-react";
import { useTheme } from "@/contexts/theme-context";

interface AdminLayoutProps {
  children: ReactNode;
}

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/messages", label: "Messages", icon: Inbox },
  { href: "/sections/profile", label: "Profile", icon: UserCircle },
  { href: "/sections/projects", label: "Projects", icon: FolderDot },
  { href: "/sections/certifications", label: "Certifications", icon: Award },
  { href: "/sections/experience", label: "Experience", icon: Briefcase },
  { href: "/sections/education", label: "Education", icon: GraduationCap },
  { href: "/sections/skills", label: "Skills", icon: Code2 },
  { href: "/resume", label: "Resume", icon: FileText },
];

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [location, setLocation] = useLocation();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setLocation("/login");
  };

  const isActive = (href: string) => location === href || (location === "/" && href === "/dashboard");
  const themeLabel = theme === "dark" ? "Light mode" : "Dark mode";

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Sidebar (desktop) */}
      <aside className="hidden md:flex w-64 shrink-0 flex-col p-4 gap-4">
        <div className="flex items-center gap-3 px-2 pt-2">
          <span className="h-10 w-10 rounded-full bg-primary text-primary-foreground grid place-items-center font-display font-bold text-sm">
            PR
          </span>
          <div className="leading-tight">
            <p className="font-display font-bold text-lg">Admin</p>
            <a href="/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-primary">
              View site <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        <nav aria-label="Admin sections" className="flex-1 overflow-y-auto rounded-3xl bg-secondary p-2 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                isActive(item.href)
                  ? "bg-foreground text-background"
                  : "text-secondary-foreground hover:bg-background"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold hover:bg-secondary transition-colors"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {themeLabel}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold hover:bg-secondary transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 h-screen">
        {/* Top bar (mobile): same pills, scrolling sideways */}
        <header className="md:hidden flex flex-col gap-3 p-3 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="h-9 w-9 rounded-full bg-primary text-primary-foreground grid place-items-center font-display font-bold text-xs">
              PR
            </span>
            <p className="font-display font-bold text-lg mr-auto">Admin</p>
            <button type="button" onClick={toggleTheme} aria-label={themeLabel} className="h-9 w-9 rounded-full grid place-items-center hover:bg-secondary">
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button type="button" onClick={handleLogout} aria-label="Sign out" className="h-9 w-9 rounded-full grid place-items-center hover:bg-secondary">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
          <nav aria-label="Admin sections" className="flex gap-1 overflow-x-auto -mx-3 px-3 pb-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                  isActive(item.href) ? "bg-foreground text-background" : "bg-secondary text-secondary-foreground"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-8">
          <div className="max-w-5xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
