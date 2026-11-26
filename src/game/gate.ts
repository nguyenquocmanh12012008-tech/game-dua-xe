import * as THREE from 'three';
import type { Question } from '../quiz/types';
import { LANE_COLORS, LANE_LETTERS } from './lane-colors';
import { ROAD_WIDTH, laneCenter } from './lanes';
import { makeSignTexture } from './sign-texture';

/** Length of the coloured lanes painted on the road before the gantry. */
const ZONE = 46;
const SIGN_Y = 4.6;
const SIGN_H = 2.1;

/** The gantry with one sign per answer and the coloured lanes leading to it. Reused for every question. */
export class Gate {
  readonly group = new THREE.Group();
  private readonly lanesGroup = new THREE.Group();
  private readonly signsGroup = new THREE.Group();
  private signMats: THREE.MeshBasicMaterial[] = [];
  private stripMats: THREE.MeshBasicMaterial[] = [];

  constructor() {
    const steel = new THREE.MeshLambertMaterial({ color: 0x2b2f35, flatShading: true });
    for (const side of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, SIGN_Y + 1.3, 0.4), steel);
      post.position.set(side * (ROAD_WIDTH / 2 + 0.9), (SIGN_Y + 1.3) / 2, 0);
      post.castShadow = true;
      this.group.add(post);
    }
    const beam = new THREE.Mesh(new THREE.BoxGeometry(ROAD_WIDTH + 2.2, 0.35, 0.35), steel);
    beam.position.set(0, SIGN_Y + 1.2, 0);
    this.group.add(beam);

    // Checkered line under the gantry: the moment the answer counts.
    const check = document.createElement('canvas');
    check.width = 64;
    check.height = 8;
    const c = check.getContext('2d')!;
    for (let x = 0; x < 16; x++)
      for (let y = 0; y < 2; y++) {
        c.fillStyle = (x + y) % 2 ? '#141414' : '#f4f4f0';
        c.fillRect(x * 4, y * 4, 4, 4);
      }
    const tex = new THREE.CanvasTexture(check);
    tex.magFilter = THREE.NearestFilter;
    const line = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_WIDTH, 1.2), new THREE.MeshBasicMaterial({ map: tex }));
    line.rotation.x = -Math.PI / 2;
    line.position.y = 0.025;
    this.group.add(line);

    this.group.add(this.lanesGroup, this.signsGroup);
    this.group.visible = false;
  }

  /** Build signs and coloured lanes for `q`. */
  setQuestion(q: Question): void {
    this.clear();
    const n = q.answers.length;
    const laneW = ROAD_WIDTH / n;
    q.answers.forEach((answer, i) => {
      const x = laneCenter(i, n);
      const color = LANE_COLORS[i];
      const strip = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.38 });
      const plane = new THREE.Mesh(new THREE.PlaneGeometry(laneW - 0.3, ZONE), strip);
      plane.rotation.x = -Math.PI / 2;
      plane.position.set(x, 0.02, -ZONE / 2 - 0.6);
      this.lanesGroup.add(plane);
      this.stripMats.push(strip);

      const signW = laneW - 0.25;
      const mat = new THREE.MeshBasicMaterial({ map: makeSignTexture(LANE_LETTERS[i], answer, color, signW / SIGN_H) });
      const back = new THREE.MeshLambertMaterial({ color: 0x2b2f35 });
      const sign = new THREE.Mesh(new THREE.BoxGeometry(signW, SIGN_H, 0.16), [back, back, back, back, mat, back]);
      sign.position.set(x, SIGN_Y, 0);
      this.signsGroup.add(sign);
      this.signMats.push(mat);
    });
    this.group.visible = true;
  }

  /** After the car passes: keep the right answer lit and grey out the others. */
  showResult(correct: number): void {
    this.signMats.forEach((m, i) => {
      if (i !== correct) m.color.setScalar(0.35);
    });
    this.stripMats.forEach((m, i) => {
      m.opacity = i === correct ? 0.6 : 0.12;
    });
  }

  /** Place the gantry `ahead` units in front of the car (negative once passed). */
  place(ahead: number): void {
    this.group.position.z = -ahead;
  }

  hide(): void {
    this.group.visible = false;
  }

  private clear(): void {
    for (const g of [this.lanesGroup, this.signsGroup]) {
      for (const child of [...g.children]) {
        g.remove(child);
        const mesh = child as THREE.Mesh;
        mesh.geometry.dispose();
      }
    }
    for (const m of this.signMats) {
      m.map?.dispose();
      m.dispose();
    }
    for (const m of this.stripMats) m.dispose();
    this.signMats = [];
    this.stripMats = [];
  }
}
