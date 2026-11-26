import * as THREE from 'three';

export const COLORS = {
  sky: 0xbfd9e4,
  grass: 0x7da364,
  asphalt: 0x3b3f45,
  line: 0xf4f4f0,
};

export const isTouchDevice = (): boolean =>
  typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);

export type FrameCallback = (dt: number, elapsed: number) => void;

/** Renderer, camera, lights and the frame loop. Knows nothing about the race. */
export class GameScene {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  private readonly timer = new THREE.Timer();
  private callbacks: FrameCallback[] = [];
  private running = false;

  constructor(private readonly container: HTMLElement) {
    const mobile = isTouchDevice();
    this.renderer = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !mobile;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(COLORS.sky);
    this.scene.fog = new THREE.Fog(COLORS.sky, 60, 150);

    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 200);
    this.camera.position.set(0, 4.2, 8.5);
    this.camera.lookAt(0, 0.8, -6);

    const hemi = new THREE.HemisphereLight(0xffffff, 0x5d7a4a, 1.6);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 2.2);
    sun.position.set(-12, 20, 8);
    sun.castShadow = !mobile;
    sun.shadow.mapSize.set(1024, 1024);
    const s = 14;
    Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 60 });
    this.scene.add(sun);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(400, 400),
      new THREE.MeshLambertMaterial({ color: COLORS.grass }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.02;
    ground.receiveShadow = true;
    this.scene.add(ground);

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize(): void {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    // Narrow portrait screens: pull the camera back and up so the outer lanes stay on screen.
    const portrait = THREE.MathUtils.clamp((1.2 - w / h) / 0.75, 0, 1);
    this.camera.fov = THREE.MathUtils.lerp(60, 62, portrait);
    this.camera.position.set(0, THREE.MathUtils.lerp(4.2, 10, portrait), THREE.MathUtils.lerp(8.5, 17, portrait));
    this.camera.lookAt(0, 0.8, THREE.MathUtils.lerp(-6, -12, portrait));
    this.camera.updateProjectionMatrix();
  }

  onFrame(cb: FrameCallback): void {
    this.callbacks.push(cb);
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.timer.connect(document);
    this.renderer.setAnimationLoop((time) => {
      this.timer.update(time);
      const dt = Math.min(this.timer.getDelta(), 0.05);
      const elapsed = this.timer.getElapsed();
      for (const cb of this.callbacks) cb(dt, elapsed);
      this.renderer.render(this.scene, this.camera);
    });
  }
}
