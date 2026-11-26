import { Car } from './car';
import { Gate } from './gate';
import { bindInput } from './input';
import { Race, SPEED_BASE, type RaceEvent } from './race';
import { Road } from './road';
import { GameScene } from './scene';
import type { Question, Settings } from '../quiz/types';

export interface SessionListener {
  onEvent(e: RaceEvent, race: Race): void;
  onFrame(race: Race): void;
}

/**
 * Owns the 3D world and the current race. Between races the road keeps
 * rolling slowly behind the menus.
 */
export class Session {
  readonly scene: GameScene;
  readonly car: Car;
  private readonly road = new Road();
  private readonly gate = new Gate();
  private race: Race | null = null;
  private gateIndex = -1;
  private idleDistance = 0;
  /** Speed while a finished race coasts to a stop. */
  private coast = 0;

  constructor(
    stage: HTMLElement,
    private readonly listener: SessionListener,
  ) {
    this.scene = new GameScene(stage);
    this.car = new Car();
    this.scene.scene.add(this.road.group, this.car.group, this.gate.group);
    bindInput(stage, (c) => {
      if (!this.race || this.race.isOver()) return;
      if (c === 'boost') this.race.boost();
      else this.car.steer(c === 'left' ? -1 : 1);
    });
    this.scene.onFrame((dt) => this.frame(dt));
    this.scene.start();
  }

  get current(): Race | null {
    return this.race;
  }

  begin(questions: Question[], settings: Settings): Race {
    this.race = new Race(questions, settings);
    this.gateIndex = -1;
    this.gate.hide();
    this.car.setColor(settings.carColor);
    this.car.setLanes(this.race.lanes);
    this.race.start();
    return this.race;
  }

  boost(): void {
    this.race?.boost();
  }

  private frame(dt: number): void {
    const race = this.race;
    if (!race || race.phase === 'ready') {
      this.idleDistance += SPEED_BASE * 0.6 * dt;
      this.road.update(this.idleDistance);
      this.car.update(dt, SPEED_BASE * 0.6);
      return;
    }
    const wasOver = race.isOver();
    for (const e of race.update(dt, this.car.currentLane())) {
      if (e.type === 'question') {
        this.gateIndex = e.index;
        this.gate.setQuestion(race.questions[e.index]);
      } else if (e.type === 'answer') {
        this.gate.showResult(race.questions[e.index].correct);
      }
      if ((e.type === 'won' || e.type === 'lost') && !wasOver) this.coast = 20;
      this.listener.onEvent(e, race);
    }
    let speed = race.speed;
    if (race.isOver()) {
      this.coast = Math.max(0, this.coast - 9 * dt);
      speed = this.coast;
      race.distance += speed * dt;
    }
    this.car.setLanes(race.lanes);
    this.road.lanes = race.lanes;
    this.road.update(race.distance);
    this.idleDistance = race.distance;
    if (this.gateIndex >= 0) this.gate.place(race.gates[this.gateIndex] - race.distance);
    this.car.update(dt, speed);
    this.listener.onFrame(race);
  }
}
