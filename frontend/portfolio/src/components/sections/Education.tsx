import React from "react";
import { GraduationCap } from "lucide-react";
import { ResolvedIcon } from "@/lib/icon-utils";
import { formatDateRange, endYearForSort } from "@/lib/date-utils";
import { useListEducation } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export function Education() {
  const { data: education, isLoading } = useListEducation();

  const sorted = React.useMemo(
    () =>
      (Array.isArray(education) ? [...education] : []).sort(
        (a, b) => endYearForSort(b.startDate, b.endDate) - endYearForSort(a.startDate, a.endDate),
      ),
    [education],
  );

  return (
    <div id="education" className="scroll-mt-20">
      <h2 className="text-3xl sm:text-4xl font-extrabold mb-6">Education</h2>
      <ol className="flex flex-col">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20 rounded-2xl mb-3" />)
          : sorted.map((edu) => (
              <li key={edu.id} className="flex gap-4 py-4 first:pt-0 border-b border-border last:border-0">
                <span className="h-11 w-11 shrink-0 rounded-full bg-secondary grid place-items-center text-primary">
                  <ResolvedIcon iconKey={edu.iconKey} fallback={GraduationCap} className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <h3 className="font-sans text-base font-bold tracking-normal">{edu.degree}</h3>
                  <p className="text-sm font-semibold text-primary">{edu.institution}</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formatDateRange(edu.startDate, edu.endDate)}
                    {edu.focus ? `. ${edu.focus}` : ""}
                  </p>
                </div>
              </li>
            ))}
      </ol>
    </div>
  );
}
