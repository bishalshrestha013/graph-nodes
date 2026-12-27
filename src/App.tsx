import { useEffect, useState } from 'react';
import { BackupButtons } from './components/BackupButtons.tsx';
import { ConnectForm } from './components/ConnectForm.tsx';
import { ConnectionForm } from './components/ConnectionForm.tsx';
import { ConnectionPanel } from './components/ConnectionPanel.tsx';
import { PeopleList } from './components/PeopleList.tsx';
import { PersonDetails } from './components/PersonDetails.tsx';
import { PersonForm } from './components/PersonForm.tsx';
import { Scene } from './components/Scene.tsx';
import { Toolbar } from './components/Toolbar.tsx';
import { CAMERA_TARGET } from './constants.ts';
import { useGraph } from './hooks/useGraph.ts';
import type { Person, PersonInput, Position } from './schema.ts';
import type { ConnectNames, Mode, Selection } from './types.ts';
import {
  addCommunication,
  addConnection,
  addPerson,
  type GraphChange,
  removeCommunication,
  removeConnection,
  removePerson,
  updateConnection,
  updatePerson,
} from './utils/graphChanges.ts';
import { findNodeByLabel, getNodeLabel } from './utils/nodeLabels.ts';

const EMPTY_NAMES: ConnectNames = { first: '', second: '' };

