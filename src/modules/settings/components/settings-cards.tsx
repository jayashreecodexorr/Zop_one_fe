import { useState } from 'react';
import { SearchInput } from '@/shared/components/ui/search-input';
import { SETTINGS_HOME_TEXT } from '../settings-home.constants';
import type { SettingsCardsProps } from '../settings-home.types';
import { searchGroups } from '../settings-home.utils';
import { SettingsCard } from './settings-card';

/** The search and the cards, on the Settings page and in the settings dialog. */
export function SettingsCards({ groups, onOpen }: SettingsCardsProps) {
  const [search, setSearch] = useState('');
  const shown = searchGroups(groups, search);

  return (
    <>
      <SearchInput
        label={SETTINGS_HOME_TEXT.SEARCH}
        placeholder={SETTINGS_HOME_TEXT.SEARCH}
        value={search}
        onChange={({ target }) => setSearch(target.value)}
        className="h-10 w-full max-w-sm shrink-0 bg-white"
      />
      {shown.length > 0 ? (
        <div className="grid items-start gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((group) => (
            <SettingsCard key={group.title} group={group} onOpen={onOpen} />
          ))}
        </div>
      ) : (
        <p className="text-muted px-1 py-6">{SETTINGS_HOME_TEXT.NO_MATCH}</p>
      )}
    </>
  );
}
