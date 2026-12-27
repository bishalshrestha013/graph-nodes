const BULLET = '- ';
const BULLET_LINE = /^(\s*[-*•] )(.*)$/;

type Edit = { start: number; end: number; replacement: string };

const getLineStart = (text: string, index: number) => text.lastIndexOf('\n', index - 1) + 1;

/** Turns every line touched by the selection into a bullet point. */
export const addBullets = (text: string, selectionStart: number, selectionEnd: number): Edit => {
  const start = getLineStart(text, selectionStart);
  const lines = text.slice(start, selectionEnd).split('\n');

  return {
    start,
    end: selectionEnd,
    replacement: lines.map((line) => (BULLET_LINE.test(line) ? line : BULLET + line)).join('\n'),
  };
};

/** Pressing Enter in a bullet starts the next one; in an empty bullet it ends the list. Null means a normal Enter. */
export const continueBullets = (text: string, caret: number): Edit | null => {
  const start = getLineStart(text, caret);
  const [, marker, content] = text.slice(start, caret).match(BULLET_LINE) ?? [];

  if (!marker) {
    return null;
  }

  return content.trim() ? { start: caret, end: caret, replacement: `\n${marker}` } : { start, end: caret, replacement: '' };
};

/** Markdown has no "•" bullet, but people paste them. */
export const normalizeBullets = (text: string) => text.replace(/^([ \t]*)•[ \t]*/gm, `$1${BULLET}`);