export const App = () => {
  const { graph, errorMessage, setErrorMessage, applyChange, replaceGraph, movePersonLocally } = useGraph();
  const [mode, setMode] = useState<Mode>('select');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [connectNames, setConnectNames] = useState(EMPTY_NAMES);
  const [focusPosition, setFocusPosition] = useState<Position | null>(null);

  const findPerson = (id: number | null) => graph.people.find((person) => person.id === id);

  const connectSource = findNodeByLabel(connectNames.first, graph.people);
  const connectTarget = findNodeByLabel(connectNames.second, graph.people);

  const changeMode = (nextMode: Mode, names = EMPTY_NAMES) => {
    setMode(nextMode);
    setConnectNames(names);

    if (nextMode !== 'select') {
      setSelection(null);
    }
  };

  const openPanel = (nextSelection: Selection | null) => {
    changeMode('select');
    setSelection(nextSelection);
  };

  const handlePersonClick = (id: number) => {
    if (mode !== 'connect') {
      openPanel({ kind: 'person', id });

      return;
    }

    const person = findPerson(id);

    if (person) {
      const label = getNodeLabel(person, graph.people);
      setConnectNames((names) => (names.first ? { ...names, second: label } : { ...names, first: label }));
    }
  };

  const handleListClick = (id: number) => {
    handlePersonClick(id);
    const person = findPerson(id);

    if (person) {
      setFocusPosition({ x: person.x, y: person.y, z: person.z });
    }
  };

  // A stray click or Escape must not throw away a half-filled form.
  const clearSelection = () => {
    const isFormOpen =
      selection?.kind === 'newPerson' ||
      (selection !== null && 'isEditing' in selection && selection.isEditing);

    if (mode === 'select' && !isFormOpen) {
      setSelection(null);
    }
  };

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }

      if (mode === 'select') {
        clearSelection();
      } else {
        changeMode('select');
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  });

  const createPerson = (person: PersonInput) => {
    const createdPerson = applyChange(addPerson(person))?.people.at(-1);

    if (createdPerson) {
      openPanel({ kind: 'person', id: createdPerson.id });
    }
  };

  const connectNodes = (sourceId: number, targetId: number) => {
    const existing = graph.connections.find(
      (connection) =>
        (connection.sourceId === sourceId && connection.targetId === targetId) ||
        (connection.sourceId === targetId && connection.targetId === sourceId),
    );
    const connection = existing ?? applyChange(addConnection(sourceId, targetId))?.connections.at(-1);

    if (connection) {
      openPanel({ kind: 'connection', id: connection.id });
    }
  };

  const saveAndOpen = (change: GraphChange, nextSelection: Selection) => {
    if (applyChange(change)) {
      openPanel(nextSelection);
    }
  };

  const confirmAndDelete = (change: GraphChange, question: string) => {
    if (window.confirm(question) && applyChange(change)) {
      openPanel(null);
    }
  };

  const renderPersonPanel = (person: Person, isEditing?: boolean) =>
    isEditing ? (
      <PersonForm
        key={person.id}
        person={person}
        onSave={(details) => saveAndOpen(updatePerson(person.id, details), { kind: 'person', id: person.id })}
        onCancel={() => openPanel({ kind: 'person', id: person.id })}
      />
    ) : (
      <PersonDetails
        person={person}
        graph={graph}
        onConnectionClick={(id) => openPanel({ kind: 'connection', id })}
        onConnect={() => changeMode('connect', { first: getNodeLabel(person, graph.people), second: '' })}
        onEdit={() => openPanel({ kind: 'person', id: person.id, isEditing: true })}
        onDelete={() =>
          confirmAndDelete(removePerson(person.id), `Delete ${person.name} and all of its connections?`)
        }
      />
    );

  const renderConnectionPanel = (id: number, isEditing?: boolean) => {
    const connection = graph.connections.find((item) => item.id === id);
    const source = findPerson(connection?.sourceId ?? null);
    const target = findPerson(connection?.targetId ?? null);

    if (!connection || !source || !target) {
      return null;
    }

    return isEditing ? (
      <ConnectionForm
        key={id}
        connection={connection}
        sourceName={source.name}
        targetName={target.name}
        onSave={(details) => saveAndOpen(updateConnection(id, details), { kind: 'connection', id })}
        onCancel={() => openPanel({ kind: 'connection', id })}
      />
    ) : (
      <ConnectionPanel
        key={id}
        connection={connection}
        source={source}
        target={target}
        communications={graph.communications
          .filter((item) => item.connectionId === id)
          .sort((first, second) => second.date.localeCompare(first.date) || second.id - first.id)}
        onPersonClick={handleListClick}
        onAddCommunication={(communication) => applyChange(addCommunication(id, communication)) !== null}
        onDeleteCommunication={(communicationId) => {
          if (window.confirm('Delete this communication entry?')) {
            applyChange(removeCommunication(communicationId));
          }
        }}
        onEdit={() => openPanel({ kind: 'connection', id, isEditing: true })}
        onDelete={() =>
          confirmAndDelete(
            removeConnection(id),
            `Delete the connection between ${source.name} and ${target.name}, including its communication log?`,
          )
        }
      />
    );
  };

  const renderPanel = () => {
    switch (selection?.kind) {
      case 'newPerson':
        return (
          <PersonForm
            onSave={(details) => createPerson({ ...details, ...selection.position })}
            onCancel={() => openPanel(null)}
          />
        );
      case 'person': {
        const person = findPerson(selection.id);

        return person ? renderPersonPanel(person, selection.isEditing) : null;
      }
      case 'connection':
        return renderConnectionPanel(selection.id, selection.isEditing);
      default:
        return null;
    }
  };

  const panel =
    mode === 'connect' ? (
      <ConnectForm
        people={graph.people}
        names={connectNames}
        onNamesChange={setConnectNames}
        onConnect={connectNodes}
        onCancel={() => changeMode('select')}
      />
    ) : (
      renderPanel()
    );

  return (
    <>
      <main className="scene" aria-label="3D map of nodes and their connections">
        <Scene
          graph={graph}
          mode={mode}
          selection={selection}
          previewSource={connectSource}
          previewTarget={connectTarget}
          focusPosition={focusPosition}
          onPersonClick={handlePersonClick}
          onConnectionClick={(id) => openPanel({ kind: 'connection', id })}
          onBackgroundClick={clearSelection}
          onPlacePerson={(position) => openPanel({ kind: 'newPerson', position })}
          onMovePerson={movePersonLocally}
          onMovePersonEnd={(id, position) => applyChange(updatePerson(id, position))}
        />
      </main>
      <PeopleList
        people={graph.people}
        selectedPersonId={selection?.kind === 'person' ? selection.id : null}
        onPersonClick={handleListClick}
      >
        <BackupButtons
          graph={graph}
          onImport={(importedGraph) => {
            if (replaceGraph(importedGraph)) {
              openPanel(null);
            }
          }}
          onError={setErrorMessage}
        />
      </PeopleList>
      <Toolbar
        mode={mode}
        canConnect={graph.people.length > 1}
        onModeChange={(nextMode) => changeMode(nextMode)}
        onPlaceAtCenter={() => {
          const [x, y, z] = CAMERA_TARGET;
          openPanel({ kind: 'newPerson', position: { x, y, z } });
        }}
      />
      {panel && <section className="details panel" aria-label="Details">{panel}</section>}
      {errorMessage && (
        <div className="error" role="alert">
          {errorMessage}
          <button type="button" className="link-button" onClick={() => setErrorMessage('')}>Dismiss</button>
        </div>
      )}
    </>
  );
};
