import { type FormEvent, useState } from 'react';
import type { Person } from '../schema.ts';
import { findNodeByLabel, getNodeLabel } from '../utils/nodeLabels.ts';
import type { ConnectNames } from '../types.ts';

type ConnectFormProps = {
  people: Person[];
  names: ConnectNames;
  onNamesChange: (names: ConnectNames) => void;
  onConnect: (sourceId: number, targetId: number) => void;
  onCancel: () => void;
};

const FIELDS = [
  { key: 'first', label: 'First node' },
  { key: 'second', label: 'Second node' },
] as const;

export const ConnectForm = ({ people, names, onNamesChange, onConnect, onCancel }: ConnectFormProps) => {
  const [problem, setProblem] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const first = findNodeByLabel(names.first, people);
    const second = findNodeByLabel(names.second, people);

    if (!first || !second) {
      setProblem(`No single node matches “${first ? names.second : names.first}”. Pick a name from the suggestions.`);

      return;
    }

    if (first.id === second.id) {
      setProblem('Choose two different nodes.');

      return;
    }

    setProblem('');
    onConnect(first.id, second.id);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Connect nodes</h2>
      {FIELDS.map(({ key, label }) => (
        <label key={key}>
          {label}
          <input
            list="node-names"
            autoComplete="off"
            placeholder="Type a name"
            value={names[key]}
            onChange={(event) => {
              setProblem('');
              onNamesChange({ ...names, [key]: event.target.value });
            }}
            autoFocus={key === (names.first ? 'second' : 'first')}
            required
          />
        </label>
      ))}
      <datalist id="node-names">
        {people.map((person) => <option key={person.id} value={getNodeLabel(person, people)} />)}
      </datalist>
      {problem && <p className="field-error" role="alert">{problem}</p>}
      <div className="actions">
        <button type="submit" className="primary">Connect</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
};
