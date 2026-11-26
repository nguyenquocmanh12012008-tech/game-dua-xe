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
  private baseFov = 60;
  private readonly basePos = new THREE.Vector3();
  private shakeLeft = 0;
  /** 0..1, widens the view while boosting. */
  private kick = 0;
  kickTarget = 0;
  private debug: HTMLElement | null = null;
  private frames: number[] = [];

  constructor(private readonly container: HTMLElement) {
    const mobile = isTouchDevice();
    this.renderer = new THREE.WebGLRenderer({ antialias: !mobile, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !mobile;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(COLORS.sky);
    this.scene.fog = new THREE.Fog(COLORS.sky, 60, 150);

    this.camera = new THREE.PerspectiveCamera(60, 1, 0.1, 260);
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
    this.baseFov = THREE.MathUtils.lerp(60, 62, portrait);
    this.camera.fov = this.baseFov;
    this.camera.position.set(0, THREE.MathUtils.lerp(4.2, 10, portrait), THREE.MathUtils.lerp(8.5, 17, portrait));
    this.camera.lookAt(0, 0.8, THREE.MathUtils.lerp(-6, -12, portrait));
    this.basePos.copy(this.camera.position);
    this.camera.updateProjectionMatrix();
  }

  /** A short jolt, for losing a life. */
  shake(seconds = 0.45): void {
    this.shakeLeft = seconds;
  }

  /** Show FPS and draw calls (open the game with ?debug). */
  enableDebug(): void {
    this.debug = document.createElement('div');
    this.debug.style.cssText = 'position:fixed;left:8px;bottom:8px;z-index:9;background:#131416;color:#fff;font:12px system-ui;padding:4px 8px;border-radius:4px;pointer-events:none';
    document.body.appendChild(this.debug);
  }

  private camera3(dt: number): void {
    this.kick += (this.kickTarget - this.kick) * Math.min(1, dt * 4);
    const fov = this.baseFov + this.kick * 8;
    if (Math.abs(this.camera.fov - fov) > 0.01) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.camera.position.copy(this.basePos);
    if (this.shakeLeft > 0) {
      this.shakeLeft -= dt;
      const a = Math.min(1, this.shakeLeft * 2.5) * 0.35;
      this.camera.position.x += (Math.random() - 0.5) * a;
      this.camera.position.y += (Math.random() - 0.5) * a;
    }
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
      this.camera3(dt);
      this.renderer.render(this.scene, this.camera);
      if (this.debug && Math.floor(elapsed * 4) !== Math.floor((elapsed - dt) * 4)) {
        this.frames.push(dt);
        if (this.frames.length > 8) this.frames.shift();
        const avg = this.frames.reduce((a, b) => a + b, 0) / this.frames.length;
        this.debug.textContent = `${Math.round(1 / avg)} FPS · ${this.renderer.info.render.calls} draw calls`;
      }
    });
  }
}
