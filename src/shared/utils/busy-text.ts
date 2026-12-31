/** Verbs whose last letter doubles. */
const DOUBLED: Readonly<Record<string, string>> = {
  Set: 'Setting',
  Log: 'Logging',
  Cancel: 'Cancelling',
};
/** "Sign in" keeps its second word; "Create lead" does not need it. */
const PARTICLES = new Set(['in', 'out']);

/** What a button says while its request runs: "Create lead" gives "Creating...". */
export const busyTextOf = (label: string): string => {
  const [verb = '', second = ''] = label.split(' ');
  const busyVerb = DOUBLED[verb] ?? `${verb.replace(/e$/, '')}ing`;
  return `${PARTICLES.has(second) ? `${busyVerb} ${second}` : busyVerb}...`;
};
