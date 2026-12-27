import { useEffect, useState } from 'react';
import { STORAGE_KEY } from '../constants.ts';
import type { Graph, Position } from '../schema.ts';
import type { GraphChange } from '../utils/graphChanges.ts';
import { describeError, EMPTY_GRAPH, readGraph, writeGraph } from '../utils/graphStorage.ts';

type GraphState = { graph: Graph; errorMessage: string };

const loadState = (): GraphState => {
  try {
    return { graph: readGraph(), errorMessage: '' };
  } catch (error) {
    return { graph: EMPTY_GRAPH, errorMessage: describeError(error) };
  }
};

export const useGraph = () => {
  const [{ graph, errorMessage }, setState] = useState(loadState);

  // Another tab saved something: show it here too.
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        setState(loadState());
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const save = (getNextGraph: () => Graph): Graph | null => {
    try {
      const savedGraph = writeGraph(getNextGraph());
      setState({ graph: savedGraph, errorMessage: '' });

      return savedGraph;
    } catch (error) {
      // Fall back to what is really stored, so the scene never shows an unsaved change.
      setState({ graph: loadState().graph, errorMessage: describeError(error) });

      return null;
    }
  };

  /** Applies a change to the latest stored graph (not this tab's copy). Returns null if it couldn't be saved. */
  const applyChange = (change: GraphChange) => save(() => change(readGraph()));

  const replaceGraph = (nextGraph: Graph) => save(() => nextGraph);

  const movePersonLocally = (id: number, position: Position) => {
    setState((current) => ({
      ...current,
      graph: {
        ...current.graph,
        people: current.graph.people.map((person) => (person.id === id ? { ...person, ...position } : person)),
      },
    }));
  };

  const setErrorMessage = (message: string) => setState((current) => ({ ...current, errorMessage: message }));

  return { graph, errorMessage, setErrorMessage, applyChange, replaceGraph, movePersonLocally };
};
