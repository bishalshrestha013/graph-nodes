import type { FormEvent } from 'react';
import { MAX_LONG_TEXT, MAX_SHORT_TEXT } from '../constants.ts';
import type { Connection, ConnectionDetails } from '../schema.ts';
import { readForm } from '../utils/form.ts';

type ConnectionFormProps = {
  connection: Connection;
  sourceName: string;
  targetName: string;
  onSave: (details: ConnectionDetails) => void;
  onCancel: () => void;
};

export const ConnectionForm = ({ connection, sourceName, targetName, onSave, onCancel }: ConnectionFormProps) => {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    const { affiliation, notes } = readForm(event);
    onSave({ affiliation, notes });
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Edit connection</h2>
      <p className="subtitle">{sourceName} and {targetName}</p>
      <label>
        Affiliation
        <input
          name="affiliation"
          placeholder="Same team, siblings, met at a conference"
          defaultValue={connection.affiliation}
          maxLength={MAX_SHORT_TEXT}
          autoFocus
        />
      </label>
      <label>
        Notes
        <textarea name="notes" rows={3} defaultValue={connection.notes} maxLength={MAX_LONG_TEXT} />
      </label>
      <div className="actions">
        <button type="submit" className="primary">Save connection</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
};
