import { Experience } from "./Experience";
import { Education } from "./Education";

/** Work and studies side by side: one short read instead of two long sections. */
export function Journey() {
  return (
    <section id="journey" data-sec="journey" className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-12 scroll-mt-20">
      <div className="grid gap-12 lg:grid-cols-[1.25fr_1fr]">
        <Experience />
        <Education />
      </div>
    </section>
  );
}
