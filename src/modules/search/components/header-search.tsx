import { Search } from 'lucide-react';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useAppRouter } from '@/shared/hooks/use-app-router';
import { useDebounce } from '@/shared/hooks/use-debounce';
import { cn } from '@/shared/utils/cn';
import { useSearchQuery } from '../search.api';
import {
  hrefOf,
  LIST_SEARCHES,
  MIN_QUERY,
  RESULT_GROUPS,
  SEARCH_KEY,
  SEARCH_PARAM,
  SEARCH_TEXT,
} from '../search.constants';
import type { SearchResult } from '../search.types';

/**
 * The search box in the header: results drop down below it as you type. Arrows move, Enter
 * opens, Esc closes; Ctrl+K or ⌘K jumps to the box. On a page of LIST_SEARCHES it filters that
 * list instead: no results below, the words go to `?search=` and are cleared on leaving the page.
 */
export function HeaderSearch() {
  const router = useAppRouter();
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(0);
  const pathname = usePathname();
  const params = useSearchParams();
  const list = LIST_SEARCHES.find(({ path }) => path === pathname);
  const urlSearch = list ? (params.get(SEARCH_PARAM) ?? '') : '';
  const [shownPath, setShownPath] = useState<string>();
  // A new page starts from its own URL: the words of a list stay only on that list
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setText(urlSearch);
    setIsOpen(false);
  }
  const query = useDebounce(text.trim());
  const { data = [], isFetching } = useSearchQuery(
    { q: query },
    { skip: list !== undefined || query.length < MIN_QUERY },
  );

  // Once the typing stops, the list page gets the words in its URL
  useEffect(() => {
    if (!list || query !== text.trim() || query === urlSearch) return;
    const next = new URLSearchParams(params);
    if (query) next.set(SEARCH_PARAM, query);
    else next.delete(SEARCH_PARAM);
    const rest = next.toString();
    router.replace(rest ? `${pathname}?${rest}` : pathname);
  }, [list, query, text, urlSearch, params, pathname, router]);
  const results = query.length < MIN_QUERY ? [] : data;
  // In the order of the groups, so the arrows follow what is shown
  const ordered = RESULT_GROUPS.flatMap(({ type }) => results.filter((item) => item.type === type));
  const message = query.length < MIN_QUERY ? SEARCH_TEXT.HINT : !isFetching && SEARCH_TEXT.EMPTY;

  useEffect(() => {
    const focusOnShortcut = (event: globalThis.KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === SEARCH_KEY) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    const closeOutside = ({ target }: PointerEvent) => {
      if (target instanceof Node && !boxRef.current?.contains(target)) setIsOpen(false);
    };
    window.addEventListener('keydown', focusOnShortcut);
    document.addEventListener('pointerdown', closeOutside);
    return () => {
      window.removeEventListener('keydown', focusOnShortcut);
      document.removeEventListener('pointerdown', closeOutside);
    };
  }, []);

  const close = () => {
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const open = (result: SearchResult) => {
    setText('');
    close();
    router.push(hrefOf(result));
  };

  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((active + step + ordered.length) % Math.max(ordered.length, 1));
    }
    const chosen = ordered[active];
    if (event.key === 'Enter' && chosen) open(chosen);
  };

  return (
    <div ref={boxRef} className="relative w-full max-w-xl min-w-0">
      <label className="bg-field text-ink focus-within:border-primary flex h-8.5 items-center gap-2 rounded-lg border border-transparent px-3.5 focus-within:bg-white">
        <Search size={17} className="shrink-0" />
        <input
          ref={inputRef}
          value={text}
          placeholder={list?.placeholder ?? SEARCH_TEXT.PLACEHOLDER}
          aria-label={SEARCH_TEXT.LABEL}
          onFocus={() => setIsOpen(true)}
          onChange={({ target }) => {
            setText(target.value);
            setActive(0);
            setIsOpen(true);
          }}
          onKeyDown={handleKey}
          className="text-ink placeholder:text-muted min-w-0 flex-1 bg-transparent outline-none"
        />
        {!text && (
          <kbd className="shrink-0 font-sans text-compact max-sm:hidden">
            {SEARCH_TEXT.SHORTCUT}
          </kbd>
        )}
      </label>
      {isOpen && !list && text.trim() && (
        <div
          aria-label={SEARCH_TEXT.RESULTS}
          className="border-line absolute inset-x-0 top-full z-30 mt-1 max-h-[60vh] overflow-y-auto rounded-lg border bg-white p-1 shadow-lg"
        >
          {ordered.length === 0 && message && (
            <p className="text-muted px-3 py-4 text-center text-xs">{message}</p>
          )}
          {RESULT_GROUPS.map(({ type, label, icon: Icon }) => {
            const items = ordered.filter((item) => item.type === type);
            if (items.length === 0) return null;
            return (
              <section key={type} className="mb-1">
                <h2 className="text-muted px-3 pt-2 pb-1 text-caption font-semibold uppercase">
                  {label}
                </h2>
                {items.map((item) => {
                  const index = ordered.indexOf(item);
                  return (
                    <button
                      key={`${type}-${item.id}`}
                      type="button"
                      onMouseEnter={() => setActive(index)}
                      onClick={() => open(item)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-md px-3 py-1.5 text-left',
                        index === active && 'bg-tint',
                      )}
                    >
                      <Icon size={16} className="text-muted shrink-0" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{item.title}</span>
                        <span className="text-muted block truncate text-xs">{item.subtitle}</span>
                      </span>
                    </button>
                  );
                })}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
