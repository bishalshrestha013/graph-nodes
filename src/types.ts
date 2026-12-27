import type { Position } from './schema.ts';

export type Mode = 'select' | 'add' | 'connect';

export type Selection =
  | { kind: 'person'; id: number; isEditing?: boolean }
  | { kind: 'connection'; id: number; isEditing?: boolean }
  | { kind: 'newPerson'; position: Position };

export type ConnectNames = { first: string; second: string };
