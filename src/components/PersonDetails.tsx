import Markdown from 'react-markdown';
import type { Graph, Person } from '../schema.ts';
import { normalizeBullets } from '../utils/bullets.ts';

type PersonDetailsProps = {
  person: Person;
  graph: Graph;
  onConnectionClick: (id: number) => void;
  onConnect: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export const PersonDetails = ({ person, graph, onConnectionClick, onConnect, onEdit, onDelete }: PersonDetailsProps) => {
  const connections = graph.connections.flatMap((connection) => {
    const otherId =
      connection.sourceId === person.id ? connection.targetId : connection.targetId === person.id && connection.sourceId;
    const other = graph.people.find(({ id }) => id === otherId);

    return other ? [{ connection, other }] : [];
  });

  return (
    <>
      <h2>{person.name}</h2>
      {person.about && (
        <div className="markdown">
          <Markdown
            components={{ a: ({ href, children }) => <a href={href} target="_blank" rel="noreferrer">{children}</a> }}
          >
            {normalizeBullets(person.about)}
          </Markdown>
        </div>
      )}

      <h3>{connections.length === 1 ? '1 connection' : `${connections.length} connections`}</h3>
      <ul className="rows">
        {connections.map(({ connection, other }) => (
          <li key={connection.id}>
            <button type="button" className="row" onClick={() => onConnectionClick(connection.id)}>
              <strong>{other.name}</strong>
              {connection.affiliation && <span>{connection.affiliation}</span>}
            </button>
          </li>
        ))}
      </ul>

      <div className="actions">
        <button type="button" className="primary" onClick={onConnect}>Connect</button>
        <button type="button" onClick={onEdit}>Edit</button>
        <button type="button" className="danger" onClick={onDelete}>Delete</button>
      </div>
    </>
  );
};
