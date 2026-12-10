import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { API_BASE } from '@/lib/api-base';

/**
 * Waits for the API before showing the app.
 *
 * The API runs on Render's free plan: it sleeps after 15 minutes without
 * traffic and needs 30–60 s to start again. Without this gate the page would
 * show empty sections and failed requests during that time. When the API is
 * already awake it answers in well under a second, and the loader is never
 * shown (GRACE_MS).
 */

const HEALTH_URL = `${API_BASE}/api/healthz`;
const GRACE_MS = 700; // don't flash a loader for a server that is already up
const ATTEMPT_TIMEOUT_MS = 20_000; // Render holds the first request while the server boots
const RETRY_MS = 1_500;
const SLOW_AFTER_S = 90;
const GIVE_UP_AFTER_S = 240;

type Phase = 'checking' | 'waking' | 'ready' | 'open' | 'failed';

async function isUp(signal: AbortSignal): Promise<boolean> {
  try {
    const res = await fetch(HEALTH_URL, { cache: 'no-store', signal });
    return res.ok;
  } catch {
    return false;
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Estimated progress: quick at first, then slower, never reaching the end on its own. */
const estimate = (s: number) => Math.min(0.92, 1 - Math.exp(-s / 25));

export function BackendGate({ title, children }: { title: string; children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>('checking');
  const [elapsed, setElapsed] = useState(0);
  const [run, setRun] = useState(0); // bumped by "Try again"
  const shown = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const started = Date.now();
    const graceTimer = setTimeout(() => {
      if (!cancelled) {
        shown.current = true;
        setPhase('waking');
      }
    }, GRACE_MS);
    const tick = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);

    (async () => {
      while (!cancelled) {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), ATTEMPT_TIMEOUT_MS);
        const up = await isUp(ctrl.signal);
        clearTimeout(t);
        if (cancelled) return;
        if (up) {
          clearTimeout(graceTimer);
          clearInterval(tick);
          if (!shown.current) {
            setPhase('open');
            return;
          }
          setPhase('ready');
          await sleep(650); // let the bar finish before the site appears
          if (!cancelled) setPhase('open');
          return;
        }
        if ((Date.now() - started) / 1000 > GIVE_UP_AFTER_S) {
          clearInterval(tick);
          setPhase('failed');
          return;
        }
        await sleep(RETRY_MS);
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(graceTimer);
      clearInterval(tick);
    };
  }, [run]);

  const retry = useCallback(() => {
    setElapsed(0);
    setPhase('waking');
    setRun((n) => n + 1);
  }, []);

  if (phase === 'open') return <>{children}</>;
  if (phase === 'checking') return <div className="min-h-dvh bg-background" />;

  const ready = phase === 'ready';
  const failed = phase === 'failed';
  const slow = phase === 'waking' && elapsed >= SLOW_AFTER_S;
  const progress = ready ? 1 : estimate(elapsed);

  return (
    <div
      className={`min-h-dvh bg-background text-foreground grid place-items-center px-6 transition-opacity duration-300 ${
        ready ? 'opacity-0 delay-300' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-md" aria-busy={!ready && !failed}>
        <p className="font-display text-[clamp(1.75rem,6vw,2.5rem)] font-extrabold leading-[1.05] tracking-tight">
          {title}
        </p>

        <div className="mt-8 flex items-baseline justify-between gap-4" role="status" aria-live="polite">
          <span className="text-lg font-semibold">
            {failed ? "The server didn't wake up" : ready ? 'Ready' : 'Waking up the server…'}
          </span>
          {!ready && !failed && (
            <span className="text-sm tabular-nums text-muted-foreground" aria-hidden="true">
              {elapsed} s
            </span>
          )}
        </div>

        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-secondary" aria-hidden="true">
          <div
            className={`gate-bar h-full rounded-full ${failed ? 'bg-muted-foreground/40' : 'bg-primary'}`}
            style={{ transform: `scaleX(${progress})` }}
          />
        </div>

        <p className="mt-5 text-[0.95rem] leading-relaxed text-muted-foreground max-w-[46ch]">
          {failed
            ? 'It may be restarting or down for a moment. Try again in a minute.'
            : 'This site runs on a free plan: its server sleeps after 15 minutes without visitors and takes about a minute to start again.'}
        </p>

        {slow && (
          <p className="mt-3 text-[0.95rem] leading-relaxed">
            This is taking longer than usual.{' '}
            <button type="button" onClick={() => setPhase('open')} className="font-semibold text-primary underline underline-offset-4">
              Open the site anyway
            </button>
          </p>
        )}
        {failed && (
          <button
            type="button"
            onClick={retry}
            className="mt-6 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
