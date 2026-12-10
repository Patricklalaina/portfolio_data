import { useGetProfile } from "@workspace/api-client-react";

export function Footer() {
  const { data: profile } = useGetProfile();
  return (
    <footer className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-10 text-sm text-muted-foreground flex flex-wrap items-center justify-between gap-3">
      <span>
        © {new Date().getFullYear()} {profile?.name}
      </span>
      <a href="#top" className="font-semibold hover:text-foreground transition-colors">
        Back to top
      </a>
    </footer>
  );
}
