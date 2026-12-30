import * as T from 'three';
import { startAnimationLoop } from '@/lib/animation';
import { downloadCanvas } from '@/lib/download';
import { getAssetUrl } from '@/lib/assetUtils';
import { pixelRatio } from './spatialMath';
import type { Frame, Gesture, SceneFactory, Shot } from './types';

export interface Viewport {
  paint: () => void;
  sync: (still: boolean) => void;
  rotate: (amount: number) => void;
  reset: () => void;
  quality: (economy: boolean) => void;
  save: () => Promise<void>;
  dispose: () => void;
}

function disposeScene(scene: T.Scene) {
  const geometries = new Set<T.BufferGeometry>(),
    materials = new Set<T.Material>(),
    textures = new Set<T.Texture>();
  scene.traverse((obj) => {
    if (
      obj instanceof T.Mesh ||
      obj instanceof T.Line ||
      obj instanceof T.Points ||
      obj instanceof T.Sprite
    ) {
      if (!(obj instanceof T.Sprite)) geometries.add(obj.geometry);
      (Array.isArray(obj.material) ? obj.material : [obj.material]).forEach((m) =>
        materials.add(m),
      );
    }
    if (obj instanceof T.InstancedMesh) obj.dispose();
    if (
      obj instanceof T.DirectionalLight ||
      obj instanceof T.PointLight ||
      obj instanceof T.SpotLight
    )
      obj.shadow.dispose();
  });
  geometries.forEach((g) => g.dispose());
  materials.forEach((m) => {
    for (const v of Object.values(m)) if (v instanceof T.Texture) textures.add(v);
    m.dispose();
  });
  textures.forEach((t) => t.dispose());
}

