import type { AccessLevel, AccessMap, Grant, Person } from '../types';

export const LEVEL_LABELS: Record<AccessLevel, string> = {
  READ: 'Read',
  WRITE: 'Write',
  ADMIN: 'Admin',
};

export const plural = (count: number, one: string, many = `${one}s`): string =>
  `${count} ${count === 1 ? one : many}`;

/** Today where the user is, as YYYY-MM-DD. These strings sort by date. */
export const today = (): string => new Date().toLocaleDateString('en-CA');

export const formatDay = (day: string): string =>
  new Date(`${day}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });

// Counted in UTC, where every day has 24 hours
const daysFromToday = (day: string): number => (Date.parse(day) - Date.parse(today())) / 86_400_000;

/** The last day still counts, so someone has left from the day after. */
export const hasLeft = (person: Person): boolean => person.lastDay !== null && person.lastDay < today();

/** Access that should no longer exist: the person left, or its time is over. */
export type GrantState = 'open' | 'temporary' | 'ended' | 'left';

export const grantState = (person: Person, grant: Grant): GrantState => {
  if (hasLeft(person)) return 'left';
  if (!grant.endsOn) return 'open';
  return grant.endsOn < today() ? 'ended' : 'temporary';
};

export const grantNote = (person: Person, grant: Grant): string => {
  const state = grantState(person, grant);
  if (state === 'left') return 'Still open';
  if (state === 'ended') return 'Time is over';
  if (state === 'open') return '';
  const days = daysFromToday(grant.endsOn!);
  return days === 0 ? 'Ends today' : `${days} ${days === 1 ? 'day' : 'days'} left`;
};

export const personNote = (person: Person): string => {
  if (!person.lastDay) return person.jobTitle;
  return `${hasLeft(person) ? 'Left' : 'Last day'} ${formatDay(person.lastDay)}`;
};

export interface CloseGroup {
  key: string;
  title: string;
  note: string;
  urgent: boolean;
  items: { person: Person; grant: Grant; appName: string }[];
}

/** Everything to close: people who left, then people leaving, then ended access. */
export const accountsToClose = ({ people, apps, grants }: AccessMap): CloseGroup[] => {
  const appName = new Map(apps.map((app) => [app.id, app.name]));
  const itemsOf = (person: Person, only: (grant: Grant) => boolean = () => true) =>
    grants
      .filter((grant) => grant.personId === person.id && only(grant))
      .map((grant) => ({ person, grant, appName: appName.get(grant.appId) ?? '' }))
      .sort((a, b) => a.appName.localeCompare(b.appName));

  const leaving = people
    .filter((person) => person.lastDay)
    .sort((a, b) => a.lastDay!.localeCompare(b.lastDay!))
    .map((person) => ({
      key: person.id,
      title: person.name,
      note: personNote(person),
      urgent: hasLeft(person),
      items: itemsOf(person),
    }));
  const ended = {
    key: 'ended',
    title: 'Temporary access that ended',
    note: 'The time is over, but nobody has confirmed the removal',
    urgent: true,
    items: people
      .filter((person) => !person.lastDay)
      .flatMap((person) => itemsOf(person, (grant) => grantState(person, grant) === 'ended')),
  };
  return [...leaving, ended].filter((group) => group.items.length > 0);
};
