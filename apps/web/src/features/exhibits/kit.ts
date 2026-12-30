import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mesh } from '../spatial/sceneHelpers';
import type { Frame, Shot } from '../spatial/types';
export { mesh };
export { randomAt as rand } from '../spatial/spatialMath';
export type XYZ = [number, number, number];
export function orbit(
  frame: Frame,
  at: XYZ,
  distance: number,
  yaw: number,
  pitch: number,
  width = 1.25,
  fov = 32,
): Shot {
  const a = yaw + frame.angle,
    d = distance * Math.max(1, width / frame.aspect),
    r = d * Math.cos(pitch);
  return {
    eye: [at[0] + r * Math.sin(a), at[1] + d * Math.sin(pitch), at[2] + r * Math.cos(a)],
    at,
    fov,
  };
}
export function group(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
export function lights(parent: T.Object3D, shadow = false, position: XYZ = [5, 9, 4]) {
  const fill = new T.HemisphereLight(0xfff9f0, 0xffd9cd, 1.65);
  const sun = new T.DirectionalLight(0xfff2de, 2.65);
  sun.position.set(...position);
  sun.castShadow = shadow;
  if (shadow) {
    Object.assign(sun.shadow.camera, {
      left: -8,
      right: 8,
      top: 8,
      bottom: -8,
      near: 0.1,
      far: 38,
    });
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.normalBias = 0.016;
    sun.shadow.bias = -0.00035;
    sun.shadow.radius = 3;
  }
  parent.add(sun, fill);
  return { sun, fill };
}
export function solid(
  parent: T.Object3D,
  geo: T.BufferGeometry,
  color: string | T.Material,
  x: number,
  y: number,
  z: number,
) {
  const obj = mesh(
    geo,
    typeof color === 'string' ? new T.MeshStandardMaterial({ color }) : color,
    parent,
    x,
    y,
    z,
  );
  obj.castShadow = obj.receiveShadow = true;
  return obj;
}
export function box(
  p: T.Object3D,
  c: string | T.Material,
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  r = 0,
) {
  return solid(
    p,
    r ? new RoundedBoxGeometry(w, h, d, 2, r) : new T.BoxGeometry(w, h, d),
    c,
    x,
    y,
    z,
  );
}
export function ball(
  p: T.Object3D,
  c: string | T.Material,
  x: number,
  y: number,
  z: number,
  w: number,
  h = w,
  d = w,
) {
  const obj = solid(p, new T.SphereGeometry(1, 24, 16), c, x, y, z);
  obj.scale.set(w, h, d);
  return obj;
}
export function tube(
  p: T.Object3D,
  c: string | T.Material,
  r: number,
  h: number,
  x: number,
  y: number,
  z: number,
  top = r,
) {
  return solid(p, new T.CylinderGeometry(top, r, h, 32), c, x, y, z);
}
export function ink(color: string) {
  return new T.MeshBasicMaterial({ color, toneMapped: false });
}
export function print(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d')!);
  const map = new T.CanvasTexture(el);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}
// Batch static architecture and decorative detail into one draw call per material.
export class Blocks {
  private blocks: { matrix: T.Matrix4; color: T.Color }[] = [];
  add(c: string, w: number, h: number, d: number, x: number, y: number, z: number, angle = 0) {
    const obj = new T.Object3D();
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.y = angle;
    obj.updateMatrix();
    this.blocks.push({ matrix: obj.matrix, color: new T.Color(c) });
  }
  build(parent: T.Object3D, lit = true) {
    const obj = new T.InstancedMesh(
      new T.BoxGeometry(),
      lit ? new T.MeshStandardMaterial() : ink('#fff'),
      this.blocks.length,
    );
    this.blocks.forEach(({ matrix, color }, i) => {
      obj.setMatrixAt(i, matrix);
      obj.setColorAt(i, color);
    });
    obj.castShadow = obj.receiveShadow = lit;
    parent.add(obj);
    return obj;
  }
}
