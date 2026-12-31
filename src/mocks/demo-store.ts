const PREFIX = 'crm-demo';

/** Settings of the demo stay in the browser, so they are still there after a refresh. */
export const saveDemo = (key: string, value: unknown): void =>
  localStorage.setItem(`${PREFIX}:${key}`, JSON.stringify(value));

/** Undefined when nothing was saved, or when it cannot be read any more. */
export const readDemo = (key: string): unknown => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(`${PREFIX}:${key}`) ?? 'null');
    return saved ?? undefined;
  } catch {
    return undefined;
  }
};

export const isTextList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');
