// en-CA formats as YYYY-MM-DD in the local time zone, which toISOString would not.
export const getToday = () => new Date().toLocaleDateString('en-CA');
