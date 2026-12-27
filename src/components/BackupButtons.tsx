import { type ChangeEvent, useRef } from 'react';
import { BACKUP_FILE_PREFIX, JSON_MIME_TYPE } from '../constants.ts';
import type { Graph } from '../schema.ts';
import { getToday } from '../utils/date.ts';
import { describeError, parseGraph } from '../utils/graphStorage.ts';

type BackupButtonsProps = {
  graph: Graph;
  onImport: (graph: Graph) => void;
  onError: (message: string) => void;
};

export const BackupButtons = ({ graph, onImport, onError }: BackupButtonsProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(graph, null, 2)], { type: JSON_MIME_TYPE }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${BACKUP_FILE_PREFIX}-${getToday()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];

    if (!file) {
      return;
    }

    try {
      const importedGraph = parseGraph(await file.text());
      const question = `Replace the ${graph.people.length} nodes saved in this browser with the ${importedGraph.people.length} in “${file.name}”? Export first if you want to keep them.`;

      if (graph.people.length === 0 || window.confirm(question)) {
        onImport(importedGraph);
      }
    } catch (error) {
      onError(`Couldn’t import “${file.name}”. ${describeError(error)}`);
    } finally {
      // Lets the same file be picked again.
      input.value = '';
    }
  };

  return (
    <div className="actions">
      <button type="button" disabled={graph.people.length === 0} onClick={handleExport}>Export</button>
      <button type="button" onClick={() => fileInputRef.current?.click()}>Import</button>
      <input
        ref={fileInputRef}
        type="file"
        accept={`.json,${JSON_MIME_TYPE}`}
        aria-label="Backup file to import"
        hidden
        onChange={handleFileChange}
      />
    </div>
  );
};
