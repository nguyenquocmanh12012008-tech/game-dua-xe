import * as THREE from 'three';

const COUNT = 90;
const GRAVITY = -16;

interface Bit {
  p: THREE.Vector3;
  v: THREE.Vector3;
  spin: THREE.Vector3;
  rot: THREE.Euler;
  life: number;
}

/** Confetti for a right answer: one instanced mesh, reused for every burst. */
export class Confetti {
  readonly mesh: THREE.InstancedMesh;
  private readonly bits: Bit[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly s = new THREE.Vector3(1, 1, 1);
  private readonly hidden = new THREE.Matrix4().makeScale(0, 0, 0);
  private next = 0;

  constructor() {
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.42, 0.26), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), COUNT);
    this.mesh.frustumCulled = false;
    for (let i = 0; i < COUNT; i++) {
      this.bits.push({ p: new THREE.Vector3(), v: new THREE.Vector3(), spin: new THREE.Vector3(), rot: new THREE.Euler(), life: 0 });
      this.mesh.setMatrixAt(i, this.hidden);
      this.mesh.setColorAt(i, new THREE.Color(0xffffff));
    }
  }

  burst(origin: THREE.Vector3, colors: string[], n = 60): void {
    const c = new THREE.Color();
    for (let k = 0; k < n; k++) {
      const i = this.next;
      this.next = (this.next + 1) % COUNT;
      const b = this.bits[i];
      b.p.copy(origin).add(new THREE.Vector3((Math.random() - 0.5) * 2, Math.random(), (Math.random() - 0.5) * 2));
      b.v.set((Math.random() - 0.5) * 11, 5 + Math.random() * 6, 2 + Math.random() * 7);
      b.spin.set(Math.random() * 12, Math.random() * 12, Math.random() * 12);
      b.life = 1.4 + Math.random() * 0.6;
      this.mesh.setColorAt(i, c.set(colors[k % colors.length]));
    }
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  update(dt: number): void {
    let any = false;
    this.bits.forEach((b, i) => {
      if (b.life <= 0) return;
      any = true;
      b.life -= dt;
      b.v.y += GRAVITY * dt;
      b.v.multiplyScalar(1 - 1.2 * dt);
      b.p.addScaledVector(b.v, dt);
      b.rot.x += b.spin.x * dt;
      b.rot.y += b.spin.y * dt;
      b.rot.z += b.spin.z * dt;
      if (b.life <= 0 || b.p.y < 0) {
        b.life = 0;
        this.mesh.setMatrixAt(i, this.hidden);
      } else {
        this.mesh.setMatrixAt(i, this.m.compose(b.p, this.q.setFromEuler(b.rot), this.s));
      }
    });
    if (any) this.mesh.instanceMatrix.needsUpdate = true;
  }
}
