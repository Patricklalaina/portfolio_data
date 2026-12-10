import React from "react";
import { ExternalLink, Award } from "lucide-react";
import { ResolvedIcon, isCustomIconImage } from "@/lib/icon-utils";
import { useListCertifications } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatFullDate } from "@/lib/date-utils";
import { apiUrl } from "@/lib/api-base";

function parseCertYear(date: string | undefined): number {
  const year = parseInt((date ?? "").trim(), 10);
  return isNaN(year) ? 0 : year;
}

export function Certifications() {
  const { data: certs, isLoading } = useListCertifications();
  const [preview, setPreview] = React.useState<{ name: string; imageUrl: string } | null>(null);

  const sorted = React.useMemo(
    () => (Array.isArray(certs) ? [...certs] : []).sort((a, b) => parseCertYear(b.date) - parseCertYear(a.date)),
    [certs],
  );

  if (!isLoading && sorted.length === 0) return null;

  return (
    <section id="certifications" data-sec="certifications" className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-12 scroll-mt-20">
      <h2 className="text-3xl sm:text-4xl font-extrabold mb-8">Certifications</h2>

      <div className="board">
        {isLoading
          ? [200, 260, 180, 240].map((h, i) => <Skeleton key={i} className="w-full rounded-3xl" style={{ height: h }} />)
          : sorted.map((cert) => (
              <article key={cert.id}>
                {cert.imageUrl ? (
                  <button
                    type="button"
                    onClick={() => setPreview({ name: cert.name, imageUrl: cert.imageUrl! })}
                    aria-label={`View the ${cert.name} certificate`}
                    className="block w-full min-h-40 rounded-3xl overflow-hidden bg-secondary hover:opacity-90 transition-opacity"
                  >
                    <img src={apiUrl(cert.imageUrl)} alt="" loading="lazy" className="block w-full h-auto" />
                  </button>
                ) : (
                  <div className="h-40 rounded-3xl bg-secondary grid place-items-center text-primary">
                    <Award className="w-12 h-12" />
                  </div>
                )}

                <div className="px-1 pt-3 flex gap-3">
                  <span className="h-9 w-9 shrink-0 rounded-full bg-secondary overflow-hidden grid place-items-center text-primary">
                    <ResolvedIcon
                      iconKey={cert.iconKey}
                      fallback={Award}
                      className={isCustomIconImage(cert.iconKey) ? "w-full h-full object-cover" : "w-4 h-4"}
                    />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-sans text-sm font-bold leading-snug tracking-normal">{cert.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {cert.org}
                      {cert.date ? `, ${formatFullDate(cert.date)}` : ""}
                    </p>
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                      >
                        Verify credential
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </article>
            ))}
      </div>

      <Dialog open={!!preview} onOpenChange={(open) => !open && setPreview(null)}>
        <DialogContent className="sm:max-w-3xl p-0 overflow-hidden rounded-3xl">
          <DialogHeader className="p-6 pb-0">
            <DialogTitle className="font-display">{preview?.name}</DialogTitle>
          </DialogHeader>
          {preview && (
            <div className="p-6 pt-4">
              <img
                src={apiUrl(preview.imageUrl)}
                alt={`${preview.name} certificate`}
                className="w-full h-auto max-h-[75vh] object-contain rounded-2xl"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
