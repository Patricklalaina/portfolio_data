import { useState } from "react";
import { Mail, CheckCircle2, Link as LinkIcon } from "lucide-react";
import { ResolvedIcon } from "@/lib/icon-utils";
import { useGetProfile, useSendContactMessage } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";

const DEFAULT_CONTACT_MESSAGE =
  "Open to new opportunities in data and AI. Send me a message about a role, a project or a question, and I'll get back to you.";

const FIELD =
  "w-full rounded-2xl bg-secondary px-4 py-3 text-base text-foreground placeholder:text-muted-foreground border border-transparent focus:outline-none focus:border-primary transition-colors";

export function Contact() {
  const { data: profile, isLoading } = useGetProfile();
  const mutation = useSendContactMessage();
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const contactMethods = Array.isArray(profile?.contactInfo) ? profile.contactInfo : [];
  const socialLinks = Array.isArray(profile?.socialLinks) ? profile.socialLinks : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    mutation.mutate({ data: form });
  };

  return (
    <section id="contact" data-sec="contact" className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-12 scroll-mt-20">
      <div className="rounded-[2rem] bg-primary text-primary-foreground p-6 sm:p-10 lg:p-14 grid gap-10 lg:grid-cols-2">
        <div>
          <h2 className="text-4xl sm:text-5xl font-extrabold leading-none">Let's talk</h2>
          <div className="mt-5 text-lg leading-relaxed opacity-90 max-w-[48ch]">
            {isLoading ? (
              <Skeleton className="h-16 w-full rounded-2xl" />
            ) : (
              profile?.contactMessage || DEFAULT_CONTACT_MESSAGE
            )}
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {contactMethods.map((method) => {
              const Wrapper = method.url ? "a" : "span";
              return (
                <Wrapper
                  key={method.id}
                  {...(method.url ? { href: method.url } : {})}
                  className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-4 py-2 text-sm font-semibold hover:bg-primary-foreground/25 transition-colors"
                >
                  <ResolvedIcon iconKey={method.iconKey} fallback={Mail} className="w-4 h-4" />
                  {method.value}
                </Wrapper>
              );
            })}
            {socialLinks.map((social) => (
              <a
                key={social.id}
                href={social.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/15 px-4 py-2 text-sm font-semibold hover:bg-primary-foreground/25 transition-colors"
              >
                <ResolvedIcon iconKey={social.iconKey} fallback={LinkIcon} className="w-4 h-4" />
                {social.platform}
              </a>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-background text-foreground p-6 sm:p-8">
          {mutation.isSuccess ? (
            <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center">
              <CheckCircle2 className="w-12 h-12 text-primary" />
              <h3 className="mt-4 text-2xl font-extrabold">Message sent</h3>
              <p className="mt-2 text-muted-foreground max-w-xs">Thanks for reaching out. You'll get a reply by email.</p>
              <button
                type="button"
                onClick={() => {
                  mutation.reset();
                  setForm({ name: "", email: "", message: "" });
                }}
                className="mt-6 rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold hover:bg-accent transition-colors"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="name" className="block text-sm font-semibold mb-1.5">Name</label>
                <input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={FIELD} placeholder="Jane Doe" />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-semibold mb-1.5">Email</label>
                <input id="email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={FIELD} placeholder="jane@company.com" />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-semibold mb-1.5">Message</label>
                <textarea id="message" required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className={`${FIELD} resize-none`} placeholder="What would you like to talk about?" />
              </div>
              <button
                type="submit"
                disabled={mutation.isPending}
                className="mt-1 h-12 rounded-full bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {mutation.isPending ? "Sending…" : "Send message"}
              </button>
              {mutation.isError && (
                <p className="text-sm text-destructive text-center">The message wasn't sent. Check your connection and try again.</p>
              )}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
