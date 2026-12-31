import Link from 'next/link';
import { Card } from '@/shared/components/ui/card';
import type { SettingsCardProps } from '../settings-home.types';

const LINK =
  'hover:text-primary flex min-h-8 w-full items-center rounded-md text-left hover:underline';

/** One group of settings with its links. */
export function SettingsCard({ group: { title, icon: Icon, links }, onOpen }: SettingsCardProps) {
  return (
    <Card>
      <h2 className="text-section mb-3 flex items-center gap-2.5 font-bold">
        <span className="bg-tint text-primary flex size-9 items-center justify-center rounded-xl">
          <Icon size={18} />
        </span>
        {title}
      </h2>
      <ul className="flex flex-col">
        {links.map(({ label, href, modal }) =>
          href === null ? null : (
            <li key={label}>
              {modal && onOpen ? (
                <button type="button" onClick={() => onOpen(modal)} className={LINK}>
                  {label}
                </button>
              ) : (
                <Link href={href} scroll={false} className={LINK}>
                  {label}
                </Link>
              )}
            </li>
          ),
        )}
      </ul>
    </Card>
  );
}
