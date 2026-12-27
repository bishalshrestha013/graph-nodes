import { Environment, Grid, Lightformer } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import type { Graph, Person, Position } from '../schema.ts';
import {
  CAMERA_FOV,
  CAMERA_START,
  FOG_RANGE,
  PERSON_BASE_RADIUS,
  SCENE_COLORS,
} from '../constants.ts';
import type { Mode, Selection } from '../types.ts';
import { CameraRig } from './CameraRig.tsx';
import { ConnectionEdge } from './ConnectionEdge.tsx';
import { ConnectionPreview } from './ConnectionPreview.tsx';
import { PersonNode } from './PersonNode.tsx';
import { PlacementCursor } from './PlacementCursor.tsx';

type SceneProps = {
  graph: Graph;
  mode: Mode;
  selection: Selection | null;
  previewSource?: Person;
  previewTarget?: Person;
  focusPosition: Position | null;
  onPersonClick: (id: number) => void;
  onConnectionClick: (id: number) => void;
  onBackgroundClick: () => void;
  onPlacePerson: (position: Position) => void;
  onMovePerson: (id: number, position: Position) => void;
  onMovePersonEnd: (id: number, position: Position) => void;
};

export const Scene = ({
  graph,
  mode,
  selection,
  previewSource,
  previewTarget,
  focusPosition,
  onPersonClick,
  onConnectionClick,
  onBackgroundClick,
  onPlacePerson,
  onMovePerson,
  onMovePersonEnd,
}: SceneProps) => {
  const peopleById = new Map(graph.people.map((person) => [person.id, person]));

  // With something selected, only its connections and the people on them stay solid.
  const highlightedConnections = graph.connections.filter(({ id, sourceId, targetId }) =>
    selection?.kind === 'person'
      ? sourceId === selection.id || targetId === selection.id
      : selection?.kind === 'connection' && id === selection.id,
  );
  const highlightedConnectionIds = new Set(highlightedConnections.map(({ id }) => id));
  const highlightedPersonIds = new Set(highlightedConnections.flatMap(({ sourceId, targetId }) => [sourceId, targetId]));
  const isFiltering = mode === 'select' && (selection?.kind === 'person' || selection?.kind === 'connection');

  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 2]}
      camera={{ position: [...CAMERA_START], fov: CAMERA_FOV }}
      onPointerMissed={onBackgroundClick}
      fallback={<p>This browser can’t show 3D graphics. Turn on WebGL or hardware acceleration and reload.</p>}
    >
      <color attach="background" args={[SCENE_COLORS.background]} />
      <fog attach="fog" args={[SCENE_COLORS.background, ...FOG_RANGE]} />
      <ambientLight intensity={0.7} />
      <directionalLight
        position={[12, 32, 14]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={40}
        shadow-camera-bottom={-40}
        shadow-camera-far={100}
        shadow-radius={6}
      />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 8, 6]} scale={[10, 4, 1]} color={SCENE_COLORS.light} />
        <Lightformer form="rect" intensity={1.5} position={[-8, 3, -2]} scale={[4, 8, 1]} color={SCENE_COLORS.light} />
        <Lightformer form="circle" intensity={1.2} position={[8, 2, -4]} scale={4} color={SCENE_COLORS.light} />
      </Environment>

      <Grid
        infiniteGrid
        cellSize={1}
        sectionSize={5}
        cellColor={SCENE_COLORS.gridCell}
        sectionColor={SCENE_COLORS.gridSection}
        fadeDistance={90}
        fadeStrength={1.5}
      />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.01} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <shadowMaterial opacity={0.16} depthWrite={false} />
      </mesh>

      {graph.connections.map((connection) => {
        const source = peopleById.get(connection.sourceId);
        const target = peopleById.get(connection.targetId);

        return (
          source &&
          target && (
            <ConnectionEdge
              key={connection.id}
              connection={connection}
              source={source}
              target={target}
              communicationCount={graph.communications.filter((item) => item.connectionId === connection.id).length}
              mode={mode}
              isHighlighted={isFiltering && highlightedConnectionIds.has(connection.id)}
              isDimmed={isFiltering && !highlightedConnectionIds.has(connection.id)}
              onClick={() => onConnectionClick(connection.id)}
            />
          )
        );
      })}

      {/* ponytail: one mesh and one DOM label per person; switch to instancing past several hundred people. */}
      {graph.people.map((person) => {
        const isSelected =
          (selection?.kind === 'person' && selection.id === person.id) ||
          previewSource?.id === person.id ||
          previewTarget?.id === person.id;

        return (
          <PersonNode
            key={person.id}
            person={person}
            connectionCount={
              graph.connections.filter(({ sourceId, targetId }) => sourceId === person.id || targetId === person.id).length
            }
            mode={mode}
            isSelected={isSelected}
            isDimmed={isFiltering && !isSelected && !highlightedPersonIds.has(person.id)}
            onClick={() => onPersonClick(person.id)}
            onMove={(position) => onMovePerson(person.id, position)}
            onMoveEnd={(position) => onMovePersonEnd(person.id, position)}
          />
        );
      })}

      {selection?.kind === 'newPerson' && (
        <mesh position={[selection.position.x, selection.position.y, selection.position.z]} castShadow>
          <sphereGeometry args={[PERSON_BASE_RADIUS, 32, 24]} />
          <meshStandardMaterial color={SCENE_COLORS.accent} transparent opacity={0.75} />
        </mesh>
      )}
      {previewSource && <ConnectionPreview source={previewSource} target={previewTarget} />}
      {mode === 'add' && <PlacementCursor onPlace={onPlacePerson} />}
      <CameraRig focusPosition={focusPosition} isZoomEnabled={mode !== 'add'} />
    </Canvas>
  );
};
