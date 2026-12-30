import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { SceneContext } from './types';
export function studioEnvironment({ scene, renderer }: SceneContext) {
  const room = new RoomEnvironment(),
    generator = new THREE.PMREMGenerator(renderer);
  const target = generator.fromScene(room, 0.04);
  scene.environment = target.texture;
  scene.environmentIntensity = 0.55;
  room.dispose();
  generator.dispose();
  return () => {
    scene.environment = null;
    target.dispose();
  };
}
export function mesh<M extends THREE.Material>(
  geometry: THREE.BufferGeometry,
  material: M,
  parent: THREE.Object3D,
  x = 0,
  y = 0,
  z = 0,
) {
  const object = new THREE.Mesh(geometry, material);
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}
