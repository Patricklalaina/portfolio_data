import { Wrench } from "lucide-react";
import { ResolvedIcon } from "@/lib/icon-utils";
import { useGetSkills } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

export function Skills() {
  const { data, isLoading } = useGetSkills();
  const categories = Array.isArray(data?.categories) ? data!.categories : [];
  const secondary = Array.isArray(data?.secondary) ? data!.secondary : [];

  return (
    <section id="skills" data-sec="skills" className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-12 scroll-mt-20">
      <h2 className="text-3xl sm:text-4xl font-extrabold mb-8">Skills</h2>

      <div className="grid gap-4 md:grid-cols-3">
        {isLoading
          ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-3xl" />)
          : categories.map((category) => (
              <div key={category.title} className="rounded-3xl bg-secondary p-6">
                <h3 className="flex items-center gap-2 font-sans text-lg font-bold tracking-normal">
                  <ResolvedIcon iconKey={category.iconKey} fallback={Wrench} className="w-5 h-5 text-primary" />
                  {category.title}
                </h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {category.skills?.map((skill) => (
                    <li key={skill.name} className="rounded-full bg-background px-3.5 py-1.5 text-sm font-semibold">
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
      </div>

      {secondary.length > 0 && (
        <div className="mt-8">
          <h3 className="font-sans text-base font-bold tracking-normal mb-3">Also worked with</h3>
          <ul className="flex flex-wrap gap-2">
            {secondary.map((skill) => (
              <li
                key={skill}
                className="rounded-full border border-border px-3.5 py-1.5 text-sm font-medium text-muted-foreground"
              >
                {skill}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
