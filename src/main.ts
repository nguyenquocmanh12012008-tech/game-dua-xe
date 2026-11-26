import './ui/styles.css';
import { GameScene } from './game/scene';
import { Road } from './game/road';
import { Car } from './game/car';
import { Gate } from './game/gate';
import { Race } from './game/race';
import { bindInput } from './game/input';
import { SAMPLE_QUIZ } from './quiz/sample-quiz';

const app = document.getElementById('app')!;
const stage = document.createElement('div');
stage.className = 'stage';
app.appendChild(stage);

await document.fonts.load('600 48px "IBM Plex Sans"').catch(() => undefined);

const game = new GameScene(stage);
const road = new Road();
const car = new Car(SAMPLE_QUIZ.settings.carColor);
const gate = new Gate();
game.scene.add(road.group, car.group, gate.group);

const race = new Race(SAMPLE_QUIZ.questions, SAMPLE_QUIZ.settings);
car.setLanes(race.lanes);

bindInput(stage, (c) => {
  if (c === 'boost') race.boost();
  else car.steer(c === 'left' ? -1 : 1);
});

let gateIndex = -1;
game.onFrame((dt) => {
  for (const e of race.update(dt, car.currentLane())) {
    if (e.type === 'question') {
      gateIndex = e.index;
      gate.setQuestion(race.questions[e.index]);
      car.setLanes(race.lanes);
    } else if (e.type === 'answer') {
      gate.showResult(race.questions[e.index].correct);
    }
    console.info('race', JSON.stringify(e));
  }
  car.setLanes(race.lanes);
  road.lanes = race.lanes;
  road.update(race.distance);
  if (gateIndex >= 0) gate.place(race.gates[gateIndex] - race.distance);
  car.update(dt, race.speed);
});
race.start();
game.start();
