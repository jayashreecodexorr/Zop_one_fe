import { cn } from '../../utils/cn';
import type { IconButtonProps } from './ui.types';

export function IconButton({
  icon: Icon,
  label,
  count = 0,
  iconSize = 18,
  isActive = false,
  type = 'button',
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'relative flex size-8 shrink-0 items-center justify-center rounded-xl transition-colors disabled:opacity-40',
        isActive ? 'bg-tint text-primary' : 'text-slate-700 hover:bg-slate-100',
        className,
      )}
      {...props}
    >
      <Icon size={iconSize} />
      {count > 0 && (
        <span className="bg-danger absolute top-0 right-0 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold text-white">
          {count}
        </span>
      )}
    </button>
  );
}
