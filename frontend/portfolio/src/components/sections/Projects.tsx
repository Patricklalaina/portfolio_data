import React from "react";
import { Github, ExternalLink, Globe, Star } from "lucide-react";
import { ResolvedIcon } from "@/lib/icon-utils";
import { useListProjects, type Project as ProjectType } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { apiUrl } from "@/lib/api-base";

type Project = ProjectType;

// Each project colour key maps to one of the blue tints defined in index.css.
const TILE: Record<string, number> = { amber: 1, blue: 2, emerald: 3, violet: 5, rose: 4 };
const tileStyle = (colorKey?: string) => {
  const n = TILE[colorKey ?? ""] ?? 4;
  return { backgroundColor: `hsl(var(--tile-${n}))`, color: `hsl(var(--tile-${n}-fg))` };
};

const isRealLink = (url?: string | null): url is string => !!url && /^https?:\/\//.test(url);
const MAX_CARD_TECH = 4;

function ProjectCard({ project, onOpen }: { project: Project; onOpen: () => void }) {
  const tech = project.tech ?? [];
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-haspopup="dialog"
      className="group block w-full text-left rounded-3xl bg-secondary overflow-hidden hover:bg-accent transition-colors"
    >
      {project.imageUrl && (
        <img src={apiUrl(project.imageUrl)} alt="" loading="lazy" className="block w-full h-auto" />
      )}
      <div className="p-5">
        <div className="flex items-center gap-3">
          <span className="h-11 w-11 shrink-0 rounded-2xl grid place-items-center" style={tileStyle(project.colorKey)}>
            <ResolvedIcon iconKey={project.iconKey} fallback={Globe} className="w-5 h-5" />
          </span>
          {project.category && (
            <span className="text-xs font-semibold text-muted-foreground">{project.category}</span>
          )}
        </div>

        <h3 className="mt-4 font-sans text-lg font-bold leading-snug tracking-normal">{project.name}</h3>
        {project.description && (
          <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground line-clamp-4">{project.description}</p>
        )}

        {tech.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {tech.slice(0, MAX_CARD_TECH).map((t) => (
              <li key={t} className="rounded-full bg-background px-2.5 py-1 text-xs font-semibold">
                {t}
              </li>
            ))}
            {tech.length > MAX_CARD_TECH && (
              <li className="rounded-full px-1.5 py-1 text-xs font-semibold text-muted-foreground">
                +{tech.length - MAX_CARD_TECH}
              </li>
            )}
          </ul>
        )}

        <span className="mt-4 inline-block text-sm font-semibold text-primary group-hover:underline">See details</span>
      </div>
    </button>
  );
}

function ProjectDetails({ project }: { project: Project }) {
  const github = isRealLink(project.githubUrl) ? project.githubUrl : null;
  const live = isRealLink(project.liveUrl) ? project.liveUrl : null;
  const tech = project.tech ?? [];

  return (
    <>
      {project.imageUrl ? (
        <img src={apiUrl(project.imageUrl)} alt={`${project.name} preview`} className="block w-full h-auto rounded-t-3xl" />
      ) : (
        <div className="h-36 sm:h-44 rounded-t-3xl px-6 sm:px-8 flex items-end pb-6" style={tileStyle(project.colorKey)}>
          <ResolvedIcon iconKey={project.iconKey} fallback={Globe} className="w-14 h-14" />
        </div>
      )}

      <div className="px-6 sm:px-8 pt-6 pb-8">
        <div className="flex flex-wrap items-center gap-2">
          {project.category && (
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
              {project.category}
            </span>
          )}
          {project.stars > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1 text-xs font-semibold">
              <Star className="w-3.5 h-3.5" /> {project.stars}
            </span>
          )}
        </div>

        <DialogTitle className="mt-3 font-display text-3xl font-extrabold leading-tight">{project.name}</DialogTitle>
        <DialogDescription asChild>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground whitespace-pre-line">
            {project.description || "No description yet."}
          </p>
        </DialogDescription>

        {tech.length > 0 && (
          <div className="mt-6">
            <h4 className="text-sm font-bold">Technologies</h4>
            <ul className="mt-2 flex flex-wrap gap-2">
              {tech.map((t) => (
                <li key={t} className="rounded-full bg-secondary px-3 py-1.5 text-sm font-semibold">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}

        {(github || live) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {github && (
              <a
                href={github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background hover:opacity-90 transition-opacity"
              >
                <Github className="w-4 h-4" /> Source code
              </a>
            )}
            {live && (
              <a
                href={live}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
              >
                <ExternalLink className="w-4 h-4" /> Live demo
              </a>
            )}
          </div>
        )}
      </div>
    </>
  );
}

export function Projects() {
  const { data: projects, isLoading } = useListProjects();
  const [active, setActive] = React.useState("All");
  const [openId, setOpenId] = React.useState<number | null>(null);

  const sorted = React.useMemo(
    () => (Array.isArray(projects) ? [...projects] : []).sort((a, b) => b.id - a.id),
    [projects],
  );
  const categories = React.useMemo(
    () => ["All", ...Array.from(new Set(sorted.map((p) => p.category).filter(Boolean)))],
    [sorted],
  );
  const shown = active === "All" ? sorted : sorted.filter((p) => p.category === active);
  const openProject = sorted.find((p) => p.id === openId) ?? null;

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
                  active === cat ? "bg-foreground text-background" : "bg-secondary text-secondary-foreground hover:bg-accent"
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
          ? [240, 280, 220, 260, 250, 230].map((h, i) => (
              <Skeleton key={i} className="w-full rounded-3xl" style={{ height: h }} />
            ))
          : shown.map((project) => (
              <ProjectCard key={project.id} project={project} onOpen={() => setOpenId(project.id)} />
            ))}
      </div>

      {!isLoading && shown.length === 0 && (
        <p className="text-muted-foreground">No projects yet. Add them from the admin panel.</p>
      )}

      <Dialog open={!!openProject} onOpenChange={(open) => !open && setOpenId(null)}>
        <DialogContent className="sm:max-w-2xl p-0 gap-0 border-0 max-h-[90vh]">
          {openProject && <ProjectDetails project={openProject} />}
        </DialogContent>
      </Dialog>
    </section>
  );
}
