import * as THREE from 'three';
import type { SceneFactory } from './types';
import { mesh } from './sceneHelpers';
import { randomAt, terrainHeight } from './spatialMath';
const waterVertex = `uniform float time; varying vec3 pos; varying float wave;
void main(){vec3 p=position;wave=sin(p.x*2.8+time)*cos(p.z*2.3-time*.7)*.035+sin(p.x*6.+p.z*3.+time*1.4)*.012;wave*=1.-smoothstep(4.2,4.7,length(p.xz));p.y+=wave;pos=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const waterFragment = `uniform float time;uniform float night;varying vec3 pos;varying float wave;
void main(){float streak=pow(max(0.,sin(pos.x*11.+pos.z*4.+time)*.5+.5),18.)*.16;vec3 deep=mix(vec3(.035,.38,.43),vec3(.025,.15,.25),night);vec3 light=mix(vec3(.28,.72,.68),vec3(.11,.4,.52),night);float shimmer=clamp(.48+wave*7.+streak,0.,1.);gl_FragColor=vec4(mix(deep,light,shimmer),1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;
export const createIsland: SceneFactory = ({ scene }) => {
  const root = new THREE.Group(),
    land = new THREE.Group();
  root.add(land);
  const geometry = new THREE.PlaneGeometry(7, 7, 76, 76);
  geometry.rotateX(-Math.PI / 2);
  const position = geometry.attributes.position!;
  const indices = geometry.index!.array;
  const clipped: number[] = [];
  for (let i = 0; i < indices.length; i += 3) {
    const triangle = [indices[i]!, indices[i + 1]!, indices[i + 2]!];
    if (triangle.every((v) => Math.hypot(position.getX(v), position.getZ(v)) < 3.45))
      clipped.push(...triangle);
  }
  geometry.setIndex(clipped);
  const colors = new Float32Array(geometry.attributes.position!.count * 3);
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  mesh(
    geometry,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true }),
    land,
  );
  const waterGeo = new THREE.CircleGeometry(4.8, 96);
  waterGeo.rotateX(-Math.PI / 2);
  // A subdivided plane supplies the actual wave surface; clip it to a circular tray.
  const waveGeo = new THREE.PlaneGeometry(9.5, 9.5, 64, 64);
  waveGeo.rotateX(-Math.PI / 2);
  const waterMaterial = new THREE.ShaderMaterial({
    vertexShader: waterVertex,
    fragmentShader: waterFragment.replace(
      'float streak=',
      'if(length(pos.xz)>4.7)discard;float streak=',
    ),
    uniforms: { time: { value: 0 }, night: { value: 0 } },
    side: THREE.DoubleSide,
  });
  const water = mesh(waveGeo, waterMaterial, root, 0, -0.15);
  waterGeo.dispose();
  const oceanBase = mesh(
    new THREE.CylinderGeometry(4.7, 4.55, 1, 96, 1, true),
    new THREE.MeshStandardMaterial({ color: '#21626a', roughness: 0.8 }),
    root,
    0,
    -0.34,
  );
  const bottom = mesh(
    new THREE.CircleGeometry(4.55, 96),
    new THREE.MeshStandardMaterial({ color: '#21626a', roughness: 0.8, side: THREE.DoubleSide }),
    root,
    0,
    -0.6,
  );
  bottom.rotation.x = -Math.PI / 2;
  const trees = new THREE.InstancedMesh(
    new THREE.ConeGeometry(0.18, 0.66, 6),
    new THREE.MeshStandardMaterial({ color: '#2d6957', roughness: 1, flatShading: true }),
    90,
  );
  land.add(trees);
  const trunks = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.035, 0.05, 0.32, 5),
    new THREE.MeshStandardMaterial({ color: '#765a3b', roughness: 1 }),
    90,
  );
  land.add(trunks);
  const clouds = new THREE.Group();
  root.add(clouds);
  const cloudMat = new THREE.MeshStandardMaterial({ color: '#fff8e9', roughness: 1 });
  const cloudGeo = new THREE.IcosahedronGeometry(0.32, 2);
  for (let i = 0; i < 4; i++) {
    const cloud = new THREE.Group();
    cloud.position.set(-2 + i * 1.6, 3.25 + (i % 2) * 0.4, -1.2 + (i % 3) * 1.2);
    for (let j = 0; j < 4; j++) {
      const puff = mesh(cloudGeo, cloudMat, cloud, j * 0.27 - 0.4, Math.sin(j) * 0.12, 0);
      puff.scale.set(1.25, 0.7 + j * 0.06, 0.8);
    }
    clouds.add(cloud);
  }
  const cabin = new THREE.Group();
  land.add(cabin);
  mesh(
    new THREE.BoxGeometry(0.34, 0.34, 0.4),
    new THREE.MeshStandardMaterial({ color: '#d97947', roughness: 0.8 }),
    cabin,
    0,
    0.2,
  );
  const roof = mesh(
    new THREE.ConeGeometry(0.36, 0.27, 4),
    new THREE.MeshStandardMaterial({ color: '#f2ddba', roughness: 0.8 }),
    cabin,
    0,
    0.5,
  );
  roof.rotation.y = Math.PI / 4;
  roof.scale.z = 1.2;
  mesh(
    new THREE.BoxGeometry(0.08, 0.12, 0.01),
    new THREE.MeshBasicMaterial({ color: '#ffe8ab' }),
    cabin,
    0,
    0.25,
    0.206,
  );
  const dock = new THREE.Group();
  land.add(dock);
  const wood = new THREE.MeshStandardMaterial({ color: '#c0a87b', roughness: 1 });
  for (let i = 0; i < 9; i++)
    mesh(new THREE.BoxGeometry(0.5, 0.04, 0.1), wood, dock, 0, 0, i * 0.12);
  const sun = new THREE.DirectionalLight('#fff2ca', 3.2);
  sun.position.set(-4, 7, 3);
  scene.add(sun);
  const ambient = new THREE.HemisphereLight('#e3f7ed', '#6897a2', 2.7);
  scene.add(ambient);
  let previousSeed = -1;
  const transform = new THREE.Object3D(),
    color = new THREE.Color();
  function regenerate(seed: number) {
    const position = geometry.attributes.position!;
    for (let i = 0; i < position.count; i++) {
      const h = Math.max(-0.5, terrainHeight(position.getX(i), position.getZ(i), seed));
      position.setY(i, h);
      color.set(h < 0.1 ? '#dcc997' : h < 0.65 ? '#86a56c' : h < 1.25 ? '#64866c' : '#b1b49a');
      color.multiplyScalar(0.93 + randomAt(i, seed) * 0.12);
      color.toArray(colors, i * 3);
    }
    position.needsUpdate = true;
    geometry.attributes.color!.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    let placed = 0;
    for (let i = 0; i < 2000 && placed < 90; i++) {
      const x = (randomAt(i, seed) - 0.5) * 5.6,
        z = (randomAt(i + 2000, seed) - 0.5) * 5.1,
        h = terrainHeight(x, z, seed);
      if (h < 0.2 || h > 1.8 || Math.hypot(x - 0.9, z - 1) < 0.5) continue;
      const s = 0.65 + randomAt(i + 5000, seed) * 0.75;
      transform.position.set(x, h + 0.38 * s, z);
      transform.rotation.set(0, randomAt(i + 3000, seed) * 6, 0);
      transform.scale.setScalar(s);
      transform.updateMatrix();
      trees.setMatrixAt(placed, transform.matrix);
      transform.position.y = h + 0.1 * s;
      transform.updateMatrix();
      trunks.setMatrixAt(placed, transform.matrix);
      placed++;
    }
    trees.count = placed;
    trunks.count = placed;
    trees.instanceMatrix.needsUpdate = true;
    trunks.instanceMatrix.needsUpdate = true;
    trees.computeBoundingSphere();
    trunks.computeBoundingSphere();
    cabin.position.set(0.9, terrainHeight(0.9, 1, seed), 1);
    dock.position.set(1.8, 0.05, 1.4);
    previousSeed = seed;
  }
  return {
    root,
    distance: 13.9,
    targetY: 0.7,
    elevation: 0.58,
    update: (time, settings) => {
      if (previousSeed !== settings.seed) regenerate(settings.seed);
      waterMaterial.uniforms.time!.value = time;
      waterMaterial.uniforms.night!.value = settings.night ? 1 : 0;
      water.position.y = -0.22 + settings.tide * 0.006;
      oceanBase.scale.y = water.position.y + 0.6;
      oceanBase.position.y = (water.position.y - 0.6) / 2;
      sun.color.set(settings.night ? '#f7a47a' : '#fff2ca');
      sun.intensity = settings.night ? 1.6 : 3.2;
      ambient.intensity = settings.night ? 1.5 : 2.7;
      clouds.position.x = Math.sin(time * 0.12) * 0.28;
      clouds.position.y = Math.sin(time * 0.25) * 0.05;
    },
  };
};
