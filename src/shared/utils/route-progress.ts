/** The loading line at the top: it starts on a click that opens another page and ends when that page shows. */
let isLoading = false;
const listeners = new Set<() => void>();

const setLoading = (next: boolean) => {
  if (isLoading === next) return;
  isLoading = next;
  listeners.forEach((listener) => listener());
};

export const routeProgress = {
  subscribe: (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  },
  isLoading: () => isLoading,
  start: () => setLoading(true),
  done: () => setLoading(false),
};

/** True when the link leads to another page of this app; the same page or a #hash does not load. */
export const isOtherPage = (href: string): boolean => {
  const url = new URL(href, window.location.href);
  const { origin, pathname, search } = window.location;
  return url.origin === origin && url.pathname + url.search !== pathname + search;
};
