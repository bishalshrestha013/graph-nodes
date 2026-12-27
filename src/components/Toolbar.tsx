import type { Mode } from '../types.ts';

type ToolbarProps = {
  mode: Mode;
  canConnect: boolean;
  onModeChange: (mode: Mode) => void;
  onPlaceAtCenter: () => void;
};

const TOOLS: { mode: Mode; label: string }[] = [
  { mode: 'select', label: 'Explore' },
  { mode: 'add', label: 'Add node' },
  { mode: 'connect', label: 'Connect nodes' },
];

export const Toolbar = ({ mode, canConnect, onModeChange, onPlaceAtCenter }: ToolbarProps) => {
  const hints: Record<Mode, string> = {
    select: 'Drag to orbit, scroll to zoom, right-drag to pan. Drag a node to move it.',
    add: 'Click where this node goes. Scroll moves the spot nearer or farther.',
    connect: 'Type two names, or click two nodes, then press Connect.',
  };

  return (
    <div className="toolbar">
      <div className="toolbar-tools" role="group" aria-label="Tools">
        {TOOLS.map((tool) => (
          <button
            key={tool.mode}
            type="button"
            aria-pressed={mode === tool.mode}
            disabled={tool.mode === 'connect' && !canConnect}
            title={tool.mode === 'connect' && !canConnect ? 'Add at least two nodes first' : undefined}
            onClick={() => onModeChange(tool.mode)}
          >
            {tool.label}
          </button>
        ))}
      </div>
      <p className="toolbar-hint" role="status">
        {hints[mode]}
        {mode === 'add' && (
          <button type="button" className="link-button" onClick={onPlaceAtCenter}>
            Place at the center
          </button>
        )}
      </p>
    </div>
  );
};
