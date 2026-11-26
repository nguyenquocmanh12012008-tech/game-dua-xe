import './ui/styles.css';
import { GameScene } from './game/scene';
import { Road } from './game/road';
import { Car } from './game/car';
import { bindInput } from './game/input';

const app = document.getElementById('app')!;
const stage = document.createElement('div');
stage.className = 'stage';
app.appendChild(stage);

const game = new GameScene(stage);
const road = new Road();
const car = new Car();
game.scene.add(road.group, car.group);

let distance = 0;
let boostLeft = 0;
bindInput(stage, (c) => {
  if (c === 'boost') boostLeft = 1.5;
  else car.steer(c === 'left' ? -1 : 1);
});

game.onFrame((dt) => {
  boostLeft = Math.max(0, boostLeft - dt);
  const speed = boostLeft > 0 ? 28 : 18;
  distance += speed * dt;
  road.update(distance);
  car.update(dt, speed);
});
game.start();
