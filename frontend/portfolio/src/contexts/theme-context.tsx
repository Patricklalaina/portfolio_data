import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

type Theme = 'light' | 'dark';

/**
 * A design is a full visual identity — palette, corner radius and typography.
 * It's applied as a data-design attribute on <html> and composes with the
 * light/dark class, so each design ships both modes.
 */
export const DESIGNS = [
  {
    id: 'terminal',
    name: 'Terminal',
    description: 'Sharp edges, mono type, amber accent',
    swatch: ['#0A0A0B', '#D99B58', '#E5E5E5'],
  },
  {
    id: 'editorial',
    name: 'Editorial',
    description: 'Warm paper, serif type, burgundy accent',
    swatch: ['#F5EDE0', '#8F2340', '#2A211C'],
  },
  {
    id: 'soft',
    name: 'Soft',
    description: 'Rounded, airy, indigo accent',
    swatch: ['#F7F8FC', '#5A47D6', '#2C3145'],
  },
  {
    id: 'brutalist',
    name: 'Brutalist',
    description: 'Zero radius, hard contrast, electric accent',
    swatch: ['#FFFFFF', '#0033F5', '#0A0A0A'],
  },
] as const;

export type DesignId = (typeof DESIGNS)[number]['id'];

const DESIGN_IDS: readonly string[] = DESIGNS.map((d) => d.id);
const DEFAULT_DESIGN: DesignId = 'terminal';

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
  design: DesignId;
  setDesign: (design: DesignId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark',
  toggleTheme: () => {},
  design: DEFAULT_DESIGN,
  setDesign: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem('portfolio_theme');
    if (stored === 'dark' || stored === 'light') return stored;
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  });

  const [design, setDesign] = useState<DesignId>(() => {
    const stored = localStorage.getItem('portfolio_design');
    // Guard against a stale value from a design that no longer exists.
    return stored && DESIGN_IDS.includes(stored) ? (stored as DesignId) : DEFAULT_DESIGN;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('portfolio_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-design', design);
    localStorage.setItem('portfolio_design', design);
  }, [design]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, design, setDesign }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
