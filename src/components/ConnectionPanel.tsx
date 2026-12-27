import type { FormEvent } from 'react';
import { COMMUNICATION_CHANNELS, MAX_LONG_TEXT } from '../constants.ts';
import type { Communication, CommunicationInput, Connection, Person } from '../schema.ts';
import { getToday } from '../utils/date.ts';
import { readForm } from '../utils/form.ts';

type ConnectionPanelProps = {
  connection: Connection;
  source: Person;
  target: Person;
  communications: Communication[];
  onPersonClick: (id: number) => void;
  onAddCommunication: (communication: CommunicationInput) => boolean;
  onDeleteCommunication: (id: number) => void;
  onEdit: () => void;
  onDelete: () => void;
};

const formatDate = (date: string) => new Date(`${date}T00:00`).toLocaleDateString(undefined, { dateStyle: 'medium' });

export const ConnectionPanel = ({
  connection,
  source,
  target,
  communications,
  onPersonClick,
  onAddCommunication,
  onDeleteCommunication,
  onEdit,
  onDelete,
}: ConnectionPanelProps) => {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    const form = event.currentTarget;
    const { date, channel, summary } = readForm(event);
    const isSaved = onAddCommunication({ date, channel: channel as Communication['channel'], summary });

    if (isSaved) {
      form.reset();
    }
  };

  return (
    <>
      <h2 className="pair">
        <button type="button" className="link-button" onClick={() => onPersonClick(source.id)}>{source.name}</button>
        <span className="pair-line" />
        <button type="button" className="link-button" onClick={() => onPersonClick(target.id)}>{target.name}</button>
      </h2>
      {connection.affiliation && <p className="subtitle">{connection.affiliation}</p>}
      {connection.notes && <p className="notes">{connection.notes}</p>}
      <div className="actions">
        <button type="button" onClick={onEdit}>Edit</button>
        <button type="button" className="danger" onClick={onDelete}>Delete</button>
      </div>

      <h3>Communication</h3>
      <form className="communication-form" onSubmit={handleSubmit}>
        <label>
          Date
          <input name="date" type="date" defaultValue={getToday()} required />
        </label>
        <label>
          Channel
          <select name="channel">
            {COMMUNICATION_CHANNELS.map((channel) => <option key={channel}>{channel}</option>)}
          </select>
        </label>
        <label className="wide">
          What was it about?
          <textarea name="summary" rows={2} maxLength={MAX_LONG_TEXT} required />
        </label>
        <button type="submit" className="primary wide">Log communication</button>
      </form>
      {communications.length === 0 && <p className="muted">Nothing logged between them yet.</p>}
      <ul className="communications">
        {communications.map((communication) => (
          <li key={communication.id}>
            <div>
              <strong>{formatDate(communication.date)}</strong> {communication.channel}
              <button
                type="button"
                className="link-button danger"
                aria-label={`Delete ${communication.channel} entry from ${formatDate(communication.date)}`}
                onClick={() => onDeleteCommunication(communication.id)}
              >
                Delete
              </button>
            </div>
            <p className="notes">{communication.summary}</p>
          </li>
        ))}
      </ul>
    </>
  );
};
