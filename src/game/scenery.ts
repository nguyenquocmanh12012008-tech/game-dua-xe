import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ROAD_WIDTH } from './lanes';
import { SIGN_FONT } from './sign-texture';

/** Far mountains and drifting clouds, each merged into one mesh (one draw call each). */
export class Backdrop {
  readonly group = new THREE.Group();
  private readonly clouds: THREE.Mesh;

  constructor() {
    const ridge = [0x9fb8bf, 0x8eaab3, 0xadc3c8].map((c) => new THREE.Color(c));
    const peaks: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 16; i++) {
      const x = -170 + i * 22 + ((i * 7) % 9);
      if (Math.abs(x) < 20) continue;
      const h = 18 + ((i * 37) % 23);
      const g = new THREE.ConeGeometry(16 + ((i * 13) % 12), h, 5).toNonIndexed();
      g.rotateY(i);
      g.translate(x, h / 2 - 2, -175 - ((i * 17) % 25));
      const color = ridge[i % 3];
      const colors = new Float32Array(g.attributes.position.count * 3);
      for (let k = 0; k < colors.length; k += 3) colors.set([color.r, color.g, color.b], k);
      g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      peaks.push(g);
    }
    this.group.add(new THREE.Mesh(mergeGeometries(peaks), new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })));

    const puffs: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 7; i++) {
      for (let k = 0; k < 3; k++) {
        const g = new THREE.IcosahedronGeometry(3 + k, 0);
        g.scale(1, 0.55, 1);
        g.translate(-120 + i * 42 + k * 4 - 4, 32 + (i % 3) * 7 + (k % 2) * 1.2, -150 - (i % 2) * 20);
        puffs.push(g);
      }
    }
    this.clouds = new THREE.Mesh(mergeGeometries(puffs), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false, transparent: true, opacity: 0.92 }));
    this.group.add(this.clouds);
  }

  update(dt: number): void {
    this.clouds.position.x += dt * 1.6;
    if (this.clouds.position.x > 60) this.clouds.position.x = -60;
  }
}

/** The finish gantry with a checkered banner. */
export class FinishLine {
  readonly group = new THREE.Group();

  constructor(label: string) {
    const steel = new THREE.MeshLambertMaterial({ color: 0x2b2f35, flatShading: true });
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7, 0.45), steel);
      post.position.set(side * (ROAD_WIDTH / 2 + 0.9), 3.5, 0);
      this.group.add(post);
    }
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = 160;
    const ctx = c.getContext('2d')!;
    const sq = 20;
    for (let x = 0; x < c.width / sq; x++)
      for (let y = 0; y < c.height / sq; y++) {
        ctx.fillStyle = (x + y) % 2 ? '#141414' : '#f4f4f0';
        ctx.fillRect(x * sq, y * sq, sq, sq);
      }
    ctx.fillStyle = '#141414';
    ctx.fillRect(220, 24, 584, 112);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 76px ${SIGN_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 512, 84);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const banner = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 2.3, 1.8, 0.2), new THREE.MeshBasicMaterial({ map: tex }));
    banner.position.y = 6;
    this.group.add(banner);
    const line = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 1.6), new THREE.MeshBasicMaterial({ map: tex }));
    line.rotation.x = -Math.PI / 2;
    line.position.y = 0.03;
    this.group.add(line);
    this.group.visible = false;
  }

  place(ahead: number): void {
    this.group.position.z = -ahead;
  }
}
