import * as THREE from 'three';
import type { SceneFactory } from './types';
import { mesh, studioEnvironment } from './sceneHelpers';
import { columnHeight } from './spatialMath';
export const createResonance: SceneFactory = (context) => {
  const { scene } = context,
    dispose = studioEnvironment(context),
    root = new THREE.Group();
  const size = 25,
    count = size * size;
  const material = new THREE.MeshStandardMaterial({
    color: '#71998e',
    metalness: 1,
    roughness: 0.26,
  });
  const rods = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.065, 0.075, 1, 8),
    material,
    count,
  );
  rods.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  root.add(rods);
  const heads = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.09, 0.09, 0.045, 12),
    new THREE.MeshStandardMaterial({
      color: '#c3dbb0',
      emissive: '#71c9a7',
      emissiveIntensity: 0.28,
      metalness: 0.3,
      roughness: 0.3,
    }),
    count,
  );
  heads.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  root.add(heads);
  const plinth = mesh(
    new THREE.BoxGeometry(8, 0.25, 8),
    new THREE.MeshStandardMaterial({ color: '#263333', metalness: 0.4, roughness: 0.6 }),
    root,
    0,
    -0.15,
  );
  const edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(plinth.geometry),
    new THREE.LineBasicMaterial({ color: '#78978e', transparent: true, opacity: 0.45 }),
  );
  edge.position.copy(plinth.position);
  root.add(edge);
  const grid = new THREE.GridHelper(7.7, 24, '#678078', '#354849');
  grid.position.y = -0.014;
  root.add(grid);
  const key = new THREE.DirectionalLight('#d4f7eb', 1.5);
  key.position.set(-4, 8, 2);
  scene.add(key);
  const rim = new THREE.DirectionalLight('#eaa77c', 2);
  rim.position.set(6, 3, -4);
  scene.add(rim);
  scene.add(new THREE.HemisphereLight('#effff5', '#1c3b45', 1.5));
  const transform = new THREE.Object3D();
  // Bounds cover every procedural pose; the matrices change without reallocating geometry.
  rods.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, 0), 7);
  heads.boundingSphere = rods.boundingSphere.clone();
  return {
    root,
    distance: 14.9,
    targetY: 1,
    elevation: 0.58,
    dispose,
    update: (time, settings) => {
      for (let i = 0; i < count; i++) {
        const x = ((i % size) - 12) * 0.3,
          z = (Math.floor(i / size) - 12) * 0.3,
          h = columnHeight(x, z, time * 0.65, settings.mode, settings.energy);
        transform.position.set(x, h / 2, z);
        transform.scale.set(1, h, 1);
        transform.updateMatrix();
        rods.setMatrixAt(i, transform.matrix);
        transform.position.y = h;
        transform.scale.set(1, 1, 1);
        transform.updateMatrix();
        heads.setMatrixAt(i, transform.matrix);
      }
      rods.instanceMatrix.needsUpdate = true;
      heads.instanceMatrix.needsUpdate = true;
      heads.material.emissiveIntensity = 0.04 + settings.energy * 0.001;
    },
  };
};
