/** True for the page itself and the pages below it, for example /leads and /leads/lead-1. */
export const isCurrentPath = (pathname: string, href: string): boolean =>
  pathname === href || pathname.startsWith(`${href}/`);
