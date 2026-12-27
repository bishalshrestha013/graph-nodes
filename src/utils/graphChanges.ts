import type {
  CommunicationInput,
  ConnectionDetails,
  Graph,
  PersonInput,
} from '../schema.ts';

export type GraphChange = (graph: Graph) => Graph;

type StoredRecord = { id: number };

const getNextId = (records: StoredRecord[]) => Math.max(0, ...records.map(({ id }) => id)) + 1;

const updateById = <T extends StoredRecord>(records: T[], id: number, changes: Partial<NoInfer<T>>) => {
  if (!records.some((record) => record.id === id)) {
    throw new Error('That item no longer exists. It may have been deleted in another tab.');
  }

  return records.map((record) => (record.id === id ? { ...record, ...changes } : record));
};

const keepConnections = (graph: Graph, connections: Graph['connections']): Graph => {
  const connectionIds = new Set(connections.map(({ id }) => id));

  return {
    ...graph,
    connections,
    communications: graph.communications.filter(({ connectionId }) => connectionIds.has(connectionId)),
  };
};

// Additions go last, so the new record is always the final one.
export const addPerson = (person: PersonInput): GraphChange => (graph) => ({
  ...graph,
  people: [...graph.people, { ...person, id: getNextId(graph.people) }],
});

export const updatePerson = (id: number, changes: Partial<PersonInput>): GraphChange => (graph) => ({
  ...graph,
  people: updateById(graph.people, id, changes),
});

export const removePerson = (personId: number): GraphChange => (graph) => ({
  ...keepConnections(
    graph,
    graph.connections.filter(({ sourceId, targetId }) => sourceId !== personId && targetId !== personId),
  ),
  people: graph.people.filter(({ id }) => id !== personId),
});

export const addConnection = (sourceId: number, targetId: number): GraphChange => (graph) => ({
  ...graph,
  connections: [
    ...graph.connections,
    { id: getNextId(graph.connections), sourceId, targetId, affiliation: '', notes: '' },
  ],
});

export const updateConnection = (id: number, details: ConnectionDetails): GraphChange => (graph) => ({
  ...graph,
  connections: updateById(graph.connections, id, details),
});

export const removeConnection = (connectionId: number): GraphChange => (graph) =>
  keepConnections(graph, graph.connections.filter(({ id }) => id !== connectionId));

export const addCommunication = (connectionId: number, communication: CommunicationInput): GraphChange => (graph) => ({
  ...graph,
  communications: [...graph.communications, { ...communication, connectionId, id: getNextId(graph.communications) }],
});

export const removeCommunication = (communicationId: number): GraphChange => (graph) => ({
  ...graph,
  communications: graph.communications.filter(({ id }) => id !== communicationId),
});
