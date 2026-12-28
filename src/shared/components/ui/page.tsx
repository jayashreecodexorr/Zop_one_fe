import { cn } from '../../utils/cn';
import type { PageProps } from './ui.types';

/**
 * Spacing of a page. The header of the app already shows the name of the page, so `title` is only
 * for an extra heading. A fitted page fills the screen: its list scrolls, the rest stays visible.
 * A filled page is at least as high as the screen and grows with its content.
 */
export function Page({
  title,
  subtitle,
  action,
  isFitted = false,
  isFilled = false,
  children,
}: PageProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-2 p-2',
        isFitted && 'md:h-fitted',
        isFilled && 'md:min-h-fitted',
      )}
    >
      {(title ?? subtitle ?? action) && (
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3">
          <div>
            {title && <h2 className="text-title font-bold">{title}</h2>}
            {subtitle && <p className="text-muted">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </div>
  );
}
