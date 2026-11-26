import * as THREE from 'three';
import { COLORS } from './scene';
import { ROAD_WIDTH, laneCenter } from './lanes';

/** Length of road that loops; objects wrap from behind the camera to the horizon. */
export const LOOP = 160;
/** Objects pass the camera at this z and reappear at NEAR - LOOP. */
export const NEAR = 14;

const CURB_LEN = 2;
const CURBS_PER_SIDE = LOOP / CURB_LEN;
const DASH_SPACING = 8;
const DASHES_PER_LINE = LOOP / DASH_SPACING;
const MAX_DIVIDERS = 3;
const TREE_COUNT = 70;

/** Wrap a base z (0..LOOP) shifted by distance into the visible window. */
export function wrapZ(baseZ: number, distance: number): number {
  const m = (((baseZ + distance) % LOOP) + LOOP) % LOOP;
  return NEAR - LOOP + m;
}

function rand(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * The asphalt stays put; curbs, lane dashes and trees slide toward the camera
 * and wrap, so the object count never grows however long the race runs.
 */
export class Road {
  readonly group = new THREE.Group();
  private readonly curbs: THREE.InstancedMesh;
  private readonly dashes: THREE.InstancedMesh;
  private readonly trunks: THREE.InstancedMesh;
  private readonly crowns: THREE.InstancedMesh;
  private readonly trees: { x: number; z: number; s: number; r: number }[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly v = new THREE.Vector3();
  private readonly sc = new THREE.Vector3();
  private readonly white = new THREE.Color(0xf4f4f0);
  private readonly red = new THREE.Color(0xc4342a);
  private readonly flat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
  lanes = 3;

  constructor() {
    const asphalt = new THREE.Mesh(
      new THREE.PlaneGeometry(ROAD_WIDTH + 1.2, LOOP + 40),
      new THREE.MeshLambertMaterial({ color: COLORS.asphalt }),
    );
    asphalt.rotation.x = -Math.PI / 2;
    asphalt.position.set(0, 0, NEAR - (LOOP + 40) / 2);
    asphalt.receiveShadow = true;
    this.group.add(asphalt);

    const verge = new THREE.Mesh(
      new THREE.PlaneGeometry(ROAD_WIDTH + 5, LOOP + 40),
      new THREE.MeshLambertMaterial({ color: 0xc9b98f }),
    );
    verge.rotation.x = -Math.PI / 2;
    verge.position.set(0, -0.01, asphalt.position.z);
    this.group.add(verge);

    this.curbs = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.6, 0.14, CURB_LEN),
      new THREE.MeshLambertMaterial(),
      CURBS_PER_SIDE * 2,
    );
    for (let i = 0; i < CURBS_PER_SIDE * 2; i++) this.curbs.setColorAt(i, i % 2 ? this.white : this.red);
    this.curbs.receiveShadow = true;
    this.group.add(this.curbs);

    this.dashes = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.18, 3),
      new THREE.MeshBasicMaterial({ color: COLORS.line }),
      DASHES_PER_LINE * MAX_DIVIDERS,
    );
    this.dashes.position.y = 0.01;
    this.group.add(this.dashes);

    this.trunks = new THREE.InstancedMesh(
      new THREE.CylinderGeometry(0.18, 0.25, 1.4, 5),
      new THREE.MeshLambertMaterial({ color: 0x6b4a32, flatShading: true }),
      TREE_COUNT,
    );
    this.crowns = new THREE.InstancedMesh(
      new THREE.ConeGeometry(1.2, 3, 6),
      new THREE.MeshLambertMaterial({ flatShading: true }),
      TREE_COUNT,
    );
    this.trunks.castShadow = this.crowns.castShadow = true;
    const r = rand(7);
    const greens = [0x2f6b3a, 0x3c7d43, 0x4f8a3f, 0x2b5e44].map((c) => new THREE.Color(c));
    for (let i = 0; i < TREE_COUNT; i++) {
      const side = i % 2 ? 1 : -1;
      this.trees.push({
        x: side * (ROAD_WIDTH / 2 + 3 + r() * 22),
        z: r() * LOOP,
        s: 0.7 + r() * 0.9,
        r: r() * Math.PI,
      });
      this.crowns.setColorAt(i, greens[i % greens.length]);
    }
    this.group.add(this.trunks, this.crowns);
    this.update(0);
  }

  /** Lay out every moving piece for the given distance travelled. */
  update(distance: number): void {
    const { m, q, v, sc } = this;
    q.identity();
    sc.set(1, 1, 1);
    const edge = ROAD_WIDTH / 2 + 0.3;
    for (let i = 0; i < CURBS_PER_SIDE; i++) {
      const z = wrapZ(i * CURB_LEN, distance);
      this.curbs.setMatrixAt(i, m.compose(v.set(-edge, 0.07, z), q, sc));
      this.curbs.setMatrixAt(i + CURBS_PER_SIDE, m.compose(v.set(edge, 0.07, z), q, sc));
    }
    this.curbs.instanceMatrix.needsUpdate = true;

    const dividers = this.lanes - 1;
    let k = 0;
    for (let d = 0; d < dividers; d++) {
      const x = (laneCenter(d, this.lanes) + laneCenter(d + 1, this.lanes)) / 2;
      for (let i = 0; i < DASHES_PER_LINE; i++) {
        this.dashes.setMatrixAt(k++, m.compose(v.set(x, 0, wrapZ(i * DASH_SPACING, distance)), this.flat, sc));
      }
    }
    this.dashes.count = k;
    this.dashes.instanceMatrix.needsUpdate = true;

    this.trees.forEach((t, i) => {
      const z = wrapZ(t.z, distance);
      q.setFromAxisAngle(v.set(0, 1, 0), t.r);
      sc.setScalar(t.s);
      this.trunks.setMatrixAt(i, m.compose(v.set(t.x, 0.7 * t.s, z), q, sc));
      this.crowns.setMatrixAt(i, m.compose(v.set(t.x, 2.6 * t.s, z), q, sc));
    });
    this.trunks.instanceMatrix.needsUpdate = true;
    this.crowns.instanceMatrix.needsUpdate = true;
  }
}