export function mountViewport<S>(
  el: HTMLElement,
  factory: SceneFactory<S>,
  settings: () => S,
  name: string,
  kind: string,
  orbit: boolean,
  fail: (reason: 'lost' | 'unavailable') => void,
): Viewport {
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(35, 1, 0.05, 180);
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: 'low-power',
    preserveDrawingBuffer: true,
  });
  const canvas = renderer.domElement;
  const releases: Array<() => void> = [];
  const events = new AbortController();
  let repaint = 0;
  let disposed = false,
    lost = false,
    frames = 0,
    time = 0,
    moving = false;
  let loop: ReturnType<typeof startAnimationLoop> | undefined;
  const frame: Frame = { delta: 0, aspect: 1, angle: 0, still: true, economy: false };
  function dispose() {
    if (disposed) return;
    disposed = true;
    loop?.dispose();
    events.abort();
    cancelAnimationFrame(repaint);
    releases.reverse().forEach((fn) => fn());
    disposeScene(scene);
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
  }
  try {
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    canvas.setAttribute('aria-label', name);
    canvas.setAttribute('role', 'img');
    canvas.dataset.spatialCanvas = 'true';
    el.appendChild(canvas);
    const textures = new Map<string, T.Texture>();
    const model = factory({
      scene,
      renderer,
      camera,
      onDispose: (fn) => releases.push(fn),
      texture: (path) => {
        const cached = textures.get(path);
        if (cached) return cached;
        const map = new T.TextureLoader().load(getAssetUrl(path), () => {
          if (!disposed) invalidate();
        });
        map.colorSpace = T.SRGBColorSpace;
        textures.set(path, map);
        return map;
      },
    });
    scene.add(model.root);
    if (model.dispose) releases.push(model.dispose);
    const focus = new T.Vector3(),
      target = new T.Vector3(),
      eye = new T.Vector3();
    function moveCamera(shot: Shot) {
      const blend = frame.still || !frames || shot.immediate ? 1 : 1 - Math.exp(-7 * frame.delta);
      target.fromArray(shot.at);
      eye.fromArray(shot.eye);
      camera.position.lerp(eye, blend);
      focus.lerp(target, blend);
      camera.lookAt(focus);
      if (Math.abs(camera.fov - shot.fov) > 0.0001) {
        camera.fov = T.MathUtils.lerp(camera.fov, shot.fov, blend);
        camera.updateProjectionMatrix();
      }
      moving =
        camera.position.distanceToSquared(eye) + focus.distanceToSquared(target) > 1e-6 ||
        Math.abs(camera.fov - shot.fov) > 0.0001;
    }
    function render(delta: number) {
      if (disposed || lost || renderer.getContext().isContextLost()) return;
      frame.delta = frame.still ? 0 : delta;
      time += frame.delta;
      if ('shot' in model) moveCamera(model.shot(settings(), frame));
      else {
        const distance = model.distance * (frame.aspect < 0.85 ? 1.22 : 1);
        camera.position.set(
          Math.sin(0.4 + frame.angle) * distance,
          model.targetY + distance * model.elevation,
          Math.cos(0.4 + frame.angle) * distance,
        );
        camera.lookAt(0, model.targetY, 0);
      }
      model.update(time, settings(), frame);
      renderer.render(scene, camera);
      el.dataset.frames = String(++frames);
      el.dataset.drawCalls = String(renderer.info.render.calls);
      el.dataset.triangles = String(renderer.info.render.triangles);
    }
    // Coalesce image loads and high-frequency pointer/React changes. Continuous
    // scenes already have a scheduled draw when motion is running.
    function invalidate() {
      if (repaint || disposed || lost || (loop && model.animated !== false)) return;
      repaint = requestAnimationFrame(() => {
        repaint = 0;
        paint();
      });
    }
    function paint() {
      render(0);
      if (moving) loop?.wake();
    }
    function size() {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height || disposed) return;
      renderer.setPixelRatio(frame.economy ? 0.75 : pixelRatio(width, devicePixelRatio || 1));
      renderer.setSize(width, height, false);
      frame.aspect = camera.aspect = width / height;
      camera.updateProjectionMatrix();
      paint();
    }
    const observer = new ResizeObserver(size);
    observer.observe(el);
    releases.push(() => observer.disconnect());
    const ray = new T.Raycaster(),
      ndc = new T.Vector2();
    let active: number | null = null,
      previousX = 0,
      startX = 0,
      startY = 0,
      dragged = false;
    function input(e: PointerEvent, type: Gesture['type']) {
      if (!model.input) return;
      const r = canvas.getBoundingClientRect();
      ndc.set((2 * (e.clientX - r.left)) / r.width - 1, 1 - (2 * (e.clientY - r.top)) / r.height);
      ray.setFromCamera(ndc, camera);
      model.input({ type, ray, x: ndc.x, y: ndc.y, dragging: active !== null }, settings());
    }
    const options = { signal: events.signal };
    canvas.addEventListener(
      'pointerdown',
      (e) => {
        if (!e.isPrimary || e.button !== 0 || active !== null) return;
        active = e.pointerId;
        previousX = startX = e.clientX;
        startY = e.clientY;
        dragged = false;
        canvas.setPointerCapture(active);
        input(e, 'down');
        invalidate();
      },
      options,
    );
    canvas.addEventListener(
      'pointermove',
      (e) => {
        if (!e.isPrimary || (active !== null && e.pointerId !== active)) return;
        if (active === null && !model.hover) return;
        if (active !== null) {
          dragged ||= Math.hypot(e.clientX - startX, e.clientY - startY) > 5;
          if (orbit && dragged) frame.angle -= (e.clientX - previousX) * 0.008;
          previousX = e.clientX;
        }
        input(e, 'move');
        invalidate();
      },
      options,
    );
    function end(e: PointerEvent) {
      if (e.pointerId !== active) return;
      active = null;
      if (e.type === 'pointerup') {
        input(e, 'up');
        if (!dragged) input(e, 'tap');
      } else input(e, 'cancel');
      invalidate();
    }
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
      canvas.addEventListener(type, end, options);
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault();
        lost = true;
        loop?.dispose();
        fail('lost');
      },
      options,
    );
    size();
    return {
      paint() {
        if (frame.still) paint();
        else invalidate();
      },
      dispose,
      sync(still) {
        frame.still = still;
        loop?.dispose();
        loop = undefined;
        if (still) paint();
        else
          loop = startAnimationLoop(render, {
            element: el,
            shouldContinue: () => model.animated !== false || moving,
          });
      },
      rotate(amount) {
        frame.angle += amount;
        paint();
      },
      reset() {
        frame.angle = 0;
        paint();
      },
      quality(economy) {
        if (frame.economy === economy) return;
        frame.economy = economy;
        size();
      },
      async save() {
        if (disposed || lost) throw new Error('View unavailable');
        paint();
        await downloadCanvas(canvas, kind + '-view.png');
      },
    };
  } catch (error) {
    dispose();
    throw error;
  }
}
