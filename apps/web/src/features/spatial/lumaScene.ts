import * as THREE from 'three';
import type { SceneFactory } from './types';
import { mesh, studioEnvironment } from './sceneHelpers';
export const createLuma: SceneFactory = (context) => {
  const { scene } = context,
    dispose = studioEnvironment(context),
    root = new THREE.Group(),
    lamp = new THREE.Group();
  root.add(lamp);
  const ceramic = new THREE.MeshPhysicalMaterial({
    color: '#d25b35',
    roughness: 0.36,
    metalness: 0.18,
    clearcoat: 0.25,
    clearcoatRoughness: 0.24,
  });
  const metal = new THREE.MeshStandardMaterial({
    color: '#d8cab6',
    metalness: 0.9,
    roughness: 0.25,
  });
  const diffuser = new THREE.MeshStandardMaterial({
    color: '#fff1cd',
    emissive: '#ffc880',
    emissiveIntensity: 1,
    roughness: 0.5,
    side: THREE.DoubleSide,
  });
  const profile = [
    [1.58, 2.08],
    [1.61, 2.12],
    [1.6, 2.21],
    [1.51, 2.37],
    [1.32, 2.61],
    [1.04, 2.82],
    [0.71, 2.98],
    [0.35, 3.07],
    [0, 3.1],
  ].map(([x, y]) => new THREE.Vector2(x!, y!));
  const shade = mesh(
    new THREE.LatheGeometry(new THREE.SplineCurve(profile).getPoints(48), 96),
    ceramic,
    lamp,
  );
  shade.castShadow = true;
  const underside = mesh(new THREE.CircleGeometry(1.56, 96), diffuser, lamp, 0, 2.095, 0);
  underside.rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.105, 0.14, 2.05, 40), metal, lamp, 0, 1.08);
  const base = mesh(new THREE.CylinderGeometry(0.73, 0.81, 0.16, 80), ceramic, lamp, 0, 0.08);
  base.castShadow = true;
  mesh(new THREE.TorusGeometry(0.755, 0.025, 8, 80), metal, lamp, 0, 0.14).rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.035, 40), metal, lamp, 0, 0.18);
  // Fine vertical ribs catch the studio reflection along the stem.
  const ribs = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.004, 0.004, 1.95, 3),
    metal,
    32,
  );
  const placement = new THREE.Matrix4();
  for (let i = 0; i < ribs.count; i++) {
    const angle = (i / ribs.count) * Math.PI * 2;
    placement.makeTranslation(Math.cos(angle) * 0.114, 1.12, Math.sin(angle) * 0.114);
    ribs.setMatrixAt(i, placement);
  }
  lamp.add(ribs);
  const cord = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.4, 0.02, 0.3),
    new THREE.Vector3(1.3, 0.02, 0.6),
    new THREE.Vector3(1.6, 0.02, 1.4),
    new THREE.Vector3(2.6, 0.02, 1.6),
    new THREE.Vector3(3, 0.02, 1.1),
  ]);
  mesh(
    new THREE.TubeGeometry(cord, 40, 0.022, 6, false),
    new THREE.MeshStandardMaterial({ color: '#3b332e', roughness: 0.8 }),
    root,
  );
  const floor = mesh(
    new THREE.CircleGeometry(6, 80),
    new THREE.ShadowMaterial({ color: '#594a3b', opacity: 0.18 }),
    root,
    0,
    -0.018,
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  const ambient = new THREE.HemisphereLight('#fff6e5', '#b4a38f', 1.1);
  scene.add(ambient);
  const key = new THREE.DirectionalLight('#fff4dc', 1.8);
  key.position.set(-3, 7, 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -5;
  key.shadow.camera.right = 5;
  key.shadow.camera.top = 5;
  key.shadow.camera.bottom = -5;
  key.shadow.normalBias = 0.025;
  key.shadow.bias = -0.0002;
  scene.add(key);
  const glow = new THREE.PointLight('#ffbd6a', 8, 6, 2);
  glow.position.set(0, 1.9, 0);
  scene.add(glow);
  const pool = mesh(
    new THREE.CircleGeometry(1.5, 64),
    new THREE.MeshBasicMaterial({
      color: '#ffc879',
      transparent: true,
      opacity: 0.14,
      depthWrite: false,
    }),
    root,
    0,
    0.001,
  );
  pool.rotation.x = -Math.PI / 2;
  return {
    root,
    distance: 7.9,
    targetY: 1.5,
    elevation: 0.24,
    dispose,
    update: (time, settings) => {
      ceramic.color.set(settings.finish);
      diffuser.emissiveIntensity = settings.light / 45;
      glow.intensity = settings.light * 0.13;
      (pool.material as THREE.MeshBasicMaterial).opacity = settings.light * 0.0024;
      lamp.rotation.y = Math.sin(time * 0.16) * 0.1;
    },
  };
};
