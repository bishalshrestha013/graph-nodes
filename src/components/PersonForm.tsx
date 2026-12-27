import { type FormEvent, type KeyboardEvent, useRef } from 'react';
import { MAX_LONG_TEXT, MAX_SHORT_TEXT } from '../constants.ts';
import type { Person } from '../schema.ts';
import { addBullets, continueBullets } from '../utils/bullets.ts';
import { readForm } from '../utils/form.ts';

type PersonFormProps = {
  person?: Person;
  onSave: (details: Pick<Person, 'name' | 'about'>) => void;
  onCancel: () => void;
};

export const PersonForm = ({ person, onSave, onCancel }: PersonFormProps) => {
  const aboutRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    const { name, about } = readForm(event);
    onSave({ name, about });
  };

  const handleAddBullets = () => {
    const about = aboutRef.current;

    if (about) {
      const { start, end, replacement } = addBullets(about.value, about.selectionStart, about.selectionEnd);
      about.setRangeText(replacement, start, end, 'end');
      about.focus();
    }
  };

  const handleAboutKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    const about = event.currentTarget;
    const isPlainEnter = event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing;
    const edit =
      isPlainEnter && about.selectionStart === about.selectionEnd
        ? continueBullets(about.value, about.selectionStart)
        : null;

    if (edit) {
      event.preventDefault();
      about.setRangeText(edit.replacement, edit.start, edit.end, 'end');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>{person ? 'Edit node' : 'New node'}</h2>
      <label>
        Name
        <input name="name" defaultValue={person?.name} maxLength={MAX_SHORT_TEXT} pattern=".*\S.*" title="Enter a name" required autoFocus />
      </label>
      <div className="about-field">
        <label htmlFor="about">About</label>
        <button type="button" onClick={handleAddBullets}>Add bullet</button>
        <textarea
          ref={aboutRef}
          id="about"
          name="about"
          rows={8}
          defaultValue={person?.about}
          maxLength={MAX_LONG_TEXT}
          onKeyDown={handleAboutKeyDown}
        />
      </div>
      <div className="actions">
        <button type="submit" className="primary">Save node</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
};
