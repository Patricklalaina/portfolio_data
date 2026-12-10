import React from "react";
import { Github, ExternalLink, Globe } from "lucide-react";
import { ResolvedIcon } from "@/lib/icon-utils";
import { useListProjects } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { apiUrl } from "@/lib/api-base";

// Each project colour key maps to one of the blue tile tints in index.css.
const TILE: Record<string, number> = { amber: 1, blue: 2, emerald: 3, violet: 5, rose: 4 };
// Varied pin heights give the board its Pinterest rhythm.
const HEIGHTS = [220, 290, 190, 260, 320, 210, 240];

const isRealLink = (url?: string | null) => !!url && url !== "#" && /^https?:\/\//.test(url);

export function Projects() {
  const { data: projects, isLoading } = useListProjects();
  const [active, setActive] = React.useState("All");

  const sorted = React.useMemo(
    () => (Array.isArray(projects) ? [...projects] : []).sort((a, b) => b.id - a.id),
    [projects],
  );
  const categories = React.useMemo(
    () => ["All", ...Array.from(new Set(sorted.map((p) => p.category).filter(Boolean)))],
    [sorted],
  );
  const shown = active === "All" ? sorted : sorted.filter((p) => p.category === active);

  return (
    <section id="projects" data-sec="projects" className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-12 scroll-mt-20">
      <div className="flex flex-col gap-5 mb-8">
        <h2 className="text-3xl sm:text-4xl font-extrabold">Projects</h2>
        {!isLoading && categories.length > 2 && (
          <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActive(cat)}
                aria-pressed={active === cat}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  active === cat
                    ? "bg-foreground text-background"
                    : "bg-secondary text-secondary-foreground hover:bg-accent"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="board">
        {isLoading
          ? HEIGHTS.slice(0, 6).map((h, i) => (
              <div key={i}>
                <Skeleton className="w-full rounded-3xl" style={{ height: h }} />
                <Skeleton className="h-4 w-2/3 mt-3 rounded-full" />
              </div>
            ))
          : shown.map((project, i) => {
              const tile = TILE[project.colorKey] ?? 4;
              const github = isRealLink(project.githubUrl) ? project.githubUrl : null;
              const live = isRealLink(project.liveUrl) ? project.liveUrl : null;
              return (
                <article key={project.id}>
                  <div
                    className={`relative w-full rounded-3xl overflow-hidden ${
                      project.imageUrl ? "" : "h-[calc(var(--h)*0.7)] md:h-[var(--h)]"
                    }`}
                    style={{
                      // Shorter pins on phones, where two columns are narrow.
                      ["--h" as string]: `${HEIGHTS[i % HEIGHTS.length]}px`,
                      backgroundColor: `hsl(var(--tile-${tile}))`,
                      color: `hsl(var(--tile-${tile}-fg))`,
                    }}
                  >
                    {project.imageUrl ? (
                      <img
                        src={apiUrl(project.imageUrl)}
                        alt=""
                        loading="lazy"
                        className="block w-full h-auto"
                      />
                    ) : (
                      <>
                        {project.category && (
                          <span className="absolute top-4 left-4 text-xs font-semibold opacity-80">
                            {project.category}
                          </span>
                        )}
                        <ResolvedIcon
                          iconKey={project.iconKey}
                          fallback={Globe}
                          className="absolute bottom-5 left-5 w-12 h-12"
                        />
                      </>
                    )}
                  </div>

                  <div className="px-1 pt-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-sans text-base font-bold leading-snug tracking-normal">{project.name}</h3>
                      <div className="flex shrink-0 gap-1">
                        {github && (
                          <a
                            href={github}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.name} source code`}
                            className="h-8 w-8 rounded-full grid place-items-center hover:bg-secondary transition-colors"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}
                        {live && (
                          <a
                            href={live}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${project.name} live demo`}
                            className="h-8 w-8 rounded-full grid place-items-center hover:bg-secondary transition-colors"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </a>
                        )}
                      </div>
                    </div>
                    {project.description && (
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground line-clamp-3">
                        {project.description}
                      </p>
                    )}
                    {project.tech?.length > 0 && (
                      <p className="mt-2 text-xs font-medium text-primary">{project.tech.join(", ")}</p>
                    )}
                  </div>
                </article>
              );
            })}
      </div>

      {!isLoading && shown.length === 0 && (
        <p className="text-muted-foreground">No projects yet. Add them from the admin panel.</p>
      )}
    </section>
  );
}
