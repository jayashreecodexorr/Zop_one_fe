import { Users } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { openGroupsOf, searchGroups } from './settings-home.utils';

const GROUPS = [
  {
    title: 'Users',
    icon: Users,
    links: [
      { label: 'Team', href: '/team' },
      { label: 'Roles', href: '/roles' },
    ],
  },
  { title: 'Data', icon: Users, links: [{ label: 'Export', href: null }] },
];

const labelsOf = (groups: ReturnType<typeof searchGroups>) =>
  groups.map(({ title, links }) => [title, ...links.map(({ label }) => label)]);

describe('openGroupsOf', () => {
  it('leaves out what is not built or not allowed, and empty groups', () => {
    const open = openGroupsOf(GROUPS, ({ label }) => label !== 'Roles');
    expect(labelsOf(open)).toEqual([['Users', 'Team']]);
  });
});

describe('searchGroups', () => {
  it('finds a link by its name and all links by the title of the group', () => {
    expect(labelsOf(searchGroups(GROUPS, ' rol '))).toEqual([['Users', 'Roles']]);
    expect(labelsOf(searchGroups(GROUPS, 'users'))).toEqual([['Users', 'Team', 'Roles']]);
    expect(searchGroups(GROUPS, 'xyz')).toEqual([]);
  });
});
