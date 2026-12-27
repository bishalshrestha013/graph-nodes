import { z } from 'zod';
import {
  COMMUNICATION_CHANNELS,
  MAX_COORDINATE,
  MAX_LONG_TEXT,
  MAX_SHORT_TEXT,
} from './constants.ts';

const shortText = z.string().trim().max(MAX_SHORT_TEXT).default('');
const longText = z.string().trim().max(MAX_LONG_TEXT).default('');
const coordinate = z.number().min(-MAX_COORDINATE).max(MAX_COORDINATE);
const recordId = z.number().int().positive();

const personSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(MAX_SHORT_TEXT),
  about: longText,
  x: coordinate,
  y: coordinate,
  z: coordinate,
});

const connectionDetailsSchema = z.object({
  affiliation: shortText,
  notes: longText,
});

const connectionSchema = connectionDetailsSchema.extend({
  sourceId: recordId,
  targetId: recordId,
});

const communicationSchema = z.object({
  date: z.iso.date(),
  channel: z.enum(COMMUNICATION_CHANNELS),
  summary: z.string().trim().min(1, 'Summary is required').max(MAX_LONG_TEXT),
});

const stored = { id: recordId };

const hasUniqueIds = (records: { id: number }[]) => new Set(records.map(({ id }) => id)).size === records.length;

/** The whole saved graph, including the links between records that a database would enforce. */
export const graphSchema = z
  .object({
    people: z.array(personSchema.extend(stored)),
    connections: z.array(connectionSchema.extend(stored)),
    communications: z.array(communicationSchema.extend({ ...stored, connectionId: recordId })),
  })
  .superRefine(({ people, connections, communications }, context) => {
    const personIds = new Set(people.map(({ id }) => id));
    const connectionIds = new Set(connections.map(({ id }) => id));
    const pairs = new Set(
      connections.map(({ sourceId, targetId }) => `${Math.min(sourceId, targetId)}-${Math.max(sourceId, targetId)}`),
    );
    const problems = [
      ![people, connections, communications].every(hasUniqueIds) && 'Two records have the same id.',
      connections.some(({ sourceId, targetId }) => sourceId === targetId) && 'A node cannot connect to itself.',
      connections.some(({ sourceId, targetId }) => !personIds.has(sourceId) || !personIds.has(targetId)) &&
        'A connection points to a missing node.',
      pairs.size !== connections.length && 'Those two nodes are already connected.',
      communications.some(({ connectionId }) => !connectionIds.has(connectionId)) &&
        'A communication entry points to a missing connection.',
    ];

    problems.filter((problem) => problem !== false).forEach((message) => context.addIssue({ code: 'custom', message }));
  });

export type PersonInput = z.infer<typeof personSchema>;
export type ConnectionDetails = z.infer<typeof connectionDetailsSchema>;
export type CommunicationInput = z.infer<typeof communicationSchema>;
export type Graph = z.infer<typeof graphSchema>;
export type Person = Graph['people'][number];
export type Connection = Graph['connections'][number];
export type Communication = Graph['communications'][number];
export type Position = Pick<Person, 'x' | 'y' | 'z'>;
