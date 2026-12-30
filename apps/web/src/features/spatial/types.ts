import type { Raycaster, Texture, Group, PerspectiveCamera, Scene, WebGLRenderer } from 'three';
import type { SculptureMode } from './spatialMath';
export interface SpatialSettings {
  finish: string;
  light: number;
  seed: number;
  tide: number;
  mode: SculptureMode;
  energy: number;
  night: boolean;
}
export const defaultSettings: SpatialSettings = {
  finish: '#d25b35',
  light: 65,
  seed: 7,
  tide: 25,
  mode: 'wave',
  energy: 55,
  night: false,
};

export interface SceneContext {
  scene: Scene;
  renderer: WebGLRenderer;
  camera: PerspectiveCamera;
  texture: (path: string) => Texture;
  onDispose: (release: () => void) => void;
}
export interface Frame {
  delta: number;
  still: boolean;
  aspect: number;
  economy: boolean;
  angle: number;
}
export interface Shot {
  eye: [number, number, number];
  at: [number, number, number];
  fov: number;
  immediate?: boolean;
}
export interface Gesture {
  type: 'down' | 'move' | 'up' | 'tap' | 'cancel';
  ray: Raycaster;
  x: number;
  y: number;
  dragging: boolean;
}
export type SceneModel<S> = {
  root: Group;
  update: (time: number, settings: S, frame: Frame) => void;
  input?: (event: Gesture, settings: S) => void;
  dispose?: () => void;
  animated?: boolean;
  /** Opt into pointer tracking without a live drag (for example, a torch). */
  hover?: boolean;
} & (
  | {
      shot: (settings: S, frame: Frame) => Shot;
    }
  | {
      distance: number;
      targetY: number;
      elevation: number;
    }
);
export type SceneFactory<S = SpatialSettings> = (context: SceneContext) => SceneModel<S>;
