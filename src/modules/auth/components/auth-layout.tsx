import { Logo } from '@/shared/components/ui/logo';
import { AUTH_TEXT } from '../auth.constants';
import type { AuthLayoutProps } from '../auth.types';

/** The brand on the left, the title and one card on the right. `footer` is shown under the card. */
export function AuthLayout({ title, subtitle, footer, children }: AuthLayoutProps) {
  return (
    <main className="bg-page grid min-h-dvh lg:grid-cols-2">
      <section className="bg-ink flex flex-col justify-center gap-6 p-12 text-white max-lg:hidden">
        <Logo tone="light" size="lg" className="self-start" />
        <div>
          <h2 className="text-4xl font-bold">{AUTH_TEXT.BRAND_TITLE}</h2>
          <p className="text-slate-300 mt-3 max-w-sm text-base">{AUTH_TEXT.BRAND_TEXT}</p>
        </div>
      </section>
      <div className="flex items-center justify-center p-4">
        <div className="w-full max-w-sm">
          <header className="mb-6 flex flex-col items-center text-center">
            <Logo tone="dark" size="md" className="mb-5 lg:hidden" />
            <h1 className="text-title font-bold">{title}</h1>
            {subtitle && <p className="text-muted mt-1">{subtitle}</p>}
          </header>
          <div className="border-line rounded-card shadow-card border bg-white p-6">{children}</div>
          {footer && <footer className="mt-5 text-center">{footer}</footer>}
        </div>
      </div>
    </main>
  );
}
