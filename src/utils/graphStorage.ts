import { z } from 'zod';
import { STORAGE_KEY } from '../constants.ts';
import { type Graph, graphSchema } from '../schema.ts';

export const EMPTY_GRAPH: Graph = { people: [], connections: [], communications: [] };

/** Turns any failure into one sentence for the person using the app. */
export const describeError = (error: unknown) => {
  if (error instanceof z.ZodError) {
    const [issue] = error.issues;

    return issue.path.length > 0 ? `${issue.path.join(' ')}: ${issue.message}` : issue.message;
  }

  if (error instanceof DOMException && error.name === 'QuotaExceededError') {
    return 'This browser’s storage is full, so that change wasn’t saved.';
  }

  return error instanceof Error ? error.message : String(error);
};

export const parseGraph = (text: string): Graph => {
  try {
    return graphSchema.parse(JSON.parse(text));
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('That isn’t valid JSON.', { cause: error });
    }

    throw error;
  }
};

export const readGraph = (): Graph => {
  const storedText = localStorage.getItem(STORAGE_KEY);

  if (storedText === null) {
    return EMPTY_GRAPH;
  }

  try {
    return parseGraph(storedText);
  } catch (error) {
    throw new Error(
      `The data saved in this browser can’t be read (${describeError(error)}) It hasn’t been changed. Import a backup to replace it.`,
      { cause: error },
    );
  }
};

/** Validates everything before writing, so storage never holds a broken graph. */
export const writeGraph = (graph: Graph): Graph => {
  const validGraph = graphSchema.parse(graph);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(validGraph));

  return validGraph;
};
