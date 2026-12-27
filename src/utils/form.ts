import type { FormEvent } from 'react';

/** Prevents the page reload and returns the form's named fields. */
export const readForm = (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  return Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
};
