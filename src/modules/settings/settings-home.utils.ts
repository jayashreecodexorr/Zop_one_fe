import type { SettingsGroup, SettingsLink } from './settings-home.types';

/** The groups with only the links that pass; a group without any is left out. */
const keepLinks = (
  groups: readonly SettingsGroup[],
  isKept: (link: SettingsLink, group: SettingsGroup) => boolean,
): SettingsGroup[] =>
  groups
    .map((group) => ({ ...group, links: group.links.filter((link) => isKept(link, group)) }))
    .filter(({ links }) => links.length > 0);

/** What the user can open: built, and allowed. */
export const openGroupsOf = (
  groups: readonly SettingsGroup[],
  isAllowed: (link: SettingsLink) => boolean,
): SettingsGroup[] => keepLinks(groups, (link) => link.href !== null && isAllowed(link));

/** The search fits the name of a link, or the title of its card and then every link of it. */
export const searchGroups = (groups: readonly SettingsGroup[], search: string): SettingsGroup[] => {
  const words = search.trim().toLowerCase();
  return keepLinks(groups, ({ label }, { title }) =>
    [label, title].some((text) => text.toLowerCase().includes(words)),
  );
};
