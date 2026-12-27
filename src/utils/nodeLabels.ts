import type { Person } from '../schema.ts';

const normalize = (text: string) => text.trim().toLowerCase();

/** The node's name, with its id added when another node shares that name. */
export const getNodeLabel = (person: Person, people: Person[]) =>
  people.some(({ id, name }) => id !== person.id && normalize(name) === normalize(person.name))
    ? `${person.name} (#${person.id})`
    : person.name;

export const findNodeByLabel = (label: string, people: Person[]) =>
  people.find((person) => normalize(getNodeLabel(person, people)) === normalize(label));
