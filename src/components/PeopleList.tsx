import { type ReactNode, useState } from 'react';
import type { Person } from '../schema.ts';

type PeopleListProps = {
  people: Person[];
  selectedPersonId: number | null;
  onPersonClick: (id: number) => void;
  children: ReactNode;
};

export const PeopleList = ({ people, selectedPersonId, onPersonClick, children }: PeopleListProps) => {
  const [searchText, setSearchText] = useState('');
  const matches = people
    .filter((person) => person.name.toLowerCase().includes(searchText.trim().toLowerCase()))
    .sort((first, second) => first.name.localeCompare(second.name));

  return (
    <aside className="people-list panel">
      <h1>Kith</h1>
      <input
        type="search"
        placeholder="Search nodes"
        aria-label="Search nodes by name"
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
      />
      <ul className="rows">
        {matches.map((person) => (
          <li key={person.id}>
            <button
              type="button"
              className="row"
              aria-current={person.id === selectedPersonId}
              onClick={() => onPersonClick(person.id)}
            >
              <strong>{person.name}</strong>
            </button>
          </li>
        ))}
      </ul>
      {matches.length === 0 && (
        <p className="muted">
          {people.length === 0 ? 'No nodes yet. Choose “Add node” to place the first one, or import a backup.' : 'No nodes match that search.'}
        </p>
      )}
      {children}
    </aside>
  );
};
