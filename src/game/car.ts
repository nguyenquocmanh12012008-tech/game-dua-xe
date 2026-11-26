import * as THREE from 'three';
import { laneCenter, nearestLane } from './lanes';

const LANE_SPEED = 14;

/** Low-poly car built from boxes and cylinders. Always sits at z = 0. */
export class Car {
  readonly group = new THREE.Group();
  private readonly body: THREE.Group;
  private readonly paint: THREE.MeshLambertMaterial;
  private readonly wheels: THREE.Mesh[] = [];
  private lanes = 3;
  lane = 1;
  private prevX = 0;

  constructor(color = '#d8452f') {
    this.paint = new THREE.MeshLambertMaterial({ color, flatShading: true });
    const dark = new THREE.MeshLambertMaterial({ color: 0x1d2228, flatShading: true });
    const glass = new THREE.MeshLambertMaterial({ color: 0x9fc4d6, flatShading: true });
    const light = new THREE.MeshBasicMaterial({ color: 0xfff4d0 });
    const tail = new THREE.MeshBasicMaterial({ color: 0xff3b30 });

    this.body = new THREE.Group();
    const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      this.body.add(mesh);
      return mesh;
    };
    add(new THREE.BoxGeometry(1.9, 0.55, 3.6), this.paint, 0, 0.55, 0);
    add(new THREE.BoxGeometry(1.6, 0.5, 1.8), this.paint, 0, 1.07, 0.25);
    add(new THREE.BoxGeometry(1.62, 0.38, 1.4), glass, 0, 1.08, 0.25);
    add(new THREE.BoxGeometry(1.95, 0.12, 0.5), dark, 0, 0.92, 1.75);
    add(new THREE.BoxGeometry(0.4, 0.16, 0.06), tail, -0.65, 0.65, 1.81);
    add(new THREE.BoxGeometry(0.4, 0.16, 0.06), tail, 0.65, 0.65, 1.81);
    add(new THREE.BoxGeometry(0.36, 0.16, 0.06), light, -0.62, 0.6, -1.81);
    add(new THREE.BoxGeometry(0.36, 0.16, 0.06), light, 0.62, 0.6, -1.81);

    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.32, 10);
    wheelGeo.rotateZ(Math.PI / 2);
    for (const [x, z] of [
      [-0.95, -1.15],
      [0.95, -1.15],
      [-0.95, 1.15],
      [0.95, 1.15],
    ]) {
      const w = new THREE.Mesh(wheelGeo, dark);
      w.position.set(x, 0.38, z);
      w.castShadow = true;
      this.wheels.push(w);
      this.group.add(w);
    }
    this.group.add(this.body);
    this.group.position.x = laneCenter(this.lane, this.lanes);
    this.prevX = this.group.position.x;
  }

  setColor(color: string): void {
    this.paint.color.set(color);
  }

  /** Change the lane layout (2-4 lanes) keeping the car in the lane closest to where it is. */
  setLanes(lanes: number): void {
    if (lanes === this.lanes) return;
    this.lane = nearestLane(this.group.position.x, lanes);
    this.lanes = lanes;
  }

  steer(dir: -1 | 1): void {
    this.lane = Math.min(this.lanes - 1, Math.max(0, this.lane + dir));
  }

  /** The lane the car is in right now, judged by its position (not its target). */
  currentLane(): number {
    return nearestLane(this.group.position.x, this.lanes);
  }

  update(dt: number, speed: number): void {
    const target = laneCenter(this.lane, this.lanes);
    const x = this.group.position.x;
    const step = Math.sign(target - x) * Math.min(Math.abs(target - x), LANE_SPEED * dt);
    this.group.position.x = x + step;
    const vx = dt > 0 ? (this.group.position.x - this.prevX) / dt : 0;
    this.prevX = this.group.position.x;
    // Lean into the turn and point the nose where it is going.
    this.body.rotation.z = THREE.MathUtils.lerp(this.body.rotation.z, -vx * 0.012, 0.25);
    this.group.rotation.y = THREE.MathUtils.lerp(this.group.rotation.y, -vx * 0.02, 0.25);
    for (const w of this.wheels) w.rotation.x -= (speed * dt) / 0.38;
  }
}
