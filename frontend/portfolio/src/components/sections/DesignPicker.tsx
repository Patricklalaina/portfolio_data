import { Palette, Check } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { DESIGNS, useTheme, type DesignId } from '@/contexts/theme-context';

/**
 * Lets a visitor swap the whole visual identity of the site. Each design only
 * overrides CSS tokens, so switching is instant and needs no re-render of
 * anything but this menu.
 */
export function DesignPicker({ className }: { className?: string }) {
  const { design, setDesign } = useTheme();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Change site design"
          className={
            className ??
            'h-8 w-8 flex items-center justify-center border border-border hover:border-primary/50 text-muted-foreground hover:text-primary transition-colors'
          }
        >
          <Palette className="w-3.5 h-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-2">
        <p className="px-2 pb-2 text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
          Design
        </p>
        <div className="flex flex-col gap-1">
          {DESIGNS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setDesign(d.id as DesignId)}
              className={`flex items-center gap-3 p-2 text-left transition-colors ${
                design === d.id
                  ? 'bg-accent text-accent-foreground'
                  : 'hover:bg-accent/50 text-foreground'
              }`}
            >
              <span className="flex shrink-0 border border-border overflow-hidden">
                {d.swatch.map((c) => (
                  <span key={c} style={{ backgroundColor: c }} className="h-6 w-2.5" />
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium leading-tight">{d.name}</span>
                <span className="block text-[11px] text-muted-foreground leading-tight truncate">
                  {d.description}
                </span>
              </span>
              {design === d.id && <Check className="w-3.5 h-3.5 shrink-0 text-primary" />}
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
