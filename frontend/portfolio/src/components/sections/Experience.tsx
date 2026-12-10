import React from "react";
import { useListExperience } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDateRange, endYearForSort } from "@/lib/date-utils";

export function Experience() {
  const { data: experiences, isLoading } = useListExperience();

  const sorted = React.useMemo(
    () =>
      (Array.isArray(experiences) ? [...experiences] : []).sort(
        (a, b) => endYearForSort(b.startDate, b.endDate) - endYearForSort(a.startDate, a.endDate),
      ),
    [experiences],
  );

  return (
    <div id="experience" className="scroll-mt-20">
      <h2 className="text-3xl sm:text-4xl font-extrabold mb-6">Experience</h2>
      <div className="flex flex-col gap-4">
        {isLoading
          ? Array.from({ length: 2 }).map((_, i) => <Skeleton key={i} className="h-36 rounded-3xl" />)
          : sorted.map((exp) => (
              <article key={exp.id} className="rounded-3xl bg-secondary p-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-sans text-lg font-bold tracking-normal">{exp.role}</h3>
                  <span className="text-sm font-medium text-muted-foreground">
                    {formatDateRange(exp.startDate, exp.endDate)}
                  </span>
                </div>
                <p className="mt-0.5 font-semibold text-primary">
                  {exp.company}
                  {exp.employmentType && (
                    <span className="font-normal text-muted-foreground">, {exp.employmentType.toLowerCase()}</span>
                  )}
                </p>
                {exp.description && (
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground max-w-[65ch]">{exp.description}</p>
                )}
                {exp.tech?.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {exp.tech.map((tech) => (
                      <span key={tech} className="rounded-full bg-background px-3 py-1 text-xs font-semibold">
                        {tech}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
      </div>
    </div>
  );
}
