export const COMMUNICATION_CHANNELS = ['in person', 'call', 'email', 'message', 'video', 'other'] as const;
export const MAX_SHORT_TEXT = 200;
export const MAX_LONG_TEXT = 5000;
export const MAX_COORDINATE = 1000;

export const STORAGE_KEY = 'kith-graph';
export const BACKUP_FILE_PREFIX = 'kith';
export const JSON_MIME_TYPE = 'application/json';

export const SCENE_COLORS = {
  background: '#dde5e9',
  person: '#1d2935',
  connection: '#00798c',
  accent: '#1f5eff',
  gridCell: '#c2ced5',
  gridSection: '#a3b3bd',
  light: '#ffffff',
};

export const CAMERA_START = [0, 11, 26] as const;
export const CAMERA_TARGET = [0, 5, 0] as const;
export const CAMERA_FOV = 42;
export const CAMERA_EASE_SPEED = 6;
export const FOG_RANGE = [45, 130] as const;

export const PERSON_BASE_RADIUS = 0.6;
export const PERSON_RADIUS_PER_CONNECTION = 0.07;
export const MAX_COUNTED_CONNECTIONS = 8;
export const DIMMED_OPACITY = 0.13;

export const EDGE_BASE_RADIUS = 0.06;
export const EDGE_RADIUS_PER_COMMUNICATION = 0.025;
export const MAX_COUNTED_COMMUNICATIONS = 8;
export const EDGE_HIT_RADIUS = 0.4;
export const PULSE_SPEED = 0.8;

export const CLICK_TOLERANCE_PIXELS = 4;
export const PLACEMENT_DEPTH_RANGE = [3, 120] as const;
export const PLACEMENT_SCROLL_SPEED = 0.001;
