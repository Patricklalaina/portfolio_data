/**
 * Where the API lives.
 *
 * In production the static site is served by GitHub Pages and the API by
 * Render, so they are on different origins: VITE_API_URL is set at build time
 * to the Render URL (e.g. https://api.example.dev). In local dev it is left
 * empty and relative "/api/..." URLs keep working as before.
 */
export const API_BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? "").replace(/\/+$/, "");

/**
 * Prefixes API paths ("/api/...") with API_BASE. Anything else — absolute
 * URLs, data: URIs, external links — is returned unchanged. Uploaded images
 * are stored in the database as "/api/portfolio/project-images/<id>", so they
 * go through here too.
 */
export function apiUrl(path: string): string;
export function apiUrl(path: string | null | undefined): string | undefined;
export function apiUrl(path: string | null | undefined): string | undefined {
  if (!path) return path ?? undefined;
  return path.startsWith("/api/") ? `${API_BASE}${path}` : path;
}
