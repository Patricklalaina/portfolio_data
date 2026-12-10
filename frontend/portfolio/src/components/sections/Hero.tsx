import { MapPin, Link as LinkIcon } from "lucide-react";
import { ResolvedIcon } from "@/lib/icon-utils";
import { useGetProfile } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export function Hero() {
  const { data: profile, isLoading } = useGetProfile();
  const socials = Array.isArray(profile?.socialLinks) ? profile.socialLinks : [];

  return (
    <section id="top" data-sec="hero" className="w-full max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-16 md:pt-20 md:pb-20">
      <div className="max-w-3xl">
        {isLoading ? (
          <>
            <Skeleton className="h-16 w-3/4 rounded-2xl mb-4" />
            <Skeleton className="h-6 w-1/2 rounded-full mb-6" />
            <Skeleton className="h-20 w-full rounded-2xl" />
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2 mb-6">
              {profile?.location && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground">
                  <MapPin className="w-3.5 h-3.5 text-primary" />
                  {profile.location}
                </span>
              )}
              {profile?.availableForWork && (
                <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                  Open to opportunities
                </span>
              )}
            </div>

            <h1 className="text-[clamp(2.25rem,9vw,4.5rem)] font-extrabold leading-[0.95] text-foreground [overflow-wrap:anywhere]">
              {profile?.name}
            </h1>
            <p className="mt-4 text-xl sm:text-2xl font-semibold text-primary">{profile?.role}</p>
            {profile?.bio && (
              <p className="mt-5 text-lg leading-relaxed text-muted-foreground max-w-[60ch]">{profile.bio}</p>
            )}

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#projects"
                className="inline-flex h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
              >
                See my projects
              </a>
              <a
                href="#contact"
                className="inline-flex h-12 items-center rounded-full bg-secondary px-6 font-semibold text-secondary-foreground hover:bg-accent transition-colors"
              >
                Contact me
              </a>
              {socials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.platform}
                  className="h-12 w-12 rounded-full bg-secondary grid place-items-center text-secondary-foreground hover:bg-accent transition-colors"
                >
                  <ResolvedIcon iconKey={social.iconKey} fallback={LinkIcon} className="w-5 h-5" />
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
